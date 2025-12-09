const ProgramRepository = require("../repositories/ProgramRepository");
const ProgramService = require("../services/ProgramService");
const logger = require("../logger");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const InvalidProgramIdFormatError = require("../exceptions/InvalidProgramIdFormatError");
const CriteriaEligibility = require("../models/CriteriaEligibility.js");
const User = require("../models/User.js");
const Usager = require("../models/Usager.js");
const PhaseProgram = require("../models/PhaseProgram.js");
const Program = require("../models/Program.js");
const ProgramProjectStepService = require("../services/ProgramProjectStepService");
const mongoose = require("mongoose");
const {
  FIELD_CONDITIONS,
  requiresCriteria,
} = require("../utils/criteriaValidation");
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
  constructor() {
    this.getCandidatureDetail = this.getCandidatureDetail.bind(this);
    this.enhancePhasesWithProjectSteps =
      this.enhancePhasesWithProjectSteps.bind(this);
    this.buildActionsFromProjectStep =
      this.buildActionsFromProjectStep.bind(this);
    this.buildDefaultActionsForStep =
      this.buildDefaultActionsForStep.bind(this);
    this.calculatePhaseUserStatus = this.calculatePhaseUserStatus.bind(this);
    this.getStatusStyle = this.getStatusStyle.bind(this);
    this.getActionTranslations = this.getActionTranslations.bind(this);
  }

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
          message: error.getMessage(req.lang || "en"),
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
      const usagerId = req.params.userId || req.params.usagerId;
      let response;
      // If param corresponds to a User, use new UserOrganisation-based flow
      const maybeUser = mongoose.Types.ObjectId.isValid(usagerId)
        ? await User.findById(usagerId).lean()
        : null;
      if (maybeUser) {
        response = await ProgramService.getProgramsAffiliatedByUserId(
          maybeUser._id
        );
      } else {
        response = await ProgramService.getProgramsAffiliatedByUsagerId(
          usagerId
        );
      }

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
      const programs = await ProgramService.getOpenPrograms(req);
      return res.status(200).json(programs);
    } catch (error) {
      logger.error(`Error in getOpenPrograms controller: ${error.message}`);

      if (error && typeof error === "object" && error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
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

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        return res.status(404).json({
          success: false,
          message: "Program not found",
        });
      }

      // Get active eligibility criteria for this program
      let criteriaQuery = CriteriaEligibility.find({
        programId,
        isActive: true,
      });

      if (criteriaQuery && typeof criteriaQuery.populate === "function") {
        criteriaQuery = criteriaQuery.populate("standardFieldId");
      }
      if (criteriaQuery && typeof criteriaQuery.populate === "function") {
        criteriaQuery = criteriaQuery.populate("optionId");
      }

      let eligibilityCriteria;
      if (criteriaQuery && typeof criteriaQuery.lean === "function") {
        eligibilityCriteria = await criteriaQuery.lean();
      } else if (criteriaQuery && typeof criteriaQuery.exec === "function") {
        eligibilityCriteria = await criteriaQuery.exec();
      } else {
        eligibilityCriteria = await criteriaQuery;
      }

      if (!eligibilityCriteria || eligibilityCriteria.length === 0) {
        return res.status(200).json({
          success: true,
          message: "No eligibility criteria defined for this program",
          criteria: [],
          summary: {
            totalCriteria: 0,
            activeCriteria: 0,
            applicantCriteria: 0,
            projectCriteria: 0,
          },
        });
      }

      const { userId } = req.query || {};
      let userProfile = null;
      let userAdditionalData = null;

      if (userId) {
        const [userDoc, usagerDoc] = await Promise.all([
          User.findById(userId),
          Usager.findOne({ user_id: userId }),
        ]);

        userProfile = userDoc
          ? typeof userDoc.toObject === "function"
            ? userDoc.toObject()
            : userDoc
          : null;
        userAdditionalData = usagerDoc
          ? typeof usagerDoc.toObject === "function"
            ? usagerDoc.toObject()
            : usagerDoc
          : null;
      }

      const formattedCriteria = eligibilityCriteria.map((criterion) => {
        const field =
          criterion.standardFieldId &&
          typeof criterion.standardFieldId === "object"
            ? criterion.standardFieldId
            : null;

        const fieldName = field?.name || criterion.name || null;
        const fieldDescription =
          criterion.description || field?.description || null;
        const fieldType = field?.type || null;

        const availableConditions = fieldType
          ? FIELD_CONDITIONS[fieldType] || []
          : [];
        const fieldRequiresCriteria = fieldType
          ? requiresCriteria(fieldType)
          : false;

        const responseObject = {
          id: criterion._id,
          programId: criterion.programId,
          entity: criterion.entity || "applicant",
          isActive: criterion.isActive,
          fieldId: field?._id || criterion.standardFieldId || null,
          fieldName,
          fieldType,
          description: fieldDescription,
          availableConditions,
          requiresCriteria: fieldRequiresCriteria,
          validationRules: (criterion.validationRules || []).map((rule) => ({
            type: rule.type,
            value: rule.value ?? null,
            values: rule.values || [],
            errorMessage: rule.errorMessage || null,
          })),
          options: Array.isArray(field?.options)
            ? field.options.map((option) =>
                typeof option === "string"
                  ? { value: option, label: option }
                  : option
              )
            : [],
          userValue: null,
          isPreFilled: false,
        };

        if (fieldName) {
          const profileValue =
            userProfile &&
            Object.prototype.hasOwnProperty.call(userProfile, fieldName)
              ? userProfile[fieldName]
              : undefined;
          const usagerValue =
            userAdditionalData &&
            Object.prototype.hasOwnProperty.call(userAdditionalData, fieldName)
              ? userAdditionalData[fieldName]
              : undefined;

          const resolvedValue =
            profileValue !== undefined ? profileValue : usagerValue;

          if (resolvedValue !== undefined) {
            responseObject.userValue = resolvedValue;
            responseObject.isPreFilled = true;
          }
        }

        return responseObject;
      });

      const summary = {
        totalCriteria: formattedCriteria.length,
        activeCriteria: formattedCriteria.filter((c) => c.isActive).length,
        applicantCriteria: formattedCriteria.filter(
          (c) => c.entity === "applicant"
        ).length,
        projectCriteria: formattedCriteria.filter((c) => c.entity === "project")
          .length,
      };

      return res.status(200).json({
        success: true,
        criteria: formattedCriteria,
        summary,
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
   * List programs by user organisation without pagination.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async listProgramsByUserOrganisation(req, res, next) {
    try {
      const userOrganisationId = req.params.userOrganisationId;

      const programs =
        await ProgramService.listProgramsByUserOrganisationWithoutPagination(
          userOrganisationId,
          req
        );

      res.status(200).json(programs);
    } catch (error) {
      next(error);
    }
  }

  async listAllProgramsByUserOrganisation(req, res, next) {
    try {
      const userOrganisationId = req.params.userOrganisationId;
      const options = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || 10,
        search: req.query.search || "",
        sortDirection: req.query.order === "asc" ? 1 : -1,
        sortBy: req.query.sort || "createdAt",
      };

      const response = await ProgramService.listAllProgramsByUserOrganisation(
        userOrganisationId,
        options
      );

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }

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
      const programId = req.params.programId;
      const userId = req.params.userId || req.params.usagerId;

      // Validate parameters
      if (!programId || !userId) {
        return res.status(400).json({
          success: false,
          message: "Program ID and User ID are required",
        });
      }

      // Validate ObjectId formats
      if (
        !mongoose.Types.ObjectId.isValid(programId) ||
        !mongoose.Types.ObjectId.isValid(userId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid ID format",
        });
      }

      logger.info(
        `Fetching candidatures for user ${userId} in program ${programId}`
      );

      // Check if user exists
      const user = await User.findById(userId).lean();
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      // Get candidatures for the specific program
      const candidatures = await ProgramService.getUserCandidaturesByUser(
        programId,
        userId
      );

      logger.info(
        `Found ${candidatures.length} candidatures for user ${userId} in program ${programId}`
      );

      res.status(200).json({
        success: true,
        candidatures,
        count: candidatures.length,
      });
    } catch (error) {
      logger.error("Error fetching user candidatures:", error);
      res.status(500).json({
        success: false,
        message: "Error fetching user candidatures: " + error.message,
        error: error.message,
      });
    }
  }

  /**
   * Get all candidatures of a user organization across all programs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllUserCandidatures(req, res) {
    try {
      const userOrganisationId =
        req.params.userId || req.params.userOrganisationId;

      // Validate userOrganisationId
      if (!userOrganisationId) {
        return res.status(400).json({
          success: false,
          message: "User Organisation ID is required",
        });
      }

      // Validate ObjectId format
      if (!mongoose.Types.ObjectId.isValid(userOrganisationId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid User Organisation ID format",
        });
      }

      logger.info(
        `Fetching candidatures for user organisation: ${userOrganisationId}`
      );

      // Check if user organisation exists
      const UserOrganisation = require("../models/UserOrganisation");
      const userOrganisation = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrganisation) {
        return res.status(404).json({
          success: false,
          message: "User Organisation not found",
        });
      }

      // Get candidatures using the UserOrganisation-based method
      const candidatures =
        await ProgramService.getAllUserCandidaturesByUserOrganisation(
          userOrganisationId
        );

      logger.info(
        `Found ${candidatures.length} candidatures for user organisation: ${userOrganisationId}`
      );

      res.status(200).json({
        success: true,
        candidatures,
        count: candidatures.length,
      });
    } catch (error) {
      logger.error("Error fetching all user candidatures:", error);

      // Handle specific error types
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      // Default error response
      res.status(500).json({
        success: false,
        message: "Error fetching all user candidatures: " + error.message,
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
      const lang = req.lang || "en"; // Get language from request (fr or en), fallback to fr

      // Get basic candidature details
      const candidatureDetail = await ProgramService.getCandidatureDetail(
        programProjectId
      );

      // Enhance phases with ProgramProjectStep information
      try {
        const enhancedPhases = await this.enhancePhasesWithProjectSteps(
          candidatureDetail.phases || [],
          programProjectId,
          lang,
          candidatureDetail.programProject // Pass programProject for context
        );

        // Replace the phases in candidatureDetail with enhanced ones
        candidatureDetail.phases = enhancedPhases;

        logger.info(
          `Enhanced phases with ProgramProjectStep data for program project ${programProjectId}`
        );
      } catch (stepError) {
        logger.warn(
          `Could not enhance phases with project steps for ${programProjectId}: ${stepError.message}`
        );
        // Don't fail the entire request if enhancement fails
      }

      // The response structure remains the same, but phases are enhanced
      const enhancedResponse = candidatureDetail;

      res.status(200).json({ candidatureDetail: enhancedResponse });
    } catch (error) {
      logger.error("Error fetching candidature details:", error);

      // Handle specific error types
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }

      // Default error response
      res.status(500).json({
        message: "Error fetching candidature details: " + error.message,
        error: error.message,
      });
    }
  }

  /**
   * Enhance phases with ProgramProjectStep information
   * @param {Array} phases - Existing phases array
   * @param {string} programProjectId - Program project ID
   * @param {string} lang - Language code (fr, en)
   * @param {Object} programProject - ProgramProject data for context
   * @returns {Array} Enhanced phases with project step information
   */
  async enhancePhasesWithProjectSteps(phases, programProjectId, lang, programProject = null) {
    try {
      // Get all ProgramProjectStep data for this project
      const projectSteps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );

      // Create a map of stepId -> ProgramProjectStep for quick lookup
      const projectStepMap = new Map();
      projectSteps.forEach((projectStep) => {
        projectStepMap.set(projectStep.stepId.toString(), projectStep);
      });

      // Enhance each phase and its steps
      const enhancedPhases = await Promise.all(phases.map(async (phase) => {
        const enhancedSteps = await Promise.all(phase.steps.map(async (step) => {
          // Get the corresponding ProgramProjectStep data
          const projectStep = projectStepMap.get(step.data?.stepId?.toString());

          if (projectStep) {
            // Replace userStatus with ProgramProjectStep status and style
            return {
              ...step,
              userStatus: projectStep.status,
              userStatusStyle: projectStep.statusStyle,
              actions: await this.buildActionsFromProjectStep(
                projectStep,
                step,
                lang,
                programProject
              ),
              metadata: projectStep.metadata || {},
              completedAt: projectStep.completedAt,
              rejectedAt: projectStep.rejectedAt,
              rejectionReason: projectStep.rejectionReason,
            };
          }

          // If no ProgramProjectStep found, keep original data
          return step;
        }));

        // Update phase userStatus based on its steps
        const phaseUserStatus = this.calculatePhaseUserStatus(enhancedSteps);
        const phaseUserStatusStyle = this.getStatusStyle(phaseUserStatus);

        return {
          ...phase,
          userStatus: phaseUserStatus,
          userStatusStyle: phaseUserStatusStyle,
          steps: enhancedSteps,
        };
      }));

      return enhancedPhases;
    } catch (error) {
      logger.error(
        `Error enhancing phases with project steps: ${error.message}`
      );
      return phases; // Return original phases if enhancement fails
    }
  }

  /**
   * Build actions array from ProgramProjectStep data
   * @param {Object} projectStep - ProgramProjectStep data
   * @param {Object} originalStep - Original step data
   * @param {string} lang - Language code (fr, en)
   * @returns {Array} Actions array
   */
  async buildActionsFromProjectStep(projectStep, originalStep, lang, programProject = null) {
    // If projectStep has actions populated, use them
    if (projectStep.actions && projectStep.actions.length > 0) {
      return projectStep.actions;
    }

    // Get actions from Step.actionsByStatus based on userStatus
    try {
      const Step = require("../models/Step");
      const Action = require("../models/Action");
      const ProgramProject = require("../models/ProgramProject");

      // Get ProgramProject if not provided
      if (!programProject && projectStep.programProjectId) {
        programProject = await ProgramProject.findById(projectStep.programProjectId).lean();
      }

      // Get the Step with actionsByStatus
      const stepWithActions = await Step.findOne({ _id: projectStep.stepId }).lean();

      if (stepWithActions && stepWithActions.actionsByStatus) {
        // Convert Map to plain object if needed
        const actionsByStatusObj = stepWithActions.actionsByStatus instanceof Map
          ? Object.fromEntries(stepWithActions.actionsByStatus)
          : stepWithActions.actionsByStatus;

        // Get action IDs for this status
        const actionIds = actionsByStatusObj[projectStep.status];

        if (actionIds && actionIds.length > 0) {
          // Fetch the actions
          const actions = await Action.find({
            _id: { $in: actionIds },
          }).lean();

          // Inject dynamic params
          return actions.map((action) => {
            const enrichedAction = { ...action };

            // Inject dynamic params based on action type
            if (action.type === "GOTO_EVALUATION_FORM") {
              enrichedAction.params = {
                ...action.params,
                projectId: programProject?._id || projectStep.programProjectId,
              };
            }

            if (action.type === "GOTO_EVALUATION_RESULTS") {
              enrichedAction.params = {
                ...action.params,
                projectId: programProject?._id || projectStep.programProjectId,
              };
              // Replace {score} in actionState with actual score
              if (programProject?.initialIndex && programProject.initialIndex.score) {
                enrichedAction.actionState = enrichedAction.actionState.replace(
                  "{score}",
                  Math.round(programProject.initialIndex.score)
                );
              }
            }

            if (action.type === "GOTO_NEEDS_FORM") {
              enrichedAction.params = {
                ...action.params,
                candidatureId: projectStep.programProjectId,
                programId: programProject?.programId,
              };
            }

            if (action.type === "GOTO_VIEW_NEEDS") {
              enrichedAction.params = {
                ...action.params,
                programId: programProject?.programId,
              };
              // Replace {juryDate} in actionState if available
              if (projectStep.metadata && projectStep.metadata.juryDate) {
                enrichedAction.actionState = enrichedAction.actionState.replace(
                  "{juryDate}",
                  new Date(projectStep.metadata.juryDate).toLocaleDateString("fr-FR")
                );
              }
            }

            return enrichedAction;
          });
        }
      }
    } catch (error) {
      logger.error(`Error fetching actions from Step.actionsByStatus: ${error.message}`);
    }

    // Fallback: build default actions based on step name and status
    return this.buildDefaultActionsForStep(projectStep, originalStep, lang);
  }

  /**
   * Build default actions for a step based on its status
   * @param {Object} projectStep - ProgramProjectStep data
   * @param {Object} originalStep - Original step data
   * @param {string} lang - Language code (fr, en)
   * @returns {Array} Default actions array
   */
  buildDefaultActionsForStep(projectStep, originalStep, lang) {
    const actions = [];
    const stepName = originalStep.name;

    // Get translations for the current language
    const translations = this.getActionTranslations(lang);

    switch (projectStep.status) {
      case "pending_action":
        // Phase 1: Identification of the Beneficiaries
        if (stepName === "Candidature") {
          actions.push({
            label: translations.fillForm.label,
            status: "enabled",
            actionState: translations.fillForm.actionState,
            type: "OPEN_APPLICATION_MODAL",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (stepName === "Pre-selected") {
          actions.push({
            label: translations.startEvaluation.label,
            status: "enabled",
            actionState: translations.startEvaluation.actionState,
            type: "GOTO_EVALUATION_FORM",
            params: { projectId: projectStep.programProjectId },
          });
        } else if (stepName === "Selected") {
          actions.push({
            label: translations.submitNeeds.label,
            status: "enabled",
            actionState: translations.submitNeeds.actionState,
            type: "GOTO_NEEDS_FORM",
            params: { programProjectId: projectStep.programProjectId },
          });
        }
        // Phase 2: Pre Financing Support
        else if (stepName === "Objectif definition setting") {
          actions.push({
            label: translations.defineObjectives.label,
            status: "enabled",
            actionState: translations.defineObjectives.actionState,
            type: "GOTO_OBJECTIVES_FORM",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (stepName === "Controler requested") {
          actions.push({
            label: translations.requestController.label,
            status: "enabled",
            actionState: translations.requestController.actionState,
            type: "REQUEST_CONTROLLER",
            params: { programProjectId: projectStep.programProjectId },
          });
        }
        // Phase 3: Financing Support
        else if (
          stepName.includes("stellled") ||
          stepName.includes("Equipment acquired")
        ) {
          actions.push({
            label: translations.submitDocs.label,
            status: "enabled",
            actionState: translations.submitDocs.actionState,
            type: "SUBMIT_SETTLEMENT_DOCS",
            params: { programProjectId: projectStep.programProjectId },
          });
        }
        // Actions génériques pour les autres étapes
        else {
          actions.push({
            label: translations.continue.label,
            status: "enabled",
            actionState: translations.continue.actionState,
            type: "GOTO_STEP_FORM",
            params: {
              programProjectId: projectStep.programProjectId,
              stepId: projectStep.stepId,
            },
          });
        }
        break;

      case "pending_review":
        if (stepName === "Candidature") {
          actions.push({
            label: translations.viewApplication.label,
            status: "enabled",
            actionState: translations.viewApplication.actionStateReview,
            type: "OPEN_VIEW_SUBMISSION_MODAL",
          });
        } else if (stepName === "Selected") {
          actions.push({
            label: translations.viewNeeds.label,
            status: "enabled",
            actionState: translations.viewNeeds.actionState,
            type: "GOTO_VIEW_NEEDS",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (stepName.includes("audit")) {
          actions.push({
            label: translations.viewAuditStatus.label,
            status: "enabled",
            actionState: translations.viewAuditStatus.actionState,
            type: "VIEW_AUDIT_STATUS",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else {
          actions.push({
            label: translations.viewStatus.label,
            status: "enabled",
            actionState: translations.viewStatus.actionState,
            type: "VIEW_STEP_STATUS",
            params: {
              programProjectId: projectStep.programProjectId,
              stepId: projectStep.stepId,
            },
          });
        }
        break;

      case "completed":
        if (stepName === "Candidature") {
          actions.push({
            label: translations.viewApplication.label,
            status: "enabled",
            actionState: translations.viewApplication.actionStateValidated,
            type: "OPEN_VIEW_SUBMISSION_MODAL",
          });
        } else if (stepName === "Pre-selected") {
          const score =
            projectStep.metadata?.confidenceIndex ||
            projectStep.metadata?.globalIndex ||
            0;
          actions.push({
            label: translations.viewConfidenceIndex.label,
            status: "enabled",
            actionState: translations.viewConfidenceIndex.actionState.replace(
              "{score}",
              Math.round(score)
            ),
            type: "GOTO_EVALUATION_RESULTS",
            params: {
              projectId: projectStep.programProjectId,
              examId: projectStep.metadata?.examId,
            },
          });
        } else if (stepName === "Selected") {
          actions.push({
            label: translations.viewSelection.label,
            status: "enabled",
            actionState: translations.viewSelection.actionState,
            type: "VIEW_SELECTION_STATUS",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (
          stepName.includes("contract") ||
          stepName.includes("signed")
        ) {
          actions.push({
            label: translations.downloadContract.label,
            status: "enabled",
            actionState: translations.downloadContract.actionState,
            type: "DOWNLOAD_CONTRACT",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (stepName.includes("audit")) {
          actions.push({
            label: translations.viewAuditReport.label,
            status: "enabled",
            actionState: translations.viewAuditReport.actionState,
            type: "VIEW_AUDIT_REPORT",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else if (stepName.includes("terminated")) {
          actions.push({
            label: translations.downloadFinalReport.label,
            status: "enabled",
            actionState: translations.downloadFinalReport.actionState,
            type: "DOWNLOAD_FINAL_REPORT",
            params: { programProjectId: projectStep.programProjectId },
          });
        } else {
          actions.push({
            label: translations.viewDetails.label,
            status: "enabled",
            actionState: translations.viewDetails.actionState,
            type: "VIEW_STEP_DETAILS",
            params: {
              programProjectId: projectStep.programProjectId,
              stepId: projectStep.stepId,
            },
          });
        }
        break;

      case "rejected":
        actions.push({
          label: translations.viewRejectionReason.label,
          status: "enabled",
          actionState:
            projectStep.rejectionReason ||
            translations.viewRejectionReason.actionState,
          type: "VIEW_REJECTION_REASON",
          params: {
            programProjectId: projectStep.programProjectId,
            stepId: projectStep.stepId,
          },
        });
        break;

      case "locked":
        // No actions for locked steps
        break;
    }

    return actions;
  }

  /**
   * Calculate phase userStatus based on its steps
   * @param {Array} steps - Array of steps
   * @returns {string} Phase user status
   */
  calculatePhaseUserStatus(steps) {
    if (steps.some((step) => step.userStatus === "rejected")) {
      return "rejected";
    }
    if (steps.every((step) => step.userStatus === "completed")) {
      return "completed";
    }
    if (steps.some((step) => step.userStatus === "pending_review")) {
      return "pending_review";
    }
    if (steps.some((step) => step.userStatus === "pending_action")) {
      return "pending_action";
    }
    return "locked";
  }

  /**
   * Get status style configuration
   * @param {string} status - Status string
   * @returns {Object} Status style object
   */
  getStatusStyle(status) {
    const statusStyles = {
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

    return statusStyles[status] || statusStyles.locked;
  }

  /**
   * Get action translations for different languages
   * @param {string} lang - Language code (fr, en)
   * @returns {Object} Translations object
   */
  getActionTranslations(lang) {
    const translations = {
      fr: {
        // Phase 1: Identification of the Beneficiaries
        fillForm: {
          label: "Remplir le formulaire",
          actionState: "Veuillez soumettre votre formulaire.",
        },
        startEvaluation: {
          label: "Commencer l'évaluation",
          actionState: "Une évaluation est requise.",
        },
        submitNeeds: {
          label: "Soumettre mes besoins",
          actionState: "Soumettez vos besoins avant le jury.",
        },
        viewApplication: {
          label: "Voir ma candidature",
          actionStateReview: "Candidature en cours d'examen.",
          actionStateValidated: "Votre candidature a été validée.",
        },
        viewNeeds: {
          label: "Voir mes besoins soumis",
          actionState: "En attente de validation.",
        },
        viewConfidenceIndex: {
          label: "Voir mon indice de confiance",
          actionState: "Évaluation terminée. Indice : {score}.",
        },
        viewSelection: {
          label: "Voir ma sélection",
          actionState: "Vous avez été sélectionné.",
        },
        // Phase 2: Pre Financing Support
        defineObjectives: {
          label: "Définir les objectifs",
          actionState: "Définissez les objectifs de votre projet.",
        },
        requestController: {
          label: "Demander un contrôleur",
          actionState: "Demandez l'assignation d'un contrôleur.",
        },
        downloadContract: {
          label: "Télécharger le contrat",
          actionState: "Contrat signé avec succès.",
        },
        // Phase 3: Financing Support
        submitDocs: {
          label: "Soumettre les justificatifs",
          actionState: "Soumettez les documents requis.",
        },
        viewAuditStatus: {
          label: "Voir le statut d'audit",
          actionState: "Audit en cours d'examen.",
        },
        viewAuditReport: {
          label: "Voir le rapport d'audit",
          actionState: "Audit terminé avec succès.",
        },
        // Phase 4: Post Financing Support
        downloadFinalReport: {
          label: "Télécharger le rapport final",
          actionState: "Programme terminé avec succès.",
        },
        // Generic actions
        continue: {
          label: "Continuer",
          actionState: "Action requise pour cette étape.",
        },
        viewStatus: {
          label: "Voir le statut",
          actionState: "En attente de validation.",
        },
        viewDetails: {
          label: "Voir les détails",
          actionState: "Étape terminée avec succès.",
        },
        viewRejectionReason: {
          label: "Voir la raison du rejet",
          actionState: "Étape rejetée.",
        },
      },
      en: {
        // Phase 1: Identification of the Beneficiaries
        fillForm: {
          label: "Fill the form",
          actionState: "Please submit your form.",
        },
        startEvaluation: {
          label: "Start evaluation",
          actionState: "An evaluation is required.",
        },
        submitNeeds: {
          label: "Submit my needs",
          actionState: "Submit your needs before the jury.",
        },
        viewApplication: {
          label: "View my application",
          actionStateReview: "Application under review.",
          actionStateValidated: "Your application has been validated.",
        },
        viewNeeds: {
          label: "View my submitted needs",
          actionState: "Pending validation.",
        },
        viewConfidenceIndex: {
          label: "View my confidence index",
          actionState: "Evaluation completed. Index: {score}.",
        },
        viewSelection: {
          label: "View my selection",
          actionState: "You have been selected.",
        },
        // Phase 2: Pre Financing Support
        defineObjectives: {
          label: "Define objectives",
          actionState: "Define your project objectives.",
        },
        requestController: {
          label: "Request controller",
          actionState: "Request controller assignment.",
        },
        downloadContract: {
          label: "Download contract",
          actionState: "Contract signed successfully.",
        },
        // Phase 3: Financing Support
        submitDocs: {
          label: "Submit documents",
          actionState: "Submit required documents.",
        },
        viewAuditStatus: {
          label: "View audit status",
          actionState: "Audit under review.",
        },
        viewAuditReport: {
          label: "View audit report",
          actionState: "Audit completed successfully.",
        },
        // Phase 4: Post Financing Support
        downloadFinalReport: {
          label: "Download final report",
          actionState: "Program completed successfully.",
        },
        // Generic actions
        continue: {
          label: "Continue",
          actionState: "Action required for this step.",
        },
        viewStatus: {
          label: "View status",
          actionState: "Pending validation.",
        },
        viewDetails: {
          label: "View details",
          actionState: "Step completed successfully.",
        },
        viewRejectionReason: {
          label: "View rejection reason",
          actionState: "Step rejected.",
        },
      },
    };

    return translations[lang] || translations["fr"];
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
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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
      const programId = req.params.programId;
      const usagerId = req.params.userId || req.params.usagerId;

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

      let importantVariables;
      const maybeUser = mongoose.Types.ObjectId.isValid(usagerId)
        ? await User.findById(usagerId).lean()
        : null;
      if (maybeUser) {
        importantVariables = await ProgramService.getImportantVariablesByUser(
          programId,
          maybeUser._id
        );
      } else {
        importantVariables = await ProgramService.getImportantVariables(
          programId,
          usagerId
        );
      }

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
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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
          message: "The program ID is required",
        });
      }

      const stats = await ProgramService.getProgramDemographicStats(programId);
      return res.status(200).json(stats);
    } catch (error) {
      logger.error(
        `Error in getProgramDemographicStats controller: ${error.message}`
      );

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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
          message: "The program ID is required",
        });
      }

      const stats = await ProgramService.getProgramParticipantsByPhaseAndStep(
        programId
      );
      return res.status(200).json(stats);
    } catch (error) {
      logger.error(
        `Erreur dans getProgramParticipantsByPhaseAndStep controller: ${error.message}`
      );

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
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
          message: "Program ID is required",
        });
      }

      const phases = await ProgramService.getProgramPhasesWithStepsAndStatuses(
        programId
      );
      return res.status(200).json(phases);
    } catch (error) {
      logger.error(
        `Error in getProgramPhasesWithStepsAndStatuses controller: ${error.message}`
      );

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
        });
      }
    }
  }

  async deleteProgram(req, res) {
    try {
      const { id } = req.params;

      // Validate MongoDB ObjectId
      const mongoose = require("mongoose");
      if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new InvalidProgramIdFormatError();
      }

      const result = await ProgramService.deleteProgram(id);

      return res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      logger.error("Error deleting program:", error);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang || "en"),
        });
      }
    }
  }

  /**
   * Get current phase and step for a specific program project
   * @param {Object} programProject - The program project object
   * @returns {Object} Object containing current phase and step information
   */
  async getCurrentPhaseAndStepForProject(programProject) {
    try {
      let currentPhase = null;
      let currentStep = null;

      if (
        !programProject.phases_status ||
        programProject.phases_status.length === 0
      ) {
        return { currentPhase, currentStep };
      }

      // Find the current active phase and step
      for (const phaseStatus of programProject.phases_status) {
        if (phaseStatus.status === "in progress") {
          // Get phase details
          const Phase = require("../models/Phase");
          const phaseDetails = await Phase.findById(phaseStatus.phaseId).lean();

          if (phaseDetails) {
            currentPhase = {
              _id: phaseDetails._id,
              name: phaseDetails.name,
              number: phaseDetails.number,
              createdAt: phaseDetails.createdAt,
              updatedAt: phaseDetails.updatedAt,
              userStatus: "locked", // Default status
              programStatusStyle: {
                textColor: "#6B7280",
                backgroundColor: "#F3F4F6",
                borderColor: "#E5E7EB",
              },
              userStatusStyle: {
                textColor: "#6B7280",
                backgroundColor: "#F3F4F6",
                borderColor: "#E5E7EB",
              },
            };
          }

          // Find current step within this phase
          for (const stepStatus of phaseStatus.steps) {
            if (stepStatus.status === "in progress") {
              // Get step details
              const Step = require("../models/Step");
              const stepDetails = await Step.findById(stepStatus.stepId)
                .populate("phaseId")
                .lean();

              if (stepDetails) {
                currentStep = {
                  _id: stepDetails._id,
                  name: stepDetails.name,
                  phaseId: stepDetails.phaseId
                    ? {
                        _id: stepDetails.phaseId._id,
                        name: stepDetails.phaseId.name,
                        number: stepDetails.phaseId.number,
                        createdAt: stepDetails.phaseId.createdAt,
                        updatedAt: stepDetails.phaseId.updatedAt,
                        userStatus: "locked",
                        programStatusStyle: {
                          textColor: "#6B7280",
                          backgroundColor: "#F3F4F6",
                          borderColor: "#E5E7EB",
                        },
                        userStatusStyle: {
                          textColor: "#6B7280",
                          backgroundColor: "#F3F4F6",
                          borderColor: "#E5E7EB",
                        },
                      }
                    : null,
                  userStatus: "locked",
                  programStatusStyle: {
                    textColor: "#6B7280",
                    backgroundColor: "#F3F4F6",
                    borderColor: "#E5E7EB",
                  },
                  userStatusStyle: {
                    textColor: "#6B7280",
                    backgroundColor: "#F3F4F6",
                    borderColor: "#E5E7EB",
                  },
                  actions: [],
                  createdAt: stepDetails.createdAt,
                  updatedAt: stepDetails.updatedAt,
                };
              }
              break;
            }
          }
          break;
        }
      }

      // If no active phase/step found, get the first pending ones
      if (!currentPhase || !currentStep) {
        for (const phaseStatus of programProject.phases_status) {
          if (phaseStatus.status === "pending") {
            // Get phase details
            const Phase = require("../models/Phase");
            const phaseDetails = await Phase.findById(
              phaseStatus.phaseId
            ).lean();

            if (phaseDetails && !currentPhase) {
              currentPhase = {
                _id: phaseDetails._id,
                name: phaseDetails.name,
                number: phaseDetails.number,
                createdAt: phaseDetails.createdAt,
                updatedAt: phaseDetails.updatedAt,
                userStatus: "locked",
                programStatusStyle: {
                  textColor: "#6B7280",
                  backgroundColor: "#F3F4F6",
                  borderColor: "#E5E7EB",
                },
                userStatusStyle: {
                  textColor: "#6B7280",
                  backgroundColor: "#F3F4F6",
                  borderColor: "#E5E7EB",
                },
              };
            }

            // Find first pending step
            for (const stepStatus of phaseStatus.steps) {
              if (stepStatus.status === "pending" && !currentStep) {
                const Step = require("../models/Step");
                const stepDetails = await Step.findById(stepStatus.stepId)
                  .populate("phaseId")
                  .lean();

                if (stepDetails) {
                  currentStep = {
                    _id: stepDetails._id,
                    name: stepDetails.name,
                    phaseId: stepDetails.phaseId
                      ? {
                          _id: stepDetails.phaseId._id,
                          name: stepDetails.phaseId.name,
                          number: stepDetails.phaseId.number,
                          createdAt: stepDetails.phaseId.createdAt,
                          updatedAt: stepDetails.phaseId.updatedAt,
                          userStatus: "locked",
                          programStatusStyle: {
                            textColor: "#6B7280",
                            backgroundColor: "#F3F4F6",
                            borderColor: "#E5E7EB",
                          },
                          userStatusStyle: {
                            textColor: "#6B7280",
                            backgroundColor: "#F3F4F6",
                            borderColor: "#E5E7EB",
                          },
                        }
                      : null,
                    userStatus: "locked",
                    programStatusStyle: {
                      textColor: "#6B7280",
                      backgroundColor: "#F3F4F6",
                      borderColor: "#E5E7EB",
                    },
                    userStatusStyle: {
                      textColor: "#6B7280",
                      backgroundColor: "#F3F4F6",
                      borderColor: "#E5E7EB",
                    },
                    actions: [],
                    createdAt: stepDetails.createdAt,
                    updatedAt: stepDetails.updatedAt,
                  };
                  break;
                }
              }
            }

            if (currentPhase && currentStep) break;
          }
        }
      }

      return { currentPhase, currentStep };
    } catch (error) {
      logger.error(`Error getting current phase and step: ${error.message}`);
      return { currentPhase: null, currentStep: null };
    }
  }
}

module.exports = new ProgramController();
