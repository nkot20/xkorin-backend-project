const ResourceRepository = require("../repositories/ResourceRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ResourceNotFoundError = require("../exceptions/resource/ResourceNotFoundError");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidIdError = require("../exceptions/InvalidIdError");
const NeedRange = require("../models/NeedRange");
const Resources = require("../models/Resources");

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
      const programProject = await ResourceRepository.findProgramProjectById(
        programProjectId
      );
      if (!programProject) {
        logger.error(`ProgramProject not found with ID: ${programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      // Retrieve the associated resource
      const resource = await ResourceRepository.findByProgramProjectId(
        programProjectId
      );
      if (!resource) {
        logger.error(
          `Resource not found for programProjectId: ${programProjectId}`
        );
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
      const resource = await this.getResourceByProgramProjectId(
        programProjectId
      );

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
      const resource = await this.getResourceByProgramProjectId(
        programProjectId
      );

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
        logger.error(
          `Invalid programProject ID format: ${resourceData.programProjectId}`
        );
        throw new InvalidIdError();
      }

      // Check if programProject exists
      const programProject = await ResourceRepository.findProgramProjectById(
        resourceData.programProjectId
      );
      if (!programProject) {
        logger.error(
          `ProgramProject not found with ID: ${resourceData.programProjectId}`
        );
        throw new ProgramProjectNotFoundError();
      }

      // Check if resource already exists for this programProject
      const existingResource = await ResourceRepository.findByProgramProjectId(
        resourceData.programProjectId
      );
      if (existingResource) {
        logger.error(
          `Resource already exists for programProjectId: ${resourceData.programProjectId}`
        );
        throw new CustomError(
          "RESOURCE_ALREADY_EXISTS",
          "Une ressource existe déjà pour ce projet de programme",
          409
        );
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
      const existingResource = await ResourceRepository.findByProgramProjectId(
        programProjectId
      );
      if (!existingResource) {
        logger.error(
          `Resource not found for programProjectId: ${programProjectId}`
        );
        throw new ResourceNotFoundError();
      }

      return await ResourceRepository.updateByProgramProjectId(
        programProjectId,
        updateData
      );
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

      logger.info(
        `Getting cumulative financial needs for program: ${programId}`
      );

      const cumulativeNeeds =
        await ResourceRepository.getCumulativeFinancialNeedsByProgramId(
          programId
        );

      // Calculate ratios
      const allocatedToEstimatedRatio =
        cumulativeNeeds.totalEstimated > 0
          ? cumulativeNeeds.totalAllowed / cumulativeNeeds.totalEstimated
          : 0;

      const allocatedToAuditedRatio =
        cumulativeNeeds.totalAudited > 0
          ? cumulativeNeeds.totalAllowed / cumulativeNeeds.totalAudited
          : 0;

      return {
        ...cumulativeNeeds,
        ratios: {
          allocatedToEstimated: allocatedToEstimatedRatio,
          allocatedToAudited: allocatedToAuditedRatio,
        },
      };
    } catch (error) {
      logger.error(
        `Error in getCumulativeFinancialNeedsByProgramId: ${error.stack}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Submit resource needs for a program project
   * @param {Object} payload - Resource submission payload
   * @returns {Promise<Object>} Created or updated resource
   */
  async submitResourceNeeds(payload) {
    try {
      const {
        programProjectId,
        variableId,
        imprintId,
        description,
        resourceType,
        materialItems = [],
        financialItems = [],
      } = payload;

      // Validate required fields
      if (!programProjectId || !variableId || !resourceType) {
        throw new Error(
          "programProjectId, variableId and resourceType are required"
        );
      }

      // Validate resource type
      if (!["material", "financial", "both"].includes(resourceType)) {
        throw new Error(
          "Invalid resource type. Must be: material, financial, or both"
        );
      }

      // Validate material items if provided
      if (resourceType === "material" || resourceType === "both") {
        if (!materialItems || materialItems.length === 0) {
          throw new Error(
            "At least one material item is required for the 'material' or 'both' type"
          );
        }

        // Validate each material item
        for (const item of materialItems) {
          if (!item.name || !item.quantity || !item.priceRangeId) {
            throw new Error(
              "Each material item must have a name, a quantity and a priceRangeId"
            );
          }

          // Verify that the price range exists
          const priceRange = await NeedRange.findById(item.priceRangeId);
          if (!priceRange) {
            throw new Error(`Price range not found: ${item.priceRangeId}`);
          }
        }
      }

      // Validate financial items if provided
      if (resourceType === "financial" || resourceType === "both") {
        if (!financialItems || financialItems.length === 0) {
          throw new Error(
            "At least one financial item is required for the 'financial' or 'both' type"
          );
        }

        // Validate each financial item
        for (const item of financialItems) {
          if (
            !item.description ||
            typeof item.price !== "number" ||
            item.price < 0
          ) {
            throw new Error(
              "Each financial item must have a description and a valid price"
            );
          }
        }
      }

      // Find existing resource document
      let resourceDoc = await Resources.findOne({ programProjectId });

      if (!resourceDoc) {
        // Create new resource document
        resourceDoc = new Resources({
          programProjectId,
          variables: [],
        });
      }

      // Check if variable already exists
      const existingVariableIndex = resourceDoc.variables.findIndex(
        (v) => v.variableId.toString() === variableId.toString()
      );

      const variableData = {
        variableId,
        imprintId,
        description,
        resourceType,
        materialItems:
          resourceType === "material" || resourceType === "both"
            ? materialItems
            : [],
        financialItems:
          resourceType === "financial" || resourceType === "both"
            ? financialItems
            : [],
      };

      if (existingVariableIndex >= 0) {
        // Update existing variable
        resourceDoc.variables[existingVariableIndex] = {
          ...resourceDoc.variables[existingVariableIndex],
          ...variableData,
        };
      } else {
        // Add new variable
        resourceDoc.variables.push(variableData);
      }

      // Save the document
      await resourceDoc.save();

      logger.info(
        `Resource needs submitted successfully for programProject: ${programProjectId}, variable: ${variableId}`
      );

      return resourceDoc;
    } catch (error) {
      logger.error(`Error submitting resource needs: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get resource needs for a program project
   * @param {string} programProjectId - Program project ID
   * @returns {Promise<Object>} Resource needs
   */
  async getResourceNeeds(programProjectId) {
    try {
      const resourceDoc = await Resources.findOne({ programProjectId })
        .populate("variables.variableId", "name")
        .populate("variables.imprintId", "name")
        .populate("variables.materialItems.priceRangeId");

      if (!resourceDoc) {
        return {
          programProjectId,
          variables: [],
        };
      }

      return resourceDoc;
    } catch (error) {
      logger.error(`Error getting resource needs: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get resource needs by variable
   * @param {string} programProjectId - Program project ID
   * @param {string} variableId - Variable ID
   * @returns {Promise<Object>} Variable resource needs
   */
  async getResourceNeedsByVariable(programProjectId, variableId) {
    try {
      const resourceDoc = await Resources.findOne({ programProjectId })
        .populate("variables.variableId", "name")
        .populate("variables.imprintId", "name")
        .populate("variables.materialItems.priceRangeId");

      if (!resourceDoc) {
        return null;
      }

      const variable = resourceDoc.variables.find(
        (v) => v.variableId._id.toString() === variableId.toString()
      );

      return variable || null;
    } catch (error) {
      logger.error(
        `Error getting resource needs by variable: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Delete resource needs for a variable
   * @param {string} programProjectId - Program project ID
   * @param {string} variableId - Variable ID
   * @returns {Promise<Object>} Updated resource document
   */
  async deleteResourceNeedsByVariable(programProjectId, variableId) {
    try {
      const resourceDoc = await Resources.findOne({ programProjectId });

      if (!resourceDoc) {
        throw new Error("Resource document not found");
      }

      // Remove the variable
      resourceDoc.variables = resourceDoc.variables.filter(
        (v) => v.variableId.toString() !== variableId.toString()
      );

      await resourceDoc.save();

      logger.info(
        `Resource needs deleted for programProject: ${programProjectId}, variable: ${variableId}`
      );

      return resourceDoc;
    } catch (error) {
      logger.error(`Error deleting resource needs: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ResourceService();
