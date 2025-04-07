const programProjectRepository = require("../repositories/ProgramProjectRepository");
const logger = require("../logger");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidProgramIdError = require("../exceptions/programProject/InvalidProgramIdError");
const InvalidProjectIdError = require("../exceptions/programProject/InvalidProjectIdError");
const InvalidExamIdError = require("../exceptions/programProject/InvalidExamIdError");
const InvalidPhaseIdError = require("../exceptions/phase/InvalidPhaseIdError");
const InvalidStepIdError = require("../exceptions/step/InvalidStepIdError");
const InvalidScoreError = require("../exceptions/programProject/InvalidScoreError");
const InvalidIndexTypeError = require("../exceptions/programProject/InvalidIndexTypeError");
const CustomError = require("../exceptions/CustomError");
const ProjectService = require("./ProjectService");
const ProgramService = require("./ProgramService");
const ExamService = require("./ExamService");
const { Marginal_Category } = require("../utils/enum");
const ExamRepository = require("../repositories/ExamRepository");
const ImprintService = require("./ImprintService");

/**
 * Service class for ProgramProject
 * Contains business logic for program-project relationship operations
 */
class ProgramProjectService {
  /**
   * Create a new program-project relationship
   * @param {Object} programProjectData - ProgramProject data
   * @returns {Promise<Object>} Created ProgramProject
   */
  async createProgramProject(programProjectData) {
    try {
      const { programId, projectId } = programProjectData;

      // Validate programId and projectId are valid MongoDB IDs
      if (!programId || !programId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid programId: ${programId}`);
        throw new InvalidProgramIdError();
      }

      if (!projectId || !projectId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid projectId: ${projectId}`);
        throw new InvalidProjectIdError();
      }

      // Validate exam ID if provided
      if (
        programProjectData.initialIndex &&
        programProjectData.initialIndex.examId
      ) {
        const examIdPattern = /^[0-9a-fA-F]{24}$/;
        if (!examIdPattern.test(programProjectData.initialIndex.examId)) {
          logger.error(
            `Invalid examId: ${programProjectData.initialIndex.examId}`
          );
          throw new InvalidExamIdError();
        }
      }

      // Validate phase IDs if provided
      if (
        programProjectData.phases_status &&
        Array.isArray(programProjectData.phases_status)
      ) {
        for (const phase of programProjectData.phases_status) {
          const phaseIdPattern = /^[0-9a-fA-F]{24}$/;
          if (phase.phaseId && !phaseIdPattern.test(phase.phaseId)) {
            logger.error(`Invalid phaseId: ${phase.phaseId}`);
            throw new InvalidPhaseIdError();
          }

          // Validate step IDs if provided
          if (phase.steps && Array.isArray(phase.steps)) {
            for (const step of phase.steps) {
              const stepIdPattern = /^[0-9a-fA-F]{24}$/;
              if (step.stepId && !stepIdPattern.test(step.stepId)) {
                logger.error(`Invalid stepId: ${step.stepId}`);
                throw new InvalidStepIdError();
              }
            }
          }
        }
      }

      logger.info(
        `Creating new program-project relationship: Program ${programId}, Project ${projectId}`
      );

      // Check if relationship already exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );

      if (existing) {
        logger.warn(
          `Program-project relationship already exists for Program ${programId} and Project ${projectId}`
        );
        return existing;
      }

      const programProject = await programProjectRepository.create(
        programProjectData
      );
      logger.info(
        `Program-project relationship created successfully with ID: ${programProject._id}`
      );
      return programProject;
    } catch (error) {
      logger.error(
        `Error creating program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program-project relationship by ID
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectById(id) {
    try {
      logger.info(`Getting program-project relationship by ID: ${id}`);
      const programProject = await programProjectRepository.findById(id);
      if (!programProject) {
        logger.warn(`Program-project relationship not found with ID: ${id}`);
        throw new ProgramProjectNotFoundError();
      }
      return programProject;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program-project relationship by ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program-project relationship by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectByProgramAndProject(programId, projectId) {
    try {
      logger.info(
        `Getting program-project relationship for Program ${programId} and Project ${projectId}`
      );
      const programProject =
        await programProjectRepository.findByProgramAndProject(
          programId,
          projectId
        );
      if (!programProject) {
        logger.warn(
          `Program-project relationship not found for Program ${programId} and Project ${projectId}`
        );
        throw new ProgramProjectNotFoundError();
      }
      return programProject;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program-project relationship by program and project: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all program-project relationships for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProgramId(programId) {
    try {
      logger.info(
        `Getting program-project relationships for Program ${programId}`
      );
      const programProjects = await programProjectRepository.findByProgramId(
        programId
      );
      return programProjects;
    } catch (error) {
      logger.error(
        `Error getting program-project relationships by program ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all program-project relationships for a project
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProjectId(projectId) {
    try {
      logger.info(
        `Getting program-project relationships for Project ${projectId}`
      );
      const programProjects = await programProjectRepository.findByProjectId(
        projectId
      );
      return programProjects;
    } catch (error) {
      logger.error(
        `Error getting program-project relationships by project ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {Object} updateData - Updated ProgramProject data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateProgramProject(id, updateData) {
    try {
      logger.info(`Updating program-project relationship with ID: ${id}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for update with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.update(id, updateData);
      logger.info(
        `Program-project relationship updated successfully: ${updated._id}`
      );
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error updating program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Delete a program-project relationship
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProgramProject(id) {
    try {
      logger.info(`Deleting program-project relationship with ID: ${id}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for deletion with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      await programProjectRepository.delete(id);
      logger.info(`Program-project relationship deleted successfully: ${id}`);
      return {
        success: true,
        message: "Program-project relationship deleted successfully",
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error deleting program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update a phase status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updatePhaseStatus(programId, projectId, phaseId, status) {
    try {
      logger.info(
        `Updating phase status for Program ${programId}, Project ${projectId}, Phase ${phaseId} to ${status}`
      );

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for phase status update`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.updatePhaseStatus(
        programId,
        projectId,
        phaseId,
        status
      );
      logger.info(`Phase status updated successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating phase status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a step status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} stepId - Step ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateStepStatus(programId, projectId, phaseId, stepId, status) {
    try {
      logger.info(
        `Updating step status for Program ${programId}, Project ${projectId}, Phase ${phaseId}, Step ${stepId} to ${status}`
      );

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for step status update`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.updateStepStatus(
        programId,
        projectId,
        phaseId,
        stepId,
        status
      );
      logger.info(`Step status updated successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating step status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Add a phase to a program-project relationship
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {Object} phaseData - Phase data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async addPhase(programId, projectId, phaseData) {
    try {
      logger.info(`Adding phase to Program ${programId}, Project ${projectId}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(`Program-project relationship not found for adding phase`);
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.addPhaseStatus(
        programId,
        projectId,
        phaseData
      );
      logger.info(`Phase added successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error adding phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update index for a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {string} indexType - Type of index to update
   * @param {string} examId - Exam ID
   * @param {number} score - Score value
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateIndex(id, indexType, examId, score) {
    try {
      logger.info(
        `Updating ${indexType} index for program-project ${id} with exam ${examId} and score ${score}`
      );

      // Validate input parameters
      if (!indexType || !["initialIndex", "finalIndex"].includes(indexType)) {
        logger.error(`Invalid index type: ${indexType}`);
        throw new InvalidIndexTypeError();
      }

      if (!examId || !examId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid examId: ${examId}`);
        throw new InvalidExamIdError();
      }

      if (typeof score !== "number" || score < 0 || score > 100) {
        logger.error(`Invalid score: ${score}`);
        throw new InvalidScoreError();
      }

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for update with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      const indexData = {
        examId,
        score,
      };

      const updated = await programProjectRepository.updateIndex(
        id,
        indexType,
        indexData
      );

      logger.info(
        `Program-project ${indexType} index updated successfully: ${updated._id}`
      );
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating program-project index: ${error.message}`);
      throw error;
    }
  }

  /**
   * Détermine la catégorie en fonction du score
   * @param {number} score - Le score à évaluer
   * @returns {string} La catégorie correspondante
   */
  determineCategory(score) {
    let left = 0;
    let right = Marginal_Category.length - 1;

    // Binary search to find the appropriate category
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (score < Marginal_Category[mid].threshold) {
        right = mid - 1; // recherche dans la moitié gauche
      } else {
        left = mid + 1; // recherche dans la moitié droite
      }
    }

    // if the score is less than the first threshold, return the first category
    if (right < 0) {
      return Marginal_Category[0].name;
    }

    // return the corresponding category
    return Marginal_Category[right].name;
  }

  /**
   * Gets all projects for a user with their confidence indices
   * Plus simple et directe, similaire à getExamsWithCategories
   *
   * @param {string} usagerId - The ID of the user
   * @returns {Promise<Array>} Array of projects with their indices
   */
  async getUserProjectsWithIndices(usagerId) {
    try {
      // Get all exams for the user
      const exams = await ExamRepository.findByUsagerId(usagerId);
      if (!exams || exams.length === 0) {
        return [];
      }

      // Filter exams without projectId
      const examsWithProject = exams.filter((exam) => exam.projectId);
      if (examsWithProject.length === 0) {
        logger.warn(`No exams with projectId found for user ${usagerId}`);
        return [];
      }

      // For each exam, get project details and confidence index category
      const examsWithDetails = await Promise.all(
        examsWithProject.map(async (exam) => {
          let project = null;

          try {
            // Get project details
            project = await ProjectService.getProjectById(exam.projectId);
            if (!project) {
              logger.warn(`Project not found for exam ${exam._id}`);
              return null;
            }
          } catch (error) {
            logger.warn(
              `Error fetching project for exam ${exam._id}: ${error.message}`
            );
            return null;
          }

          // Get confidence index and category
          let confidenceIndex = 0;
          let category = "Explorer"; // Default category

          try {
            const imprintScore = await ImprintService.getConfidenceIndex(
              exam._id
            );
            if (imprintScore && imprintScore.confidenceIndex) {
              confidenceIndex = imprintScore.confidenceIndex;

              // Get the first category from imprints (if available)
              const imprintKeys = Object.keys(imprintScore.imprintScores || {});
              if (imprintKeys.length > 0) {
                category = imprintScore.imprintScores[imprintKeys[0]].category;
              }
            }
          } catch (error) {
            logger.error(
              `Error getting confidence index for exam ${exam._id}:`,
              error
            );
            // En cas d'erreur, on garde les valeurs par défaut
            confidenceIndex = 0;
            category = "Explorer";
          }

          // Retourner uniquement les informations demandées
          return {
            date: exam.createdAt,
            description: project.description,
            score: confidenceIndex,
            category,
            status: exam.status,
          };
        })
      );

      // Filter out null results (projects not found)
      return examsWithDetails.filter((item) => item !== null);
    } catch (error) {
      logger.error(`Error in getExamsWithCategories: ${error.message}`);
    }
  }

  /**
   * Gets all programs associated with a user's projects
   *
   * @param {string} usagerId - The ID of the user
   * @param {string} projectId - Optional project ID to filter results
   * @returns {Promise<Array>} Array of programs with their associated project details
   */
  async getUserProjectPrograms(usagerId, projectId = null) {
    try {
      // Get projects for the user
      let projects = await ProjectService.getProjectsByUsagerId(usagerId);

      if (!projects || projects.length === 0) {
        logger.info(`No projects found for user ${usagerId}`);
        return [];
      }

      // If projectId is provided, filter to only that project
      if (projectId) {
        projects = projects.filter(
          (project) => project._id.toString() === projectId
        );

        if (projects.length === 0) {
          logger.info(`Project ${projectId} not found for user ${usagerId}`);
          return [];
        }
      }

      // Extract project IDs
      const projectIds = projects.map((project) => project._id.toString());

      // Get program-projects for these projects
      let allProgramProjects = [];

      for (const projectId of projectIds) {
        const programProjects = await programProjectRepository.findByProjectId(
          projectId
        );
        allProgramProjects = [...allProgramProjects, ...programProjects];
      }

      if (allProgramProjects.length === 0) {
        logger.info(
          `No program-project relationships found for user's projects`
        );
        return [];
      }

      // Group by program
      const programMap = new Map();

      for (const pp of allProgramProjects) {
        // Find matching project
        const project = projects.find(
          (p) => p._id.toString() === pp.projectId.toString()
        );

        if (!project) continue;

        if (!programMap.has(pp.programId.toString())) {
          try {
            const program = await ProgramService.getById(pp.programId);

            if (!program) {
              logger.warn(`Program not found for ID ${pp.programId}`);
              continue;
            }

            programMap.set(pp.programId.toString(), {
              program: {
                _id: program._id,
                name: program.name,
                acronym: program.acronym || "",
                aim: program.aim,
              },
              projects: [],
            });
          } catch (error) {
            logger.error(
              `Error fetching program ${pp.programId}: ${error.message}`
            );
            continue;
          }
        }

        // Add project details to this program
        const programData = programMap.get(pp.programId.toString());

        // Check if project is already added to avoid duplicates
        const existingProjectIndex = programData.projects.findIndex(
          (p) => p.project._id.toString() === project._id.toString()
        );

        if (existingProjectIndex === -1) {
          programData.projects.push({
            project: {
              _id: project._id,
              title: project.title,
              description: project.description,
            },
            initIndex: pp.initialIndex?.score || null,
            firstAuditedIndex: pp.auditedIndex?.score || null,
            lastAuditedIndex: pp.lastIndex?.score || null,
            lastModificationDate: pp.updatedAt,
          });
        }
      }

      // Convert map to array
      return Array.from(programMap.values());
    } catch (error) {
      logger.error(`Error in getUserProjectPrograms: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ProgramProjectService();
