const logger = require("../logger");
const mongoose = require("mongoose");
const csv = require("csv-parser");
const XLSX = require("xlsx");
const { Readable } = require("stream");
const { v4: uuidv4 } = require("uuid");

// Models
const User = require("../models/User");
const UserOrganisation = require("../models/UserOrganisation");
const Organization = require("../models/Organization");
const Project = require("../models/Project");
const CorporateProject = require("../models/CorporateProject");
const Participant = require("../models/Participant");
const ProgramProject = require("../models/ProgramProject");
const Program = require("../models/Program");
const ActivitySector = require("../models/ActivitySector");
const Currency = require("../models/Currency");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const Step = require("../models/Step");
const Phase = require("../models/Phase");
const ProgramStep = require("../models/ProgramStep");

// Services
const keycloakService = require("./keycloakService");
const emailService = require("./emailService");
const ProgramProjectStepService = require("./ProgramProjectStepService");

// Enums
const { ParticipantStatus, UserType } = require("../utils/enum");
const Roles = require("../config/role");

/**
 * BulkImportService
 * Handles bulk import of participants via CSV file
 * Flow: Create users, projects, corporate projects, participants, program projects
 * and transition to preselection step
 */
class BulkImportService {
  /**
   * Parse file buffer to array of objects (CSV or XLSX)
   * @param {Buffer} fileBuffer - File buffer
   * @param {string} filename - Original filename
   * @returns {Promise<Array>} - Parsed rows
   */
  async parseFile(fileBuffer, filename) {
    const extension = filename.toLowerCase().split(".").pop();

    if (extension === "xlsx" || extension === "xls") {
      return this.parseXLSX(fileBuffer);
    } else {
      return this.parseCSV(fileBuffer);
    }
  }

  /**
   * Parse CSV buffer to array of objects using csv-parser
   * @param {Buffer} csvBuffer - CSV file buffer
   * @returns {Promise<Array>} - Parsed rows
   */
  async parseCSV(csvBuffer) {
    return new Promise((resolve, reject) => {
      const results = [];
      const stream = Readable.from(csvBuffer.toString());

      stream
        .pipe(csv({ separator: ";" })) // Support semicolon separator for Excel
        .on("data", (data) => {
          // Normalize keys (remove BOM and trim)
          const normalizedData = {};
          Object.keys(data).forEach((key) => {
            const cleanKey = key.replace(/^\uFEFF/, "").trim();
            normalizedData[cleanKey] = data[key] ? data[key].trim() : "";
          });
          results.push(normalizedData);
        })
        .on("end", () => resolve(results))
        .on("error", (error) => reject(error));
    });
  }

  /**
   * Parse XLSX buffer to array of objects using xlsx
   * @param {Buffer} xlsxBuffer - XLSX file buffer
   * @returns {Promise<Array>} - Parsed rows
   */
  async parseXLSX(xlsxBuffer) {
    try {
      const workbook = XLSX.read(xlsxBuffer, { type: "buffer" });

      // Get first sheet
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Convert to JSON with header row
      const rows = XLSX.utils.sheet_to_json(sheet, {
        raw: false, // Convert all values to strings
        defval: "", // Default value for empty cells
      });

      // Normalize keys (trim whitespace)
      const normalizedRows = rows.map((row) => {
        const normalizedRow = {};
        Object.keys(row).forEach((key) => {
          const cleanKey = key.trim();
          normalizedRow[cleanKey] =
            typeof row[key] === "string"
              ? row[key].trim()
              : String(row[key] || "");
        });
        return normalizedRow;
      });

      logger.info(`Parsed XLSX file: ${normalizedRows.length} rows`);
      return normalizedRows;
    } catch (error) {
      logger.error(`Error parsing XLSX file: ${error.message}`);
      throw new Error(`Error reading Excel file: ${error.message}`);
    }
  }

