const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProjectService = require("../services/ProjectService");
const logger = require("../logger");

/**
 * Controller for Project operations
 */
class ProjectController {
  /**
   * Create a new project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createProject(req, res) {
    try {
      const projectData = req.body;
      const { usagerId } = req.params;

      // Validate usagerId format
      if (!usagerId || !usagerId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          code: "INVALID_USAGER_ID",
          message: "L'identifiant de l'usager est invalide",
        });
      }

      const project = await ProjectService.createProject(usagerId, projectData);
      res.status(201).json(project);
    } catch (error) {
      logger.error("Error in createProject controller:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get project by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const project = await ProjectService.getProjectById(id);
      res.status(200).json(project);
    } catch (error) {
      logger.error("Error in getProjectById controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get projects for current usager
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUsagerProjects(req, res) {
    try {
      const userId = req.user.id;
      const projects = await ProjectService.getProjectsByUserId(userId);
      res.status(200).json(projects);
    } catch (error) {
      logger.error("Error in getUsagerProjects controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get projects for a specific usager by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByUsagerId(req, res) {
    try {
      const { usagerId } = req.params;

      // Validate usagerId format
      if (!usagerId || !usagerId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          code: "INVALID_USAGER_ID",
          message: "L'identifiant de l'usager est invalide",
        });
      }

      const projects = await ProjectService.getProjectsByUsagerId(usagerId);
      res.status(200).json(projects);
    } catch (error) {
      logger.error("Error in getProjectsByUsagerId controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get all projects with pagination
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllProjects(req, res) {
    try {
      const { page = 1, limit = 10, ...filters } = req.query;
      const projects = await ProjectService.getAllProjects(
        filters,
        parseInt(page),
        parseInt(limit)
      );
      res.status(200).json(projects);
    } catch (error) {
      logger.error("Error in getAllProjects controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get projects by activity sector
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByActivitySector(req, res) {
    try {
      const { sectorId } = req.params;
      const projects = await ProjectService.getProjectsByActivitySector(
        sectorId
      );
      res.status(200).json(projects);
    } catch (error) {
      logger.error(
        "Error in getProjectsByActivitySector controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Update project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProject(req, res) {
    try {
      const { id, usagerId } = req.params;
      const updateData = req.body;

      // Validate usagerId format
      if (!usagerId || !usagerId.match(/^[0-9a-fA-F]{24}$/)) {
        return res.status(400).json({
          code: "INVALID_USAGER_ID",
          message: "L'identifiant de l'usager est invalide",
        });
      }

      // Add usagerId to update data
      updateData.usagerId = usagerId;

      const project = await ProjectService.updateProject(id, updateData);
      res.status(200).json(project);
    } catch (error) {
      logger.error("Error in updateProject controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Delete project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      await ProjectService.deleteProject(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error in deleteProject controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Get project with detailed information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectDetails(req, res) {
    try {
      const { id } = req.params;
      const { populate = "activitySector" } = req.query;

      // Convert populate string to array if needed
      const populateFields =
        typeof populate === "string" ? populate.split(",") : populate;

      const project = await ProjectService.getProjectWithDetails(
        id,
        populateFields
      );
      res.status(200).json(project);
    } catch (error) {
      logger.error("Error in getProjectDetails controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }
}

module.exports = new ProjectController();
