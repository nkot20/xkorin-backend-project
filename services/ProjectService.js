const projectRepository = require("../repositories/ProjectRepository");
const usagerRepository = require("../repositories/UsagerRepository");
const ProgramProject = require("../models/ProgramProject");
const CorporateProject = require("../models/CorporateProject");
const Exam = require("../models/Exam");
const logger = require("../logger");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const CustomError = require("../exceptions/CustomError");
const ProjectCreationFailedError = require("../exceptions/project/ProjectCreationFailedError");
const ProjectUpdateFailedError = require("../exceptions/project/ProjectUpdateFailedError");
const ProjectDeleteFailedError = require("../exceptions/project/ProjectDeleteFailedError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const mongoose = require("mongoose");

/**
 * Service class for Project
 * Contains business logic for project operations
 */
class ProjectService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Verifies if usager exists
   * @param {string} usagerId - Usager ID
   * @throws {UsagerNotFoundError} - If usager not found or ID invalid
   */
  async verifyUsagerExists(usagerId) {
    // First check if ID is valid MongoDB ObjectID
    if (!this.isValidObjectId(usagerId)) {
      logger.warn(`Invalid usager ID format: ${usagerId}`);
      throw new UsagerNotFoundError();
    }

    // Then check if usager exists in database
    const usager = await usagerRepository.getUsagerById(usagerId);
    if (!usager) {
      logger.warn(`Usager not found with ID: ${usagerId}`);
      throw new UsagerNotFoundError();
    }

    return usager;
  }

  /**
   * Create a new project
   * @param {string} usagerId - Usager ID from URL parameter
   * @param {Object} projectData - Project data
   * @returns {Promise<Object>} Created project
   */
  async createProject(usagerId, projectData) {
    try {
      logger.info(`Creating new project for usager: ${usagerId}`);

      // Verify usager exists
      await this.verifyUsagerExists(usagerId);

      // Combine the usagerId with project data
      const projectWithUsager = {
        ...projectData,
        usagerId: usagerId,
      };

      // Verify activitySector is a valid ID
      if (
        !projectWithUsager.activitySector ||
        !this.isValidObjectId(projectWithUsager.activitySector)
      ) {
        logger.error(
          `Invalid activitySector ID: ${projectWithUsager.activitySector}`
        );
        throw new CustomError("Invalid activitySector ID", 400);
      }

      const project = await projectRepository.create(projectWithUsager);
      if (!project) {
        logger.error(`Failed to create project for usager: ${usagerId}`);
        throw new ProjectCreationFailedError();
      }
      logger.info(`Project created successfully with ID: ${project._id}`);
      return project;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error creating project: ${error.message}`);
      throw new ProjectCreationFailedError();
    }
  }

  /**
   * Get project by ID
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Project data
   */
  async getProjectById(id) {
    try {
      logger.info(`Getting project by ID: ${id}`);

      // Check if ID is valid MongoDB ObjectID
      if (!this.isValidObjectId(id)) {
        logger.warn(`Invalid project ID format: ${id}`);
        throw new ProjectNotFoundError();
      }

      const project = await projectRepository.findById(id);
      if (!project) {
        logger.warn(`Project not found with ID: ${id}`);
        throw new ProjectNotFoundError();
      }

      // Populate currency and activitySector details
      await project.populate(['currency', 'activitySector']);

      return project;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting project by ID: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get projects for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} List of user's projects
   */
  async getProjectsByUserId(userId) {
    try {
      logger.info(`Getting projects for user: ${userId}`);
      const projects = await projectRepository.findByUserId(userId);
      return projects;
    } catch (error) {
      logger.error(`Error getting projects for user: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get projects for an usager
   * @param {string} usagerId - Usager ID
   * @returns {Promise<Array>} List of usager's projects
   */
  async getProjectsByUsagerId(usagerId) {
    try {
      logger.info(`Getting projects for usager: ${usagerId}`);

      // Verify usager exists
      await this.verifyUsagerExists(usagerId);

      const projects = await projectRepository.findByUsagerId(usagerId);
      return projects;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting projects for usager: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get projects by activity sector
   * @param {string} sectorId - Activity sector ID
   * @returns {Promise<Array>} Projects in the specified sector
   */
  async getProjectsByActivitySector(sectorId) {
    try {
      logger.info(`Getting projects for activity sector: ${sectorId}`);
      const projects = await projectRepository.findByActivitySector(sectorId);
      return projects;
    } catch (error) {
      logger.error(
        `Error getting projects by activity sector: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all projects with optional filtering
   * @param {Object} filters - Query filters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<Object>} Paginated projects
   */
  async getAllProjects(filters = {}, page = 1, limit = 10) {
    try {
      logger.info(
        `Getting all projects with filters: ${JSON.stringify(filters)}`
      );
      const paginatedProjects = await projectRepository.findWithPagination(
        filters,
        page,
        limit
      );
      return paginatedProjects;
    } catch (error) {
      logger.error(`Error getting all projects: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a project
   * @param {string} id - Project ID
   * @param {Object} updateData - Updated project data
   * @returns {Promise<Object>} Updated project
   */
  async updateProject(id, updateData) {
    try {
      logger.info(`Updating project with ID: ${id}`);

      // Verify project ID is valid
      if (!this.isValidObjectId(id)) {
        logger.warn(`Invalid project ID format: ${id}`);
        throw new ProjectNotFoundError();
      }

      // Verify project exists
      const existingProject = await projectRepository.findById(id);
      if (!existingProject) {
        logger.warn(`Project not found for update with ID: ${id}`);
        throw new ProjectNotFoundError();
      }

      // Always verify usagerId permissions - changed to mandatory check
      if (!updateData.usagerId) {
        logger.warn(`UsagerId is required for project update`);
        throw new CustomError("MISSING_USAGER_ID", 400, {
          en: "Usager ID is required to update a project",
          fr: "L'ID de l'usager est requis pour mettre à jour un projet",
        });
      }

      // Verify usager exists and ID is valid
      await this.verifyUsagerExists(updateData.usagerId);

      // Verify usager has permission to update this project
      logger.info(`Existing project usagerId: ${existingProject.usagerId}`);
      logger.info(`Update request usagerId: ${updateData.usagerId}`);

      // Convert IDs to strings for comparison
      const existingUsagerId = existingProject.usagerId.toString();
      const requestUsagerId = updateData.usagerId.toString();

      logger.info(`Comparing: ${existingUsagerId} === ${requestUsagerId}`);

      if (existingUsagerId !== requestUsagerId) {
        logger.warn(
          `AUTHORIZATION FAILURE: Usager ${requestUsagerId} does not own project ${id} (owned by ${existingUsagerId})`
        );

        // Always throw the unauthorized error for non-matching IDs
        throw new CustomError("UNAUTHORIZED_PROJECT_UPDATE", 401, {
          en: "You are not authorized to update this project",
          fr: "Vous n'êtes pas autorisé à mettre à jour ce projet",
        });
      }

      logger.info(
        `Authorization check passed for usager ${requestUsagerId} on project ${id}`
      );

      const updatedProject = await projectRepository.update(id, updateData);
      if (!updatedProject) {
        logger.error(`Failed to update project with ID: ${id}`);
        throw new ProjectUpdateFailedError();
      }

      logger.info(`Project updated successfully: ${updatedProject._id}`);
      return updatedProject;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating project: ${error.message}`);
      throw new ProjectUpdateFailedError();
    }
  }

  /**
   * Delete a project
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProject(id) {
    try {
      logger.info(`Deleting project with ID: ${id}`);

      // Verify project exists
      const existingProject = await projectRepository.findById(id);
      if (!existingProject) {
        logger.warn(`Project not found for deletion with ID: ${id}`);
        throw new ProjectNotFoundError();
      }

      // Delete all ProgramProject relationships for this project
      const deletedProgramProjects = await ProgramProject.deleteMany({ projectId: id });
      logger.info(`Deleted ${deletedProgramProjects.deletedCount} ProgramProject relationships for project ${id}`);

      // Get CorporateProject IDs before deletion to clean up associated Exams
      const corporateProjects = await CorporateProject.find({ projectId: id }).lean();
      const corporateProjectIds = corporateProjects.map(cp => cp._id);

      // Delete all Exams associated with these CorporateProjects
      if (corporateProjectIds.length > 0) {
        const deletedExams = await Exam.deleteMany({ corporateProjectId: { $in: corporateProjectIds } });
        logger.info(`Deleted ${deletedExams.deletedCount} Exams for project ${id}`);
      }

      // Delete all CorporateProject relationships for this project
      const deletedCorporateProjects = await CorporateProject.deleteMany({ projectId: id });
      logger.info(`Deleted ${deletedCorporateProjects.deletedCount} CorporateProject relationships for project ${id}`);

      const result = await projectRepository.delete(id);
      if (!result) {
        logger.error(`Failed to delete project with ID: ${id}`);
        throw new ProjectDeleteFailedError();
      }

      logger.info(`Project deleted successfully: ${id}`);
      return { success: true, message: "Project deleted successfully" };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error deleting project: ${error.message}`);
      throw new ProjectDeleteFailedError();
    }
  }

  /**
   * Get project with populated fields
   * @param {string} id - Project ID
   * @param {Array|String} fields - Fields to populate
   * @returns {Promise<Object>} Project with populated fields
   */
  async getProjectWithDetails(id, fields = ["activitySector"]) {
    try {
      logger.info(`Getting project with details, ID: ${id}`);
      const project = await projectRepository.findWithPopulate(
        { _id: id },
        fields
      );

      if (!project || project.length === 0) {
        logger.warn(`Project not found with ID: ${id}`);
        throw new ProjectNotFoundError();
      }

      return project[0];
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting project with details: ${error.message}`);
      throw error;
    }
  }

  /**
   * Checks if an usager exists without returning the usager object
   * @param {string} usagerId - Usager ID
   * @returns {Promise<boolean>} True if exists, false otherwise
   */
  async checkUsagerExists(usagerId) {
    try {
      // For empty string or undefined/null, return false immediately
      if (!usagerId) {
        return false;
      }

      // Check if ID is valid MongoDB ObjectID
      if (!this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        return false;
      }

      const usager = await usagerRepository.getUsagerById(usagerId);
      return !!usager;
    } catch (error) {
      logger.error(`Error checking if usager exists: ${error.message}`);
      // Never throw errors, just return false to ensure 404 response
      return false;
    }
  }
}

module.exports = new ProjectService();