  /**
   * Validate CSV structure
   * @param {Array} rows - Parsed CSV rows
   * @returns {Object} - Validation result with errors if any
   */
  validateCSVStructure(rows) {
    const requiredColumns = ["Email", "Nom", "Prenom", "Nom_Groupe", "EstChef"];
    const errors = [];

    if (!rows || rows.length === 0) {
      return { valid: false, errors: ["The file is empty"] };
    }

    const firstRow = rows[0];
    const missingColumns = requiredColumns.filter((col) => !(col in firstRow));

    if (missingColumns.length > 0) {
      errors.push(`Missing columns: ${missingColumns.join(", ")}`);
    }

    // Validate each row
    rows.forEach((row, index) => {
      if (!row.Email || !this.isValidEmail(row.Email)) {
        errors.push(`Row ${index + 2}: Invalid or missing email`);
      }
      if (!row.Nom_Groupe) {
        errors.push(`Row ${index + 2}: Missing Nom_Groupe`);
      }
      // Validate EstChef with flexible matching (case insensitive, trim spaces)
      const estChef = row.EstChef ? row.EstChef.trim().toLowerCase() : "";
      if (!estChef || !["oui", "non", "yes", "no"].includes(estChef)) {
        errors.push(
          `Row ${index + 2}: EstChef must be 'Oui' or 'Non' (current value: '${
            row.EstChef || "empty"
          }')`
        );
      }
    });

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean}
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Group rows by Nom_Groupe (project groups)
   * @param {Array} rows - CSV rows
   * @returns {Object} - Grouped rows by Nom_Groupe
   */
  groupByProject(rows) {
    const groups = {};

    rows.forEach((row) => {
      const groupName = row.Nom_Groupe;
      if (!groups[groupName]) {
        groups[groupName] = {
          name: groupName,
          members: [],
          leader: null,
        };
      }

      // Normalize EstChef value: remove spaces, convert to lowercase
      const estChefNormalized = row.EstChef ? row.EstChef.trim().toLowerCase() : "";
      const isLeader =
        estChefNormalized === "oui" || estChefNormalized === "yes";

      const member = {
        email: row.Email ? row.Email.toLowerCase() : "",
        nom: row.Nom || "",
        prenom: row.Prenom || "",
        isLeader: isLeader,
      };

      // Debug log
      logger.debug(
        `Member ${member.email}: EstChef='${row.EstChef}' (normalized='${estChefNormalized}') => isLeader=${isLeader}`
      );

      groups[groupName].members.push(member);

      if (member.isLeader) {
        groups[groupName].leader = member;
      }
    });

    return groups;
  }

  /**
   * Generate a temporary password
   * @returns {string}
   */
  generateTempPassword() {
    return `Xk${uuidv4().substring(0, 8)}${Math.random()
      .toString(10)
      .slice(-4)}!`;
  }

  /**
   * Get or create default activity sector
   * @returns {Promise<string>} - ActivitySector ID
   */
  async getDefaultActivitySector() {
    let activitySector = await ActivitySector.findOne();
    if (!activitySector) {
      // Create a default activity sector if none exists
      activitySector = await ActivitySector.create({
        ACTIVITY_SECTOR: {
          Title: {
            fr: "Non défini",
            en: "Not defined",
          },
          ACTIVITY: [
            {
              NAF: "00.00Z",
              activity: {
                fr: "Non défini",
                en: "Not defined",
              },
            },
          ],
        },
      });
    }
    return activitySector._id;
  }

  /**
   * Get or create default currency (XOF)
   * @returns {Promise<string>} - Currency ID
   */
  async getDefaultCurrency() {
    let currency = await Currency.findOne({ isoCode: "XOF" });
    if (!currency) {
      currency = await Currency.findOne(); // Get any currency
    }
    if (!currency) {
      currency = await Currency.create({
        name: "Franc CFA",
        isoCode: "XOF",
        USD_value: 0.0016,
        USD_value_date: new Date(),
      });
    }
    return currency._id;
  }

