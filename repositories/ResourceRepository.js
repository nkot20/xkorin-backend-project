const Resources = require("../models/Resources");
const ProgramProject = require("../models/ProgramProject");
const mongoose = require("mongoose");
const logger = require("../logger");

/**
 * Repository class for Resources
 * Manages data access for resources
 */
class ResourceRepository {
  /**
   * Find a resource by program project ID
   * @param {string} programProjectId - ID of the program project
   * @returns {Promise<Object|null>} Resource data or null if not found
   */
  async findByProgramProjectId(programProjectId) {
    try {
      return await Resources.findOne({ programProjectId });
    } catch (error) {
      logger.error(`Error in ResourceRepository.findByProgramProjectId: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find a resource by program project ID with population of references
   * @param {string} programProjectId - ID of the program project
   * @param {string|Array} populateFields - Fields to populate
   * @returns {Promise<Object|null>} Populated resource data or null if not found
   */
  async findByProgramProjectIdWithPopulate(programProjectId, populateFields = []) {
    try {
      let query = Resources.findOne({ programProjectId });
      
      if (populateFields.length > 0) {
        populateFields.forEach(field => {
          query = query.populate(field);
        });
      }
      
      return await query.exec();
    } catch (error) {
      logger.error(`Error in ResourceRepository.findByProgramProjectIdWithPopulate: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Check if a program project exists
   * @param {string} programProjectId - ID of the program project
   * @returns {Promise<Object|null>} Program project or null if not found
   */
  async findProgramProjectById(programProjectId) {
    try {
      return await ProgramProject.findById(programProjectId);
    } catch (error) {
      logger.error(`Error in ResourceRepository.findProgramProjectById: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Create a new resource
   * @param {Object} resourceData - Data of the resource to create
   * @returns {Promise<Object>} Created resource
   */
  async create(resourceData) {
    try {
      const resource = new Resources(resourceData);
      return await resource.save();
    } catch (error) {
      logger.error(`Error in ResourceRepository.create: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Update a resource by program project ID
   * @param {string} programProjectId - ID of the program project
   * @param {Object} updateData - Update data
   * @returns {Promise<Object|null>} Updated resource or null if not found
   */
  async updateByProgramProjectId(programProjectId, updateData) {
    try {
      return await Resources.findOneAndUpdate(
        { programProjectId },
        updateData,
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error(`Error in ResourceRepository.updateByProgramProjectId: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Delete a resource by program project ID
   * @param {string} programProjectId - ID of the program project
   * @returns {Promise<Object|null>} Deleted resource or null if not found
   */
  async deleteByProgramProjectId(programProjectId) {
    try {
      return await Resources.findOneAndDelete({ programProjectId });
    } catch (error) {
      logger.error(`Error in ResourceRepository.deleteByProgramProjectId: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find all resources with pagination
   * @param {Object} filter - Filter criteria
   * @param {Object} options - Pagination and sorting options
   * @returns {Promise<Object>} Paginated results
   */
  async findAllWithPagination(filter = {}, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        sort = { createdAt: -1 },
        populate = []
      } = options;

      const skip = (page - 1) * limit;

      let query = Resources.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit);

      if (populate.length > 0) {
        populate.forEach(field => {
          query = query.populate(field);
        });
      }

      const [resources, total] = await Promise.all([
        query.exec(),
        Resources.countDocuments(filter)
      ]);

      return {
        data: resources,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit
        }
      };
    } catch (error) {
      logger.error(`Error in ResourceRepository.findAllWithPagination: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Add a variable to a resource
   * @param {string} programProjectId - ID of the program project
   * @param {Object} variableData - Data of the variable to add
   * @returns {Promise<Object|null>} Updated resource
   */
  async addVariableToResource(programProjectId, variableData) {
    try {
      return await Resources.findOneAndUpdate(
        { programProjectId },
        { $push: { variables: variableData } },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error(`Error in ResourceRepository.addVariableToResource: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Update a specific variable in a resource
   * @param {string} programProjectId - ID of the program project
   * @param {string} variableId - ID of the variable to update
   * @param {Object} updateData - Update data of the variable
   * @returns {Promise<Object|null>} Updated resource
   */
  async updateVariableInResource(programProjectId, variableId, updateData) {
    try {
      const updateFields = {};
      Object.keys(updateData).forEach(key => {
        updateFields[`variables.$.${key}`] = updateData[key];
      });

      return await Resources.findOneAndUpdate(
        { 
          programProjectId,
          "variables._id": variableId
        },
        { $set: updateFields },
        { new: true, runValidators: true }
      );
    } catch (error) {
      logger.error(`Error in ResourceRepository.updateVariableInResource: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Delete a variable from a resource
   * @param {string} programProjectId - ID of the program project
   * @param {string} variableId - ID of the variable to delete
   * @returns {Promise<Object|null>} Updated resource
   */
  async removeVariableFromResource(programProjectId, variableId) {
    try {
      return await Resources.findOneAndUpdate(
        { programProjectId },
        { $pull: { variables: { _id: variableId } } },
        { new: true }
      );
    } catch (error) {
      logger.error(`Error in ResourceRepository.removeVariableFromResource: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Validate if an ID is a valid MongoDB ObjectId
   * @param {string} id - ID to validate
   * @returns {boolean} True if the ID is valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Get cumulative financial needs for all projects in a program
   * @param {string} programId - ID of the program
   * @returns {Promise<Object>} Cumulative financial needs
   */
  async getCumulativeFinancialNeedsByProgramId(programId) {
    try {
      // Find all ProgramProjects for the given programId
      const programProjects = await ProgramProject.find({ programId });
      
      if (programProjects.length === 0) {
        return {
          totalEstimated: 0,
          totalAudited: 0,
          totalAllowed: 0,
          projectCount: 0
        };
      }

      // Extract programProject IDs
      const programProjectIds = programProjects.map(pp => pp._id);

      // Find all resources for these programProjects
      const resources = await Resources.find({ 
        programProjectId: { $in: programProjectIds } 
      });

      // Calculate cumulative totals
      let totalEstimated = 0;
      let totalAudited = 0;
      let totalAllowed = 0;

      resources.forEach(resource => {
        resource.variables.forEach(variable => {
          if (variable.financial_needs) {
            totalEstimated += variable.financial_needs.estimated || 0;
            totalAudited += variable.financial_needs.audited || 0;
            totalAllowed += variable.financial_needs.allowed || 0;
          }
        });
      });

      return {
        totalEstimated,
        totalAudited,
        totalAllowed,
        projectCount: programProjects.length,
        resourceCount: resources.length
      };
    } catch (error) {
      logger.error(`Error in ResourceRepository.getCumulativeFinancialNeedsByProgramId: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find all program projects by program ID
   * @param {string} programId - ID of the program
   * @returns {Promise<Array>} Array of program projects
   */
  async findProgramProjectsByProgramId(programId) {
    try {
      return await ProgramProject.find({ programId });
    } catch (error) {
      logger.error(`Error in ResourceRepository.findProgramProjectsByProgramId: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find resources by multiple program project IDs
   * @param {Array} programProjectIds - Array of program project IDs
   * @returns {Promise<Array>} Array of resources
   */
  async findResourcesByProgramProjectIds(programProjectIds) {
    try {
      return await Resources.find({ 
        programProjectId: { $in: programProjectIds } 
      });
    } catch (error) {
      logger.error(`Error in ResourceRepository.findResourcesByProgramProjectIds: ${error.stack}`);
      throw error;
    }
  }

  
  /**
   * Find program projects by program ID and time period
   * @param {string} programId - ID of the program
   * @param {Date} startDate - Start date of the period
   * @param {Date} endDate - End date of the period
   * @returns {Promise<Array>} Array of program projects
   */
  async findProgramProjectsByProgramIdAndPeriod(programId, startDate, endDate) {
    try {
      const programProjects = await ProgramProject.find({
        programId,
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      });

      return programProjects;
    } catch (error) {
      logger.error(`Error in ResourceRepository.findProgramProjectsByProgramIdAndPeriod: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find all program projects within a time period
   * @param {Date} startDate - Start date of the period
   * @param {Date} endDate - End date of the period
   * @returns {Promise<Array>} Array of all program projects
   */
  async findAllProgramProjectsByPeriod(startDate, endDate) {
    try {
      const programProjects = await ProgramProject.find({
        createdAt: {
          $gte: startDate,
          $lte: endDate
        }
      });

      return programProjects;
    } catch (error) {
      logger.error(`Error in ResourceRepository.findAllProgramProjectsByPeriod: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Find all program projects
   * @returns {Promise<Array>} Array of all program projects
   */
  async findAllProgramProjects() {
    try {
      const programProjects = await ProgramProject.find({});
      return programProjects;
    } catch (error) {
      logger.error(`Error in ResourceRepository.findAllProgramProjects: ${error.stack}`);
      throw error;
    }
  }
}

module.exports = new ResourceRepository(); 