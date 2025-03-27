const CustomError = require("../exceptions/CustomError");
const imprintService = require("../services/ImprintService");
const logger = require("../logger");
const ImprintRepository = require("../repositories/ImprintRepository");

class ImprintController {
  async getListImprint(req, res) {
    try {
      const imprints = await imprintService.getListImprint();

      if (!imprints || imprints.length === 0) {
        throw new ImprintNotFoundError(req.lang);
      }

      return res.status(200).json(imprints);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res
          .status(500)
          .json({ message: error.message || "An unexpected error occurred." });
      }
    }
  }

  async getVariableQuestions(req, res) {
    const isoCode = req.lang;
    const { profilId, imprintId } = req.params;
    try {
      const response = await imprintService.getVariablesForImprints(
        imprintId,
        isoCode,
        profilId
      );

      // Send the response to the client
      return res.status(200).send(response);
    } catch (error) {
      logger.error("Error when getting variable questions:", error, {
        timestamp: new Date(),
      });

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while fetching the variable questions.",
        });
      }
    }
  }

  async getRemainingVariables(req, res) {
    const isoCode = req.lang;
    try {
      const { profilId, subcategoryId, examId } = req.params;
      const remainingVariables = await imprintService.getRemainingVariables(
        subcategoryId,
        isoCode,
        profilId,
        examId
      );
      return res.status(200).json(remainingVariables);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res
          .status(500)
          .json({ message: error.message || "An unexpected error occurred." });
      }
    }
  }

  /**
   * Controller method to handle the full evaluation continuation request
   *
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async continueEvaluationFull(req, res) {
    const isoCode = req.lang;
    try {
      const { imprintId, profilId, examId } = req.params;
      const evaluationData = await imprintService.continueEvaluationFull(
        imprintId,
        isoCode,
        profilId,
        examId
      );
      return res.status(200).json(evaluationData);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "Error: An unexpected error occurred while retrieving evaluation data.",
        });
      }
    }
  }

  async checkExamComplete(req, res) {
    const isoCode = req.lang;
    try {
      const { subcategoryId, examId } = req.params;
      const isComplete = await imprintService.isExamComplete(
        subcategoryId,
        examId,
        isoCode
      );
      return res.status(200).json({ isComplete });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async calculateImprintScore(req, res, next) {
    try {
      const { imprintId, examId } = req.params;
      const score = await imprintService.calculateImprintScore(
        imprintId,
        examId
      );
      return res.status(200).json({ score });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getDashboardData(req, res, next) {
    const isoCode = req.lang;
    try {
      const { examId } = req.params;
      const dashboardData = await imprintService.buildDashboardData(
        examId,
        isoCode
      );
      return res.status(200).json(dashboardData);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getCertificateAndDashboard(req, res, next) {
    const isoCode = req.lang;
    try {
      const { examId } = req.params;
      const files = await imprintService.getCertificateAndDashboard(
        examId,
        isoCode
      );
      return res.status(200).json(files);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getConfidenceIndex(req, res, next) {
    try {
      const { examId } = req.params;
      const score = await imprintService.getConfidenceIndex(examId);
      return res.status(200).json({ score });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getImprintStatistics(req, res, next) {
    try {
      const statistics = await imprintService.getImprintStatistics();
      return res.status(200).json(statistics);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getImprintsValues(req, res, next) {
    try {
      const { examId } = req.params;
      const values = await imprintService.getImprintsValues(examId);
      return res.status(200).json(values);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  async getEvolutionForInstitution(req, res, next) {
    try {
      const { institutionId, usagerId } = req.params;
      const data = await imprintService.getEvolutionForInstitution(
        institutionId,
        usagerId
      );
      return res.status(200).json(data);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }
  //newwwwww
  async getEvolutionForUsager(req, res, next) {
    try {
      const { usagerId } = req.params;
      const data = await imprintService.getEvolutionForUsager(
        usagerId,
        req.lang
      );
      return res.status(200).json(data);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while checking if the exam is complete.",
        });
      }
    }
  }

  //newwwwww
  async getProgramPopulationAverage(req, res) {
    try {
      const { programId } = req.params;
      const isoCode = req.lang;
      const average = await imprintService.getProgramPopulationAverage(
        programId,
        isoCode
      );
      return res.status(200).json({ average });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }
  //newwwwww
  async getProgramUserIndex(req, res) {
    try {
      const { programId, examId } = req.params;
      const index = await imprintService.getUserProgramIndex(examId, programId);
      return res.status(200).json({ index });
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Calculate imprint for a population
   * @description Returns population imprint data including importance values by variables
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async calculatePopulationImprint(req, res) {
    try {
      logger.info("Request received for calculating population imprint");

      // Appeler le service pour calculer l'empreinte de la population
      const populationImprintData =
        await imprintService.calculatePopulationImprint();

      // Retourner les données calculées
      res.status(200).json({
        success: true,
        message: "Population imprint calculated successfully",
        data: populationImprintData,
      });
    } catch (error) {
      logger.error(`Error calculating population imprint: ${error.message}`);

      // Si c'est une erreur personnalisée avec un code de statut, l'utiliser
      const status = error.status || 500;
      const message = error.message || "Internal server error";

      res.status(status).json({
        success: false,
        message,
        error: error.code || "INTERNAL_SERVER_ERROR",
      });
    }
  }

  /**
   * Calculate population imprint for a specific exam
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Promise<Object>} - JSON response
   */
  async calculatePopulationImprintForExam(req, res) {
    try {
      logger.info(
        `Received request to calculate population imprint for exam: ${req.params.examId} and imprint: ${req.params.imprintId}`
      );

      const { imprintId, examId } = req.params;

      // Validate parameters
      if (!imprintId || !examId) {
        return res.status(400).json({
          success: false,
          message: "parameters are missing",
          data: null,
        });
      }

      // Call the service to calculate the imprint
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        imprintId,
        examId
      );

      return res.status(200).json({
        success: true,
        message:
          "Imprint calculated successfully using population importance weights",
        data: result,
      });
    } catch (error) {
      logger.error(`Error calculating population imprint for exam: ${error}`);

      return res.status(500).json({
        success: false,
        message: "Error calculating imprint",
        error: error.message,
      });
    }
  }
}

module.exports = new ImprintController();
