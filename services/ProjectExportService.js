const logger = require("../logger");
const fs = require("fs");
const path = require("path");
const mustache = require("mustache");
const puppeteer = require("puppeteer");
const archiver = require("archiver");

// Models
const Project = require("../models/Project");
const CorporateProject = require("../models/CorporateProject");
const Exam = require("../models/Exam");
const Program = require("../models/Program");
const ProgramProject = require("../models/ProgramProject");
const UserOrganisation = require("../models/UserOrganisation");
const User = require("../models/User");

/**
 * ProjectExportService
 * Handles export of projects and participants with their scores to PDF
 */
class ProjectExportService {
  constructor() {
    // Load HTML template
    this.templatePath = path.join(
      __dirname,
      "..",
      "templates",
      "Export",
      "project-participants-export.html"
    );
    this.xkorinLogoPath = path.join(
      __dirname,
      "..",
      "public",
      "logos",
      "xkorin.png"
    );
  }

  /**
   * Convert image file to base64
   * @param {string} filePath - Path to image file
   * @returns {string} Base64 encoded image
   */
  imageToBase64(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        logger.warn(`Image file not found: ${filePath}`);
        return null;
      }
      const imageBuffer = fs.readFileSync(filePath);
      return imageBuffer.toString("base64");
    } catch (error) {
      logger.error(`Error converting image to base64: ${error.message}`);
      return null;
    }
  }

  /**
   * Get score class for styling based on score value
   * @param {number} score - Score value
   * @returns {string} CSS class name
   */
  getScoreClass(score) {
    if (score === null || score === undefined) return "score-na";
    if (score >= 700) return "score-high";
    if (score >= 400) return "score-medium";
    return "score-low";
  }

  /**
   * Get project data with participants and scores
   * @param {string} projectId - Project ID
   * @param {string} programId - Program ID (optional, for program context)
   * @returns {Promise<Object>} Project data with participants
   */
  async getProjectWithParticipants(projectId, programId = null) {
    try {
      // Get project details
      const project = await Project.findById(projectId)
        .populate("activitySector", "name")
        .populate("currency", "code symbol")
        .lean();

      if (!project) {
        throw new Error(`Project not found: ${projectId}`);
      }

      // Get all CorporateProjects for this project (owner + members)
      const corporateProjects = await CorporateProject.find({
        projectId: projectId,
      })
        .populate({
          path: "userOrganisationId",
          populate: {
            path: "user_id",
            select: "name email mobile_no",
          },
        })
        .lean();

      // Find the group exam for this project
      // In program context, use ProgramProject to get the exam
      // Otherwise, find the exam via owner's CorporateProject
      let groupExam = null;
      let programProject = null;

      if (programId) {
        // In program context: get exam from ProgramProject.initialIndex
        programProject = await ProgramProject.findOne({
          programId: programId,
          projectId: projectId,
        }).lean();

        if (programProject?.initialIndex?.examId) {
          groupExam = await Exam.findById(
            programProject.initialIndex.examId
          ).lean();
        }
      }

      // Fallback: find group exam via owner's CorporateProject (parentExamId = null)
      if (!groupExam) {
        const ownerCorporateProject = corporateProjects.find(
          (cp) => cp.isOwner
        );
        if (ownerCorporateProject) {
          groupExam = await Exam.findOne({
            corporateProjectId: ownerCorporateProject._id,
            parentExamId: null,
          }).lean();
        }
      }

      // Get individual exams for all members
      const participants = [];
      for (const cp of corporateProjects) {
        const userOrg = Array.isArray(cp.userOrganisationId)
          ? cp.userOrganisationId[0]
          : cp.userOrganisationId;

        if (!userOrg || !userOrg.user_id) continue;

        const user = userOrg.user_id;

        // Find individual exam for this member
        let individualScore = null;
        if (groupExam) {
          const individualExam = await Exam.findOne({
            corporateProjectId: cp._id,
            parentExamId: groupExam._id,
          }).lean();

          if (individualExam && individualExam.score !== null) {
            // Round individual score to integer
            individualScore = Math.round(individualExam.score);
          }
        }

        participants.push({
          name: user.name || "N/A",
          email: user.email || "N/A",
          phone: user.mobile_no || "",
          role: cp.isOwner ? "Porteur" : "Membre",
          roleClass: cp.isOwner ? "role-owner" : "role-member",
          score: individualScore,
          scoreClass: this.getScoreClass(individualScore),
          corporateProjectId: cp._id.toString(),
        });
      }

      // Build location string
      const locationParts = [];
      if (project.location?.city?.length > 0) {
        locationParts.push(project.location.city.join(", "));
      }
      if (project.location?.country?.length > 0) {
        locationParts.push(project.location.country.join(", "));
      }

      // In program context, use ProgramProject.initialIndex.score for group score
      // This score is the average of individual evaluations (rounded to integer)
      let groupScore = programProject?.initialIndex?.score ?? groupExam?.score ?? null;
      if (groupScore !== null) {
        groupScore = Math.round(groupScore);
      }

      return {
        _id: project._id.toString(),
        title: project.title,
        description:
          project.description?.substring(0, 150) +
          (project.description?.length > 150 ? "..." : "") || "N/A",
        activitySector: project.activitySector?.name || "N/A",
        location: locationParts.join(", ") || "N/A",
        financingNeeds: project.financingNeeds?.toLocaleString("fr-FR") || "0",
        currency: project.currency?.code || "",
        groupScore: groupScore,
        evaluationStatus: groupExam
          ? groupExam.status === "completed"
            ? "Complète"
            : "En cours"
          : "Non évalué",
        participants: participants,
        participantsCount: participants.length,
      };
    } catch (error) {
      logger.error(`Error getting project with participants: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export a single project to PDF
   * @param {string} projectId - Project ID
   * @param {string} programId - Program ID (optional)
   * @returns {Promise<Buffer>} PDF buffer
   */
  async exportProjectToPDF(projectId, programId = null) {
    try {
      logger.info(`Exporting project ${projectId} to PDF`);

      // Get project data
      const projectData = await this.getProjectWithParticipants(projectId);

      // Get program info if provided
      let programData = null;
      if (programId) {
        const program = await Program.findById(programId)
          .populate("currency", "code")
          .lean();
        if (program) {
          programData = {
            name: program.name,
            category: program.category,
            logoPath: program.logoProgram,
          };
        }
      }

      return await this.generatePDF([projectData], programData);
    } catch (error) {
      logger.error(`Error exporting project to PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export all projects of a program to PDF
   * @param {string} programId - Program ID
   * @returns {Promise<Buffer>} PDF buffer
   */
  async exportProgramProjectsToPDF(programId) {
    try {
      logger.info(`Exporting all projects for program ${programId} to PDF`);

      // Get program info
      const program = await Program.findById(programId)
        .populate("currency", "code")
        .lean();

      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      // Get all ProgramProjects for this program
      const programProjects = await ProgramProject.find({
        programId: programId,
      }).lean();

      if (programProjects.length === 0) {
        throw new Error(`No projects found for program: ${programId}`);
      }

      // Get data for each project (pass programId for correct score retrieval)
      const projectsData = [];
      for (let i = 0; i < programProjects.length; i++) {
        const pp = programProjects[i];
        try {
          const projectData = await this.getProjectWithParticipants(
            pp.projectId,
            programId
          );
          // Add page break flag for projects after the first one
          projectData.needsPageBreak = i > 0;
          projectsData.push(projectData);
        } catch (err) {
          logger.warn(
            `Skipping project ${pp.projectId}: ${err.message}`
          );
        }
      }

      if (projectsData.length === 0) {
        throw new Error(`No valid projects found for program: ${programId}`);
      }

      const programData = {
        name: program.name,
        category: program.category,
        logoPath: program.logoProgram,
      };

      return await this.generatePDF(projectsData, programData);
    } catch (error) {
      logger.error(`Error exporting program projects to PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate PDF from project data
   * @param {Array} projects - Array of project data
   * @param {Object} programData - Program information
   * @returns {Promise<Buffer>} PDF buffer
   */
  async generatePDF(projects, programData = null) {
    let browser = null;
    try {
      // Read HTML template
      const templateHtml = fs.readFileSync(this.templatePath, "utf8");

      // Prepare Xkorin logo
      const xkorinLogoBase64 = this.imageToBase64(this.xkorinLogoPath);

      // Prepare program logo if exists
      let programLogoBase64 = null;
      if (programData?.logoPath) {
        const programLogoPath = path.join(
          __dirname,
          "..",
          "public",
          programData.logoPath
        );
        programLogoBase64 = this.imageToBase64(programLogoPath);
      }

      // Calculate statistics
      const totalParticipants = projects.reduce(
        (sum, p) => sum + p.participantsCount,
        0
      );

      const projectsWithScores = projects.filter((p) => p.groupScore !== null);
      const averageScore =
        projectsWithScores.length > 0
          ? Math.round(
              projectsWithScores.reduce((sum, p) => sum + p.groupScore, 0) /
                projectsWithScores.length
            )
          : "N/A";

      const completedEvaluations = projects.filter(
        (p) => p.evaluationStatus === "Complète"
      ).length;

      // Prepare template data
      const templateData = {
        xkorinLogoBase64,
        programLogoBase64,
        programName: programData?.name || "Export de Projets",
        programCategory: programData?.category || null,
        exportDate: new Date().toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        }),
        currentYear: new Date().getFullYear(),
        totalProjects: projects.length,
        totalParticipants,
        averageScore,
        completedEvaluations,
        projects,
      };

      // Render HTML with Mustache
      const renderedHtml = mustache.render(templateHtml, templateData);

      // Generate PDF with Puppeteer
      browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      const page = await browser.newPage();
      await page.setContent(renderedHtml, {
        waitUntil: "networkidle0",
      });

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: {
          top: "20mm",
          right: "15mm",
          bottom: "20mm",
          left: "15mm",
        },
      });

      await browser.close();
      browser = null;

      logger.info(
        `PDF generated successfully with ${projects.length} projects`
      );
      return pdfBuffer;
    } catch (error) {
      if (browser) {
        await browser.close();
      }
      logger.error(`Error generating PDF: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export projects to CSV format
   * @param {string} programId - Program ID
   * @returns {Promise<string>} CSV content
   */
  async exportProgramProjectsToCSV(programId) {
    try {
      logger.info(`Exporting projects for program ${programId} to CSV`);

      // Get program info
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      // Get all ProgramProjects
      const programProjects = await ProgramProject.find({
        programId: programId,
      }).lean();

      const rows = [];
      const headers = [
        "Projet",
        "Secteur",
        "Description",
        "Besoin Financement",
        "Score Projet",
        "Statut",
        "Nom Participant",
        "Email Participant",
        "Rôle",
        "Score Individuel",
      ];

      rows.push(headers.join(";"));

      for (const pp of programProjects) {
        try {
          // Pass programId for correct score retrieval from ProgramProject
          const projectData = await this.getProjectWithParticipants(
            pp.projectId,
            programId
          );

          for (const participant of projectData.participants) {
            const row = [
              `"${projectData.title}"`,
              `"${projectData.activitySector}"`,
              `"${projectData.description.replace(/"/g, '""')}"`,
              projectData.financingNeeds,
              projectData.groupScore || "N/A",
              `"${projectData.evaluationStatus}"`,
              `"${participant.name}"`,
              `"${participant.email}"`,
              `"${participant.role}"`,
              participant.score || "N/A",
            ];
            rows.push(row.join(";"));
          }
        } catch (err) {
          logger.warn(`Skipping project ${pp.projectId}: ${err.message}`);
        }
      }

      return rows.join("\n");
    } catch (error) {
      logger.error(`Error exporting to CSV: ${error.message}`);
      throw error;
    }
  }

  /**
   * Export all projects of a program to ZIP (one PDF per project)
   * @param {string} programId - Program ID
   * @returns {Promise<Buffer>} ZIP buffer
   */
  async exportProgramProjectsToZip(programId) {
    try {
      logger.info(
        `Exporting all projects for program ${programId} to ZIP (individual PDFs)`
      );

      // Get program info
      const program = await Program.findById(programId)
        .populate("currency", "code")
        .lean();

      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      // Get all ProgramProjects for this program
      const programProjects = await ProgramProject.find({
        programId: programId,
      }).lean();

      if (programProjects.length === 0) {
        throw new Error(`No projects found for program: ${programId}`);
      }

      // Prepare program data
      const programData = {
        name: program.name,
        category: program.category,
        logoPath: program.logoProgram,
      };

      // Create a promise-based ZIP archive
      return new Promise(async (resolve, reject) => {
        const archive = archiver("zip", {
          zlib: { level: 9 }, // Maximum compression
        });

        const chunks = [];

        archive.on("data", (chunk) => {
          chunks.push(chunk);
        });

        archive.on("end", () => {
          const zipBuffer = Buffer.concat(chunks);
          logger.info(
            `ZIP generated successfully with ${programProjects.length} PDFs`
          );
          resolve(zipBuffer);
        });

        archive.on("error", (err) => {
          logger.error(`Error creating ZIP archive: ${err.message}`);
          reject(err);
        });

        // Generate PDF for each project and add to ZIP
        let successCount = 0;
        for (const pp of programProjects) {
          try {
            // Get project data (pass programId for correct score retrieval)
            const projectData = await this.getProjectWithParticipants(
              pp.projectId,
              programId
            );

            // Generate PDF for this project
            const pdfBuffer = await this.generatePDF(
              [projectData],
              programData
            );

            // Sanitize project title for filename
            const sanitizedTitle = projectData.title
              .replace(/[^a-z0-9]/gi, "-")
              .substring(0, 50);

            const filename = `project-${sanitizedTitle}-${projectData._id}.pdf`;

            // Add PDF to ZIP
            archive.append(pdfBuffer, { name: filename });

            successCount++;
            logger.info(
              `Added ${filename} to ZIP (${successCount}/${programProjects.length})`
            );
          } catch (err) {
            logger.warn(`Skipping project ${pp.projectId}: ${err.message}`);
          }
        }

        if (successCount === 0) {
          reject(
            new Error(
              `No valid projects could be exported for program: ${programId}`
            )
          );
          return;
        }

        // Finalize the archive
        archive.finalize();
      });
    } catch (error) {
      logger.error(`Error exporting program projects to ZIP: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ProjectExportService();
