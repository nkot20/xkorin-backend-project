const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ParticipantService = require("../services/ParticipantService");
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
        throw new BadRequestError('Input must be an array of participants');
      }

      // Formatage of the data
      const participantsData = req.body.map(item => ({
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
      const successCount = results.filter(r => r.status === 'success').length;
      const errorCount = results.length - successCount;

      return res.status(207).json({
        success: true,
        message: `Batch creation completed (${successCount} succeeded, ${errorCount} failed)`,
        data: results,
        counts: {
          total: results.length,
          success: successCount,
          error: errorCount
        }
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
      
      logger.info(`Request to get participants for institution: ${institutionId}`);
      
      const participants = await ParticipantService.getParticipantsByInstitutionId(
                institutionId
              );
  
      logger.info(`Successfully retrieved ${participants.length} participants`);
      
      return res.status(200).json({
        success: true,
        data: participants,
        count: participants.length,
        message: `Retrieved ${participants.length} participants for institution ID: ${institutionId}`
      });
      
    } catch (error) {
      logger.error(`Error in getParticipantsByInstitutionId: ${error.stack}`);
      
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
   * @route GET /institution/:institutionId/participants/evolution
   * @desc Get the evolution of participant count for an institution
   * @access Private
   */
  async getParticipantCountEvolution(req, res) {
    try {
      const { institutionId } = req.params;
      const { period = 'day', days = 1 } = req.query;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          message: "Institution ID is required",
        });
      }
      
      // Convert days to number
      const daysInterval = parseInt(days, 10);
      
      // Validate parameters
      if (isNaN(daysInterval) || daysInterval < 1) {
        return res.status(400).json({
          success: false,
          message: "Days parameter must be a positive number",
        });
      }
      
      if (!['day', 'week', 'month'].includes(period)) {
        return res.status(400).json({
          success: false,
          message: "Period must be 'day', 'week', or 'month'",
        });
      }
      
      const evolutionData = await ParticipantService.getParticipantEvolutionByPeriod(
        institutionId, 
        period,
        daysInterval
      );
      
      return res.status(200).json({
                success: true,
        data: evolutionData,
        message: `Retrieved ${period}ly participant evolution for institution ID: ${institutionId}`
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
      
      const selectionRateData = await ParticipantService.getParticipantSelectionRate(institutionId);
      
      return res.status(200).json({
        success: true,
        data: selectionRateData,
        message: `Retrieved participant selection rate for institution ID: ${institutionId}`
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
      const selectionRateData = await ParticipantService.getGlobalParticipantSelectionRate();
      
      return res.status(200).json({
        success: true,
        data: selectionRateData,
        message: `Retrieved global participant selection rate`
      });
      
    } catch (error) {
      logger.error(`Error in getGlobalParticipantSelectionRate: ${error.stack}`);
      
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
          message: "Institution ID is required"
        });
      }
      
      if (isNaN(periodInDays) || periodInDays <= 0) {
        return res.status(400).json({
          success: false,
          code: "INVALID_PERIOD",
          message: "Period must be a positive number"
        });
      }
      
      logger.info(`Request to get growth rate for institution: ${institutionId} over ${periodInDays} days`);
      
      const growthData = await ParticipantService.getParticipantGrowthRate(institutionId, periodInDays);
      
      logger.info(`Successfully calculated growth rate: ${growthData.growthRate}%`);
      
      return res.status(200).json({
        success: true,
        data: growthData,
        message: `Retrieved participant growth rate for institution ID: ${institutionId}`
      });
      
    } catch (error) {
      logger.error(`Error in getParticipantGrowthRate: ${error.stack}`);
      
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
          message: "Institution ID is required"
        });
      }
      
      logger.info(`Request to get selected participants count for institution: ${institutionId}`);
      
      const selectedCount = await ParticipantService.getSelectedParticipantsCount(institutionId);
      
      logger.info(`Successfully retrieved selected count: ${selectedCount}`);
      
      return res.status(200).json({
        success: true,
        data: {
          count: selectedCount,
          institutionId
        },
        message: `Retrieved selected participants count for institution ID: ${institutionId}`
      });
      
    } catch (error) {
      logger.error(`Error in getSelectedParticipantsCount: ${error.stack}`);
      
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
          message: "Institution ID is required"
        });
      }
      
      logger.info(`Request to get selection rate comparison for institution: ${institutionId}`);
      
      const comparisonData = await ParticipantService.getSelectionRateComparison(institutionId);
      
      logger.info(`Successfully calculated selection rate comparison: ${comparisonData.variationPercentage}%`);
      
      return res.status(200).json({
        success: true,
        data: comparisonData,
        message: `Retrieved selection rate comparison for institution ID: ${institutionId}`
      });
      
    } catch (error) {
      logger.error(`Error in getSelectionRateComparison: ${error.stack}`);
      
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
   * @route GET /participants/by-phase/:institutionId
   * @desc Obtenir le nombre de participants par phase et par statut pour une institution
   * @access Private
   */
  async getParticipantsByPhase(req, res) {
    try {
      const { institutionId } = req.params;
      
      if (!institutionId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_INSTITUTION_ID",
          message: "L'ID de l'institution est requis"
        });
      }
      
      logger.info(`Requête pour obtenir les participants par phase pour l'institution: ${institutionId}`);
      
      const phaseData = await ParticipantService.getParticipantsByPhase(institutionId);
      
      logger.info(`Données de phase récupérées avec succès pour l'institution: ${institutionId}`);
      
      return res.status(200).json({
        success: true,
        data: phaseData,
        message: `Participants récupérés par phase pour l'institution ID: ${institutionId}`
      });
      
    } catch (error) {
      logger.error(`Erreur dans getParticipantsByPhase: ${error.stack}`);
      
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
   * @route GET /participants/evolution-status/:programId/:phaseId
   * @desc Historique de l'évolution mensuelle du nombre de participants pour une phase spécifique
   * @access Private
   */
  async getParticipantEvolutionStatus(req, res) {
    try {
      const { programId, phaseId } = req.params;
      
      if (!programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PROGRAM_ID",
          message: "L'ID du programme est requis"
        });
      }
      
      if (!phaseId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PHASE_ID",
          message: "L'ID de la phase est requis"
        });
      }
      
      logger.info(`Requête pour l'évolution des participants pour le programme ${programId} et la phase ${phaseId}`);
      
      const evolutionData = await ParticipantService.getParticipantEvolutionByProgramAndPhase(
        programId,
        phaseId
      );
      
      logger.info(`Données d'évolution récupérées avec succès pour le programme ${programId} et la phase ${phaseId}`);
      
      return res.status(200).json({
        success: true,
        data: evolutionData,
        message: `Évolution mensuelle des participants récupérée pour le programme ${programId} et la phase ${phaseId}`
      });
      
    } catch (error) {
      logger.error(`Erreur dans getParticipantEvolutionStatus: ${error.stack}`);
      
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
}

module.exports = new ParticipantController();