  /**
   * Find or create user with Keycloak account
   * @param {Object} memberData - Member data
   * @param {string} adminAccessToken - Keycloak admin token
   * @returns {Promise<Object>} - User and tempPassword
   */
  async findOrCreateUser(memberData, adminAccessToken) {
    const { email, nom, prenom } = memberData;

    if (!email) {
      throw new Error("Email is required for user creation");
    }

    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    let user = await User.findOne({ email: normalizedEmail });
    let tempPassword = null;
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      tempPassword = this.generateTempPassword();
      const fullName = `${prenom} ${nom}`.trim() || email.split("@")[0];

      // Create user in Keycloak
      try {
        // Check if user exists in Keycloak
        try {
          await keycloakService.findKeycloakUserByEmail(
            normalizedEmail,
            adminAccessToken
          );
          logger.info(`User already exists in Keycloak: ${normalizedEmail}`);
        } catch (notFoundError) {
          // User doesn't exist, create it with permanent password for bulk import
          // This allows users to login immediately with the credentials sent by email
          await keycloakService.createUserInKeycloak(
            normalizedEmail,
            tempPassword,
            adminAccessToken
          );
          logger.info(`Created Keycloak user: ${normalizedEmail}`);
        }

        // Get the Keycloak user
        const keycloakUser = await keycloakService.findKeycloakUserByEmail(
          normalizedEmail,
          adminAccessToken
        );

        // Create user in MongoDB
        user = new User({
          name: fullName,
          email: normalizedEmail,
          type: UserType.COMPANY,
          status: "Active",
          keycloakId: keycloakUser.id,
          isValided: true, // Auto-validated for bulk import
          alreadyLogin: false,
          role: [Roles.COMPANY_EMPLOYEE],
        });

        await user.save();
        logger.info(`Created MongoDB user: ${normalizedEmail}`);
      } catch (error) {
        logger.error(
          `Error creating user ${normalizedEmail}: ${error.message}`
        );
        throw error;
      }
    }

