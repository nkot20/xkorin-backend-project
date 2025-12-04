const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ParticipantService = require("../services/ParticipantService");
const ParticipantServiceNew = require("../services/ParticipantServiceNew");
const ProgramService = require("../services/ProgramService");
const { ParticipantStatus } = require("../utils/enum");
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError,
} = require("../exceptions");
const config = require("../config/config");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ParticipantEvolutionFetchFailedError = require("../exceptions/participant/ParticipantEvolutionFetchFailedError");
const ParticipantEvolutionCalculationError = require("../exceptions/participant/ParticipantEvolutionCalculationError");
const ParticipantEvolutionDataCorruptedError = require("../exceptions/participant/ParticipantEvolutionDataCorruptedError");
const ParticipantStatusProcessingError = require("../exceptions/participant/ParticipantStatusProcessingError");
const mongoose = require("mongoose");

class ParticipantController {
  /**
   * @route POST /create
   * @desc Create a new participant for a program
   * @access Private
   */
  async createParticipant(req, res) {
    try {
      const participantData = {
        email: req.body.email,
        tel: req.body.tel || null,
        programId: req.body.programId,
        promoterName: req.body.promoterName || null,
        companyName: req.body.companyName || null,
      };

      const participant = await ParticipantService.createParticipant(
        participantData
      );

      return res.status(201).json({
        success: true,
        message: "Participant created successfully",
        data: participant,
      });
    } catch (error) {
      logger.error(`Error in createParticipant: ${error.message}`);

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  async createMultipleParticipants(req, res) {
    try {
      if (!Array.isArray(req.body)) {
        throw new BadRequestError("Input must be an array of participants");
      }

      // Formatage of the data
      const participantsData = req.body.map((item) => ({
        email: item.email,
        tel: item.tel || null,
        programId: item.programId,
        promoterName: item.promoterName || null,
        companyName: item.companyName || null,
      }));

      // Creation of the participants
      const results = await ParticipantService.createMultipleParticipants(
        participantsData
      );

      // Calcul of the statistics
      const successCount = results.filter((r) => r.status === "success").length;
      const errorCount = results.length - successCount;

      return res.status(207).json({
        success: true,
        message: `Batch creation completed (${successCount} succeeded, ${errorCount} failed)`,
        data: results,
        counts: {
          total: results.length,
          success: successCount,
          error: errorCount,
        },
      });
    } catch (error) {
      logger.error(`Error in createMultipleParticipants: ${error.message}`);

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        logger.error(`Unexpected error: ${error.stack}`);
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * @route POST /import
   * @desc Import participants from CSV file
   * @access Private
   */
  async importParticipants(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const programId = req.body.programId;
      const result = await ParticipantService.importParticipantsFromCSV(
        req.file,
        programId
      );

      res.status(200).json(result);
    } catch (error) {
      logger.error("Error in importParticipants controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * @route GET /program/:programId
   * @desc Get all participants for a program
   * @access Private
   */
  async getParticipantsByProgram(req, res) {
    try {
      const programId = req.params.programId;

      // Required parameter
      if (!programId) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program ID is required",
        });
      }

      const participants = await ParticipantService.getParticipantsByProgram(
        programId
      );

      return res.status(200).json(participants);
    } catch (error) {
      logger.error(
        "Error in getParticipantsByProgram controller:",
        error.message,
        error.stack
      );

      // Specific handling for the program not found error
      if (
        error instanceof ProgramNotFoundError ||
        error.name === "ProgramNotFoundError"
      ) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      // Handling of MongoDB CastError (invalid ID)
      if (error.name === "CastError" && error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          code: "INVALID_PROGRAM_ID",
          message: "Invalid program ID format",
        });
      }

      // Return a 500 error for any other error
      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while fetching participants",
      });
    }
  }

  /**
   * @route GET /program/:programId
   * @desc Get all participants for a program based on current phase and step
   * @access Private
   */
  async getParticipantsByProgramWithFilters(req, res) {
    try {
      const { programId } = req.params;
      const { status, page = 1, limit = 20 } = req.query;

      // Required parameter
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "PROGRAM_ID_REQUIRED",
          message: "Program ID is required",
        });
      }

      // Validate pagination parameters
      const pageNum = parseInt(page, 10);
      const limitNum = parseInt(limit, 10);

      if (pageNum < 1 || limitNum < 1 || limitNum > 100) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PAGINATION",
          message: "Page must be >= 1 and limit must be between 1 and 100",
        });
      }

      const filters = {
        programId,
        ...(status && { status }),
        page: pageNum,
        limit: limitNum,
      };

      const result =
        await ParticipantServiceNew.getParticipantsByProgramCurrentStep(filters);

      return res.status(200).json({
        success: true,
        data: result.participants,
        currentPhase: result.currentPhase,
        currentStep: result.currentStep,
        pagination: {
          currentPage: pageNum,
          totalPages: result.totalPages,
          totalItems: result.totalCount,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < result.totalPages,
          hasPreviousPage: pageNum > 1,
        },
        filters: {
          programId,
          status: status || null,
        },
      });
    } catch (error) {
      logger.error(
        "Error in getParticipantsByProgramWithFilters controller:",
        error.message,
        error.stack
      );

      // Specific handling for the program not found error
      if (
        error instanceof ProgramNotFoundError ||
        error.name === "ProgramNotFoundError"
      ) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      // Handling of MongoDB CastError (invalid ID)
      if (error.name === "CastError" && error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          code: "INVALID_PROGRAM_ID",
          message: "Invalid program ID format",
        });
      }

      // Other custom errors
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      // Generic error
      const internalError = new GeneralInternalServerError();
      return res.status(internalError.status).json({
        success: false,
        code: internalError.code,
        message: internalError.getMessage(req.lang),
      });
    }
  }

  /**
   * @route GET /program/:programId/phases
   * @desc Get all phases for a program to help with filtering
   * @access Private
   */
  async getProgramPhases(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "PROGRAM_ID_REQUIRED",
          message: "Program ID is required",
        });
      }

      const phases = await ParticipantService.getProgramPhases(programId);

      return res.status(200).json({
        success: true,
        data: phases,
      });
    } catch (error) {
      logger.error("Error in getProgramPhases controller:", error.message);

      if (error instanceof ProgramNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while fetching phases",
      });
    }
  }

  /**
   * @route GET /program/:programId/phases/:phaseId/steps
   * @desc Get all steps for a specific phase in a program
   * @access Private
   */
  async getProgramPhaseSteps(req, res) {
    try {
      const { programId, phaseId } = req.params;

      if (!programId || !phaseId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETERS",
          message: "Program ID and Phase ID are required",
        });
      }

      const steps = await ParticipantService.getProgramPhaseSteps(
        programId,
        phaseId
      );

      return res.status(200).json({
        success: true,
        data: steps,
      });
    } catch (error) {
      logger.error("Error in getProgramPhaseSteps controller:", error.message);

      if (error instanceof ProgramNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while fetching phase steps",
      });
    }
  }

  /**
   * @route GET /program/:programId/steps
   * @desc Get all steps for a program (across all phases)
   * @access Private
   */
  async getProgramSteps(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "PROGRAM_ID_REQUIRED",
          message: "Program ID is required",
        });
      }

      const steps = await ParticipantService.getProgramSteps(programId);

      return res.status(200).json({
        success: true,
        data: steps,
      });
    } catch (error) {
      logger.error("Error in getProgramSteps controller:", error.message);

      if (error instanceof ProgramNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while fetching program steps",
      });
    }
  }

  /**
   * @route POST /:participantId/reinitialize-steps
   * @desc Reinitialize steps for a participant's project
   * @access Private
   */
  async reinitializeParticipantSteps(req, res) {
    try {
      const { participantId } = req.params;

      if (!participantId) {
        return res.status(400).json({
          success: false,
          code: "PARTICIPANT_ID_REQUIRED",
          message: "Participant ID is required",
        });
      }

      const result = await ParticipantService.reinitializeParticipantSteps(
        participantId
      );

      return res.status(200).json({
        success: true,
        message: "Steps reinitialized successfully",
        data: result,
      });
    } catch (error) {
      logger.error(
        "Error in reinitializeParticipantSteps controller:",
        error.message
      );

      if (error instanceof ParticipantNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PARTICIPANT_NOT_FOUND",
          message: "Participant not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while reinitializing steps",
      });
    }
  }

  /**
   * @route GET /:participantId/debug-steps
   * @desc Debug step initialization for a participant
   * @access Private
   */
  async debugParticipantSteps(req, res) {
    try {
      const { participantId } = req.params;

      if (!participantId) {
        return res.status(400).json({
          success: false,
          code: "PARTICIPANT_ID_REQUIRED",
          message: "Participant ID is required",
        });
      }

      const debugInfo = await ParticipantService.debugParticipantSteps(
        participantId
      );

      return res.status(200).json({
        success: true,
        data: debugInfo,
      });
    } catch (error) {
      logger.error("Error in debugParticipantSteps controller:", error.message);

      if (error instanceof ParticipantNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PARTICIPANT_NOT_FOUND",
          message: "Participant not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while debugging steps",
      });
    }
  }

  /**
   * @route POST /program/:programId/create-program-steps
   * @desc Create ProgramStep records for a program
   * @access Private
   */
  async createProgramSteps(req, res) {
    try {
      const { programId } = req.params;
      const { startDate, stepDurationDays = 15 } = req.body;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "PROGRAM_ID_REQUIRED",
          message: "Program ID is required",
        });
      }

      if (!startDate) {
        return res.status(400).json({
          success: false,
          code: "START_DATE_REQUIRED",
          message: "Start date is required",
        });
      }

      const result = await ParticipantService.createProgramSteps(
        programId,
        startDate,
        stepDurationDays
      );

      return res.status(200).json({
        success: true,
        message: "ProgramStep records created successfully",
        data: result,
      });
    } catch (error) {
      logger.error("Error in createProgramSteps controller:", error.message);

      if (error instanceof ProgramNotFoundError) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_NOT_FOUND",
          message: "Program not found",
        });
      }

      return res.status(500).json({
        success: false,
        code: "INTERNAL_SERVER_ERROR",
        message: "An error occurred while creating program steps",
      });
    }
  }

  /**
   * @route GET /code/:code
   * @desc Get participant by code
   * @access Public
   */
  async getParticipantByCode(req, res) {
    try {
      const code = req.params.code;
      const participant = await ParticipantService.getParticipantByCode(code);

      res.status(200).json(participant);
    } catch (error) {
      logger.error("Error in getParticipantByCode controller:", error.message);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * @route POST /link-usager
   * @desc Link a usager to a participant by code
   * @access Public
   */
  async linkUsagerToParticipant(req, res) {
    try {
      const { code, usagerId } = req.body;
      const updatedParticipant =
        await ParticipantService.updateParticipantUsager(code, usagerId);

      res.status(200).json(updatedParticipant);
    } catch (error) {
      logger.error(
        "Error in linkUsagerToParticipant controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * @route GET /institution/:institutionId
   * @desc Get all participants from programs of an institution
   * @access Private
   */
  async getParticipantsByInstitutionId(req, res) {
    try {
      const institutionId = req.params.institutionId;

      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required",
        });
      }

      logger.info(
        `Request to get participants for institution: ${institutionId}`
      );

      const participants =
        await ParticipantService.getParticipantsByInstitutionId(institutionId);

      logger.info(`Successfully retrieved ${participants.length} participants`);

      return res.status(200).json({
        success: true,
        data: participants,
        count: participants.length,
        message: `Retrieved ${participants.length} participants for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantsByInstitutionId: ${error.stack}`);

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
   * @route GET /program/:programId/participants/evolution
   * @desc Get the evolution of participant count for a program over the last 12 months by status
   * @access Private
   */
  async getParticipantCountEvolution(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          message: "Program ID is required",
        });
      }

      const evolutionData =
        await ParticipantService.getParticipantCountEvolutionByProgram(
          programId
        );

      return res.status(200).json({
        success: true,
        data: evolutionData,
        message: `Retrieved participant evolution data for program ID: ${programId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantCountEvolution: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * @route GET /institution/:institutionId/participants/selection-rate
   * @desc Get the selection rate of participants for an institution
   * @access Private
   */
  async getParticipantSelectionRate(req, res) {
    try {
      const { institutionId } = req.params;

      if (!institutionId) {
        return res.status(400).json({
          success: false,
          message: "Institution ID is required",
        });
      }

      const selectionRateData =
        await ParticipantService.getParticipantSelectionRate(institutionId);

      return res.status(200).json({
        success: true,
        data: selectionRateData,
        message: `Retrieved participant selection rate for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantSelectionRate: ${error.stack}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          success: false,
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * @route GET /participants/global-selection-rate
   * @desc Get the global selection rate of participants across all programs
   * @access Private
   */
  async getGlobalParticipantSelectionRate(req, res) {
    try {
      const selectionRateData =
        await ParticipantService.getGlobalParticipantSelectionRate();

      return res.status(200).json({
        success: true,
        data: selectionRateData,
        message: `Retrieved global participant selection rate`,
      });
    } catch (error) {
      logger.error(
        `Error in getGlobalParticipantSelectionRate: ${error.stack}`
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
   * @route GET /participants/growth-rate/:institutionId
   * @desc Get the growth rate of participants for an institution
   * @access Private
   */
  async getParticipantGrowthRate(req, res) {
    try {
      const { institutionId } = req.params;
      const periodInDays = req.query.period ? parseInt(req.query.period) : 30;

      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "Institution ID is required",
        });
      }

      if (isNaN(periodInDays) || periodInDays <= 0) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PERIOD",
          message: "Period must be a positive number",
        });
      }

      logger.info(
        `Request to get growth rate for institution: ${institutionId} over ${periodInDays} days`
      );

      const growthData = await ParticipantService.getParticipantGrowthRate(
        institutionId,
        periodInDays
      );

      logger.info(
        `Successfully calculated growth rate: ${growthData.growthRate}%`
      );

      return res.status(200).json({
        success: true,
        data: growthData,
        message: `Retrieved participant growth rate for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantGrowthRate: ${error.stack}`);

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
   * @route GET /participants/selected/:institutionId
   * @desc Get the count of selected participants for an institution
   * @access Private
   */
  async getSelectedParticipantsCount(req, res) {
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
        `Request to get selected participants count for institution: ${institutionId}`
      );

      const selectedCount =
        await ParticipantService.getSelectedParticipantsCount(institutionId);

      logger.info(`Successfully retrieved selected count: ${selectedCount}`);

      return res.status(200).json({
        success: true,
        data: {
          count: selectedCount,
          institutionId,
        },
        message: `Retrieved selected participants count for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getSelectedParticipantsCount: ${error.stack}`);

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
   * @route GET /participants/selection-rate-comparison/:institutionId
   * @desc Get the selection rate comparison with previous month for an institution
   * @access Private
   */
  async getSelectionRateComparison(req, res) {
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
        `Request to get selection rate comparison for institution: ${institutionId}`
      );

      const comparisonData =
        await ParticipantService.getSelectionRateComparison(institutionId);

      logger.info(
        `Successfully calculated selection rate comparison: ${comparisonData.variationPercentage}%`
      );

      return res.status(200).json({
        success: true,
        data: comparisonData,
        message: `Retrieved selection rate comparison for institution ID: ${institutionId}`,
      });
    } catch (error) {
      logger.error(`Error in getSelectionRateComparison: ${error.stack}`);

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
   * @route GET /participants/by-phase/:userOrganisationId
   * @desc Get the number of participants by phase and status for a user organisation
   * @access Private
   */
  async getParticipantsByPhase(req, res) {
    try {
      const { userOrganisationId } = req.params;

      if (!userOrganisationId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_USER_ORGANISATION_ID",
          message: "User Organisation ID is required",
        });
      }

      logger.info(
        `Request to get participants by phase for user organisation: ${userOrganisationId}`
      );

      const phaseData = await ParticipantService.getParticipantsByPhase(
        userOrganisationId
      );

      logger.info(
        `Phase data successfully retrieved for user organisation: ${userOrganisationId}`
      );

      return res.status(200).json({
        success: true,
        data: phaseData,
        message: `Participants retrieved by phase for user organisation ID: ${userOrganisationId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantsByPhase: ${error.stack}`);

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
   * @route GET /participants/by-phase/program/:programId
   * @desc Get the number of participants by phase and status for a specific program
   * @access Private
   */
  async getParticipantsByPhaseForProgram(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "Program ID is required",
        });
      }

      logger.info(
        `Request to get participants by phase for program: ${programId}`
      );

      const phaseData =
        await ParticipantService.getParticipantsByPhaseForProgram(programId);

      logger.info(
        `Phase data successfully retrieved for program: ${programId}`
      );

      return res.status(200).json({
        success: true,
        data: phaseData,
        message: `Participants retrieved by phase for program ID: ${programId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantsByPhaseForProgram: ${error.stack}`);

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
   * @route GET /participants/evolution-status/:programId/:phaseId
   * @desc History of the evolution of the number of participants for a specific phase
   * @access Private
   */
  async getParticipantEvolutionStatus(req, res) {
    try {
      const { programId, phaseId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "Program ID is required",
        });
      }

      if (!phaseId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PHASE_ID",
          message: "Phase ID is required",
        });
      }

      logger.info(
        `Request for participant evolution for program ${programId} and phase ${phaseId}`
      );

      const evolutionData =
        await ParticipantService.getParticipantEvolutionByProgramAndPhase(
          programId,
          phaseId
        );

      logger.info(
        `Evolution data successfully retrieved for program ${programId} and phase ${phaseId}`
      );

      return res.status(200).json({
        success: true,
        data: evolutionData,
        message: `Monthly participant evolution retrieved for program ${programId} and phase ${phaseId}`,
      });
    } catch (error) {
      logger.error(`Error in getParticipantEvolutionStatus: ${error.stack}`);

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
   * @route GET /:programId/participants/eligibility
   * @desc Get participants eligibility for a program with pagination
   * @access Private
   */
  async getParticipantsEligibility(req, res) {
    try {
      const { programId } = req.params;
      const {
        page = 1,
        limit = 10,
        sortBy = "eligibilityPercentage",
        sortOrder = "desc",
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder,
      };

      const result = await ParticipantService.getParticipantsEligibility(
        programId,
        options
      );

      return res.status(200).json({
        success: true,
        message:
          req.lang === "fr"
            ? "Participants traités avec succès"
            : "Participants processed successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in getParticipantsEligibility: ${error.message}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }

  /**
   * @route POST /:programId/participants/process-by-threshold
   * @desc Process participants approval/rejection based on eligibility threshold
   * @access Private
   */
  async processParticipantsByThreshold(req, res) {
    try {
      const { programId } = req.params;
      const { threshold = 70, sendEmails = true } = req.body;

      // Validate threshold
      if (threshold < 0 || threshold > 100) {
        return res.status(400).json({
          success: false,
          message:
            req.lang === "en"
              ? "Threshold must be between 0 and 100"
              : "Le seuil doit être entre 0 et 100",
        });
      }

      const result = await ParticipantService.processParticipantsByThreshold(
        programId,
        threshold,
        sendEmails
      );

      return res.status(200).json({
        success: true,
        message: "Participant success",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in processParticipantsByThreshold: ${error.message}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      throw new GeneralInternalServerError();
    }
  }

  /**
   * @route GET /:programId/participants/summary
   * @desc Get participants summary by status for a program
   * @access Private
   */
  async getParticipantsSummaryByStatus(req, res) {
    try {
      const { programId } = req.params;

      const result = await ParticipantService.getParticipantsSummaryByStatus(
        programId
      );

      return res.status(200).json({
        success: true,
        message: "Participants summary successfully retrieved",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in getParticipantsSummaryByStatus: ${error.message}`);

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      throw new GeneralInternalServerError();
    }
  }

  /**
   * Send deadline notification to all participants of a program
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} - Response with email sending results
   */
  async sendDeadlineNotifications(req, res) {
    try {
      const { programId } = req.params;

      if (!programId) {
        return res.status(400).json({
          success: false,
          message: "Program ID is required",
        });
      }

      if (!mongoose.Types.ObjectId.isValid(programId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid program ID format",
        });
      }

      const result = await ParticipantService.sendDeadlineNotifications(
        programId
      );

      return res.status(200).json({
        success: true,
        message: "Deadline notifications sent successfully",
        data: result,
      });
    } catch (error) {
      logger.error(`Error in sendDeadlineNotifications: ${error.message}`, {
        error,
      });
      throw new GeneralInternalServerError();
    }
  }
}

const participantController = new ParticipantController();
participantController.__logger = logger; // exposed for unit tests

module.exports = participantController;
