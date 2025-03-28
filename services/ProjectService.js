const projectRepository = require("../repositories/ProjectRepository");
const logger = require("../logger");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const CustomError = require("../exceptions/CustomError");
const ProjectCreationFailedError = require("../exceptions/project/ProjectCreationFailedError");
const ProjectUpdateFailedError = require("../exceptions/project/ProjectUpdateFailedError");
const ProjectDeleteFailedError = require("../exceptions/project/ProjectDeleteFailedError");

/**
 * Service class for Project
 * Contains business logic for project operations
 */
class ProjectService {
  /**
   * Create a new project
   * @param {string} usagerId - Usager ID from URL parameter
   * @param {Object} projectData - Project data
   * @returns {Promise<Object>} Created project
   */
  async createProject(usagerId, projectData) {
    try {
      logger.info(`Creating new project for usager: ${usagerId}`);

      // Combine the usagerId with project data
      const projectWithUsager = {
        ...projectData,
        usagerId: usagerId,
      };

      // Verify activitySector is a valid ID
      if (
        !projectWithUsager.activitySector ||
        !projectWithUsager.activitySector.match(/^[0-9a-fA-F]{24}$/)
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
      const project = await projectRepository.findById(id);
      if (!project) {
        logger.warn(`Project not found with ID: ${id}`);
        throw new ProjectNotFoundError();
      }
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
      const projects = await projectRepository.findByUsagerId(usagerId);
      return projects;
    } catch (error) {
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

      // Verify project exists
      const existingProject = await projectRepository.findById(id);
      if (!existingProject) {
        logger.warn(`Project not found for update with ID: ${id}`);
        throw new ProjectNotFoundError();
      }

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
}

module.exports = new ProjectService();
