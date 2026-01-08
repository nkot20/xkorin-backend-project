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
const Exam = require("../models/Exam");

// Services
const keycloakService = require("./keycloakService");
const emailService = require("./emailService");
const ProgramProjectStepService = require("./ProgramProjectStepService");

// Enums
const { ParticipantStatus, UserType } = require("../utils/enum");
const Roles = require("../config/role");

// Configuration for parallel processing
const BATCH_SIZE = 5; // Number of groups processed in parallel
const EMAIL_BATCH_SIZE = 10; // Number of emails sent in parallel

/**
 * Optimized BulkImportService
 * High-performance version with parallel processing and batch operations
 */
class BulkImportServiceOptimized {
  constructor() {
    // Cache for reference data (avoid repeated queries)
    this._cache = {
      defaultActivitySector: null,
      defaultCurrency: null,
      identificationPhase: null,
      candidatureStep: null,
      preselectedStep: null,
    };
  }

  /**
   * Clear the cache
   */
  clearCache() {
    this._cache = {
      defaultActivitySector: null,
      defaultCurrency: null,
      identificationPhase: null,
      candidatureStep: null,
      preselectedStep: null,
    };
  }

  /**
   * Parse file buffer to array of objects (CSV or XLSX)
   */
  async parseFile(fileBuffer, filename) {
    const extension = filename.toLowerCase().split(".").pop();
    if (extension === "xlsx" || extension === "xls") {
      return this.parseXLSX(fileBuffer);
    }
    return this.parseCSV(fileBuffer);
  }

