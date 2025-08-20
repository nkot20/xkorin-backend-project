const ProgramRepository = require("../repositories/ProgramRepository");
const ProgramService = require("../services/ProgramService");
const logger = require("../logger");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const InvalidProgramIdFormatError = require("../exceptions/InvalidProgramIdFormatError");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const User = require("../models/User");
const Usager = require("../models/Usager");
const PhaseProgram = require("../models/PhaseProgram");
const Program = require("../models/Program");
const handleErrorResponse = (res, error, lang = "fr") => {
  const statusCode = error.statusCode || 500;
  const message =
    error.message ||
    (lang === "fr" ? "Une erreur est survenue" : "An error occurred");

  return res.status(statusCode).json({
    success: false,
    message,
  });
};
class ProgramController {
  async listProgramsByInstitution(req, res, next) {
    const options = {
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 10,
      search: req.query.search || "",
      sortDirection: req.query.order === "asc" ? -1 : 1,
      sortBy: req.query.sort || "createdAt",
    };

    try {
      const response = await ProgramService.listProgramsByInstitution(
        req.params.institutionId,
        options
      );

      const pagination = {
        hasNextPage: response.pagination.hasNextPage,
        hasPrevPage: response.pagination.hasPrevPage,
        limit: response.pagination.limit,
        nextPage: response.pagination.nextPage,
        page: response.pagination.page - 1,
        pagingCounter: response.pagination.pagingCounter,
        prevPage: response.pagination.prevPage,
        totalDocs: response.pagination.totalDocs,
        totalPages: response.pagination.totalPages,
      };

      res.status(200).json({ programs: response.programs, pagination });
    } catch (error) {
      console.error("Error in controller:", error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

  /**
   * Create a new program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async create(req, res, next) {
    try {
      const { institutionId } = req.params;
      const payload = { ...req.body, institutionId };

      // Convert imprintIds to array if it's a string
      if (payload.imprintIds && !Array.isArray(payload.imprintIds)) {
        if (typeof payload.imprintIds === "string") {
          payload.imprintIds = [payload.imprintIds];
        }
      }

      // Handle uploaded files if they exist
      if (req.files) {
        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
        }

        // Process signature file if uploaded
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          // Store relative path to the signature file
          payload.coordinatorSignature = `/${signatureFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      const program = await ProgramService.create(payload);
      res.status(200).json({
        message: "Program created successfully",
        program: {
          id: program._id,
          name: program.name,
          status: program.status,
          createdAt: program.createdAt,
        },
      });
    } catch (error) {
      logger.error(`Error creating program: ${error.message}`);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      } else {
        res.status(500).json({
          code: "PROGRAM_CREATION_FAILED",
          message: error.message || "Error creating program.",
        });
      }
    }
  }

  /**
   * Update an existing program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async update(req, res, next) {
    try {
      const programId = req.params.id;
      const payload = req.body;

      // Convert imprintIds to array if it's a string
      if (payload.imprintIds && !Array.isArray(payload.imprintIds)) {
        if (typeof payload.imprintIds === "string") {
          payload.imprintIds = [payload.imprintIds];
        }
      }

      // Handle uploaded files if they exist
      if (req.files) {
        // Process logo file if uploaded
        if (req.files.logoProgram && req.files.logoProgram.length > 0) {
          const logoFile = req.files.logoProgram[0];
          // Store relative path to the logo file
          payload.logoProgram = `/${logoFile.path.replace(/\\/g, "/")}`;
        }

        // Process signature file if uploaded
        if (
          req.files.coordinatorSignature &&
          req.files.coordinatorSignature.length > 0
        ) {
          const signatureFile = req.files.coordinatorSignature[0];
          // Store relative path to the signature file
          payload.coordinatorSignature = `/${signatureFile.path.replace(
            /\\/g,
            "/"
          )}`;
        }
      }

      const updatedProgram = await ProgramService.update(programId, payload);
      res.status(200).json({
        message: "Program updated successfully",
        program: {
          id: updatedProgram._id,
          name: updatedProgram.name,
          status: updatedProgram.status,
          updatedAt: updatedProgram.updatedAt,
        },
      });
    } catch (error) {
      logger.error(`Error updating program: ${error.message}`);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      res.status(500).json({
        code: "PROGRAM_UPDATE_FAILED",
        message: error.message || "Failed to update program",
      });
    }
  }

  /**
   * List programs by institution without pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithoutPagination(req, res, next) {
    try {
      const institutionId = req.params.institutionId;
      const programs =
        await ProgramService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      res.status(200).json(programs);
    } catch (error) {
      next(error);
    }
  }

  /**
   * List programs by institution with pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listWithPagination(req, res, next) {
    try {
      const institutionId = req.params.institutionId;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        search: req.query.search || "",
        sortDirection: req.query.order === "asc" ? -1 : 1,
        sortBy: req.query.sort || "createdAt",
      };
      const response = await ProgramService.listProgramsByInstitution(
        institutionId,
        options
      );

      const pagination = {
        hasNextPage: response.hasNextPage,
        hasPrevPage: response.hasPrevPage,
        limit: response.limit,
        nextPage: response.nextPage,
        page: response.page - 1,
        pagingCounter: response.pagingCounter,
        prevPage: response.prevPage,
        totalDocs: response.totalDocs,
        totalPages: response.totalPages,
      };

      res.status(200).json({ programs: response.docs, pagination });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Archive a program.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async archive(req, res, next) {
    try {
      const programId = req.params.id;
      const archivedProgram = await ProgramService.archiveProgram(programId);
      res
        .status(200)
        .json({ message: "Program archived successfully", archivedProgram });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all programs.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAll(req, res, next) {
    try {
      const programs = await ProgramService.getAll();
      res.status(200).json(programs);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get comprehensive program details by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getProgramDetails(req, res) {
    try {
      const programId = req.params.id;
      const details = await ProgramService.getProgramCompleteDetails(programId);
      res.status(200).json(details);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  async getUserPrograms(req, res) {
    try {
      const { userId } = req.params;
      const programs = await ProgramService.getUserPrograms(userId);
      res.status(200).json(programs);
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }
  //done
  async countProgramsByStatus() {
    try {
      const statuses = Object.values(ProgramStatus);

      const statusCounts = {};
      for (const status of statuses) {
        const count = await ProgramRepository.countByStatus(status);
        statusCounts[status] = count;
      }

      return statusCounts;
    } catch (error) {
      throw error;
    }
  }

  async getProgramsAffiliatedByUsagerId(req, res) {
    try {
      const usagerId = req.params.usagerId;

      const response = await ProgramService.getProgramsAffiliatedByUsagerId(
        usagerId
      );

      res.status(200).json(response);
    } catch (error) {
      logger.error(
        "Error in getProgramsAffiliatedByUsagerId controller:",
        error
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }

      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Add a user to a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async addUsagerToProgram(req, res) {
    try {
      const { programId, usagerId } = req.body;

      const updatedProgram = await ProgramService.addUsagerToProgram(
        programId,
        usagerId
      );

      return res.status(200).json({
        success: true,
        message: "Usager added to program successfully",
        data: updatedProgram,
      });
    } catch (error) {
      logger.error(`Error in addUsagerToProgram: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to add usager to program",
      });
    }
  }

  /**
   * Remove a user from a program
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Updated program
   */
  async removeUsagerFromProgram(req, res) {
    try {
      const { programId, usagerId } = req.body;

      const updatedProgram = await ProgramService.removeUsagerFromProgram(
        programId,
        usagerId
      );

      return res.status(200).json({
        success: true,
        message: "Usager removed from program successfully",
        data: updatedProgram,
      });
    } catch (error) {
      logger.error(`Error in removeUsagerFromProgram: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to remove usager from program",
      });
    }
  }

  /**
   * Get all programs with their associated users
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} List of programs with their users
   */
  async getProgramsWithUsagers(req, res) {
    try {
      const programs = await ProgramService.getProgramsWithUsagers();

      return res.status(200).json({
        success: true,
        data: programs,
      });
    } catch (error) {
      logger.error(`Error in getProgramsWithUsagers: ${error.message}`);

      return res.status(500).json({
        success: false,
        message: error.message || "Failed to get programs with usagers",
      });
    }
  }

  /**
   * Get all open programs with specific information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getOpenPrograms(req, res) {
    try {
      const programs = await ProgramService.getOpenPrograms();
      return res.status(200).json(programs);
    } catch (error) {
      logger.error(`Error in getOpenPrograms controller: ${error.message}`);

      if (error && typeof error === "object" && error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      }

      return res.status(500).json({
        code: "SERVER_INTERNAL_ERROR",
        message: error.message || "Failed to get programs open",
      });
    }
  }

  /**
   * Get eligibility criteria for a program
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Response with eligibility criteria and their match with user data
   */
  async getEligibilityCriteria(req, res) {
    try {
      const { programId } = req.params;
      const { userId } = req.query;

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        return res.status(404).json({
          success: false,
          message: "Program not found",
        });
      }

      // Get active eligibility criteria for this program
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId,
        isActive: true,
      })
        .populate("standardFieldId")
        .populate("optionId");

      if (!eligibilityCriteria || eligibilityCriteria.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No eligibility criteria defined for this program",
          criteria: [],
        });
      }

      // If userId is provided, get user information
      let userFields = {};
      if (userId) {
        const user = await User.findById(userId);
        const usager = await Usager.findOne({ user_id: userId });

        if (user && usager) {
          userFields = {
            ...user.toObject(),
            ...usager.toObject(),
          };

          // Remove sensitive fields
          delete userFields.password;
          delete userFields.salt;
          delete userFields.resetToken;
          delete userFields.resetTokenExpiration;
          delete userFields.validationToken;
          delete userFields.validationExpirationToken;
        }
      }

      // Transform criteria for frontend
      const formattedCriteria = eligibilityCriteria.map((criterion) => {
        const standardField = criterion.standardFieldId;
        const option = criterion.optionId;
        const fieldName = standardField.name;

        // Check if value is available in user data
        const userValue = userFields[fieldName];
        const hasUserValue = userValue !== undefined && userValue !== null;

        return {
          id: criterion._id,
          fieldId: standardField._id,
          fieldName: fieldName,
          displayName: criterion.name || standardField.name,
          description: criterion.description || standardField.description,
          type: standardField.type,
          options: standardField.options,
          validationRules: criterion.validationRules,
          userValue: hasUserValue ? userValue : null,
          isPreFilled: hasUserValue,
          // Include weight information from optionId
          weight: option ? option.value : 3, // Default weight if option not found
          option: option
            ? {
                id: option._id,
                value: option.value,
                label: option.fr || option.en || "No label",
                isImportant: option.isItImportant,
              }
            : null,
        };
      });

      return res.status(200).json({
        success: true,
        criteria: formattedCriteria,
        summary: {
          totalCriteria: formattedCriteria.length,
          preFilledCriteria: formattedCriteria.filter((c) => c.isPreFilled)
            .length,
          remainingToFill: formattedCriteria.filter((c) => !c.isPreFilled)
            .length,
        },
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "An error occurred while retrieving eligibility criteria",
        error: error.message,
      });
    }
  }

  /**
   * Get all phases and steps of a program
   *
   * @param {Object} req - Express request
   * @param {Object} res - Express response
   * @returns {Object} Program phases and steps
   */
  async getProgramPhases(req, res) {
    try {
      const { programId } = req.params;

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        return res.status(404).json({
          success: false,
          message: "Program not found",
        });
      }

      // Get all program phases, sorted by order
      const phases = await PhaseProgram.find({ programId })
        .sort({ order: 1 })
        .populate("phaseId")
        .populate("steps.stepId");

      if (!phases || phases.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No phases defined for this program",
          phases: [],
        });
      }

      // Format response for frontend
      const formattedPhases = phases.map((phase) => {
        return {
          id: phase._id,
          phaseId: phase.phaseId._id,
          phaseName: phase.phaseId.name || "Unnamed Phase",
          description: phase.phaseId.description || "",
          startDate: phase.startDate,
          endDate: phase.endDate,
          status: phase.status,
          order: phase.order,
          steps: phase.steps.map((step) => ({
            stepId: step.stepId._id,
            stepName: step.stepId.name || "Unnamed Step",
            description: step.description || step.stepId.description || "",
            startDate: step.startDate,
            endDate: step.endDate,
            status: step.status,
          })),
        };
      });

      return res.status(200).json({
        success: true,
        phases: formattedPhases,
      });
    } catch (error) {
      logger.error(`Error retrieving program phases: ${error.message}`, {
        error,
      });
      return res.status(500).json({
        success: false,
        message: "An error occurred while retrieving program phases",
        error: error.message,
      });
    }
  }

  /**
   * List programs by institution with the new pagination method that includes participant count.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listProgramsWithParticipantCount(req, res, next) {
    try {
      const institutionId = req.params.institutionId;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        search: req.query.search || "",
        sortDirection: req.query.order === "asc" ? 1 : -1,
        sortBy: req.query.sort || "createdAt",
      };

      const response =
        await ProgramService.listProgramsByInstitutionWithPagination(
          institutionId,
          options
        );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get candidatures of a user for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserCandidatures(req, res) {
    try {
      const { programId, usagerId } = req.params;
      const candidatures = await ProgramService.getUserCandidatures(
        programId,
        usagerId
      );
      res.status(200).json({ candidatures });
    } catch (error) {
      logger.error("Error fetching user candidatures:", error);
      res.status(500).json({
        message: "Erreur lors de la récupération des candidatures",
        error: error.message,
      });
    }
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllUserCandidatures(req, res) {
    try {
      const { usagerId } = req.params;
      const candidatures = await ProgramService.getAllUserCandidatures(
        usagerId
      );
      res.status(200).json({ candidatures });
    } catch (error) {
      logger.error("Error fetching all user candidatures:", error);

      // Handle specific error types
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      }

      // Default error response
      res.status(500).json({
        message: "Erreur lors de la récupération des candidatures",
        error: error.message,
      });
    }
  }

  /**
   * Get detailed information about a specific candidature (application)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCandidatureDetail(req, res) {
    try {
      const { programProjectId } = req.params;
      const candidatureDetail = await ProgramService.getCandidatureDetail(
        programProjectId
      );
      res.status(200).json({ candidatureDetail });
    } catch (error) {
      logger.error("Error fetching candidature details:", error);

      // Handle specific error types
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      }

      // Default error response
      res.status(500).json({
        message: "Erreur lors de la récupération des détails de la candidature",
        error: error.message,
      });
    }
  }

  /**
   * @route GET /active-count/:institutionId
   * @desc Get count of active programs for an institution
   * @access Private
   */
  async getActiveProgramsCount(req, res) {
    try {
      const { institutionId } = req.params;

      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required",
        });
      }

      logger.info(
        `Request to get active programs count for institution: ${institutionId}`
      );

      const activeCount = await ProgramService.getActivePrograms(institutionId);

      logger.info(
        `Successfully retrieved active programs count: ${activeCount}`
      );

      return res.status(200).json({
        success: true,
        data: {
          count: activeCount,
          institutionId,
        },
        message: `Retrieved active programs count for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getActiveProgramsCount: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr"),
        });
      }
    }
  }

  /**
   * Get important variables for a program and user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getImportantVariables(req, res) {
    try {
      const { programId, usagerId } = req.params;

      if (!programId || !usagerId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETERS",
          message: "Program ID and User ID are required",
        });
      }

      logger.info(
        `Request to get important variables for program: ${programId}, user: ${usagerId}`
      );

      const importantVariables = await ProgramService.getImportantVariables(
        programId,
        usagerId
      );

      logger.info(`Successfully retrieved important variables`);

      return res.status(200).json({
        success: true,
        data: importantVariables,
        message: `Retrieved important variables for program ID: ${programId} and user ID: ${usagerId}`,
      });
    } catch (error) {
      logger.error(`Error in getImportantVariables: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr"),
        });
      }
    }
  }

  /**
   * Get the demographic statistics for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramDemographicStats(req, res) {
    try {
      const { programId } = req.params;
      
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "The program ID is required"
        });
      }
      
      const stats = await ProgramService.getProgramDemographicStats(programId);
      return res.status(200).json(stats);
    } catch (error) {
      logger.error(`Error in getProgramDemographicStats controller: ${error.message}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr")
        });
      }
    }
  }

  /**
   * Get the participants statistics by phase and step for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramParticipantsByPhaseAndStep(req, res) {
    try {
      const { programId } = req.params;
      
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "The program ID is required"
        });
      }
      
      const stats = await ProgramService.getProgramParticipantsByPhaseAndStep(programId);
      return res.status(200).json(stats);
    } catch (error) {
      logger.error(`Erreur dans getProgramParticipantsByPhaseAndStep controller: ${error.message}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "fr")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "fr")
        });
      }
    }
  }

  /**
   * Get all phases with their steps and statuses for a given program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramPhasesWithStepsAndStatuses(req, res) {
    try {
      const { programId } = req.params;
      
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "Program ID is required"
        });
      }
      
      const phases = await ProgramService.getProgramPhasesWithStepsAndStatuses(programId);
      return res.status(200).json(phases);
    } catch (error) {
      logger.error(`Error in getProgramPhasesWithStepsAndStatuses controller: ${error.message}`);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en")
        });
      }
    }
  }

  async deleteProgram(req, res) {
    try {
      const { id } = req.params;
      
      // Validate MongoDB ObjectId
      const mongoose = require('mongoose');
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new InvalidProgramIdFormatError();
      }

      const result = await ProgramService.deleteProgram(id);
      
      return res.status(200).json({
        success: true,
        message: result.message
      });
    } catch (error) {
      logger.error("Error deleting program:", error);
      
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en")
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en")
        });
      }
    }
  }
}

module.exports = new ProgramController();
