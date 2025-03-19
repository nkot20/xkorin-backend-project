const CustomError = require("../exceptions/CustomError");
const imprintService = require("../services/ImprintService");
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
   * Generate a certificate for a specific imprint
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   * @returns {Promise<void>}
   */
  async generateImprintCertificate(req, res) {
    try {
      const { examId, imprintId } = req.params;
      const isoCode = req.lang;
      const pdfPath = await imprintService.generateImprintCertificate(
        examId,
        imprintId,
        isoCode
      );

      // Send the file as a download
      return res.download(
        pdfPath,
        `certificate-${imprintId}-${examId}.pdf`,
        (err) => {
          if (err) {
            handleErrorResponse(
              res,
              new FileGenerationError(isoCode),
              req.lang
            );
          }
        }
      );
    } catch (error) {
      handleErrorResponse(res, error, req.lang);
    }
  }

  /**
   * Download certificates for all imprints of an exam
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Promise<void>}
   */
  async downloadAllImprintCertificates(req, res) {
    try {
      const { examId } = req.params;
      const isoCode = req.lang;

      logger.info(
        `Request received to generate certificates for exam ${examId}`
      );

      const result = await ImprintService.downloadAllImprintCertificates(
        examId,
        isoCode
      );

      // Check if generation was successful
      if (result.success && result.data.totalGenerated > 0) {
        // Send the merged PDF file path in the response
        res.status(200).json({
          success: true,
          message: result.message,
          data: {
            mergedPdfPath: result.data.mergedPdfPath,
            totalGenerated: result.data.totalGenerated,
            totalFailed: result.data.totalFailed,
            certificates: result.data.individualCertificates,
          },
        });
      } else {
        throw new FileGenerationError(isoCode);
      }
    } catch (error) {
      logger.error(
        `Error in downloadAllImprintCertificates controller: ${error.message}`
      );

      if (error instanceof FileGenerationError) {
        res.status(422).json({
          success: false,
          message: error.message,
          error: "FILE_GENERATION_ERROR",
        });
      } else {
        res.status(500).json({
          success: false,
          message: "Internal server error while generating certificates",
          error: "INTERNAL_SERVER_ERROR",
        });
      }
    }
  }
}

module.exports = new ImprintController();