    return { user, tempPassword, isNewUser };
  }

  /**
   * Create organization for a project group
   * @param {string} groupName - Group/project name
   * @param {Object} leader - Leader member data
   * @returns {Promise<Object>} - Created organization
   */
  async createOrganization(groupName, leader) {
    const organization = new Organization({
      self_organization: true,
      legalName: groupName,
      commercialName: groupName,
      address: {},
      email: leader.email,
      phone: "",
      status: "Active",
    });

    await organization.save();
    logger.info(`Created organization: ${groupName}`);
    return organization;
  }

  /**
   * Create UserOrganisation link
   * @param {string} userId - User ID
   * @param {string} organizationId - Organization ID
   * @param {boolean} isLeader - Whether user is the leader
   * @returns {Promise<Object>} - Created UserOrganisation
   */
  async createUserOrganisation(userId, organizationId, isLeader = false) {
    const userOrg = new UserOrganisation({
      organisation_id: organizationId,
      user_id: userId,
      role: isLeader ? "admin" : "member",
      function: isLeader ? "Promoter" : "Member",
      status: "active",
    });

    await userOrg.save();
    return userOrg;
  }

  /**
   * Create a default project for a group
   * @param {string} groupName - Group name (used as project title)
   * @param {string} activitySectorId - Activity sector ID
   * @param {string} currencyId - Currency ID
   * @returns {Promise<Object>} - Created project
   */
  async createDefaultProject(groupName, activitySectorId, currencyId) {
    const project = new Project({
      title: groupName,
      activitySector: activitySectorId,
      description: `Project ${groupName} - To be completed`,
      location: {
        city: ["Not defined"],
        department: ["Not defined"],
        region: ["Not defined"],
        country: ["Not defined"],
        installationSites: ["Not defined"],
      },
      marketAvailability: {
        local: true,
        departmental: false,
        regional: false,
        national: false,
        international: false,
      },
      hasBusinessPlan: false,
      financingNeeds: 0,
      currency: currencyId,
    });

    await project.save();
    logger.info(`Created project: ${groupName}`);
    return project;
  }

  /**
   * Create CorporateProject link for a single member
   * Each member gets their own CorporateProject with isOwner based on EstChef
   * @param {string} userOrganisationId - UserOrganisation ID
   * @param {string} projectId - Project ID
   * @param {boolean} isOwner - true if EstChef = "Oui", false otherwise
   * @returns {Promise<Object>} - Created CorporateProject
   */
  async createCorporateProject(userOrganisationId, projectId, isOwner = false) {
    const corporateProject = new CorporateProject({
      userOrganisationId: [userOrganisationId],
      projectId: [projectId],
      isOwner: isOwner, // true for the leader (EstChef = Oui), false for members
    });

    await corporateProject.save();
    logger.info(
      `Created CorporateProject for userOrg ${userOrganisationId} with isOwner=${isOwner}`
    );
    return corporateProject;
  }

  /**
   * Create participant for the program
   * @param {string} email - Participant email
   * @param {string} programId - Program ID
   * @param {string} promoterName - Promoter name
   * @param {string} companyName - Company/Group name
   * @returns {Promise<Object>} - Created participant
   */
  async createParticipant(email, programId, promoterName, companyName) {
    if (!email) {
      throw new Error("Email is required for participant creation");
    }

    const normalizedEmail = email.toLowerCase();

    // Check if participant already exists
    const existingParticipant = await Participant.findOne({
      email: normalizedEmail,
      programId,
    });

    if (existingParticipant) {
      logger.info(`Participant already exists: ${email}`);
      return existingParticipant;
    }

    const participant = new Participant({
      email: normalizedEmail,
      programId,
      promoterName,
      companyName,
      status: ParticipantStatus.PRESELECTED, // PRESELECTED because the project goes to preselection step
      invitationSentAt: new Date(),
      registeredAt: new Date(),
      approvedAt: new Date(), // Approval date (application completed)
      preselectedAt: new Date(), // Preselection date
      eligibilityPercentage: 100, // Auto-approve for bulk import
    });

    await participant.save();
    logger.info(`Created participant: ${email} with status PRESELECTED`);
    return participant;
  }

  /**
   * Create ProgramProject link
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} - Created ProgramProject
   */
  async createProgramProject(programId, projectId) {
    // Check if already exists
    const existing = await ProgramProject.findOne({ programId, projectId });
    if (existing) {
      logger.info(`ProgramProject already exists for project ${projectId}`);
      return existing;
    }

    const programProject = new ProgramProject({
      programId,
      projectId,
      phases_status: [],
      formData: {},
    });

    await programProject.save();
    logger.info(`Created ProgramProject: ${programProject._id}`);
    return programProject;
  }

  /**
   * Transition project to pre-selection step
   * Candidature → completed
   * Pre-selected → pending_action (current step)
   * @param {string} programProjectId - ProgramProject ID
   * @param {string} programId - Program ID
   * @returns {Promise<void>}
   */
  async transitionToPreselection(programProjectId, programId) {
    try {
      logger.info(`Starting transition to preselection for project ${programProjectId}`);

      // Initialize steps for this project (won't duplicate if already exists)
      await ProgramProjectStepService.initializeStepsForProject(
        programProjectId,
        programId
      );

      // Find the identification phase - try multiple patterns
      let identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      // If not found, try simpler pattern
      if (!identificationPhase) {
        identificationPhase = await Phase.findOne({
          name: { $regex: /identification/i },
        });
      }

      if (!identificationPhase) {
        logger.error("Identification phase not found in database");
        // Log all phases to help debug
        const allPhases = await Phase.find({});
        logger.error(`Available phases: ${allPhases.map(p => p.name).join(", ")}`);
        return;
      }

      logger.info(`Found identification phase: ${identificationPhase.name}`);

      // Find relevant steps
      const candidatureStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /candidature|application/i },
      });

      const preselectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /pre.?selected|preselected|pré.?sélection/i },
      });

      if (!candidatureStep) {
        logger.warn(`Candidature step not found for phase ${identificationPhase.name}`);
      } else {
        logger.info(`Found candidature step: ${candidatureStep.name}`);
      }

      if (!preselectedStep) {
        logger.error(`Pre-selected step not found for phase ${identificationPhase.name}`);
        // Log all steps in this phase to help debug
        const allSteps = await Step.find({ phaseId: identificationPhase._id });
        logger.error(`Available steps in phase: ${allSteps.map(s => s.name).join(", ")}`);
      } else {
        logger.info(`Found preselected step: ${preselectedStep.name}`);
      }

      // 1. Mark candidature step as completed for this project
      if (candidatureStep) {
        logger.info(`Attempting to mark candidature step ${candidatureStep._id} as completed for project ${programProjectId}`);

        const existingCandidature = await ProgramProjectStep.findOne({
          programProjectId,
          stepId: candidatureStep._id,
        });

        logger.info(`Existing candidature step status: ${existingCandidature ? existingCandidature.status : 'not found'}`);

        // Force update to completed for bulk import
        const updatedCandidature = await ProgramProjectStep.findOneAndUpdate(
          {
            programProjectId,
            stepId: candidatureStep._id,
          },
          {
            $set: {
              status: "completed",
              completedAt: new Date(),
              metadata: {
                autoCompletedByBulkImport: true,
                importedAt: new Date(),
              },
            },
          },
          { upsert: true, new: true }
        );

        logger.info(
          `Successfully marked candidature step as completed for project ${programProjectId}. New status: ${updatedCandidature.status}`
        );
      }

      // 2. Mark pre-selected step as pending_action (current step for this project)
      if (preselectedStep) {
        logger.info(`Attempting to mark preselected step ${preselectedStep._id} as pending_action for project ${programProjectId}`);

        const existingPreselected = await ProgramProjectStep.findOne({
          programProjectId,
          stepId: preselectedStep._id,
        });

        logger.info(`Existing preselected step status: ${existingPreselected ? existingPreselected.status : 'not found'}`);

        // Force update to pending_action for bulk import (unless already completed)
        if (!existingPreselected || existingPreselected.status !== "completed") {
          const preselectedStepDoc = await ProgramProjectStep.findOneAndUpdate(
            {
              programProjectId,
              stepId: preselectedStep._id,
            },
            {
              $set: {
                status: "pending_action",
                metadata: {
                  arrivedFromBulkImport: true,
                  arrivedAt: new Date(),
                },
              },
            },
            { upsert: true, new: true }
          );

          // Apply status style
          if (preselectedStepDoc.getStatusStyle) {
            preselectedStepDoc.statusStyle = preselectedStepDoc.getStatusStyle();
            await preselectedStepDoc.save();
          }

          logger.info(
            `Successfully marked pre-selected step as pending_action for project ${programProjectId}. New status: ${preselectedStepDoc.status}`
          );
        } else {
          logger.info(
            `Pre-selected step already completed for project ${programProjectId}, skipping`
          );
        }
      } else {
        logger.error(`Cannot transition to preselection: preselectedStep not found for project ${programProjectId}`);
      }

      logger.info(`Transition to preselection completed for project ${programProjectId}`);
    } catch (error) {
      logger.error(`Error transitioning to preselection: ${error.message}`, {
        stack: error.stack,
        programProjectId,
        programId
      });
      throw error; // Re-throw to allow proper error handling
    }
  }

  /**
   * Update ProgramStep status for the program itself
   * Sets candidature as "completed" and pre-selected as "in progress"
   * Only updates if not already in the target state (to protect multiple imports)
   * @param {string} programId - Program ID
   * @returns {Promise<void>}
   */
  async updateProgramStepStatus(programId) {
    try {
      logger.info(`Updating ProgramStep status for program ${programId}`);

      // Find the identification phase - try multiple patterns
      let identificationPhase = await Phase.findOne({
        name: { $regex: /identification.*beneficiaries/i },
      });

      if (!identificationPhase) {
        identificationPhase = await Phase.findOne({
          name: { $regex: /identification/i },
        });
      }

      if (!identificationPhase) {
        logger.error("Identification phase not found for program step update");
        const allPhases = await Phase.find({});
        logger.error(`Available phases: ${allPhases.map(p => p.name).join(", ")}`);
        return;
      }

      logger.info(`Found identification phase: ${identificationPhase.name}`);

      // Find steps
      const candidatureStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /candidature|application/i },
      });

      const preselectedStep = await Step.findOne({
        phaseId: identificationPhase._id,
        name: { $regex: /pre.?selected|preselected|pré.?sélection/i },
      });

      if (!candidatureStep) {
        logger.warn(`Candidature step not found in phase ${identificationPhase.name}`);
      } else {
        logger.info(`Found candidature step: ${candidatureStep.name}`);
      }

      if (!preselectedStep) {
        logger.error(`Pre-selected step not found in phase ${identificationPhase.name}`);
        const allSteps = await Step.find({ phaseId: identificationPhase._id });
        logger.error(`Available steps: ${allSteps.map(s => s.name).join(", ")}`);
      } else {
        logger.info(`Found pre-selected step: ${preselectedStep.name}`);
      }

      // 1. Update ProgramStep for candidature to "completed"
      if (candidatureStep) {
        const candidatureProgramStep = await ProgramStep.findOne({
          programId,
          step: candidatureStep._id,
        });

        if (candidatureProgramStep) {
          logger.info(
            `Current candidature ProgramStep status: ${candidatureProgramStep.statut}`
          );

          // Force update to completed for bulk import
          await ProgramStep.findByIdAndUpdate(candidatureProgramStep._id, {
            statut: "completed",
          });
          logger.info(
            `Successfully updated ProgramStep candidature to completed for program ${programId}`
          );
        } else {
          logger.warn(
            `No ProgramStep found for candidature step in program ${programId}`
          );
        }
      }

      // 2. Update ProgramStep for pre-selected to "in progress"
      if (preselectedStep) {
        const preselectedProgramStep = await ProgramStep.findOne({
          programId,
          step: preselectedStep._id,
        });

        if (preselectedProgramStep) {
          logger.info(
            `Current pre-selected ProgramStep status: ${preselectedProgramStep.statut}`
          );

          // Force update to in progress (unless already completed)
          if (preselectedProgramStep.statut !== "completed") {
            await ProgramStep.findByIdAndUpdate(preselectedProgramStep._id, {
              statut: "in progress",
            });
            logger.info(
              `Successfully updated ProgramStep pre-selected to in progress for program ${programId}`
            );
          } else {
            logger.info(
              `Pre-selected ProgramStep already completed for program ${programId}, skipping`
            );
          }
        } else {
          logger.warn(
            `No ProgramStep found for pre-selected step in program ${programId}`
          );
        }
      }

      logger.info(`Finished updating ProgramStep status for program ${programId}`);
    } catch (error) {
      logger.error(`Error updating program step status: ${error.message}`, {
        stack: error.stack,
        programId
      });
      // Don't throw, continue with other operations
    }
  }

  /**
   * Send bulk import invitation email
   * @param {Object} emailData - Email data
   * @returns {Promise<void>}
   */
  async sendBulkImportInvitationEmail(emailData) {
    try {
      await emailService.sendBulkImportInvitationEmail({
        email: emailData.email,
        programName: emailData.programName,
        signupUrl: emailData.signupUrl,
        code: emailData.code,
        tempPassword: emailData.tempPassword,
        isNewUser: emailData.isNewUser,
        userName: emailData.userName,
        projectName: emailData.projectName,
        isLeader: emailData.isLeader,
      });
      logger.info(`Sent bulk import invitation email to ${emailData.email}`);
    } catch (error) {
      logger.error(
        `Failed to send email to ${emailData.email}: ${error.message}`
      );
    }
  }

  /**
   * Main bulk import function
   * @param {Buffer} fileBuffer - File buffer (CSV or XLSX)
   * @param {string} filename - Original filename
   * @param {string} programId - Program ID
   * @param {string} organizationId - Organization ID of the program provider (optional)
   * @returns {Promise<Object>} - Import results
   */
  async bulkImport(fileBuffer, filename, programId, organizationId = null) {
    const results = {
      success: true,
      totalProcessed: 0,
      groupsCreated: 0,
      usersCreated: 0,
      projectsCreated: 0,
      participantsCreated: 0,
      errors: [],
      details: [],
    };

    let adminAccessToken = null;

    try {
      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new Error("Program not found");
      }

      // Parse file (CSV or XLSX)
      const rows = await this.parseFile(fileBuffer, filename);
      results.totalProcessed = rows.length;

      // Validate CSV structure
      const validation = this.validateCSVStructure(rows);
      if (!validation.valid) {
        results.success = false;
        results.errors = validation.errors;
        return results;
      }

      // Group by project
      const groups = this.groupByProject(rows);
      logger.info(`Processing ${Object.keys(groups).length} groups`);

      // Get defaults
      const defaultActivitySector = await this.getDefaultActivitySector();
      const defaultCurrency = await this.getDefaultCurrency();

      // Get Keycloak admin token
      adminAccessToken = await keycloakService.getAdminAccessToken();

      // Process each group
      for (const [groupName, group] of Object.entries(groups)) {
        try {
          logger.info(`Processing group: ${groupName}`);

          // Ensure we have a leader
          if (!group.leader) {
            // Assign first member as leader
            group.leader = group.members[0];
            group.leader.isLeader = true;
            logger.warn(
              `No leader defined for ${groupName}, using first member`
            );
          }

          // Create organization for the group
          const organization = await this.createOrganization(
            groupName,
            group.leader
          );

          // Create project first (Nom_Groupe = project title)
          const project = await this.createDefaultProject(
            groupName,
            defaultActivitySector,
            defaultCurrency
          );
          results.projectsCreated++;

          // Create users, user organisations, and corporate projects
          const emailsToNotify = [];

          for (const member of group.members) {
            try {
              // Create/find user
              const { user, tempPassword, isNewUser } =
                await this.findOrCreateUser(member, adminAccessToken);

              if (isNewUser) {
                results.usersCreated++;
              }

              // Create UserOrganisation link
              const userOrg = await this.createUserOrganisation(
                user._id,
                organization._id,
                member.isLeader
              );

              // Create CorporateProject for each member
              // isOwner = true if EstChef = "Oui", false otherwise
              await this.createCorporateProject(
                userOrg._id,
                project._id,
                member.isLeader // isOwner: true for leader (EstChef = Oui)
              );

              // Prepare email notification
              emailsToNotify.push({
                email: member.email,
                userName: `${member.prenom} ${member.nom}`.trim(),
                tempPassword,
                isNewUser,
                isLeader: member.isLeader,
              });
            } catch (memberError) {
              logger.error(
                `Error processing member ${member.email}: ${memberError.message}`
              );
              results.errors.push(
                `Member error ${member.email}: ${memberError.message}`
              );
            }
          }

          // Create participant (for the leader)
          const participant = await this.createParticipant(
            group.leader.email,
            programId,
            `${group.leader.prenom} ${group.leader.nom}`.trim(),
            groupName
          );
          results.participantsCreated++;

          // Create ProgramProject
          const programProject = await this.createProgramProject(
            programId,
            project._id
          );

          // Transition project to pre-selection step (application completed)
          await this.transitionToPreselection(programProject._id, programId);

          results.groupsCreated++;

          // Send invitation emails
          // Use SIGNIN URL to redirect users to the login page
          const signupUrl = process.env.SIGNIN || "http://185.98.139.202:4200/sign-in";

          for (const emailData of emailsToNotify) {
            await this.sendBulkImportInvitationEmail({
              ...emailData,
              programName: program.name,
              signupUrl,
              code: participant.code,
              projectName: groupName,
            });
          }

          results.details.push({
            groupName,
            projectId: project._id.toString(),
            organizationId: organization._id.toString(),
            participantId: participant._id.toString(),
            programProjectId: programProject._id.toString(),
            membersCount: group.members.length,
            leaderEmail: group.leader.email,
          });

          logger.info(`Successfully processed group: ${groupName}`);
        } catch (groupError) {
          logger.error(
            `Error processing group ${groupName}: ${groupError.message}`
          );
          results.errors.push(
            `Group error ${groupName}: ${groupError.message}`
          );
        }
      }

      if (results.errors.length > 0) {
        results.success = results.errors.length < Object.keys(groups).length;
      }

      // Update ProgramStep status for the program itself (once after all groups)
      // This puts the program in pre-selection phase
      if (results.groupsCreated > 0) {
        await this.updateProgramStepStatus(programId);
        
        // Also update Program status to "In progress" if not already
        // This ensures the middleware won't regress the step statuses
        const updatedProgram = await Program.findById(programId);
        if (updatedProgram && updatedProgram.status !== "In progress" && updatedProgram.status !== "Finished" && updatedProgram.status !== "Closed") {
          await Program.findByIdAndUpdate(programId, { status: "In progress" });
          logger.info(`Updated program ${programId} status to "In progress" for bulk import workflow`);
        }
        
        logger.info(`Updated program ${programId} to pre-selection phase`);
      }

      logger.info(
        `Bulk import completed: ${results.groupsCreated} groups, ${results.usersCreated} users, ${results.projectsCreated} projects`
      );
      return results;
    } catch (error) {
      logger.error(`Bulk import failed: ${error.message}`);
      results.success = false;
      results.errors.push(error.message);
      return results;
    }
  }

  /**
   * Get import template structure (for documentation/validation)
   * @returns {Object} - Template structure
   */
  getTemplateStructure() {
    return {
      columns: [
        {
          name: "Email",
          required: true,
          description: "User email",
        },
        { name: "Nom", required: false, description: "Last name" },
        { name: "Prenom", required: false, description: "First name" },
        {
          name: "Nom_Groupe",
          required: true,
          description: "Group/project name",
        },
        {
          name: "EstChef",
          required: true,
          description: "Yes or No - Project leader",
        },
      ],
      example: [
        {
          Email: "example.email@domain.com",
          Nom: "LastName",
          Prenom: "FirstName",
          Nom_Groupe: "Group X",
          EstChef: "Oui",
        },
        {
          Email: "example.email2@domain.com",
          Nom: "LastName",
          Prenom: "FirstName",
          Nom_Groupe: "Group X",
          EstChef: "Non",
        },
      ],
    };
  }
}

module.exports = new BulkImportService();
