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
      // ID validation
      if (!mongoose.Types.ObjectId.isValid(programProjectId)) {
        logger.error(`Invalid programProject ID format: ${programProjectId}`);
        throw new InvalidIdError();
      }

      // Check if programProject exists
      const programProject = await ProgramProject.findById(programProjectId);
      if (!programProject) {
        logger.error(`ProgramProject not found with ID: ${programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      // Retrieve the associated resource
      const resource = await Resources.findOne({ programProjectId });
      if (!resource) {
        logger.error(`Resource not found for programProjectId: ${programProjectId}`);
        throw new ResourceNotFoundError();
      }

      return resource;
    } catch (error) {
      logger.error(`Error in getResourceByProgramProjectId: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calculate the ratio between allocated amount and estimated needs
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<number>} Calculated ratio
   */
  async getAllocatedToEstimatedRatio(programProjectId) {
    try {
      const resource = await this.getResourceByProgramProjectId(programProjectId);
      
      let totalEstimated = 0;
      let totalAllowed = 0;
      
      // Process all variables to sum the amounts
      for (const variable of resource.variables) {
        if (variable.financial_needs) {
          totalEstimated += variable.financial_needs.estimated || 0;
          totalAllowed += variable.financial_needs.allowed || 0;
        }
      }
      
      // Avoid division by zero
      if (totalEstimated === 0) {
        return 0;
      }
      
      // Calculate and return the ratio
      return totalAllowed / totalEstimated;
    } catch (error) {
      logger.error(`Error in getAllocatedToEstimatedRatio: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calculate the ratio between allocated amount and audited resources
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<number>} Calculated ratio
   */
  async getAllocatedToAuditedRatio(programProjectId) {
    try {
      const resource = await this.getResourceByProgramProjectId(programProjectId);
      
      let totalAudited = 0;
      let totalAllowed = 0;
      
      // Process all variables to sum the amounts
      for (const variable of resource.variables) {
        if (variable.financial_needs) {
          totalAudited += variable.financial_needs.audited || 0;
          totalAllowed += variable.financial_needs.allowed || 0;
        }
      }
      
      // Avoid division by zero
      if (totalAudited === 0) {
        return 0;
      }
      
      // Calculate and return the ratio
      return totalAllowed / totalAudited;
    } catch (error) {
      logger.error(`Error in getAllocatedToAuditedRatio: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ResourceService(); 