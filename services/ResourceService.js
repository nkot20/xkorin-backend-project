const Resources = require("../models/Resources");
const ProgramProject = require("../models/ProgramProject");
const mongoose = require("mongoose");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ResourceNotFoundError = require("../exceptions/resource/ResourceNotFoundError");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidIdError = require("../exceptions/InvalidIdError");

/**
 * Service class for Resources
 * Contains business logic for resource operations
 */
class ResourceService {
  /**
   * Get resource by programProjectId
   * @param {string} programProjectId - ID of the program project
   * @returns {Promise<Object>} Resource data
   */
  async getResourceByProgramProjectId(programProjectId) {
    try {
      // Validation de l'ID
      if (!mongoose.Types.ObjectId.isValid(programProjectId)) {
        logger.error(`Format d'ID de programProject invalide: ${programProjectId}`);
        throw new InvalidIdError();
      }

      // Vérifie que le programProject existe
      const programProject = await ProgramProject.findById(programProjectId);
      if (!programProject) {
        logger.error(`ProgramProject non trouvé avec l'ID: ${programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      // Récupère la ressource associée
      const resource = await Resources.findOne({ programProjectId });
      if (!resource) {
        logger.error(`Ressource non trouvée pour programProjectId: ${programProjectId}`);
        throw new ResourceNotFoundError();
      }

      return resource;
    } catch (error) {
      logger.error(`Erreur dans getResourceByProgramProjectId: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calcule le ratio entre le montant alloué et les besoins estimés
   * @param {string} programProjectId - ID du program project
   * @returns {Promise<number>} Ratio calculé
   */
  async getAllocatedToEstimatedRatio(programProjectId) {
    try {
      const resource = await this.getResourceByProgramProjectId(programProjectId);
      
      let totalEstimated = 0;
      let totalAllowed = 0;
      
      // Parcours toutes les variables pour additionner les montants
      for (const variable of resource.variables) {
        if (variable.financial_needs) {
          totalEstimated += variable.financial_needs.estimated || 0;
          totalAllowed += variable.financial_needs.allowed || 0;
        }
      }
      
      // Évite la division par zéro
      if (totalEstimated === 0) {
        return 0;
      }
      
      // Calcule et retourne le ratio
      return totalAllowed / totalEstimated;
    } catch (error) {
      logger.error(`Erreur dans getAllocatedToEstimatedRatio: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calcule le ratio entre le montant alloué et les ressources auditées
   * @param {string} programProjectId - ID du program project
   * @returns {Promise<number>} Ratio calculé
   */
  async getAllocatedToAuditedRatio(programProjectId) {
    try {
      const resource = await this.getResourceByProgramProjectId(programProjectId);
      
      let totalAudited = 0;
      let totalAllowed = 0;
      
      // Parcours toutes les variables pour additionner les montants
      for (const variable of resource.variables) {
        if (variable.financial_needs) {
          totalAudited += variable.financial_needs.audited || 0;
          totalAllowed += variable.financial_needs.allowed || 0;
        }
      }
      
      // Évite la division par zéro
      if (totalAudited === 0) {
        return 0;
      }
      
      // Calcule et retourne le ratio
      return totalAllowed / totalAudited;
    } catch (error) {
      logger.error(`Erreur dans getAllocatedToAuditedRatio: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ResourceService(); 