  /**
   * Parse CSV buffer - Optimized version
   */
  async parseCSV(csvBuffer) {
    return new Promise((resolve, reject) => {
      const results = [];
      const stream = Readable.from(csvBuffer.toString());

      stream
        .pipe(csv({ separator: ";" }))
        .on("data", (data) => {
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
   * Parse XLSX buffer
   */
  async parseXLSX(xlsxBuffer) {
    const workbook = XLSX.read(xlsxBuffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, { raw: false, defval: "" });

    return rows.map((row) => {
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
  }

  /**
   * Validate CSV structure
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

    rows.forEach((row, index) => {
      if (!row.Email || !this.isValidEmail(row.Email)) {
        errors.push(`Row ${index + 2}: Invalid or missing email`);
      }
      if (!row.Nom_Groupe) {
        errors.push(`Row ${index + 2}: Missing Nom_Groupe`);
      }
      const estChef = row.EstChef ? row.EstChef.trim().toLowerCase() : "";
      if (!estChef || !["oui", "non", "yes", "no"].includes(estChef)) {
        errors.push(
          `Row ${index + 2}: EstChef must be 'Oui' or 'Non' (current value: '${row.EstChef || "empty"
          }')`
        );
      }
    });

    return { valid: errors.length === 0, errors };
  }

  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Group rows by Nom_Groupe
   */
  groupByProject(rows) {
    const groups = {};

    rows.forEach((row) => {
      const groupName = row.Nom_Groupe;
      if (!groups[groupName]) {
        groups[groupName] = { name: groupName, members: [], leader: null };
      }

      const estChefNormalized = row.EstChef
        ? row.EstChef.trim().toLowerCase()
        : "";
      const isLeader =
        estChefNormalized === "oui" || estChefNormalized === "yes";

      const member = {
        email: row.Email ? row.Email.toLowerCase() : "",
        nom: row.Nom || "",
        prenom: row.Prenom || "",
        isLeader,
      };

      groups[groupName].members.push(member);
      if (member.isLeader) {
        groups[groupName].leader = member;
      }
    });

    return groups;
  }

  generateTempPassword() {
    return `Xk${uuidv4().substring(0, 8)}${Math.random()
      .toString(10)
      .slice(-4)}!`;
  }

  // =====================================================
  // CACHE METHODS - Single data loading
  // =====================================================

  /**
   * Pre-load all reference data in one go
   */
  async preloadReferenceData(programId) {
    const startTime = Date.now();

    // Load all reference data in parallel
    const [activitySector, currency, identificationPhase] = await Promise.all([
      this.getDefaultActivitySector(),
      this.getDefaultCurrency(),
      this.findIdentificationPhase(),
    ]);

    this._cache.defaultActivitySector = activitySector;
    this._cache.defaultCurrency = currency;
    this._cache.identificationPhase = identificationPhase;

    // Load steps if phase exists
    if (identificationPhase) {
      const [candidatureStep, preselectedStep] = await Promise.all([
        Step.findOne({
          phaseId: identificationPhase._id,
          name: { $regex: /candidature|application/i },
        }),
        Step.findOne({
          phaseId: identificationPhase._id,
          name: { $regex: /pre.?selected|preselected|pré.?sélection/i },
        }),
      ]);

      this._cache.candidatureStep = candidatureStep;
      this._cache.preselectedStep = preselectedStep;
    }

    logger.info(`Reference data preloaded in ${Date.now() - startTime}ms`);
  }

  async findIdentificationPhase() {
    let phase = await Phase.findOne({
      name: { $regex: /identification.*beneficiaries/i },
    });
    if (!phase) {
      phase = await Phase.findOne({ name: { $regex: /identification/i } });
    }
    return phase;
  }

  async getDefaultActivitySector() {
    if (this._cache.defaultActivitySector) {
      return this._cache.defaultActivitySector;
    }

    let activitySector = await ActivitySector.findOne();
    if (!activitySector) {
      activitySector = await ActivitySector.create({
        ACTIVITY_SECTOR: {
          Title: { fr: "Non défini", en: "Not defined" },
          ACTIVITY: [
            {
              NAF: "00.00Z",
              activity: { fr: "Non défini", en: "Not defined" },
            },
          ],
        },
      });
    }
    return activitySector._id;
  }

  async getDefaultCurrency() {
    if (this._cache.defaultCurrency) {
      return this._cache.defaultCurrency;
    }

    let currency = await Currency.findOne({ isoCode: "XOF" });
    if (!currency) {
      currency = await Currency.findOne();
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

  // =====================================================
  // OPTIMIZATION: Pre-load existing users
  // =====================================================

  /**
   * Load all existing users in a single query
   */
  async preloadExistingUsers(emails) {
    const normalizedEmails = emails.map((e) => e.toLowerCase());
    const existingUsers = await User.find({
      email: { $in: normalizedEmails },
    }).lean();

    // Create a map for O(1) access
    const userMap = new Map();
    existingUsers.forEach((user) => {
      userMap.set(user.email.toLowerCase(), user);
    });

    return userMap;
  }

  /**
   * Load all existing participants in a single query
   */
  async preloadExistingParticipants(emails, programId) {
    const normalizedEmails = emails.map((e) => e.toLowerCase());
    const existingParticipants = await Participant.find({
      email: { $in: normalizedEmails },
      programId,
    }).lean();

    const participantMap = new Map();
    existingParticipants.forEach((p) => {
      participantMap.set(p.email.toLowerCase(), p);
    });

    return participantMap;
  }

  // =====================================================
  // PARALLEL GROUP PROCESSING
  // =====================================================

  /**
   * Process a batch of groups in parallel
   */
  async processGroupsBatch(
    groups,
    adminAccessToken,
    programId,
    program,
    existingUsersMap
  ) {
    return Promise.all(
      groups.map((group) =>
        this.processGroup(
          group,
          adminAccessToken,
          programId,
          program,
          existingUsersMap
        )
      )
    );
  }

  /**
   * Process a complete group
   */
  async processGroup(
    group,
    adminAccessToken,
    programId,
    program,
    existingUsersMap
  ) {
    const groupResult = {
      groupName: group.name,
      success: true,
      usersCreated: 0,
      errors: [],
      emailsToSend: [],
      projectId: null,
      organizationId: null,
      participantId: null,
      programProjectId: null,
    };

    try {
      // Ensure a leader exists
      if (!group.leader) {
        group.leader = group.members[0];
        group.leader.isLeader = true;
      }

      // Create organization and project in parallel
      const [organization, project] = await Promise.all([
        this.createOrganization(group.name, group.leader),
        this.createDefaultProject(
          group.name,
          this._cache.defaultActivitySector,
          this._cache.defaultCurrency
        ),
      ]);

      groupResult.projectId = project._id.toString();
      groupResult.organizationId = organization._id.toString();

      // Process all members in parallel
      const memberResults = await Promise.all(
        group.members.map((member) =>
          this.processMember(
            member,
            organization._id,
            project._id,
            adminAccessToken,
            existingUsersMap
          )
        )
      );

      // Compile member results
      memberResults.forEach((result) => {
        if (result.isNewUser) groupResult.usersCreated++;
        if (result.error) groupResult.errors.push(result.error);
        if (result.emailData) groupResult.emailsToSend.push(result.emailData);
      });

      // Find the leader's CorporateProject to create the parent exam
      let parentExam = null;
      const leaderUser = await User.findOne({ email: group.leader.email.toLowerCase() });
      if (leaderUser) {
        const leaderUserOrg = await UserOrganisation.findOne({
          user_id: leaderUser._id,
          organisation_id: organization._id,
        });

        if (leaderUserOrg) {
          const leaderCorporateProject = await CorporateProject.findOne({
            userOrganisationId: leaderUserOrg._id,
            projectId: project._id,
            isOwner: true,
          });

          if (leaderCorporateProject) {
            // Create parent exam for this project
            parentExam = await Exam.create({
              corporateProjectId: leaderCorporateProject._id,
              userOrganisationId: leaderUserOrg._id,
              projectId: project._id,
              parentExamId: null, // This is a parent exam
              status: "todo",
            });

            logger.info(
              `Parent exam created for project ${project._id} with corporateProject ${leaderCorporateProject._id}`
            );
          } else {
            logger.warn(
              `Leader CorporateProject not found for project ${project._id}`
            );
          }
        } else {
          logger.warn(
            `Leader UserOrganisation not found for project ${project._id}`
          );
        }
      } else {
        logger.warn(`Leader user not found for project ${project._id}`);
      }

      // Create participant and ProgramProject in parallel
      const [participant, programProject] = await Promise.all([
        this.createParticipant(
          group.leader.email,
          programId,
          `${group.leader.prenom} ${group.leader.nom}`.trim(),
          group.name
        ),
        this.createProgramProject(programId, project._id, parentExam?._id),
      ]);

      groupResult.participantId = participant._id.toString();
      groupResult.programProjectId = programProject._id.toString();

      // Transition to preselection (synchronously to ensure it completes)
      try {
        await this.transitionToPreselection(programProject._id, programId);
        logger.info(
          `Successfully transitioned project ${programProject._id} to preselection`
        );
      } catch (err) {
        logger.error(
          `Error transitioning to preselection for project ${programProject._id}: ${err.message}`
        );
        groupResult.errors.push(
          `Failed to transition project to preselection: ${err.message}`
        );
      }

      // Prepare email data for batch sending later
      const signupUrl =
        process.env.SIGNIN || "http://185.98.139.202:4200/sign-in";
      groupResult.emailsToSend = groupResult.emailsToSend.map((emailData) => ({
        ...emailData,
        programName: program.name,
        signupUrl,
        code: participant.code,
        projectName: group.name,
      }));
    } catch (error) {
      groupResult.success = false;
      groupResult.errors.push(`Group error: ${error.message}`);
      logger.error(`Error processing group ${group.name}: ${error.message}`);
    }

    return groupResult;
  }

  /**
   * Process an individual member
   */
  async processMember(
    member,
    organizationId,
    projectId,
    adminAccessToken,
    existingUsersMap
  ) {
    const result = {
      email: member.email,
      isNewUser: false,
      error: null,
      emailData: null,
    };

    try {
      // Check in cache/map if user already exists
      let user = existingUsersMap.get(member.email.toLowerCase());
      let tempPassword = null;

      if (!user) {
        // Create the user
        const createResult = await this.findOrCreateUser(
          member,
          adminAccessToken
        );
        user = createResult.user;
        tempPassword = createResult.tempPassword;
        result.isNewUser = createResult.isNewUser;

        // Add to cache for next iterations
        existingUsersMap.set(member.email.toLowerCase(), user);
      }

      // Create UserOrganisation and CorporateProject in parallel
      const userOrg = await this.createUserOrganisation(
        user._id,
        organizationId,
        member.isLeader
      );
      await this.createCorporateProject(
        userOrg._id,
        projectId,
        member.isLeader
      );

      result.emailData = {
        email: member.email,
        userName: `${member.prenom} ${member.nom}`.trim(),
        tempPassword,
        isNewUser: result.isNewUser,
        isLeader: member.isLeader,
      };
    } catch (error) {
      result.error = `Member error ${member.email}: ${error.message}`;
      logger.error(result.error);
    }

    return result;
  }

  // =====================================================
  // CREATION METHODS (unchanged but optimized)
  // =====================================================

  async findOrCreateUser(memberData, adminAccessToken) {
    const { email, nom, prenom } = memberData;
    if (!email) throw new Error("Email is required for user creation");

    const normalizedEmail = email.toLowerCase();
    let user = await User.findOne({ email: normalizedEmail });
    let tempPassword = null;
    let isNewUser = false;

    if (!user) {
      isNewUser = true;
      tempPassword = this.generateTempPassword();
      const fullName = `${prenom} ${nom}`.trim() || email.split("@")[0];

      try {
        // Check/create in Keycloak
        try {
          await keycloakService.findKeycloakUserByEmail(
            normalizedEmail,
            adminAccessToken
          );
        } catch (notFoundError) {
          await keycloakService.createUserInKeycloak(
            normalizedEmail,
            tempPassword,
            adminAccessToken
          );
        }

        const keycloakUser = await keycloakService.findKeycloakUserByEmail(
          normalizedEmail,
          adminAccessToken
        );

        user = await User.create({
          name: fullName,
          email: normalizedEmail,
          type: UserType.COMPANY,
          status: "Active",
          keycloakId: keycloakUser.id,
          isValided: true,
          alreadyLogin: false,
          role: [Roles.COMPANY_EMPLOYEE],
        });
      } catch (error) {
        logger.error(
          `Error creating user ${normalizedEmail}: ${error.message}`
        );
        throw error;
      }
    }

    return { user, tempPassword, isNewUser };
  }

  async createOrganization(groupName, leader) {
    return Organization.create({
      self_organization: true,
      legalName: groupName,
      commercialName: groupName,
      address: {},
      email: leader.email,
      phone: "",
      status: "Active",
    });
  }

  async createUserOrganisation(userId, organizationId, isLeader = false) {
    // Vérifier si une relation UserOrganisation existe déjà
    const existing = await UserOrganisation.findOne({
      organisation_id: organizationId,
      user_id: userId,
    });

    if (existing) {
      // Mettre à jour le rôle si nécessaire (le leader doit avoir le rôle admin)
      if (isLeader && existing.role !== "admin") {
        existing.role = "admin";
        existing.function = "Promoter";
        await existing.save();
      }
      return existing;
    }

    return UserOrganisation.create({
      organisation_id: organizationId,
      user_id: userId,
      role: isLeader ? "admin" : "member",
      function: isLeader ? "Promoter" : "Member",
      status: "active",
    });
  }

  async createDefaultProject(groupName, activitySectorId, currencyId) {
    return Project.create({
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
  }

  async createCorporateProject(userOrganisationId, projectId, isOwner = false) {
    // Chercher un CorporateProject existant pour ce projet
    const existingByProject = await CorporateProject.findOne({
      projectId: { $in: [projectId] },
    });

    if (existingByProject) {
      // Vérifier si ce userOrganisationId est déjà dans le tableau
      const userOrgExists = existingByProject.userOrganisationId.some(
        (id) => id.toString() === userOrganisationId.toString()
      );

      if (!userOrgExists) {
        // Ajouter le nouveau userOrganisationId au tableau
        existingByProject.userOrganisationId.push(userOrganisationId);

        // Mettre à jour isOwner si le nouveau membre est owner
        if (isOwner) {
          existingByProject.isOwner = true;
        }

        await existingByProject.save();
      }
      return existingByProject;
    }

    // Chercher un CorporateProject existant pour ce userOrganisationId
    const existingByUser = await CorporateProject.findOne({
      userOrganisationId: { $in: [userOrganisationId] },
    });

    if (existingByUser) {
      // Vérifier si ce projectId est déjà dans le tableau
      const projectExists = existingByUser.projectId.some(
        (id) => id.toString() === projectId.toString()
      );

      if (!projectExists) {
        // Ajouter le nouveau projectId au tableau
        existingByUser.projectId.push(projectId);

        // Ne pas écraser isOwner s'il est déjà true
        if (isOwner && !existingByUser.isOwner) {
          existingByUser.isOwner = true;
        }

        await existingByUser.save();
      }
      return existingByUser;
    }

    // Créer un nouveau CorporateProject
    return CorporateProject.create({
      userOrganisationId: [userOrganisationId],
      projectId: [projectId],
      isOwner,
    });
  }

  async createParticipant(email, programId, promoterName, companyName) {
    if (!email) throw new Error("Email is required for participant creation");

    const normalizedEmail = email.toLowerCase();
    const existingParticipant = await Participant.findOne({
      email: normalizedEmail,
      programId,
    });

    if (existingParticipant) return existingParticipant;

    return Participant.create({
      email: normalizedEmail,
      programId,
      promoterName,
      companyName,
      status: ParticipantStatus.PRESELECTED,
      invitationSentAt: new Date(),
      registeredAt: new Date(),
      approvedAt: new Date(),
      preselectedAt: new Date(),
      eligibilityPercentage: 100,
    });
  }

  async createProgramProject(programId, projectId, parentExamId = null) {
    const existing = await ProgramProject.findOne({ programId, projectId });
    if (existing) {
      // If exam parent exists and initialIndex is not set, update it
      if (parentExamId && !existing.initialIndex) {
        existing.initialIndex = {
          examId: parentExamId,
          score: 0,
        };
        await existing.save();
        logger.info(
          `Updated existing ProgramProject ${existing._id} with parent exam ${parentExamId}`
        );
      }
      return existing;
    }

    const programProjectData = {
      programId,
      projectId,
      phases_status: [],
      formData: {},
    };

    // If parent exam is provided, set it as initialIndex
    if (parentExamId) {
      programProjectData.initialIndex = {
        examId: parentExamId,
        score: 0,
      };
    }

    const newProgramProject = await ProgramProject.create(programProjectData);

    if (parentExamId) {
      logger.info(
        `Created ProgramProject ${newProgramProject._id} with parent exam ${parentExamId}`
      );
    }

    return newProgramProject;
  }

  // =====================================================
  // TRANSITIONS (background)
  // =====================================================

  async transitionToPreselection(programProjectId, programId) {
    try {
      logger.info(
        `Starting transition to preselection for project ${programProjectId}`
      );

      // Initialize steps first
      const initializedSteps =
        await ProgramProjectStepService.initializeStepsForProject(
          programProjectId,
          programId
        );

      logger.info(
        `Initialized ${initializedSteps?.length || 0
        } steps for project ${programProjectId}`
      );

      const { candidatureStep, preselectedStep } = this._cache;

      if (!candidatureStep) {
        logger.warn(
          `No candidature step found in cache for program ${programId}`
        );
      }

      if (!preselectedStep) {
        logger.warn(
          `No preselected step found in cache for program ${programId}`
        );
      }

      // Complete the candidature step
      if (candidatureStep) {
        const candidatureUpdate = await ProgramProjectStep.findOneAndUpdate(
          { programProjectId, stepId: candidatureStep._id },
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
          `Updated candidature step for project ${programProjectId}: ${candidatureUpdate?.status}`
        );
      }

      // Activate the preselection step
      if (preselectedStep) {
        const existing = await ProgramProjectStep.findOne({
          programProjectId,
          stepId: preselectedStep._id,
        });

        logger.info(
          `Existing preselection step status: ${existing?.status || "not found"
          }`
        );

        if (!existing || existing.status !== "completed") {
          const preselectionUpdate = await ProgramProjectStep.findOneAndUpdate(
            { programProjectId, stepId: preselectedStep._id },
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

          logger.info(
            `Updated preselection step for project ${programProjectId}: ${preselectionUpdate?.status}`
          );
        }
      }

      // Also update the program step status
      await this.updateProgramStepStatus(programId);

      logger.info(
        `Successfully completed transition to preselection for project ${programProjectId}`
      );
    } catch (error) {
      logger.error(
        `Error transitioning to preselection for project ${programProjectId}: ${error.message}`,
        { stack: error.stack }
      );
      throw error; // Re-throw to allow proper error handling
    }
  }

  async updateProgramStepStatus(programId) {
    try {
      // Convert programId to ObjectId if it's a string
      const programObjectId =
        typeof programId === "string"
          ? new mongoose.Types.ObjectId(programId)
          : programId;

      logger.info(`Updating ProgramStep status for program ${programObjectId}`);

      // First, check if ProgramSteps exist for this program
      let allProgramSteps = await ProgramStep.find({
        programId: programObjectId,
      }).populate("step");

      logger.info(
        `Total ProgramSteps found for program ${programObjectId}: ${allProgramSteps.length}`
      );

      // Log all existing ProgramSteps with their step names and current status
      allProgramSteps.forEach((ps) => {
        logger.info(
          `  - ProgramStep: ${ps.step?.name || "Unknown"} (stepId: ${ps.step?._id}) -> status: ${ps.statut}`
        );
      });

      // If no ProgramSteps exist, create them automatically
      if (allProgramSteps.length === 0) {
        logger.info(
          `No ProgramSteps found for program ${programObjectId}. Creating them now...`
        );
        await this.createProgramStepsForBulkImport(programObjectId);
        allProgramSteps = await ProgramStep.find({
          programId: programObjectId,
        }).populate("step");
        logger.info(
          `Created ${allProgramSteps.length} ProgramSteps for program ${programObjectId}`
        );
      }

      // Find Candidature and Pre-selected steps directly from ProgramSteps
      // This is more reliable than using the cache
      const candidatureProgramStep = allProgramSteps.find((ps) => {
        const stepName = ps.step?.name?.toLowerCase() || "";
        return stepName.includes("candidature") || stepName.includes("application");
      });

      const preselectedProgramStep = allProgramSteps.find((ps) => {
        const stepName = ps.step?.name?.toLowerCase() || "";
        return (
          stepName.includes("pre-selected") ||
          stepName.includes("preselected") ||
          stepName.includes("pré-sélection") ||
          stepName.includes("presélection")
        );
      });

      logger.info(
        `Found Candidature ProgramStep: ${candidatureProgramStep ? `${candidatureProgramStep.step?.name} (${candidatureProgramStep._id})` : "NOT FOUND"}`
      );
      logger.info(
        `Found Pre-selected ProgramStep: ${preselectedProgramStep ? `${preselectedProgramStep.step?.name} (${preselectedProgramStep._id})` : "NOT FOUND"}`
      );

      const updates = [];

      // Mark candidature step as completed
      if (candidatureProgramStep) {
        logger.info(
          `Updating Candidature ProgramStep ${candidatureProgramStep._id} to "completed"`
        );

        const candidatureUpdate = await ProgramStep.findByIdAndUpdate(
          candidatureProgramStep._id,
          { $set: { statut: "completed" } },
          { new: true }
        );

        logger.info(
          `Candidature step update result: ${candidatureUpdate
            ? candidatureUpdate.statut
            : "UPDATE FAILED"
          }`
        );

        updates.push(candidatureUpdate);
      } else {
        logger.warn(`No Candidature ProgramStep found for program ${programObjectId}`);
      }

      // Mark preselected step as in progress
      if (preselectedProgramStep) {
        logger.info(
          `Updating Pre-selected ProgramStep ${preselectedProgramStep._id} to "in progress"`
        );

        // Only update if not already completed
        if (preselectedProgramStep.statut !== "completed") {
          const preselectedUpdate = await ProgramStep.findByIdAndUpdate(
            preselectedProgramStep._id,
            { $set: { statut: "in progress" } },
            { new: true }
          );

          logger.info(
            `Pre-selected step update result: ${preselectedUpdate
              ? preselectedUpdate.statut
              : "UPDATE FAILED"
            }`
          );

          updates.push(preselectedUpdate);
        } else {
          logger.info(`Pre-selected step already completed, skipping update`);
        }
      } else {
        logger.warn(`No Pre-selected ProgramStep found for program ${programObjectId}`);
      }

      // Log final state of all ProgramSteps
      const finalSteps = await ProgramStep.find({
        programId: programObjectId,
      }).populate("step");
      logger.info(`Final ProgramSteps status for program ${programObjectId}:`);
      finalSteps.forEach((ps) => {
        logger.info(`  - ${ps.step?.name || "Unknown"}: ${ps.statut}`);
      });

      return updates;
    } catch (error) {
      logger.error(`Error updating program step status: ${error.message}`);
    }
  }

  /**
   * Create ProgramStep records for a program during bulk import
   * Creates all steps from all phases with default dates
   */
  async createProgramStepsForBulkImport(programId) {
    try {
      logger.info(
        `Creating ProgramSteps for program ${programId} during bulk import`
      );

      // Get all phases
      const phases = await Phase.find({}).sort({ phaseNumber: 1, number: 1 });

      if (phases.length === 0) {
        logger.error("No phases found in the system");
        return [];
      }

      // Get all steps for these phases
      const allSteps = await Step.find({
        phaseId: { $in: phases.map((p) => p._id) },
      })
        .populate("phaseId")
        .sort({ number: 1 });

      if (allSteps.length === 0) {
        logger.error("No steps found for the phases");
        return [];
      }

      logger.info(
        `Found ${allSteps.length} steps to create for program ${programId}`
      );

      // Create ProgramStep records with default dates
      const programSteps = [];
      const stepDurationDays = 30; // Default 30 days per step
      let currentDate = new Date();

      for (const step of allSteps) {
        const startDate = new Date(currentDate);
        const endDate = new Date(currentDate);
        endDate.setDate(endDate.getDate() + stepDurationDays);

        // Determine initial status based on step name
        let initialStatus = "pending";
        const stepName = step.name.toLowerCase();

        if (
          stepName.includes("candidature") ||
          stepName.includes("application")
        ) {
          initialStatus = "completed"; // Candidature is completed after bulk import
        } else if (
          stepName.includes("pre-selected") ||
          stepName.includes("preselected") ||
          stepName.includes("pré-sélection")
        ) {
          initialStatus = "in progress"; // Preselection is in progress after bulk import
        }

        const programStep = new ProgramStep({
          step: step._id,
          programId: programId,
          statut: initialStatus,
          startDate: startDate,
          endDate: endDate,
          durationInDays: stepDurationDays,
        });

        await programStep.save();
        programSteps.push(programStep);

        logger.info(
          `Created ProgramStep for step "${step.name}" with status "${initialStatus}"`
        );

        // Move to next period
        currentDate = new Date(endDate);
      }

      logger.info(
        `Successfully created ${programSteps.length} ProgramSteps for program ${programId}`
      );
      return programSteps;
    } catch (error) {
      logger.error(
        `Error creating ProgramSteps for bulk import: ${error.message}`,
        {
          stack: error.stack,
        }
      );
      throw error;
    }
  }

  // =====================================================
  // BATCH EMAIL SENDING (non-blocking)
  // =====================================================

  /**
   * Send emails in batch, asynchronously
   */
  async sendEmailsBatch(emailsData) {
    // Split into batches to avoid overloading the email server
    for (let i = 0; i < emailsData.length; i += EMAIL_BATCH_SIZE) {
      const batch = emailsData.slice(i, i + EMAIL_BATCH_SIZE);
      await Promise.allSettled(
        batch.map((emailData) => this.sendBulkImportInvitationEmail(emailData))
      );
    }
  }

  async sendBulkImportInvitationEmail(emailData) {
    try {
      await emailService.sendBulkImportInvitationEmail(emailData);
      logger.info(`Sent bulk import invitation email to ${emailData.email}`);
    } catch (error) {
      logger.error(
        `Failed to send email to ${emailData.email}: ${error.message}`
      );
    }
  }

  // =====================================================
  // OPTIMIZED MAIN FUNCTION
  // =====================================================

  /**
   * Optimized bulk import
   * - Pre-loads reference data
   * - Processes groups in parallel batches
   * - Sends emails asynchronously
   */
  async bulkImport(fileBuffer, filename, programId, organizationId = null) {
    const startTime = Date.now();
    const results = {
      success: true,
      totalProcessed: 0,
      groupsCreated: 0,
      usersCreated: 0,
      projectsCreated: 0,
      participantsCreated: 0,
      errors: [],
      details: [],
      processingTimeMs: 0,
    };

    try {
      // 1. Validate program
      const program = await Program.findById(programId);
      if (!program) throw new Error("Program not found");

      // 2. Parse file
      const rows = await this.parseFile(fileBuffer, filename);
      results.totalProcessed = rows.length;

      // 3. Validate structure
      const validation = this.validateCSVStructure(rows);
      if (!validation.valid) {
        results.success = false;
        results.errors = validation.errors;
        return results;
      }

      // 4. Group by project
      const groups = this.groupByProject(rows);
      const groupsArray = Object.values(groups);
      logger.info(
        `Processing ${groupsArray.length} groups with optimized batch processing`
      );

      // 5. Pre-load reference data (once)
      await this.preloadReferenceData(programId);

      // 6. Pre-load existing users
      const allEmails = rows.map((r) => r.Email);
      const existingUsersMap = await this.preloadExistingUsers(allEmails);

      // 7. Get Keycloak admin token
      const adminAccessToken = await keycloakService.getAdminAccessToken();

      // 8. Process groups in parallel batches
      const allEmailsToSend = [];

      for (let i = 0; i < groupsArray.length; i += BATCH_SIZE) {
        const batch = groupsArray.slice(i, i + BATCH_SIZE);
        const batchResults = await this.processGroupsBatch(
          batch,
          adminAccessToken,
          programId,
          program,
          existingUsersMap
        );

        // Compile results
        batchResults.forEach((groupResult) => {
          if (groupResult.success) {
            results.groupsCreated++;
            results.projectsCreated++;
            results.participantsCreated++;
          }
          results.usersCreated += groupResult.usersCreated;
          results.errors.push(...groupResult.errors);
          allEmailsToSend.push(...groupResult.emailsToSend);

          results.details.push({
            groupName: groupResult.groupName,
            projectId: groupResult.projectId,
            organizationId: groupResult.organizationId,
            participantId: groupResult.participantId,
            programProjectId: groupResult.programProjectId,
            membersCount: groupResult.emailsToSend.length,
            leaderEmail: groupResult.emailsToSend.find((e) => e.isLeader)
              ?.email,
          });
        });
      }

      // 9. Update program step status (BLOCKING to ensure it completes)
      if (results.groupsCreated > 0) {
        try {
          await this.updateProgramStepStatus(programId);
          logger.info(`Successfully updated program step status for program ${programId}`);
        } catch (err) {
          logger.error(`Error updating program step status: ${err.message}`);
        }

        // Update program status if necessary
        if (!["In progress", "Finished", "Closed"].includes(program.status)) {
          try {
            await Program.findByIdAndUpdate(programId, { status: "In progress" });
            logger.info(`Updated program status to "In progress" for program ${programId}`);
          } catch (err) {
            logger.error(`Error updating program status: ${err.message}`);
          }
        }
      }

      // 10. Send emails in background (non-blocking)
      // Launch but don't wait
      setImmediate(() => {
        this.sendEmailsBatch(allEmailsToSend).catch((err) =>
          logger.error(`Background email batch error: ${err.message}`)
        );
      });

      results.success = results.errors.length < groupsArray.length;
      results.processingTimeMs = Date.now() - startTime;

      logger.info(
        `Bulk import completed in ${results.processingTimeMs}ms: ${results.groupsCreated} groups, ${results.usersCreated} users`
      );

      // Clear cache
      this.clearCache();

      return results;
    } catch (error) {
      logger.error(`Bulk import failed: ${error.message}`);
      results.success = false;
      results.errors.push(error.message);
      this.clearCache();
      return results;
    }
  }

  /**
   * Get import template structure
   */
  getTemplateStructure() {
    return {
      columns: [
        { name: "Email", required: true, description: "User email" },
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

module.exports = new BulkImportServiceOptimized();
