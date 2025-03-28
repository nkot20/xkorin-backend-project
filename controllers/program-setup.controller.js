const programSetupService = require("../services/ProgramSetupService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");

/**
 * Contrôleur pour la configuration des programmes
 * Gère les requêtes pour la création et configuration de programmes
 */
class ProgramSetupController {
  /**
   * Gère la création des informations générales du programme (Étape 1)
   * @param {Object} req - Requête HTTP
   * @param {Object} res - Réponse HTTP
   */
  async createGeneralInformation(req, res) {
    try {
      logger.info(
        "Requête reçue pour la création des informations générales du programme"
      );

      // Appeler le service
      const program = await programSetupService.createGeneralInformation(
        req.body
      );

      // Retourner la réponse
      return res.status(201).json({
        status: true,
        message: "Informations générales du programme créées avec succès",
        data: program,
      });
    } catch (error) {
      logger.error(
        `Erreur lors de la création des informations générales: ${error.message}`
      );
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "Une erreur est survenue lors de la création des informations générales du programme";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Gère l'ajout des critères d'éligibilité au programme (Étape 2)
   * @param {Object} req - Requête HTTP
   * @param {Object} res - Réponse HTTP
   */
  async addEligibilityCriteria(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Requête reçue pour l'ajout des critères d'éligibilité au programme ${programId}`
      );

      // Appeler le service
      const criteria = await programSetupService.addEligibilityCriteria(
        programId,
        req.body
      );

      // Retourner la réponse
      return res.status(201).json({
        status: true,
        message: "Critères d'éligibilité ajoutés avec succès",
        data: criteria,
      });
    } catch (error) {
      logger.error(
        `Erreur lors de l'ajout des critères d'éligibilité: ${error.message}`
      );
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "Une erreur est survenue lors de l'ajout des critères d'éligibilité";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Gère l'ajout des critères d'évaluation au programme (Étape 3)
   * @param {Object} req - Requête HTTP
   * @param {Object} res - Réponse HTTP
   */
  async addAssessmentCriteria(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Requête reçue pour l'ajout des critères d'évaluation au programme ${programId}`
      );

      // Appeler le service
      const criteria = await programSetupService.addAssessmentCriteria(
        programId,
        req.body
      );

      // Retourner la réponse
      return res.status(201).json({
        status: true,
        message: "Critères d'évaluation ajoutés avec succès",
        data: criteria,
      });
    } catch (error) {
      logger.error(
        `Erreur lors de l'ajout des critères d'évaluation: ${error.message}`
      );
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "Une erreur est survenue lors de l'ajout des critères d'évaluation";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Gère la configuration des phases et étapes du programme (Étape 4)
   * @param {Object} req - Requête HTTP
   * @param {Object} res - Réponse HTTP
   */
  async setupProgramPhases(req, res) {
    try {
      const { programId } = req.params;
      logger.info(
        `Requête reçue pour la configuration des phases du programme ${programId}`
      );

      // Appeler le service
      const phases = await programSetupService.setupProgramPhases(
        programId,
        req.body
      );

      // Retourner la réponse
      return res.status(201).json({
        status: true,
        message: "Phases du programme configurées avec succès",
        data: phases,
      });
    } catch (error) {
      logger.error(
        `Erreur lors de la configuration des phases: ${error.message}`
      );
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "Une erreur est survenue lors de la configuration des phases du programme";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }

  /**
   * Gère la configuration complète du programme en une seule opération
   * @param {Object} req - Requête HTTP
   * @param {Object} res - Réponse HTTP
   */
  async setupCompleteProgram(req, res) {
    try {
      logger.info(
        "Requête reçue pour la configuration complète d'un programme"
      );

      // Appeler le service
      const result = await programSetupService.setupCompleteProgram(req.body);

      // Retourner la réponse
      return res.status(201).json({
        status: true,
        message: "Programme configuré avec succès",
        data: result,
      });
    } catch (error) {
      logger.error(
        `Erreur lors de la configuration complète du programme: ${error.message}`
      );
      const status = error instanceof CustomError ? error.statusCode : 500;
      const message =
        error instanceof CustomError
          ? error.getMessage(
              req.headers["accept-language"] === "fr" ? "fr" : "en"
            )
          : "Une erreur est survenue lors de la configuration complète du programme";

      return res.status(status).json({
        status: false,
        message: message,
      });
    }
  }
}

module.exports = new ProgramSetupController();
