const CustomError = require("../exceptions/CustomError");
const imprintService = require("../services/ImprintService");
const logger = require("../logger");
const ImprintRepository = require("../repositories/ImprintRepository");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const Imprint = require("../models/Imprint");
const Variable = require("../models/Variable");
const Question = require("../models/Question");
const Option = require("../models/Option");
const Answer = require("../models/Answer");
const Exam = require("../models/Exam");
const { ERROR_CATALOG } = require("../utils/errorCatalog");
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
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId } = req.params;

      const certificatePath = await imprintService.generateImprintCertificate(
        examId,
        imprintId,
        isoCode
      );

      // Convert local path to public URL
      const publicUrl = ImprintController.convertPathToPublicUrl(
        certificatePath,
        req
      );

      return res.status(200).json({
        success: true,
        certificatePath: publicUrl,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            "An error occurred while generating the certificate.",
        });
      }
    }
  }

  /**
   * Convert a local file path to a public URL
   * @param {string} filePath - Local file path
   * @param {Request} req - Express request for getting base URL
   * @returns {string} Public URL
   */
  convertPathToPublicUrl(filePath, req) {
    // Remove leading './' and convert to public URL
    const relativePath = filePath.replace(/^\.\//, "");

    // Use API_URL from environment if available, otherwise fallback to request host
    const baseUrl =
      process.env.API_URL || `${req.protocol}://${req.get("host")}`;

    return `${baseUrl}/${relativePath}`;
  }

  /**
   * Static helper method to convert a local file path to a public URL
   * @param {string} filePath - Local file path
   * @param {Request} req - Express request for getting base URL
   * @returns {string} Public URL
   */
  static convertPathToPublicUrl(filePath, req) {
    // Remove leading './' and convert to public URL
    const relativePath = filePath.replace(/^\.\//, "");

    // Use API_URL from environment if available, otherwise fallback to request host
    const baseUrl =
      process.env.API_URL || `${req.protocol}://${req.get("host")}`;

    return `${baseUrl}/${relativePath}`;
  }

  /**
   * Calculate the index for a specific program
   * @description Controller for calculating the index for a specific program
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateProgramPopulationIndex(req, res) {
    const isoCode = req.lang;
    try {
      const { examId, programId } = req.params;
      const { forceInitialSave = false } = req.body;

      // Validate examId format (must be 24 hex characters)
      if (!examId || !/^[0-9a-fA-F]{24}$/.test(examId)) {
        return res.status(400).json({
          code: "INVALID_EXAM_ID",
          message:
            isoCode === "fr"
              ? `L'ID de l'examen est invalide. Format attendu: 24 caractères hexadécimaux (reçu: ${
                  examId?.length || 0
                } caractères)`
              : `Invalid exam ID. Expected format: 24 hexadecimal characters (received: ${
                  examId?.length || 0
                } characters)`,
        });
      }

      const result = await imprintService.calculateProgramPopulationIndex(
        examId,
        programId || null,
        isoCode,
        forceInitialSave
      );
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while calculating the index for the program.",
        });
      }
    }
  }

  /**
   * Calculate the index for the global population
   * @description Controller for calculating the index using all completed exams
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateGlobalPopulationIndex(req, res) {
    const isoCode = req.lang;
    try {
      const { examId } = req.params;

      // Validate examId format (must be 24 hex characters)
      if (!examId || !/^[0-9a-fA-F]{24}$/.test(examId)) {
        return res.status(400).json({
          code: "INVALID_EXAM_ID",
          message:
            isoCode === "fr"
              ? `L'ID de l'examen est invalide. Format attendu: 24 caractères hexadécimaux (reçu: ${
                  examId?.length || 0
                } caractères)`
              : `Invalid exam ID. Expected format: 24 hexadecimal characters (received: ${
                  examId?.length || 0
                } characters)`,
        });
      }

      const result = await imprintService.calculateGlobalPopulationIndex(
        examId,
        isoCode
      );

      // After calculating the score, handle individual/group evaluation logic
      // This will recalculate group score if this is an individual exam
      if (result && result.globalIndex !== undefined) {
        try {
          await imprintService.afterIndividualScoreCalculation(
            examId,
            result.globalIndex,
            true // Update program indices automatically
          );
        } catch (afterCalcError) {
          // Log but don't fail the main request if group recalculation fails
          logger.error(
            `Error in afterIndividualScoreCalculation for exam ${examId}: ${afterCalcError.message}`
          );
        }
      }

      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while calculating the global index.",
        });
      }
    }
  }

  /**
   * Calculate the index for the audited exams in a specific program
   * @description Controller for calculating the index for the audited exams in a specific program
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateAuditedProgramPopulationIndex(req, res) {
    const isoCode = req.lang;
    try {
      const { examId, programId } = req.params;

      const result =
        await imprintService.calculateAuditedProgramPopulationIndex(
          examId,
          programId,
          isoCode
        );
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        res.status(500).json({
          message:
            error.message ||
            "An error occurred while calculating the audited program index.",
        });
      }
    }
  }

  /**
   * Generate a certificate for a specific imprint using the program data
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintCertificateFromProgram(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId } = req.params;

      const certificatePath =
        await imprintService.generateImprintCertificateFromProgram(
          examId,
          imprintId,
          isoCode
        );

      // Convert local path to public URL
      const publicUrl = ImprintController.convertPathToPublicUrl(
        certificatePath,
        req
      );

      return res.status(200).json({
        success: true,
        certificatePath: publicUrl,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            "An error occurred while generating the certificate.",
        });
      }
    }
  }

  /**
   * Generate a confidence inclusive index certificate for an exam
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateIndexCertificateFromProgram(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId } = req.params;
      const { programId } = req.body; // programId optional from the body

      const certificatePath =
        await imprintService.generateIndexCertificateFromProgram(
          examId,
          programId || null,
          isoCode
        );

      // Convert local path to public URL
      const publicUrl = ImprintController.convertPathToPublicUrl(
        certificatePath,
        req
      );

      return res.status(200).json({
        success: true,
        certificatePath: publicUrl,
        message:
          isoCode === "fr"
            ? "Certificat d'indice généré avec succès"
            : "Index certificate generated successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'indice."
              : "An error occurred while generating the index certificate."),
        });
      }
    }
  }

  /**
   * Calculate population imprint for a specific exam
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculatePopulationImprintForExam(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { imprintId, examId } = req.params;

      const result = await imprintService.calculateSingleImprintPopulationIndex(
        imprintId,
        examId,
        isoCode
      );

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors du calcul de l'empreinte de population."
              : "An error occurred while calculating population imprint."),
        });
      }
    }
  }

  /**
   * Calculate program population index for a single specific imprint
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateProgramPopulationIndexForSingleImprint(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId, programId } = req.params;

      const result =
        await imprintService.calculateProgramPopulationIndexForSingleImprint(
          examId,
          imprintId,
          programId || null,
          isoCode
        );

      return res.status(200).json({
        success: true,
        data: result,
        message:
          isoCode === "fr"
            ? "Index de l'empreinte calculé avec succès"
            : "Imprint index calculated successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors du calcul de l'index de l'empreinte."
              : "An error occurred while calculating the imprint index."),
        });
      }
    }
  }

  /**
   * Get the score of a specific imprint for an exam in a program
   * Handles both group exams and individual exams
   * GET /:examId/:imprintId/:programId/imprint-program-score
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async getImprintProgramScore(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId, programId } = req.params;

      const result = await imprintService.getImprintProgramScore(
        examId,
        imprintId,
        programId || null,
        isoCode
      );

      return res.status(200).json({
        success: true,
        data: result,
        message:
          isoCode === "fr"
            ? "Score de l'empreinte récupéré avec succès"
            : "Imprint score retrieved successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la récupération du score de l'empreinte."
              : "An error occurred while retrieving the imprint score."),
        });
      }
    }
  }

  /**
   * Generate an index certificate for a specific imprint (without program context)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintIndexCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId } = req.params;

      const certificatePath =
        await imprintService.generateImprintIndexCertificate(
          examId,
          imprintId,
          isoCode
        );

      // Convert local path to public URL
      const publicUrl = ImprintController.convertPathToPublicUrl(
        certificatePath,
        req
      );

      return res.status(200).json({
        success: true,
        certificatePath: publicUrl,
        message:
          isoCode === "fr"
            ? "Certificat d'index d'empreinte généré avec succès"
            : "Imprint index certificate generated successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'index d'empreinte."
              : "An error occurred while generating the imprint index certificate."),
        });
      }
    }
  }

  /**
   * Generate an index certificate from exam data (without program context)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateIndexCertificateFromExam(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId } = req.params;

      const certificatePath =
        await imprintService.generateIndexCertificateFromExam(examId, isoCode);

      // Convert local path to public URL
      const publicUrl = ImprintController.convertPathToPublicUrl(
        certificatePath,
        req
      );

      return res.status(200).json({
        success: true,
        certificatePath: publicUrl,
        message:
          isoCode === "fr"
            ? "Certificat d'index global généré avec succès"
            : "Global index certificate generated successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'index global."
              : "An error occurred while generating the global index certificate."),
        });
      }
    }
  }

  /**
   * Calculate and save initial indices for a program candidature (Scenario B)
   * This endpoint is called after a user completes their evaluation for a project
   * within a program context. It calculates both:
   * - Program-specific index (saved in ProgramProject.initialIndex)
   * - Global population index (saved in Exam.score)
   *
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateInitialIndicesForProgram(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, projectId } = req.params;
      const { programId } = req.body;

      // Validate required parameters
      if (!examId || !projectId || !programId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETERS",
          message:
            isoCode === "fr"
              ? "Les paramètres examId, projectId et programId sont requis"
              : "Parameters examId, projectId and programId are required",
        });
      }

      // Find the ProgramProject using programId and projectId
      const ProgramProject = require("../models/ProgramProject");
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        return res.status(404).json({
          success: false,
          code: "PROGRAM_PROJECT_NOT_FOUND",
          message:
            isoCode === "fr"
              ? "ProgramProject introuvable avec les programId et projectId fournis"
              : "ProgramProject not found with the provided programId and projectId",
        });
      }

      const programProjectId = programProject._id.toString();
      logger.info(
        `ProgramProjectId found: ${programProjectId} for programId: ${programId} and projectId: ${projectId}`
      );

      const result = await imprintService.calculateAndSaveInitialIndices(
        examId,
        programProjectId,
        programId,
        isoCode
      );

      return res.status(200).json({
        success: true,
        data: result,
        message:
          isoCode === "fr"
            ? "Les indices ont été calculés et sauvegardés avec succès"
            : "Indices calculated and saved successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error calculating initial indices for program:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors du calcul des indices"
              : "An error occurred while calculating indices"),
        });
      }
    }
  }

  /**
   * Calculate and save the score for a specific imprint in a program
   * Handles both group and individual exams
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateImprintScoreForProgram(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { examId, imprintId } = req.params;
      let { programId } = req.body;

      // Validate required parameters
      if (!examId || !imprintId) {
        return res.status(400).json({
          success: false,
          code: "MISSING_PARAMETERS",
          message:
            isoCode === "fr"
              ? "Les paramètres examId et imprintId sont requis"
              : "Parameters examId and imprintId are required",
        });
      }

      // If programId not provided, try to derive it from exam context
      if (!programId) {
        // Could optionally get it from ProgramProject via exam's corporateProject
        logger.info("programId not provided, will be derived from exam if needed");
      }

      logger.info(
        `Calculating imprint score for exam ${examId}, imprint ${imprintId}, program ${programId || 'auto'}`
      );

      const result = await imprintService.calculateAndSaveImprintScore(
        examId,
        imprintId,
        programId,
        isoCode
      );

      return res.status(200).json({
        success: true,
        data: result,
        message:
          isoCode === "fr"
            ? "Le score de l'empreinte a été calculé et sauvegardé avec succès"
            : "Imprint score calculated and saved successfully",
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error calculating imprint score for program:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors du calcul du score de l'empreinte"
              : "An error occurred while calculating imprint score"),
        });
      }
    }
  }

  /**
   * Download all certificates for all projects in a program (ZIP)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadAllProgramCertificates(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId } = req.params;

      logger.info(`Generating all certificates for program ${programId}`);
      const zipPath = await imprintService.generateAllProgramCertificates(
        programId,
        isoCode
      );

      logger.info(`Sending ZIP file: ${zipPath}`);

      // Set proper headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="program_${programId}_certificates.zip"`
      );

      // Use res.download which handles file streaming
      res.download(zipPath, `program_${programId}_certificates.zip`, (err) => {
        if (err) {
          logger.error(`Error downloading ZIP: ${err.message}`);
          if (!res.headersSent) {
            return res.status(500).json({
              success: false,
              message:
                isoCode === "fr"
                  ? "Erreur lors du téléchargement du fichier"
                  : "Error downloading file",
            });
          }
        } else {
          logger.info(`ZIP file sent successfully`);
        }

        // Clean up the ZIP file after sending
        const fs = require("fs");
        setTimeout(() => {
          fs.unlink(zipPath, (unlinkErr) => {
            if (unlinkErr) {
              logger.error(`Error deleting ZIP file: ${unlinkErr.message}`);
            } else {
              logger.info(`Cleaned up ZIP file: ${zipPath}`);
            }
          });
        }, 1000); // Wait 1 second before cleanup
      });
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating program certificates:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération des certificats"
              : "An error occurred while generating certificates"),
        });
      }
    }
  }

  /**
   * Download certificate for one project in a program (group exam)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadProjectCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId, projectId } = req.params;

      const certificatePath = await imprintService.generateProjectCertificate(
        programId,
        projectId,
        isoCode
      );

      return res.download(
        certificatePath,
        `project_${projectId}_certificate.pdf`,
        (err) => {
          if (err) {
            logger.error(`Error downloading certificate: ${err.message}`);
          }
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating project certificate:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat"
              : "An error occurred while generating certificate"),
        });
      }
    }
  }

  /**
   * Download certificates for all team members of a project (ZIP)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadTeamCertificates(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId, projectId } = req.params;

      logger.info(
        `Generating team certificates for project ${projectId} in program ${programId}`
      );
      const zipPath = await imprintService.generateTeamCertificates(
        programId,
        projectId,
        isoCode
      );

      logger.info(`Sending ZIP file: ${zipPath}`);

      // Set proper headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="project_${projectId}_team_certificates.zip"`
      );

      // Use res.download which handles file streaming
      res.download(
        zipPath,
        `project_${projectId}_team_certificates.zip`,
        (err) => {
          if (err) {
            logger.error(`Error downloading ZIP: ${err.message}`);
            if (!res.headersSent) {
              return res.status(500).json({
                success: false,
                message:
                  isoCode === "fr"
                    ? "Erreur lors du téléchargement du fichier"
                    : "Error downloading file",
              });
            }
          } else {
            logger.info(`ZIP file sent successfully`);
          }

          // Clean up the ZIP file after sending
          const fs = require("fs");
          setTimeout(() => {
            fs.unlink(zipPath, (unlinkErr) => {
              if (unlinkErr) {
                logger.error(`Error deleting ZIP file: ${unlinkErr.message}`);
              } else {
                logger.info(`Cleaned up ZIP file: ${zipPath}`);
              }
            });
          }, 1000); // Wait 1 second before cleanup
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating team certificates:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération des certificats d'équipe"
              : "An error occurred while generating team certificates"),
        });
      }
    }
  }

  /**
   * Download imprint certificate for one project in a program (group exam)
   * Uses ImprintExam parent score which is the average of team members
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadProjectImprintCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId, projectId, imprintId } = req.params;

      const certificatePath =
        await imprintService.generateProjectImprintCertificate(
          programId,
          projectId,
          imprintId,
          isoCode
        );

      return res.download(
        certificatePath,
        `project_${projectId}_imprint_${imprintId}_certificate.pdf`,
        (err) => {
          if (err) {
            logger.error(
              `Error downloading imprint certificate: ${err.message}`
            );
          }
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating project imprint certificate:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'empreinte"
              : "An error occurred while generating imprint certificate"),
        });
      }
    }
  }

  /**
   * Download imprint certificates for all team members of a project (ZIP)
   * Each certificate shows the member's individual score for the specific imprint
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadTeamImprintCertificates(req, res) {
    // Force English for certificates
    const isoCode = "en";
    try {
      const { programId, projectId, imprintId } = req.params;

      logger.info(
        `Generating team imprint certificates for project ${projectId}, imprint ${imprintId} in program ${programId}`
      );
      const zipPath = await imprintService.generateTeamImprintCertificates(
        programId,
        projectId,
        imprintId,
        isoCode
      );

      logger.info(`Sending ZIP file: ${zipPath}`);

      // Set proper headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="project_${projectId}_imprint_${imprintId}_team_certificates.zip"`
      );

      // Use res.download which handles file streaming
      res.download(
        zipPath,
        `project_${projectId}_imprint_${imprintId}_team_certificates.zip`,
        (err) => {
          if (err) {
            logger.error(`Error downloading ZIP: ${err.message}`);
            if (!res.headersSent) {
              return res.status(500).json({
                success: false,
                message:
                  isoCode === "fr"
                    ? "Erreur lors du téléchargement du fichier"
                    : "Error downloading file",
              });
            }
          } else {
            logger.info(`ZIP file sent successfully`);
          }

          // Clean up the ZIP file after sending
          const fs = require("fs");
          setTimeout(() => {
            fs.unlink(zipPath, (unlinkErr) => {
              if (unlinkErr) {
                logger.error(`Error deleting ZIP file: ${unlinkErr.message}`);
              } else {
                logger.info(`Cleaned up ZIP file: ${zipPath}`);
              }
            });
          }, 1000); // Wait 1 second before cleanup
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating team imprint certificates:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération des certificats d'empreinte de l'équipe"
              : "An error occurred while generating team imprint certificates"),
        });
      }
    }
  }

  /**
   * Download imprint certificate for a specific member of a project
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadMemberImprintCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId, projectId, memberId, imprintId } = req.params;

      const certificatePath =
        await imprintService.generateMemberImprintCertificate(
          programId,
          projectId,
          memberId,
          imprintId,
          isoCode
        );

      return res.download(
        certificatePath,
        `member_${memberId}_imprint_${imprintId}_certificate.pdf`,
        (err) => {
          if (err) {
            logger.error(
              `Error downloading member imprint certificate: ${err.message}`
            );
          }
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating member imprint certificate:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'empreinte du membre"
              : "An error occurred while generating member imprint certificate"),
        });
      }
    }
  }

  /**
   * Download all imprint certificates for a project (ZIP with one certificate per imprint)
   * Uses ImprintExam parent scores which are averages of team members
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadAllProjectImprintCertificates(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { programId, projectId } = req.params;

      logger.info(
        `Generating all imprint certificates for project ${projectId} in program ${programId}`
      );
      const zipPath =
        await imprintService.generateAllProjectImprintCertificates(
          programId,
          projectId,
          isoCode
        );

      logger.info(`Sending ZIP file: ${zipPath}`);

      // Set proper headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="project_${projectId}_all_imprint_certificates.zip"`
      );

      // Use res.download which handles file streaming
      res.download(
        zipPath,
        `project_${projectId}_all_imprint_certificates.zip`,
        (err) => {
          if (err) {
            logger.error(`Error downloading ZIP: ${err.message}`);
            if (!res.headersSent) {
              return res.status(500).json({
                success: false,
                message:
                  isoCode === "fr"
                    ? "Erreur lors du téléchargement du fichier"
                    : "Error downloading file",
              });
            }
          } else {
            logger.info(`ZIP file sent successfully`);
          }

          // Clean up the ZIP file after sending
          const fs = require("fs");
          setTimeout(() => {
            fs.unlink(zipPath, (unlinkErr) => {
              if (unlinkErr) {
                logger.error(`Error deleting ZIP file: ${unlinkErr.message}`);
              } else {
                logger.info(`Cleaned up ZIP file: ${zipPath}`);
              }
            });
          }, 1000); // Wait 1 second before cleanup
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error(
          "Error generating all project imprint certificates:",
          error
        );
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération des certificats d'empreinte du projet"
              : "An error occurred while generating project imprint certificates"),
        });
      }
    }
  }

  /**
   * Download imprint certificate for a project group (without program context)
   * Uses ImprintExam parent score which is the average of team members
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadGroupImprintCertificate(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { projectId, imprintId } = req.params;

      const certificatePath =
        await imprintService.generateGroupImprintCertificate(
          projectId,
          imprintId,
          isoCode
        );

      return res.download(
        certificatePath,
        `project_${projectId}_imprint_${imprintId}_certificate.pdf`,
        (err) => {
          if (err) {
            logger.error(
              `Error downloading group imprint certificate: ${err.message}`
            );
          }
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating group imprint certificate:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération du certificat d'empreinte du groupe"
              : "An error occurred while generating group imprint certificate"),
        });
      }
    }
  }

  /**
   * Download all imprint certificates for a project group (ZIP, without program context)
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async downloadAllGroupImprintCertificates(req, res) {
    const isoCode = req.lang || "en";
    try {
      const { projectId } = req.params;

      logger.info(
        `Generating all imprint certificates for project group ${projectId}`
      );
      const zipPath = await imprintService.generateAllGroupImprintCertificates(
        projectId,
        isoCode
      );

      logger.info(`Sending ZIP file: ${zipPath}`);

      // Set proper headers for ZIP download
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="project_${projectId}_all_imprint_certificates.zip"`
      );

      // Use res.download which handles file streaming
      res.download(
        zipPath,
        `project_${projectId}_all_imprint_certificates.zip`,
        (err) => {
          if (err) {
            logger.error(`Error downloading ZIP: ${err.message}`);
            if (!res.headersSent) {
              return res.status(500).json({
                success: false,
                message:
                  isoCode === "fr"
                    ? "Erreur lors du téléchargement du fichier"
                    : "Error downloading file",
              });
            }
          } else {
            logger.info(`ZIP file sent successfully`);
          }

          // Clean up the ZIP file after sending
          const fs = require("fs");
          setTimeout(() => {
            fs.unlink(zipPath, (unlinkErr) => {
              if (unlinkErr) {
                logger.error(`Error deleting ZIP file: ${unlinkErr.message}`);
              } else {
                logger.info(`Cleaned up ZIP file: ${zipPath}`);
              }
            });
          }, 1000); // Wait 1 second before cleanup
        }
      );
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(isoCode),
        });
      } else {
        logger.error("Error generating all group imprint certificates:", error);
        return res.status(500).json({
          success: false,
          message:
            error.message ||
            (isoCode === "fr"
              ? "Une erreur est survenue lors de la génération des certificats d'empreinte du groupe"
              : "An error occurred while generating group imprint certificates"),
        });
      }
    }
  }
}

module.exports = new ImprintController();
