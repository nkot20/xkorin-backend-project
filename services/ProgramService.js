require("dotenv").config();
const institutionRepository = require("../repositories/InstitutionRepository");
const programRepository = require("../repositories/ProgramRepository");
const INSTITUTIONNAME = require("../config/institution");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const programImprintService = require("../services/ProgramImprintService");
const { ObjectId } = require("mongodb");
const logger = require("../logger");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramUpdateFailedError = require("../exceptions/programs/ProgramUpdateFailedError");
const ProgramDeleteFailedError = require("../exceptions/programs/ProgramDeleteFailedError");
const ProgramHasParticipantsError = require("../exceptions/programs/ProgramHasParticipantsError");
const ProgramDeletionCascadeFailedError = require("../exceptions/programs/ProgramDeletionCascadeFailedError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProgramAlreadyExistsError = require("../exceptions/programs/ProgramAlreadyExistsError");
const { ProgramStatus } = require("../utils/enum");
const UsagerRepository = require("../repositories/UsagerRepository");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const CriteriaAssessment = require("../models/CriteriaAssessment");
const PhaseProgram = require("../models/PhaseProgram");
const Imprint = require("../models/Imprint");
const InvalidIdError = require("../exceptions/InvalidIdError");
const mongoose = require("mongoose");
const ProgramStep = require("../models/ProgramStep");
const Phase = require("../models/Phase");
const Step = require("../models/Step");
const Action = require("../models/Action");
const UserOrganizationRepository = require("../repositories/UserOrganizationRepository");
const ProgIntActors = require("../models/Prog_Int_Actors");
const ProgramProject = require("../models/ProgramProject");
const CorporateProject = require("../models/CorporateProject");

class ProgramService {
  async create(payload) {
    try {
      const institution = await institutionRepository.findById(
        payload.institutionId
      );
      if (!institution) {
        throw new InstitutionNotFoundError();
      }

      const program = await programRepository.findOneByName(payload.name);
      if (program) {
        throw new ProgramAlreadyExistsError();
      }

      if (payload.targetInstitutionId === "Nothing") {
        const defaultInstitution = await institutionRepository.findByName(
          INSTITUTIONNAME.NAME
        );
        payload.targetInstitutionId = defaultInstitution._id;
      }

      payload.status = ProgramStatus.CLOSED;

      const newProgram = await programRepository.save(payload);

      if (payload.imprintIds && Array.isArray(payload.imprintIds)) {
        await Promise.all(
          payload.imprintIds.map(async (imprintId) => {
            return await programImprintService.create({
              imprintId,
              programId: newProgram._id,
            });
          })
        );
      }

      return newProgram;
    } catch (error) {
      logger.error(`Error creating program: ${error.message}`, error);
      const knownErrors = [
        ProgramNotFoundError,
        InstitutionNotFoundError,
        ProgramAlreadyExistsError,
      ];

      if (knownErrors.some((err) => error instanceof err)) {
        throw error;
      }
      throw error; // Rethrow other errors
    }
  }

  async update(id, payload) {
    try {
      const updatedProgram = await programRepository.updateOne(id, payload);
      if (!updatedProgram) {
        throw new ProgramNotFoundError();
      }
      return updatedProgram;
    } catch (error) {
      logger.error("Error updating program:", error);
      throw new ProgramUpdateFailedError();
    }
  }

  async getAll() {
    try {
      return await programRepository.find();
    } catch (error) {
      throw error;
    }
  }

  async getByName(name) {
    try {
      return await programRepository.findOneByName(name);
    } catch (error) {
      throw error;
    }
  }

  async getById(id) {
    try {
      const program = await programRepository.findById(id);
      if (!program) {
        throw new ProgramNotFoundError();
      }
      return program;
    } catch (error) {
      logger.error("Error fetching program by ID:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getByIds(programIds) {
    // Fetch all programs where _id is in the list of programIds
    return Program.find({ _id: { $in: programIds } });
  }

  async listProgramsByInstitutionWithoutPagination(institutionId) {
    try {
      return await programRepository.findByInstitutionWithoutPagination(
        institutionId
      );
    } catch (error) {
      throw new GeneralInternalServerError();
    }
  }

  async listProgramsByInstitution(institutionId, options) {
    try {
      const searchRegex = new RegExp(options.search, "i");

      // Calculate the number of documents to skip for pagination
      const skip = (options.page - 1) * options.limit;

      // Search for programs by institutionId and name with pagination and sorting
      const programs = await Program.find({
        institutionId: new ObjectId(institutionId),
        $or: [
          { name: { $regex: searchRegex } },
          { targetName: { $regex: searchRegex } },
        ],
      })
        .select(
          "code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount"
        )
        .sort({ [options.sortBy]: options.sortDirection }) // Sort based on options
        .skip(skip) // Skip documents for pagination
        .limit(options.limit); // Limit the results

      // If programs are found, fetch target institution information
      const institutionIds = programs
        .map((program) => program.targetInstitutionId)
        .filter((id) => id);

      // Find the corresponding institutions
      const institutions = await Institution.find({
        _id: { $in: institutionIds },
      }).select("name _id");

      // Associate institution data with programs
      const programsWithInstitutionData = programs.map((program) => {
        const targetInstitution = institutions.find((inst) =>
          inst._id.equals(program.targetInstitutionId)
        );
        return {
          ...program._doc,
          targetInstitution: targetInstitution
            ? { _id: targetInstitution._id, name: targetInstitution.name }
            : null,
        };
      });

      // Calculate the total number of programs for pagination
      const totalPrograms = await Program.countDocuments({
        institutionId: new ObjectId(institutionId),
        $or: [
          { name: { $regex: searchRegex } },
          { targetName: { $regex: searchRegex } },
        ],
      });

      // Calculate the total number of pages
      const totalPages = Math.ceil(totalPrograms / options.limit);

      // Determine if there is a next or previous page
      const hasNextPage = options.page < totalPages;
      const hasPrevPage = options.page > 1;

      // Determine the next and previous pages
      const nextPage = hasNextPage ? options.page + 1 : null;
      const prevPage = hasPrevPage ? options.page - 1 : null;

      // Return the results with pagination
      return {
        programs: programsWithInstitutionData,
        pagination: {
          hasNextPage,
          hasPrevPage,
          limit: options.limit,
          nextPage,
          page: options.page, // Current page
          pagingCounter: skip + 1, // Pagination counter
          prevPage,
          totalDocs: totalPrograms, // Total number of documents
          totalPages,
        },
      };
    } catch (error) {
      logger.error("Error listing programs:", error);
      throw new GeneralInternalServerError();
    }
  }

  async listProgramsByInstitutionWithPagination(institutionId, options) {
    try {
      const result = await programRepository.findByInstitutionWithPagination(
        institutionId,
        options
      );

      // If we need to enrich the results with information on the target institutions
      if (result.programs && result.programs.length > 0) {
        const targetInstitutionIds = result.programs
          .map((program) => program.targetInstitutionId)
          .filter((id) => id);

        if (targetInstitutionIds.length > 0) {
          const institutions = await Institution.find({
            _id: { $in: targetInstitutionIds },
          }).select("name _id");

          // Associate institution data to programs
          result.programs = result.programs.map((program) => {
            const targetInstitution = institutions.find((inst) =>
              inst._id.equals(program.targetInstitutionId)
            );

            return {
              ...program,
              targetInstitution: targetInstitution
                ? { _id: targetInstitution._id, name: targetInstitution.name }
                : null,
            };
          });
        }
      }

      return result;
    } catch (error) {
      logger.error("Error listing programs with pagination:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getDetailsByCode(codeId) {
    try {
      return await programRepository.findByCode(codeId);
    } catch (error) {
      throw new GeneralInternalServerError();
    }
  }

  async getDetails(programId, options) {
    try {
      return await programRepository.get;
    } catch (error) {
      throw error;
    }
  }

  async archivedProgram(id) {
    try {
      return await programRepository.archiveProgram(id);
    } catch (error) {
      throw error;
    }
  }

  async delete(id) {
    try {
      const result = await programRepository.deleteOne(id);
      if (!result) {
        throw new ProgramNotFoundError();
      }
      return result;
    } catch (error) {
      logger.error("Error deleting program:", error);
      throw new ProgramDeleteFailedError();
    }
  }

  async getProgramsAffiliatedByUsagerId(usagerId) {
    try {
      // 1. Check if the user (usager) exists
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
        throw new UsagerNotFoundError();
      }

      // 2. Retrieve all distinct program IDs from exams linked to the user
      const programIds =
        await programRepository.findDistinctProgramIdsByUsagerId(usagerId);
      if (!programIds.length) {
        // Return an empty object if no programs are found
        return {};
      }

      // 3. Fetch the list of programs corresponding to the retrieved IDs
      const programs = await this.getByIds(programIds);

      // 4. Organize programs by status
      const groupedPrograms = programs.reduce((acc, program) => {
        const status = program.status || "UNKNOWN"; // Default status if missing
        if (!acc[status]) {
          acc[status] = [];
        }
        acc[status].push(program);
        return acc;
      }, {});

      return groupedPrograms;
    } catch (error) {
      logger.error(
        `Error in getProgramsAffiliatedByUsagerId: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get programs affiliated to a user via UserOrganisation and Prog_Int_Actors
   * @param {string} userId - Users._id
   * @returns {Promise<Object>} Programs grouped by status
   */
  async getProgramsAffiliatedByUserId(userId) {
    try {
      // Affiliation definition:
      // A program is affiliated to the user if any project owned by one of
      // the user's organizations appears in ProgramProject for that program.

      // 1) Find user's active organization memberships
      const userOrgs = await UserOrganizationRepository.findByUser(userId);
      if (!userOrgs || userOrgs.length === 0) return {};
      const orgIds = userOrgs.map((uo) => uo.organisation_id);

      // 2) Find projects linked to those organizations (CorporateProject)
      const corpLinks = await CorporateProject.find({
        corporateId: { $in: orgIds },
      })
        .select("projectId")
        .lean();

      const projectIds = [
        ...new Set(
          corpLinks
            .flatMap((cp) => (Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]))
            .filter((id) => id)
        ),
      ];
      if (projectIds.length === 0) return {};

      // 3) Find ProgramProject entries for these projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      })
        .select("programId")
        .lean();
      const programIds = [
        ...new Set(programProjects.map((pp) => pp.programId).filter((id) => id)),
      ];
      if (programIds.length === 0) return {};

      // 4) Load programs and group by status
      const programs = await this.getByIds(programIds);
      const grouped = programs.reduce((acc, program) => {
        const status = program.status || "UNKNOWN";
        if (!acc[status]) acc[status] = [];
        acc[status].push(program);
        return acc;
      }, {});
      return grouped;
    } catch (error) {
      logger.error(`Error in getProgramsAffiliatedByUserId: ${error.message}`);
      throw error;
    }
  }

  /**
   * Adds a user to a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async addUsagerToProgram(programId, usagerId) {
    try {
      logger.info(`Adding usager ${usagerId} to program ${programId}`);

      // Check if program exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Add user if not already present
      if (!program.usagers) {
        program.usagers = [];
      }

      // Check if user is already associated with the program
      if (program.usagers.includes(usagerId)) {
        return program; // User is already associated with the program
      }

      // Add the user
      program.usagers.push(usagerId);
      await program.save();

      logger.info(`Usager ${usagerId} added to program ${programId}`);
      return program;
    } catch (error) {
      logger.error(`Error adding usager to program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Removes a user from a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async removeUsagerFromProgram(programId, usagerId) {
    try {
      logger.info(`Removing usager ${usagerId} from program ${programId}`);

      // Check if program exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Check if program has users
      if (!program.usagers || program.usagers.length === 0) {
        return program; // No users to remove
      }

      // Remove the user
      program.usagers = program.usagers.filter(
        (id) => id.toString() !== usagerId.toString()
      );
      await program.save();

      logger.info(`Usager ${usagerId} removed from program ${programId}`);
      return program;
    } catch (error) {
      logger.error(`Error removing usager from program: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieves all programs with their associated users
   * @param {Object} query - Search filter
   * @returns {Promise<Array>} List of programs with their users
   */
  async getProgramsWithUsagers(query = {}) {
    try {
      const programs = await Program.find(query).populate("usagers");
      return programs;
    } catch (error) {
      logger.error(`Error getting programs with usagers: ${error.message}`);
      throw error;
    }
  }

  /**
   * Updates the evaluation counter for a specific participant in a program
   * @param {string} programId - Program ID
   * @param {string} participantId - Participant ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementParticipantEvaluationCount(
    programId,
    participantId,
    increment = 1
  ) {
    try {
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Initialize Map if it doesn't exist
      if (!program.participantEvaluations) {
        program.participantEvaluations = new Map();
      }

      // Get current counter or initialize to 0
      const currentCount =
        program.participantEvaluations.get(participantId.toString()) || 0;

      // Update the counter
      program.participantEvaluations.set(
        participantId.toString(),
        currentCount + increment
      );

      // Also update the general evaluation counter
      program.evaluationCount = (program.evaluationCount || 0) + increment;

      await program.save();

      logger.info(
        `Incremented evaluation count for participant ${participantId} in program ${programId}`
      );
      return program;
    } catch (error) {
      logger.error(
        `Error incrementing participant evaluation count: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Increments the general evaluation counter of a program
   * @param {string} programId - Program ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementEvaluationCount(programId, increment = 1) {
    try {
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Update the general evaluation counter
      program.evaluationCount = (program.evaluationCount || 0) + increment;

      await program.save();

      logger.info(
        `Incremented general evaluation count for program ${programId}`
      );
      return program;
    } catch (error) {
      logger.error(
        `Error incrementing general evaluation count: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all open programs with specific information
   * @returns {Promise<Array>} List of open programs with specific details
   */
  async getOpenPrograms() {
    try {
      const programs = await programRepository.findByStatus(ProgramStatus.OPEN);

      if (!programs || programs.length === 0) {
        throw new NoOpenProgramsFoundError();
      }

      // Format the programs to include only required information
      const formattedPrograms = programs.map((program) => ({
        id: program._id,
        name: program.name,
        status: program.status,
        acronym: program.acronym || "",
        description: program.description || "",
        numberOfParticipants: program.numberOfParticipants,
        amount: program.amount,
        endDate: program.endDate,
        logoProgram: program.logoProgram,
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
        generalObjectives: program.generalObjectives || "",
      }));

      return formattedPrograms;
    } catch (error) {
      logger.error(`Error getting open programs: ${error.message}`);
      if (error instanceof NoOpenProgramsFoundError) {
        throw error;
      }
      throw new OpenProgramsFetchFailedError();
    }
  }

  /**
   * Get complete program details by ID with all related data
   * @param {string} programId - Program ID
   * @returns {Object} Complete program details with eligibility criteria, assessment criteria, and phases
   */
  async getProgramCompleteDetails(programId) {
    try {
      // Get base program data
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Vérifier que toutes les informations demandées sont accessibles
      const programData = {
        ...program.toObject(),
        // S'assurer que ces champs sont bien présents, même s'ils sont null ou vides
        logoProgram: program.logoProgram || "",
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
      };

      // Get eligibility criteria
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId: programId,
      }).populate("standardFieldId");

      // Get assessment criteria
      const assessmentCriteria = await CriteriaAssessment.find({
        programId: programId,
      }).populate("optionId");

      // Get program phases with steps
      const phasePrograms = await PhaseProgram.find({
        programId: programId,
      })
        .populate({
          path: "phaseId",
          model: "Phase",
        })
        .populate({
          path: "steps.stepId",
          model: "Step",
        })
        .sort({ startDate: 1 });

      // Get imprints data
      let imprints = [];
      if (program.imprintIds && program.imprintIds.length > 0) {
        imprints = await Imprint.find({
          _id: { $in: program.imprintIds },
        });
      }

      // Get institution data
      const institution = await Institution.findById(program.institutionId);

      // Format phases for frontend display with current status
      const formattedPhases = phasePrograms.map((phaseProgram) => {
        // Determine phase status (Current, Locked, Completed)
        let status = "Locked";
        const now = new Date();

        if (now >= phaseProgram.startDate && now <= phaseProgram.endDate) {
          status = "Current";
        } else if (now > phaseProgram.endDate) {
          status = "Completed";
        }

        // Format steps with status
        const formattedSteps = phaseProgram.steps.map((step) => {
          let stepStatus = "Locked";

          if (now >= step.startDate && now <= step.endDate) {
            stepStatus = "No Start"; // Default when in timeframe but not started
            // Logic for determining if in progress or completed would be added here
            // based on application data or other factors
          } else if (now > step.endDate) {
            stepStatus = "Completed";
          }

          return {
            ...step.toObject(),
            status: stepStatus,
          };
        });

        return {
          ...phaseProgram.toObject(),
          status,
          steps: formattedSteps,
        };
      });

      return {
        program: programData,
        eligibilityCriteria,
        assessmentCriteria,
        phases: formattedPhases,
        imprints,
        institution: institution || null,
        targetInstitution: program.targetInstitutionId
          ? await Institution.findById(program.targetInstitutionId)
          : null,
      };
    } catch (error) {
      logger.error(
        `Error fetching complete program details: ${error.message}`,
        error
      );
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get detailed information about a specific candidature (application)
   * @param {string} programProjectId - The ID of the program-project relationship
   * @returns {Object} Detailed information about the candidature with phases and steps
   */
  async getCandidatureDetail(programProjectId) {
    try {
      // Get candidature details from repository
      const candidatureDetail = await programRepository.getCandidatureDetail(
        programProjectId
      );

      // Build phases array according to specifications
      const phasesArray = [];

      if (candidatureDetail.currentPhase) {
        const currentPhase = candidatureDetail.currentPhase;

        // Build phase object according to specifications
        const phaseData = {
          name: currentPhase.name,
          description: currentPhase.description || "",
          programStatus: this.mapOldStatusToProgramStatus(currentPhase.status),
          userStatus: this.determineUserStatusFromSteps(currentPhase.steps),
          programStatusStyle: this.getProgramStatusStyle(
            this.mapOldStatusToProgramStatus(currentPhase.status)
          ),
          userStatusStyle: this.getUserStatusStyle(
            this.determineUserStatusFromSteps(currentPhase.steps)
          ),
          steps: [],
        };

        // Process each step in the phase
        if (currentPhase.steps && currentPhase.steps.length > 0) {
          for (const step of currentPhase.steps) {
            const stepProgramStatus = this.mapOldStatusToProgramStatus(
              step.status
            );
            const stepUserStatus = this.mapOldStatusToUserStatus(
              step.status,
              step.isCurrentStep
            );

            // Generate actions based on step name and status
            const actions = this.generateDefaultActionsFromCurrentStep(
              step,
              candidatureDetail
            );

            const stepData = {
              name: step.name,
              description: step.description || "",
              programStatus: stepProgramStatus,
              userStatus: stepUserStatus,
              programStatusStyle: this.getProgramStatusStyle(stepProgramStatus),
              userStatusStyle: this.getUserStatusStyle(stepUserStatus),
              actions: actions,
              data: {
                stepId: step._id,
                startDate: step.startDate,
                endDate: step.endDate,
                isCurrentStep: step.isCurrentStep,
                number: step.number,
              },
            };

            phaseData.steps.push(stepData);
          }
        }

        phasesArray.push(phaseData);
      }

      // Return the new structure according to specifications
      return {
        ...candidatureDetail,
        phases: phasesArray,
      };
    } catch (error) {
      logger.error(`Error getting candidature details: ${error.message}`);
      throw error;
    }
  }

  /**
   * Map old status format to new programStatus format
   * @param {string} oldStatus - Old status from database
   * @returns {string} New program status
   */
  mapOldStatusToProgramStatus(oldStatus) {
    const statusMap = {
      pending: "Not Started",
      "in progress": "In Progress",
      completed: "Closed",
      cancelled: "Closed",
      locked: "Not Started",
    };
    return statusMap[oldStatus] || "Not Started";
  }

  /**
   * Map old status to userStatus format
   * @param {string} oldStatus - Old status from database
   * @param {boolean} isCurrentStep - Whether this is the current step
   * @returns {string} User status
   */
  mapOldStatusToUserStatus(oldStatus, isCurrentStep = false) {
    if (isCurrentStep && oldStatus === "in progress") {
      return "pending_action";
    }

    const statusMap = {
      pending: "locked",
      "in progress": "pending_action",
      completed: "completed",
      cancelled: "rejected",
      locked: "locked",
    };
    return statusMap[oldStatus] || "locked";
  }

  /**
   * Determine user status for phase based on steps
   * @param {Array} steps - Array of steps
   * @returns {string} User status for phase
   */
  determineUserStatusFromSteps(steps) {
    if (!steps || steps.length === 0) return "locked";

    // If any step is in progress, phase is pending_action
    if (steps.some((step) => step.status === "in progress")) {
      return "pending_action";
    }

    // If all steps are completed, phase is completed
    if (steps.every((step) => step.status === "completed")) {
      return "completed";
    }

    // If any step is rejected/cancelled, phase might be rejected
    if (steps.some((step) => step.status === "cancelled")) {
      return "rejected";
    }

    // Default to locked
    return "locked";
  }

  /**
   * Calculate program status based on ProgramStep status (legacy method)
   * @param {string} programStepStatus - Status from ProgramStep
   * @returns {string} Program status
   */
  calculateProgramStatus(programStepStatus) {
    return this.mapOldStatusToProgramStatus(programStepStatus);
  }

  /**
   * Calculate user status based on ProgramStep status (legacy method)
   * @param {string} programStepStatus - Status from ProgramStep
   * @returns {string} User status
   */
  calculateUserStatus(programStepStatus) {
    return this.mapOldStatusToUserStatus(programStepStatus);
  }

  /**
   * Get style object for program status
   * @param {string} programStatus - Program status
   * @returns {object} Style object
   */
  getProgramStatusStyle(programStatus) {
    const styles = {
      "Not Started": {
        textColor: "#6B7280",
        backgroundColor: "#F3F4F6",
        borderColor: "#E5E7EB",
      },
      "In Progress": {
        textColor: "#2563EB",
        backgroundColor: "#DBEAFE",
        borderColor: "#3B82F6",
      },
      Closed: {
        textColor: "#059669",
        backgroundColor: "#D1FAE5",
        borderColor: "#10B981",
      },
    };
    return styles[programStatus] || styles["Not Started"];
  }

  /**
   * Get style object for user status
   * @param {string} userStatus - User status
   * @returns {object} Style object
   */
  getUserStatusStyle(userStatus) {
    const styles = {
      locked: {
        textColor: "#6B7280",
        backgroundColor: "#F3F4F6",
        borderColor: "#E5E7EB",
      },
      pending_action: {
        textColor: "#2563EB",
        backgroundColor: "#DBEAFE",
        borderColor: "#3B82F6",
      },
      pending_review: {
        textColor: "#D97706",
        backgroundColor: "#FEF3C7",
        borderColor: "#FBBF24",
      },
      completed: {
        textColor: "#059669",
        backgroundColor: "#D1FAE5",
        borderColor: "#10B981",
      },
      rejected: {
        textColor: "#DC2626",
        backgroundColor: "#FEE2E2",
        borderColor: "#EF4444",
      },
    };
    return styles[userStatus] || styles["locked"];
  }

  /**
   * Generate default actions based on current step structure
   * @param {Object} step - Current step object from repository
   * @param {Object} candidatureDetail - Candidature details
   * @returns {Array} Array of actions
   */
  generateDefaultActionsFromCurrentStep(step, candidatureDetail) {
    const stepName = step.name.toLowerCase();
    const stepStatus = step.status;
    const isCurrentStep = step.isCurrentStep;
    const actions = [];

    // actions for the step "Candidature" (Application)
    if (stepName.includes("candidature") || stepName.includes("application")) {
      if (stepStatus === "in progress" && isCurrentStep) {
        actions.push({
          label: "Fill the form",
          status: "enabled",
          actionState: "Please submit your form.",
          type: "OPEN_APPLICATION_MODAL",
          params: {
            programProjectId: candidatureDetail.programProject?._id,
          },
        });
      } else if (stepStatus === "completed") {
        actions.push({
          label: "View my candidature",
          status: "enabled",
          actionState: "Your candidature has been validated.",
          type: "OPEN_VIEW_SUBMISSION_MODAL",
          params: {
            programProjectId: candidatureDetail.programProject?._id,
          },
        });
      }
    }

    // actions for the step "Présélection" (Pre-selection)
    if (
      stepName.includes("présélection") ||
      stepName.includes("preselection") ||
      stepName.includes("pre-selected")
    ) {
      if (stepStatus === "in progress" && isCurrentStep) {
        actions.push({
          label: "Start the evaluation",
          status: "enabled",
          actionState: "An evaluation is required.",
          type: "GOTO_EVALUATION_FORM",
          params: {
            projectId: candidatureDetail.project?._id,
          },
        });
      } else if (stepStatus === "completed") {
        actions.push({
          label: "View my confidence index",
          status: "enabled",
          actionState: "Evaluation completed. Index: 85.",
          type: "GOTO_EVALUATION_RESULTS",
          params: {
            projectId: candidatureDetail.project?._id,
          },
        });
      }
    }

    // actions for the step "Sélection" (Selection)
    if (
      stepName.includes("sélection") ||
      stepName.includes("selection") ||
      stepName.includes("selected")
    ) {
      if (stepStatus === "in progress" && isCurrentStep) {
        actions.push({
          label: "Submit my needs",
          status: "enabled",
          actionState: "Submit your needs before the jury.",
          type: "GOTO_NEEDS_FORM",
          params: {
            candidatureId: candidatureDetail.programProject?._id,
          },
        });
      } else if (stepStatus === "pending") {
        actions.push({
          label: "View my submitted needs",
          status: "disabled",
          actionState: "Date of passage: 25/09/2025.",
          type: "GOTO_VIEW_NEEDS",
          params: {
            programId: candidatureDetail.program?._id,
          },
        });
      }
    }

    return actions;
  }

  /**
   * Generate default actions based on step status and context (legacy method)
   * @param {Object} programStep - Program step object
   * @param {Object} candidatureDetail - Candidature details
   * @returns {Array} Array of actions
   */
  generateDefaultActions(programStep, candidatureDetail) {
    const stepName = programStep.step.name.toLowerCase();
    const stepStatus = programStep.statut;
    const actions = [];

    // actions for the step "Candidature" (Application)
    if (stepName.includes("candidature") || stepName.includes("application")) {
      if (stepStatus === "pending") {
        actions.push({
          label: "Fill the form",
          status: "enabled",
          actionState: "Please submit your form.",
          type: "OPEN_APPLICATION_MODAL",
          params: {
            programProjectId: candidatureDetail._id,
          },
        });
      } else if (stepStatus === "completed") {
        actions.push({
          label: "View my candidature",
          status: "enabled",
          actionState: "Your candidature has been validated.",
          type: "OPEN_VIEW_SUBMISSION_MODAL",
          params: {
            programProjectId: candidatureDetail._id,
          },
        });
      }
    }

    // actions for the step "Présélection" (Pre-selection)
    if (
      stepName.includes("présélection") ||
      stepName.includes("preselection") ||
      stepName.includes("pre-selection")
    ) {
      if (stepStatus === "active") {
        actions.push({
          label: "Start the evaluation",
          status: "enabled",
          actionState: "An evaluation is required.",
          type: "GOTO_EVALUATION_FORM",
          params: {
            projectId: candidatureDetail.project?._id,
          },
        });
      } else if (stepStatus === "completed") {
        actions.push({
          label: "View my confidence index",
          status: "enabled",
          actionState: "Evaluation completed. Index: 85.",
          type: "GOTO_EVALUATION_RESULTS",
          params: {
            projectId: candidatureDetail.project?._id,
          },
        });
      }
    }

    // actions for the step "Sélection" (Selection)
    if (stepName.includes("sélection") || stepName.includes("selection")) {
      if (stepStatus === "active") {
        actions.push({
          label: "Submit my needs",
          status: "enabled",
          actionState: "Submit your needs before the jury.",
          type: "GOTO_NEEDS_FORM",
          params: {
            candidatureId: candidatureDetail._id,
          },
        });
      } else if (stepStatus === "pending") {
        actions.push({
          label: "View my submitted needs",
          status: "disabled",
          actionState: "Date of passage: 25/09/2025.",
          type: "GOTO_VIEW_NEEDS",
          params: {
            programId: candidatureDetail.program._id,
          },
        });
      }
    }

    return actions;
  }

  /**
   * Get program details specifically for a candidature, excluding phases
   * @param {string} programId - Program ID
   * @returns {Object} Program details without phases
   */
  async getProgramDetailsForCandidature(programId) {
    try {
      // Get base program data
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Format the program data
      const programData = {
        ...program.toObject(),
        logoProgram: program.logoProgram || "",
        specificObjectives: program.specificObjectives || "",
        projectManagerName: program.projectManagerName || "",
        coordinatorName: program.coordinatorName || "",
      };

      // Get eligibility criteria
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId: programId,
      }).populate("standardFieldId");

      // Get assessment criteria
      const assessmentCriteria = await CriteriaAssessment.find({
        programId: programId,
      }).populate("optionId");

      // Get imprints data
      let imprints = [];
      if (program.imprintIds && program.imprintIds.length > 0) {
        imprints = await Imprint.find({
          _id: { $in: program.imprintIds },
        });
      }

      // Get institution data
      const institution = await Institution.findById(program.institutionId);

      // Return program details WITHOUT phases
      return {
        program: programData,
        eligibilityCriteria,
        assessmentCriteria,
        phases: [], // Explicitly set to empty array
        imprints,
        institution: institution || null,
        targetInstitution: program.targetInstitutionId
          ? await Institution.findById(program.targetInstitutionId)
          : null,
      };
    } catch (error) {
      logger.error(
        `Error fetching program details for candidature: ${error.message}`,
        error
      );
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get candidatures of a user for a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Array} List of candidatures with detailed information
   */
  async getUserCandidatures(programId, usagerId) {
    return await programRepository.getUserCandidatures(programId, usagerId);
  }

  /**
   * Get candidatures for a user (via UserOrganisation -> CorporateProject)
   * @param {string} programId
   * @param {string} userId
   */
  async getUserCandidaturesByUser(programId, userId) {
    // Find organizations for user
    const userOrgs = await UserOrganizationRepository.findByUser(userId);
    if (!userOrgs || userOrgs.length === 0) return [];

    const orgIds = userOrgs.map((uo) => uo.organisation_id);

    // Find projects linked to these organizations
    const corpLinks = await CorporateProject.find({
      corporateId: { $in: orgIds },
    })
      .select("projectId")
      .lean();

    const projectIds = [
      ...new Set(
        corpLinks
          .flatMap((cp) => (Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]))
          .filter((id) => id)
      ),
    ];

    if (projectIds.length === 0) return [];

    // Fetch program-project associations for this program and user's projects
    const pps = await ProgramProject.find({
      programId,
      projectId: { $in: projectIds },
    })
      .populate({
        path: "projectId",
        select: "title financingNeeds createdAt",
      })
      .populate({
        path: "programId",
        select: "name acronym logoProgram institutionId",
        populate: { path: "institutionId", select: "name" },
      })
      .populate({ path: "phases_status.phaseId", select: "name" })
      .populate({ path: "phases_status.steps.stepId", select: "name" });

    return pps.map((pp) => {
      const currentPhase =
        pp.phases_status.find((p) => p.status === "in progress") ||
        pp.phases_status[0];
      const currentStep =
        (currentPhase &&
          currentPhase.steps.find((s) => s.status === "in progress")) ||
        (currentPhase && currentPhase.steps[0]);

      return {
        programProjectId: pp._id,
        programId: pp.programId._id,
        programName: pp.programId.name,
        programAcronym: pp.programId.acronym,
        programLogo: pp.programId.logoProgram,
        institutionName: pp.programId.institutionId
          ? pp.programId.institutionId.name
          : null,
        projectId: pp.projectId._id,
        projectTitle: pp.projectId.title,
        submissionDate: pp.projectId.createdAt,
        requestedAmount: pp.projectId.financingNeeds,
        currentPhase: currentPhase
          ? {
              phaseId: currentPhase.phaseId._id,
              phaseName: currentPhase.phaseId.name,
              phaseStatus: currentPhase.status,
            }
          : null,
        currentStep: currentStep
          ? {
              stepId: currentStep.stepId._id,
              stepName: currentStep.stepId.name,
              stepStatus: currentStep.status,
            }
          : null,
        initialIndex: pp.initialIndex,
        auditedIndex: pp.auditedIndex,
        lastIndex: pp.lastIndex,
      };
    });
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {string} usagerId - User ID
   * @returns {Array} List of all candidatures with detailed information
   */
  async getAllUserCandidatures(usagerId) {
    try {
      return await programRepository.getAllUserCandidatures(usagerId);
    } catch (error) {
      logger.error(`Error getting user candidatures: ${error.message}`);
      throw error; // Propagate the error to be handled by the controller
    }
  }

  /**
   * Get all candidatures for a user (via UserOrganisation -> CorporateProject)
   * @param {string} userId
   */
  async getAllUserCandidaturesByUser(userId) {
    // 1. orgs for user
    const userOrgs = await UserOrganizationRepository.findByUser(userId);
    if (!userOrgs || userOrgs.length === 0) return [];
    const orgIds = userOrgs.map((uo) => uo.organisation_id);

    // 2. projects owned by these orgs
    const corpLinks = await CorporateProject.find({
      corporateId: { $in: orgIds },
    })
      .select("projectId")
      .lean();
    const projectIds = [
      ...new Set(
        corpLinks
          .flatMap((cp) => (Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]))
          .filter((id) => id)
      ),
    ];
    if (projectIds.length === 0) return [];

    // 3. program-projects for these projects
    const programProjects = await ProgramProject.find({
      projectId: { $in: projectIds },
    });
    if (!programProjects || programProjects.length === 0) return [];

    // 4. replicate mapping logic similar to repository.getAllUserCandidatures
    const programIds = programProjects.map((pp) => pp.programId);
    const programs = await Program.find({ _id: { $in: programIds } }).select(
      "_id name acronym logoProgram institutionId"
    );
    const programsMap = {};
    programs.forEach((p) => (programsMap[p._id.toString()] = p));

    const institutionIds = programs
      .filter((p) => p.institutionId)
      .map((p) => p.institutionId);
    const institutions = await mongoose.connection
      .collection("institutions")
      .find({ _id: { $in: institutionIds } })
      .toArray();
    const institutionsMap = {};
    institutions.forEach((i) => (institutionsMap[i._id.toString()] = i));

    const phaseIds = [];
    const stepIds = [];
    programProjects.forEach((pp) => {
      if (pp.phases_status && pp.phases_status.length > 0) {
        pp.phases_status.forEach((phase) => {
          if (phase.phaseId) phaseIds.push(phase.phaseId);
          if (phase.steps && phase.steps.length > 0) {
            phase.steps.forEach((step) => {
              if (step.stepId) stepIds.push(step.stepId);
            });
          }
        });
      }
    });

    const phases = await mongoose.connection
      .collection("phases")
      .find({ _id: { $in: phaseIds } })
      .toArray();
    const steps = await mongoose.connection
      .collection("steps")
      .find({ _id: { $in: stepIds } })
      .toArray();

    const phasesMap = {};
    phases.forEach((ph) => (phasesMap[ph._id.toString()] = ph));
    const stepsMap = {};
    steps.forEach((st) => (stepsMap[st._id.toString()] = st));

    const projects = await mongoose.connection
      .collection("projects")
      .find({ _id: { $in: projectIds } })
      .toArray();
    const projectsMap = {};
    projects.forEach((pr) => (projectsMap[pr._id.toString()] = pr));

    return programProjects.map((pp) => {
      const program = programsMap[pp.programId.toString()];
      const project = projectsMap[pp.projectId.toString()];
      const institution = program && program.institutionId
        ? institutionsMap[program.institutionId.toString()]
        : null;

      const currentPhase =
        pp.phases_status.find((p) => p.status === "in progress") ||
        pp.phases_status[0];
      const currentStep =
        (currentPhase &&
          currentPhase.steps.find((s) => s.status === "in progress")) ||
        (currentPhase && currentPhase.steps[0]);

      return {
        programProjectId: pp._id,
        programId: pp.programId,
        programName: program ? program.name : null,
        programAcronym: program ? program.acronym : null,
        programLogo: program ? program.logoProgram : null,
        institutionName: institution ? institution.name : null,
        projectId: pp.projectId,
        projectTitle: project ? project.title : null,
        submissionDate: project ? project.createdAt : null,
        requestedAmount: project ? project.financingNeeds : null,
        currentPhase: currentPhase
          ? {
              phaseId: currentPhase.phaseId,
              phaseName:
                phasesMap[currentPhase.phaseId?.toString()]?.name || null,
              phaseStatus: currentPhase.status,
            }
          : null,
        currentStep: currentStep
          ? {
              stepId: currentStep.stepId,
              stepName: stepsMap[currentStep.stepId?.toString()]?.name || null,
              stepStatus: currentStep.status,
            }
          : null,
        initialIndex: pp.initialIndex,
        auditedIndex: pp.auditedIndex,
        lastIndex: pp.lastIndex,
      };
    });
  }

  /**
   * Count active programs for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<number>} Count of active programs
   */
  async getActivePrograms(institutionId) {
    try {
      // Validation of ID
      if (!mongoose.Types.ObjectId.isValid(institutionId)) {
        logger.error(`Invalid institution ID: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Counting active programs for institution: ${institutionId}`);

      // Count programs with status OPEN
      const activeCount = await Program.countDocuments({
        institutionId,
        status: ProgramStatus.OPEN,
      });

      logger.info(
        `Found ${activeCount} active programs for institution: ${institutionId}`
      );

      return activeCount;
    } catch (error) {
      logger.error(`Error counting active programs: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get demographic statistics for a program
   * @param {string} programId - The ID of the program
   * @returns {Promise<Object>} Demographic statistics (parity, average age)
   */
  async getProgramDemographicStats(programId) {
    try {
      logger.info(`Getting demographic statistics for program: ${programId}`);

      // Validate if the program ID is valid
      if (!mongoose.Types.ObjectId.isValid(programId)) {
        logger.error(`Invalid program ID: ${programId}`);
        throw new InvalidIdError();
      }

      // Check if the program exists
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Use safer queries with try/catch for each model
      let programProjects = [];
      try {
        // Get all ProgramProject related to this program
        const ProgramProject = mongoose.model("ProgramProject");
        programProjects = await ProgramProject.find({ programId });
      } catch (error) {
        logger.error(`Error accessing ProgramProject model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing program-project data",
          error: error.message,
        };
      }

      if (!programProjects || programProjects.length === 0) {
        return {
          success: true,
          message: "No project found for this program",
          stats: {
            gender: {
              male: { count: 0, percentage: 0 },
              female: { count: 0, percentage: 0 },
              other: { count: 0, percentage: 0 },
              unknown: { count: 0, percentage: 0 },
              total: 0,
            },
            age: {
              average: 0,
              min: 0,
              max: 0,
              ranges: {
                "18-25": 0,
                "26-35": 0,
                "36-45": 0,
                "46-55": 0,
                "56+": 0,
                unknown: 0,
              },
              count: 0,
            },
          },
        };
      }

      // Get the IDs of the projects
      const projectIds = programProjects.map((pp) => pp.projectId);

      let projects = [];
      try {
        // Get the projects with their usagers
        const Project = require("../models/Project"); // Direct model import
        projects = await Project.find({
          _id: { $in: projectIds },
        });
      } catch (error) {
        logger.error(`Error accessing Project model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing project data",
          error: error.message,
        };
      }

      if (!projects || projects.length === 0) {
        return {
          success: true,
          message: "No valid projects found for this program",
          stats: {
            gender: {
              male: { count: 0, percentage: 0 },
              female: { count: 0, percentage: 0 },
              other: { count: 0, percentage: 0 },
              unknown: { count: 0, percentage: 0 },
              total: 0,
            },
            age: {
              average: 0,
              min: 0,
              max: 0,
              ranges: {
                "18-25": 0,
                "26-35": 0,
                "36-45": 0,
                "46-55": 0,
                "56+": 0,
                unknown: 0,
              },
              count: 0,
            },
          },
        };
      }

      // Get the IDs of the usagers
      const usagerIds = projects
        .map((project) => project.usagerId)
        .filter((id) => id); // Filter null/undefined values

      let usagers = [];
      try {
        // Get the usager data
        const Usager = require("../models/Usager"); // Importation directe du modèle
        usagers = await Usager.find({
          _id: { $in: usagerIds },
        });
      } catch (error) {
        logger.error(`Error accessing Usager model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing usager data",
          error: error.message,
        };
      }

      // Initialize the counters
      let maleCount = 0;
      let femaleCount = 0;
      let otherCount = 0;
      let unknownCount = 0;

      let ageSum = 0;
      let ageCount = 0;
      let minAge = Infinity;
      let maxAge = 0;
      const ageRanges = {
        "18-25": 0,
        "26-35": 0,
        "36-45": 0,
        "46-55": 0,
        "56+": 0,
        unknown: 0,
      };

      // Loop through the usagers to calculate the statistics
      usagers.forEach((usager) => {
        // Gender statistics
        if (usager.gender) {
          const gender = usager.gender.toLowerCase();
          if (
            gender === "male" ||
            gender === "homme" ||
            gender === "masculin"
          ) {
            maleCount++;
          } else if (
            gender === "female" ||
            gender === "femme" ||
            gender === "féminin"
          ) {
            femaleCount++;
          } else {
            otherCount++;
          }
        } else {
          unknownCount++;
        }

        // Age statistics
        if (usager.birthdate) {
          const birthdate = new Date(usager.birthdate);
          const today = new Date();
          let age = today.getFullYear() - birthdate.getFullYear();

          // Adjustment if the birthday hasn't passed this year
          const m = today.getMonth() - birthdate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthdate.getDate())) {
            age--;
          }

          // Update age statistics
          ageSum += age;
          ageCount++;

          if (age < minAge) minAge = age;
          if (age > maxAge) maxAge = age;

          // Age classification by range
          if (age >= 18 && age <= 25) {
            ageRanges["18-25"]++;
          } else if (age > 25 && age <= 35) {
            ageRanges["26-35"]++;
          } else if (age > 35 && age <= 45) {
            ageRanges["36-45"]++;
          } else if (age > 45 && age <= 55) {
            ageRanges["46-55"]++;
          } else if (age > 55) {
            ageRanges["56+"]++;
          }
        } else {
          ageRanges["unknown"]++;
        }
      });

      // Calculate percentages for gender
      const totalUsers = maleCount + femaleCount + otherCount + unknownCount;
      const malePercent = totalUsers > 0 ? (maleCount / totalUsers) * 100 : 0;
      const femalePercent =
        totalUsers > 0 ? (femaleCount / totalUsers) * 100 : 0;
      const otherPercent = totalUsers > 0 ? (otherCount / totalUsers) * 100 : 0;
      const unknownPercent =
        totalUsers > 0 ? (unknownCount / totalUsers) * 100 : 0;

      // Calculate the average age
      const averageAge = ageCount > 0 ? ageSum / ageCount : 0;

      // Build the results
      return {
        success: true,
        stats: {
          gender: {
            male: {
              count: maleCount,
              percentage: parseFloat(malePercent.toFixed(2)),
            },
            female: {
              count: femaleCount,
              percentage: parseFloat(femalePercent.toFixed(2)),
            },
            other: {
              count: otherCount,
              percentage: parseFloat(otherPercent.toFixed(2)),
            },
            unknown: {
              count: unknownCount,
              percentage: parseFloat(unknownPercent.toFixed(2)),
            },
            total: totalUsers,
          },
          age: {
            average: parseFloat(averageAge.toFixed(1)),
            min: minAge === Infinity ? 0 : minAge,
            max: maxAge,
            ranges: ageRanges,
            count: ageCount,
          },
        },
      };
    } catch (error) {
      logger.error(
        `Error while retrieving demographic statistics: ${error.message}`
      );
      // Do not propagate the technical error to the higher level, return a structured error response
      return {
        success: false,
        message: "Error while retrieving demographic statistics",
        error: error.message,
      };
    }
  }

  /**
   * Get the participants statistics by phase and step for a program
   * @param {string} programId - The ID of the program
   * @returns {Promise<Object>} Participants statistics by phase and step
   */
  async getProgramParticipantsByPhaseAndStep(programId) {
    try {
      logger.info(
        `Getting participants statistics by phase/step for program: ${programId}`
      );

      // Check if the program ID is valid
      if (!mongoose.Types.ObjectId.isValid(programId)) {
        logger.error(`Invalid program ID: ${programId}`);
        throw new InvalidIdError();
      }

      // Check if the program exists
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Get all ProgramProject related to this program
      let programProjects = [];
      try {
        const ProgramProject = mongoose.model("ProgramProject");
        programProjects = await ProgramProject.find({ programId });
      } catch (error) {
        logger.error(`Error accessing ProgramProject model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing program-project data",
          error: error.message,
        };
      }

      if (!programProjects || programProjects.length === 0) {
        return {
          success: true,
          message: "No project found for this program",
          stats: {
            phases: {},
            steps: {},
            totalParticipants: 0,
          },
        };
      }

      // Get the phases of the program to have the complete information
      let phasePrograms = [];
      try {
        const PhaseProgram = mongoose.model("PhaseProgram");
        phasePrograms = await PhaseProgram.find({ programId })
          .populate("phaseId")
          .populate("steps.stepId");
      } catch (error) {
        logger.error(`Error accessing PhaseProgram model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing program phase data",
          error: error.message,
        };
      }

      // Initialize the counters
      const phaseStats = {};
      const stepStats = {};
      let totalParticipants = 0;

      // Create a mapping of phases and steps to have the names
      const phaseMapping = {};
      const stepMapping = {};

      phasePrograms.forEach((phaseProgram) => {
        if (phaseProgram.phaseId) {
          phaseMapping[phaseProgram.phaseId._id.toString()] = {
            name: phaseProgram.phaseId.name || "Phase without name",
            order: phaseProgram.order || 0,
          };
        }

        phaseProgram.steps.forEach((step) => {
          if (step.stepId) {
            stepMapping[step.stepId._id.toString()] = {
              name: step.stepId.name || "Step without name",
              phaseId: phaseProgram.phaseId._id.toString(),
            };
          }
        });
      });

      // Loop through all ProgramProject to count the participants
      programProjects.forEach((programProject) => {
        let participantCounted = false;

        // Loop through the phases_status of each ProgramProject
        if (
          programProject.phases_status &&
          Array.isArray(programProject.phases_status)
        ) {
          programProject.phases_status.forEach((phaseStatus) => {
            const phaseId = phaseStatus.phaseId.toString();
            const phaseInfo = phaseMapping[phaseId];

            // Check if the phase has a valid status
            if (
              ["pending", "in progress", "completed", "failed"].includes(
                phaseStatus.status
              )
            ) {
              // Initialize the phase counter if necessary
              if (!phaseStats[phaseId]) {
                phaseStats[phaseId] = {
                  phaseId: phaseId,
                  phaseName: phaseInfo ? phaseInfo.name : "Phase inconnue",
                  order: phaseInfo ? phaseInfo.order : 0,
                  participants: 0,
                  statuses: {
                    pending: 0,
                    "in progress": 0,
                    completed: 0,
                    failed: 0,
                  },
                };
              }

              // Count the participant for this phase
              phaseStats[phaseId].participants++;
              phaseStats[phaseId].statuses[phaseStatus.status]++;

              if (!participantCounted) {
                totalParticipants++;
                participantCounted = true;
              }

              // Loop through the steps of this phase
              if (phaseStatus.steps && Array.isArray(phaseStatus.steps)) {
                phaseStatus.steps.forEach((stepStatus) => {
                  const stepId = stepStatus.stepId.toString();
                  const stepInfo = stepMapping[stepId];

                  // Check if the step has a valid status
                  if (
                    ["pending", "in progress", "completed", "failed"].includes(
                      stepStatus.status
                    )
                  ) {
                    // Initialize the step counter if necessary
                    if (!stepStats[stepId]) {
                      stepStats[stepId] = {
                        stepId: stepId,
                        stepName: stepInfo
                          ? stepInfo.name
                          : "Step without name",
                        phaseId: stepInfo ? stepInfo.phaseId : phaseId,
                        phaseName: phaseInfo
                          ? phaseInfo.name
                          : "Phase without name",
                        participants: 0,
                        statuses: {
                          pending: 0,
                          "in progress": 0,
                          completed: 0,
                          failed: 0,
                        },
                      };
                    }

                    // Count the participant for this step
                    stepStats[stepId].participants++;
                    stepStats[stepId].statuses[stepStatus.status]++;
                  }
                });
              }
            }
          });
        }
      });

      // Convert the objects to arrays and sort them
      const sortedPhases = Object.values(phaseStats).sort(
        (a, b) => a.order - b.order
      );
      const sortedSteps = Object.values(stepStats);

      return {
        success: true,
        stats: {
          phases: sortedPhases,
          steps: sortedSteps,
          totalParticipants: totalParticipants,
          summary: {
            totalPhases: sortedPhases.length,
            totalSteps: sortedSteps.length,
            programId: programId,
          },
        },
      };
    } catch (error) {
      logger.error(
        `Error while retrieving participants statistics: ${error.message}`
      );
      return {
        success: false,
        message: "Error while retrieving participants statistics",
        error: error.message,
      };
    }
  }

  /**
   * Get all phases with their steps and statuses for a given program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Program phases with steps and statuses
   */
  async getProgramPhasesWithStepsAndStatuses(programId) {
    try {
      logger.info(
        `Getting phases with steps and statuses for program: ${programId}`
      );

      // Validate program ID format
      if (!mongoose.Types.ObjectId.isValid(programId)) {
        logger.error(`Invalid program ID format: ${programId}`);
        throw new InvalidIdError();
      }

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Retrieve all PhaseProgram entries for this program
      let phasePrograms = [];
      try {
        const PhaseProgram = mongoose.model("PhaseProgram");
        phasePrograms = await PhaseProgram.find({ programId })
          .populate({
            path: "phaseId",
            select: "name description order",
          })
          .populate({
            path: "steps.stepId",
            select: "name description order",
          })
          .sort({ order: 1 });
      } catch (error) {
        logger.error(`Error accessing PhaseProgram model: ${error.message}`);
        return {
          success: false,
          message: "Error accessing program phase data",
          error: error.message,
        };
      }

      if (!phasePrograms || phasePrograms.length === 0) {
        return {
          success: true,
          message: "No phases found for this program",
          phases: [],
        };
      }

      // Format the phases with their steps and statuses
      const formattedPhases = phasePrograms.map((phaseProgram) => {
        const phase = {
          phaseId: phaseProgram.phaseId._id,
          phaseName: phaseProgram.phaseId.name || "Unnamed Phase",
          phaseDescription: phaseProgram.phaseId.description || "",
          phaseOrder: phaseProgram.phaseId.order || 0,
          programPhaseOrder: phaseProgram.order || 0,
          startDate: phaseProgram.startDate,
          endDate: phaseProgram.endDate,
          status: phaseProgram.status,
          createdAt: phaseProgram.createdAt,
          updatedAt: phaseProgram.updatedAt,
          steps: [],
        };

        // Format steps with their statuses
        if (phaseProgram.steps && Array.isArray(phaseProgram.steps)) {
          phase.steps = phaseProgram.steps.map((step) => ({
            stepId: step.stepId._id,
            stepName: step.stepId.name || "Unnamed Step",
            stepDescription: step.stepId.description || "",
            stepOrder: step.stepId.order || 0,
            startDate: step.startDate,
            endDate: step.endDate,
            status: step.status,
            description: step.description || "",
          }));

          // Sort steps by order
          phase.steps.sort((a, b) => a.stepOrder - b.stepOrder);
        }

        return phase;
      });

      // Sort phases by program phase order
      formattedPhases.sort((a, b) => a.programPhaseOrder - b.programPhaseOrder);

      return {
        success: true,
        programId: programId,
        programName: program.name,
        phases: formattedPhases,
        summary: {
          totalPhases: formattedPhases.length,
          totalSteps: formattedPhases.reduce(
            (total, phase) => total + phase.steps.length,
            0
          ),
          phaseStatuses: {
            current: formattedPhases.filter((p) => p.status === "Current Phase")
              .length,
            locked: formattedPhases.filter((p) => p.status === "Locked").length,
            completed: formattedPhases.filter((p) => p.status === "Completed")
              .length,
          },
        },
      };
    } catch (error) {
      logger.error(
        `Error retrieving program phases with steps and statuses: ${error.message}`
      );
      return {
        success: false,
        message: "Error retrieving program phases with steps and statuses",
        error: error.message,
      };
    }
  }

  /**
   * Get important variables for a program and user (OPTIMIZED VERSION)
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Important variables grouped by imprint and dimension
   */
  async getImportantVariables(programId, usagerId) {
    try {
      logger.info(
        `Getting important variables for program: ${programId}, user: ${usagerId}`
      );

      // Get the program and verify it exists
      const program = await this.getById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // 1. Get all program-project relationships for this program in one query
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({ programId })
        .select("projectId")
        .lean();

      if (!programProjects || programProjects.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      const projectIds = programProjects.map((pp) => pp.projectId);

      // 2. Get all exams for these projects and this user in one query
      const Exam = require("../models/Exam");
      const exams = await Exam.find({
        projectId: { $in: projectIds },
        usagerId: usagerId,
      })
        .select("_id")
        .lean();

      if (!exams || exams.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      const examIds = exams.map((exam) => exam._id);

      // 3. Get answers with their basic information
      const Answer = require("../models/Answer");
      const answers = await Answer.find({ examId: { $in: examIds } })
        .select("optionId questionId")
        .lean();

      // 4. Get all unique questionIds and optionIds
      const questionIds = [...new Set(answers.map((a) => a.questionId))];
      const optionIds = [
        ...new Set(answers.map((a) => a.optionId).filter((id) => id)),
      ];

      // 5. Get all questions in a separate query
      const Question = require("../models/Question");
      const questions = await Question.find({
        _id: { $in: questionIds },
      })
        .select("variableId")
        .lean();

      // Create a map of questions for easy lookup
      const questionsMap = questions.reduce((map, question) => {
        map[question._id.toString()] = question;
        return map;
      }, {});

      // 6. Get all variables for these questions
      const variableIds = questions.map((q) => q.variableId).filter((id) => id);
      const Variable = require("../models/Variable");
      const variables = await Variable.find({
        _id: { $in: variableIds },
        children: { $size: 0 }, // Only leaf variables
      })
        .select("name parent children imprintId")
        .lean();

      // Create a map of variables
      const variablesMap = variables.reduce((map, variable) => {
        map[variable._id.toString()] = variable;
        return map;
      }, {});

      // 7. Get all imprints for these variables
      const imprintIds = variables.map((v) => v.imprintId).filter((id) => id);
      const Imprint = require("../models/Imprint");
      const imprintDocuments = await Imprint.find({
        _id: { $in: imprintIds },
      })
        .select("name")
        .lean();

      // Create a map of imprints
      const imprintsMap = imprintDocuments.reduce((map, imprint) => {
        map[imprint._id.toString()] = imprint;
        return map;
      }, {});

      // 8. Get all options in a separate query
      const Option = require("../models/Option");
      const options = await Option.find({
        _id: { $in: optionIds },
        value: { $gte: 5 },
        isItImportant: true,
      }).lean();

      // Create a map of options
      const optionsMap = options.reduce((map, option) => {
        map[option._id.toString()] = option;
        return map;
      }, {});

      // 9. Combine all the data
      const validAnswers = answers
        .filter((answer) => {
          const question = questionsMap[answer.questionId.toString()];
          if (!question) return false;

          const variable = question.variableId
            ? variablesMap[question.variableId.toString()]
            : null;
          if (!variable || !variable.imprintId) return false;

          const option = answer.optionId
            ? optionsMap[answer.optionId.toString()]
            : null;
          if (!option) return false;

          return true;
        })
        .map((answer) => {
          const question = questionsMap[answer.questionId.toString()];
          const variable = variablesMap[question.variableId.toString()];
          const imprint = imprintsMap[variable.imprintId.toString()];
          const option = optionsMap[answer.optionId.toString()];

          return {
            variable,
            imprint,
            option,
          };
        });

      if (validAnswers.length === 0) {
        return {
          program: { id: program._id, name: program.name },
          imprints: [],
        };
      }

      // 10. Get all parent variables (dimensions) in one batch query
      const parentIds = [
        ...new Set(
          validAnswers
            .map((answer) => answer.variable.parent)
            .filter((id) => id)
        ),
      ];

      const parentVariables = {};
      if (parentIds.length > 0) {
        const parents = await Variable.find({
          _id: { $in: parentIds },
          parent: null, // Only root parents (dimensions)
        })
          .select("_id name")
          .lean();

        parents.forEach((parent) => {
          parentVariables[parent._id.toString()] = parent;
        });
      }

      // 11. Group results efficiently
      const result = {};

      validAnswers.forEach((answer) => {
        const variable = answer.variable;
        const imprint = answer.imprint;
        const option = answer.option;

        const imprintId = imprint._id.toString();

        // Initialize imprint if not exists
        if (!result[imprintId]) {
          result[imprintId] = {
            imprint: {
              id: imprint._id,
              name: imprint.name || "Unknown Imprint",
            },
            dimensions: {},
          };
        }

        // Determine dimension (use parent if exists, otherwise the variable itself)
        let dimensionVariable = variable;
        if (variable.parent && parentVariables[variable.parent.toString()]) {
          dimensionVariable = parentVariables[variable.parent.toString()];
        }

        const dimensionId = dimensionVariable._id.toString();

        // Initialize dimension if not exists
        if (!result[imprintId].dimensions[dimensionId]) {
          result[imprintId].dimensions[dimensionId] = {
            dimension: {
              id: dimensionVariable._id,
              name: dimensionVariable.name || "Unknown Dimension",
            },
            importantVariables: [],
          };
        }

        // Check if variable already exists to avoid duplicates
        const existingVariable = result[imprintId].dimensions[
          dimensionId
        ].importantVariables.find(
          (v) => v.id.toString() === variable._id.toString()
        );

        if (!existingVariable) {
          result[imprintId].dimensions[dimensionId].importantVariables.push({
            id: variable._id,
            name: variable.name || "Unknown Variable",
            value: option.value,
            isItImportant: option.isItImportant,
          });
        }
      });

      // 12. Convert to array format
      const imprints = Object.values(result).map((imprintData) => ({
        ...imprintData,
        dimensions: Object.values(imprintData.dimensions),
      }));

      return {
        program: {
          id: program._id,
          name: program.name,
        },
        imprints,
      };
    } catch (error) {
      logger.error(`Error getting important variables: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get important variables for a user (via organizations' projects)
   * Falls back to project-only filter when no usager linkage exists
   */
  async getImportantVariablesByUser(programId, userId) {
    // Get program-projects
    const program = await this.getById(programId);
    if (!program) throw new ProgramNotFoundError();

    const pps = await ProgramProject.find({ programId })
      .select("projectId")
      .lean();
    if (!pps || pps.length === 0) {
      return { program: { id: program._id, name: program.name }, imprints: [] };
    }
    const programProjectIds = pps.map((pp) => pp.projectId);

    // Find user's organizations and corporate projects
    const userOrgs = await UserOrganizationRepository.findByUser(userId);
    if (!userOrgs || userOrgs.length === 0) {
      return { program: { id: program._id, name: program.name }, imprints: [] };
    }
    const orgIds = userOrgs.map((uo) => uo.organisation_id);

    const corpLinks = await CorporateProject.find({
      corporateId: { $in: orgIds },
    })
      .select("projectId")
      .lean();
    const userProjectIds = [
      ...new Set(
        corpLinks
          .flatMap((cp) => (Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]))
          .filter((id) => id)
      ),
    ];

    // Intersect with program's project IDs
    const targetProjectIds = userProjectIds.filter((id) =>
      programProjectIds.some((ppId) => ppId.toString() === id.toString())
    );
    if (targetProjectIds.length === 0) {
      return { program: { id: program._id, name: program.name }, imprints: [] };
    }

    // Get all exams for these projects (no usager filter due to new model)
    const Exam = require("../models/Exam");
    const exams = await Exam.find({ projectId: { $in: targetProjectIds } })
      .select("_id")
      .lean();
    if (!exams || exams.length === 0) {
      return { program: { id: program._id, name: program.name }, imprints: [] };
    }
    const examIds = exams.map((e) => e._id);

    // Reuse downstream of existing method
    const Answer = require("../models/Answer");
    const answers = await Answer.find({ examId: { $in: examIds } })
      .select("optionId questionId")
      .lean();
    const Question = require("../models/Question");
    const questions = await Question.find({
      _id: { $in: [...new Set(answers.map((a) => a.questionId))] },
    })
      .select("variableId")
      .lean();
    const questionsMap = questions.reduce((m, q) => {
      m[q._id.toString()] = q;
      return m;
    }, {});
    const Variable = require("../models/Variable");
    const variables = await Variable.find({
      _id: {
        $in: questions
          .map((q) => q.variableId)
          .filter((id) => id),
      },
      children: { $size: 0 },
    })
      .select("name parent children imprintId")
      .lean();
    const variablesMap = variables.reduce((m, v) => {
      m[v._id.toString()] = v;
      return m;
    }, {});
    const Imprint = require("../models/Imprint");
    const imprintsDocs = await Imprint.find({
      _id: { $in: variables.map((v) => v.imprintId).filter((id) => id) },
    })
      .select("name")
      .lean();
    const imprintsMap = imprintsDocs.reduce((m, d) => {
      m[d._id.toString()] = d;
      return m;
    }, {});
    const Option = require("../models/Option");
    const options = await Option.find({
      _id: {
        $in: [
          ...new Set(answers.map((a) => a.optionId).filter((id) => id)),
        ],
      },
      value: { $gte: 5 },
      isItImportant: true,
    }).lean();
    const optionsMap = options.reduce((m, o) => {
      m[o._id.toString()] = o;
      return m;
    }, {});

    const validAnswers = answers
      .filter((a) => {
        const q = questionsMap[a.questionId?.toString()];
        if (!q) return false;
        const v = q.variableId ? variablesMap[q.variableId?.toString()] : null;
        if (!v || !v.imprintId) return false;
        const opt = a.optionId ? optionsMap[a.optionId?.toString()] : null;
        return !!opt;
      })
      .map((a) => {
        const q = questionsMap[a.questionId.toString()];
        const v = variablesMap[q.variableId.toString()];
        const im = imprintsMap[v.imprintId.toString()];
        const opt = optionsMap[a.optionId.toString()];
        return { variable: v, imprint: im, option: opt };
      });
    if (validAnswers.length === 0) {
      return { program: { id: program._id, name: program.name }, imprints: [] };
    }

    const parentIds = [
      ...new Set(
        validAnswers.map((ans) => ans.variable.parent).filter((id) => id)
      ),
    ];
    const parentVariables = {};
    if (parentIds.length > 0) {
      const parents = await Variable.find({
        _id: { $in: parentIds },
        parent: null,
      })
        .select("_id name")
        .lean();
      parents.forEach((p) => (parentVariables[p._id.toString()] = p));
    }

    const result = {};
    validAnswers.forEach((ans) => {
      const variable = ans.variable;
      const imprint = ans.imprint;
      const option = ans.option;
      const imprintId = imprint._id.toString();
      if (!result[imprintId]) {
        result[imprintId] = {
          imprint: { id: imprint._id, name: imprint.name || "Unknown Imprint" },
          dimensions: {},
        };
      }
      let dimVar = variable;
      if (variable.parent && parentVariables[variable.parent.toString()]) {
        dimVar = parentVariables[variable.parent.toString()];
      }
      const dimId = dimVar._id.toString();
      if (!result[imprintId].dimensions[dimId]) {
        result[imprintId].dimensions[dimId] = {
          dimension: { id: dimVar._id, name: dimVar.name || "Unknown Dimension" },
          importantVariables: [],
        };
      }
      const exists = result[imprintId].dimensions[dimId].importantVariables.find(
        (v) => v.id.toString() === variable._id.toString()
      );
      if (!exists) {
        result[imprintId].dimensions[dimId].importantVariables.push({
          id: variable._id,
          name: variable.name || "Unknown Variable",
          value: option.value,
          isItImportant: option.isItImportant,
        });
      }
    });

    const imprints = Object.values(result).map((imprintData) => ({
      ...imprintData,
      dimensions: Object.values(imprintData.dimensions),
    }));
    return { program: { id: program._id, name: program.name }, imprints };
  }

  async deleteProgram(id) {
    try {
      // Check if program exists
      const program = await programRepository.findById(id);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Check if program has associated data (participants, projects, etc.)
      // This is a safety check before deletion
      const programProjects = await require("../models/ProgramProject").find({
        programId: id,
      });
      if (programProjects.length > 0) {
        throw new ProgramHasParticipantsError();
      }

      // Delete associated data first
      try {
        await Promise.all([
          require("../models/CriteriaEligibility").deleteMany({
            programId: id,
          }),
          require("../models/CriteriaAssessment").deleteMany({ programId: id }),
          require("../models/PhaseProgram").deleteMany({ programId: id }),
        ]);
      } catch (cascadeError) {
        logger.error(
          `Failed to delete associated data for program ${id}: ${cascadeError.message}`
        );
        throw new ProgramDeletionCascadeFailedError();
      }

      // Delete the program
      const deletedProgram = await programRepository.deleteById(id);

      if (!deletedProgram) {
        throw new ProgramDeleteFailedError();
      }

      logger.info(`Program ${id} deleted successfully`);
      return { success: true, message: "Program deleted successfully" };
    } catch (error) {
      logger.error(`Error deleting program ${id}: ${error.message}`);
      if (
        error instanceof ProgramNotFoundError ||
        error instanceof ProgramDeleteFailedError ||
        error instanceof ProgramHasParticipantsError ||
        error instanceof ProgramDeletionCascadeFailedError
      ) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ProgramService();
