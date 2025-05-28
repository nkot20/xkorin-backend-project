const ResourceRepository = require("../repositories/ResourceRepository");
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
      if (!ResourceRepository.isValidObjectId(programProjectId)) {
        logger.error(`Invalid programProject ID format: ${programProjectId}`);
        throw new InvalidIdError();
      }

      // Check if programProject exists
      const programProject = await ResourceRepository.findProgramProjectById(programProjectId);
      if (!programProject) {
        logger.error(`ProgramProject not found with ID: ${programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      // Retrieve the associated resource
      const resource = await ResourceRepository.findByProgramProjectId(programProjectId);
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

  /**
   * Create a new resource
   * @param {Object} resourceData - Resource data to create
   * @returns {Promise<Object>} Created resource
   */
  async createResource(resourceData) {
    try {
      // Validate programProjectId
      if (!ResourceRepository.isValidObjectId(resourceData.programProjectId)) {
        logger.error(`Invalid programProject ID format: ${resourceData.programProjectId}`);
        throw new InvalidIdError();
      }

      // Check if programProject exists
      const programProject = await ResourceRepository.findProgramProjectById(resourceData.programProjectId);
      if (!programProject) {
        logger.error(`ProgramProject not found with ID: ${resourceData.programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      // Check if resource already exists for this programProject
      const existingResource = await ResourceRepository.findByProgramProjectId(resourceData.programProjectId);
      if (existingResource) {
        logger.error(`Resource already exists for programProjectId: ${resourceData.programProjectId}`);
        throw new CustomError("RESOURCE_ALREADY_EXISTS", "Une ressource existe déjà pour ce projet de programme", 409);
      }

      return await ResourceRepository.create(resourceData);
    } catch (error) {
      logger.error(`Error in createResource: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Update a resource
   * @param {string} programProjectId - Program project ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated resource
   */
  async updateResource(programProjectId, updateData) {
    try {
      // Validate programProjectId
      if (!ResourceRepository.isValidObjectId(programProjectId)) {
        logger.error(`Invalid programProject ID format: ${programProjectId}`);
        throw new InvalidIdError();
      }

      // Check if resource exists
      const existingResource = await ResourceRepository.findByProgramProjectId(programProjectId);
      if (!existingResource) {
        logger.error(`Resource not found for programProjectId: ${programProjectId}`);
        throw new ResourceNotFoundError();
      }

      return await ResourceRepository.updateByProgramProjectId(programProjectId, updateData);
    } catch (error) {
      logger.error(`Error in updateResource: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get cumulative financial needs for all projects in a program
   * @param {string} programId - ID of the program
   * @returns {Promise<Object>} Cumulative financial needs with ratios
   */
  async getCumulativeFinancialNeedsByProgramId(programId) {
    try {
      // Validate programId
      if (!ResourceRepository.isValidObjectId(programId)) {
        logger.error(`Invalid program ID format: ${programId}`);
        throw new InvalidIdError();
      }

      logger.info(`Getting cumulative financial needs for program: ${programId}`);

      const cumulativeNeeds = await ResourceRepository.getCumulativeFinancialNeedsByProgramId(programId);

      // Calculate ratios
      const allocatedToEstimatedRatio = cumulativeNeeds.totalEstimated > 0 
        ? cumulativeNeeds.totalAllowed / cumulativeNeeds.totalEstimated 
        : 0;

      const allocatedToAuditedRatio = cumulativeNeeds.totalAudited > 0 
        ? cumulativeNeeds.totalAllowed / cumulativeNeeds.totalAudited 
        : 0;

      return {
        ...cumulativeNeeds,
        ratios: {
          allocatedToEstimated: allocatedToEstimatedRatio,
          allocatedToAudited: allocatedToAuditedRatio
        }
      };
    } catch (error) {
      logger.error(`Error in getCumulativeFinancialNeedsByProgramId: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ResourceService(); 