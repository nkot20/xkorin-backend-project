const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProgramProjectService = require("../services/ProgramProjectService");
const logger = require("../logger");

/**
 * Controller for ProgramProject operations
 */
class ProgramProjectController {
  /**
   * Create a new program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createProgramProject(req, res) {
    try {
      const programProjectData = req.body;
      const programProject = await ProgramProjectService.createProgramProject(
        programProjectData
      );
      res.status(201).json(programProject);
    } catch (error) {
      logger.error("Error in createProgramProject controller:", error.message);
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
   * Get program-project relationship by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectById(req, res) {
    try {
      const { id } = req.params;
      const programProject = await ProgramProjectService.getProgramProjectById(
        id
      );
      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in getProgramProjectById controller:", error.message);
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
   * Get program-project by program and project IDs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectByIds(req, res) {
    try {
      const { programId, projectId } = req.params;
      const programProject =
        await ProgramProjectService.getProgramProjectByProgramAndProject(
          programId,
          projectId
        );
      res.status(200).json(programProject);
    } catch (error) {
      logger.error(
        "Error in getProgramProjectByIds controller:",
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
   * Get all program-projects for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectsByProgram(req, res) {
    try {
      const { programId } = req.params;
      const programProjects =
        await ProgramProjectService.getProgramProjectsByProgramId(programId);
      res.status(200).json(programProjects);
    } catch (error) {
      logger.error(
        "Error in getProgramProjectsByProgram controller:",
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
   * Get all program-projects for a project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectsByProject(req, res) {
    try {
      const { projectId } = req.params;
      const programProjects =
        await ProgramProjectService.getProgramProjectsByProjectId(projectId);
      res.status(200).json(programProjects);
    } catch (error) {
      logger.error(
        "Error in getProgramProjectsByProject controller:",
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
   * Update program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProgramProject(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const programProject = await ProgramProjectService.updateProgramProject(
        id,
        updateData
      );
      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in updateProgramProject controller:", error.message);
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
   * Delete program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteProgramProject(req, res) {
    try {
      const { id } = req.params;
      await ProgramProjectService.deleteProgramProject(id);
      res.status(204).send();
    } catch (error) {
      logger.error("Error in deleteProgramProject controller:", error.message);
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
   * Update phase status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updatePhaseStatus(req, res) {
    try {
      const { programId, projectId, phaseId } = req.params;
      const { status } = req.body;

      const programProject = await ProgramProjectService.updatePhaseStatus(
        programId,
        projectId,
        phaseId,
        status
      );

      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in updatePhaseStatus controller:", error.message);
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
   * Update step status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateStepStatus(req, res) {
    try {
      const { programId, projectId, phaseId, stepId } = req.params;
      const { status } = req.body;

      const programProject = await ProgramProjectService.updateStepStatus(
        programId,
        projectId,
        phaseId,
        stepId,
        status
      );

      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in updateStepStatus controller:", error.message);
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
   * Add phase to program-project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async addPhase(req, res) {
    try {
      const { programId, projectId } = req.params;
      const phaseData = req.body;

      const programProject = await ProgramProjectService.addPhase(
        programId,
        projectId,
        phaseData
      );

      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in addPhase controller:", error.message);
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
   * Update index score
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateIndex(req, res) {
    try {
      const { id } = req.params;
      const { indexType, examId, score } = req.body;

      const programProject = await ProgramProjectService.updateIndex(
        id,
        indexType,
        { examId, score }
      );

      res.status(200).json(programProject);
    } catch (error) {
      logger.error("Error in updateIndex controller:", error.message);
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
   * Get program-project with detailed information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectDetails(req, res) {
    try {
      const { id } = req.params;
      const { populate = "programId,projectId" } = req.query;

      // Convert populate string to array if needed
      const populateFields =
        typeof populate === "string" ? populate.split(",") : populate;

      const programProject =
        await ProgramProjectService.getProgramProjectWithDetails(
          id,
          populateFields
        );
      res.status(200).json(programProject);
    } catch (error) {
      logger.error(
        "Error in getProgramProjectDetails controller:",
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
}

module.exports = new ProgramProjectController();
