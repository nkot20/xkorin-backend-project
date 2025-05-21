const ResourceService = require("../services/ResourceService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

/**
 * Controller pour les opérations liées aux ressources
 */
class ResourceController {
  /**
   * Obtient le ratio entre le montant alloué et les besoins estimés
   * @param {Object} req - Objet requête Express
   * @param {Object} res - Objet réponse Express
   */
  async getAllocatedToEstimatedRatio(req, res) {
    try {
      const { programProjectId } = req.params;
      
      logger.info(`Récupération du ratio alloué/estimé pour le programProject: ${programProjectId}`);
      
      const ratio = await ResourceService.getAllocatedToEstimatedRatio(programProjectId);
      
      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Ratio alloué/estimé récupéré avec succès"
      });
      
    } catch (error) {
      logger.error(`Erreur dans getAllocatedToEstimatedRatio: ${error.stack}`);
      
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
   * Obtient le ratio entre le montant alloué et les ressources auditées
   * @param {Object} req - Objet requête Express
   * @param {Object} res - Objet réponse Express
   */
  async getAllocatedToAuditedRatio(req, res) {
    try {
      const { programProjectId } = req.params;
      
      logger.info(`Récupération du ratio alloué/audité pour le programProject: ${programProjectId}`);
      
      const ratio = await ResourceService.getAllocatedToAuditedRatio(programProjectId);
      
      return res.status(200).json({
        success: true,
        data: ratio,
        message: "Ratio alloué/audité récupéré avec succès"
      });
      
    } catch (error) {
      logger.error(`Erreur dans getAllocatedToAuditedRatio: ${error.stack}`);
      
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

module.exports = new ResourceController(); 