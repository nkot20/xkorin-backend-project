const programProjectRepository = require("../repositories/ProgramProjectRepository");
const logger = require("../logger");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidProgramIdError = require("../exceptions/programProject/InvalidProgramIdError");
const InvalidProjectIdError = require("../exceptions/programProject/InvalidProjectIdError");
const InvalidExamIdError = require("../exceptions/programProject/InvalidExamIdError");
const InvalidPhaseIdError = require("../exceptions/phase/InvalidPhaseIdError");
const InvalidStepIdError = require("../exceptions/step/InvalidStepIdError");
const InvalidScoreError = require("../exceptions/programProject/InvalidScoreError");
const InvalidIndexTypeError = require("../exceptions/programProject/InvalidIndexTypeError");
const CustomError = require("../exceptions/CustomError");

/**
 * Service class for ProgramProject
 * Contains business logic for program-project relationship operations
 */
class ProgramProjectService {
  /**
   * Create a new program-project relationship
   * @param {Object} programProjectData - ProgramProject data
   * @returns {Promise<Object>} Created ProgramProject
   */
  async createProgramProject(programProjectData) {
    try {
      const { programId, projectId } = programProjectData;

      // Validate programId and projectId are valid MongoDB IDs
      if (!programId || !programId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid programId: ${programId}`);
        throw new InvalidProgramIdError();
      }

      if (!projectId || !projectId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid projectId: ${projectId}`);
        throw new InvalidProjectIdError();
      }

      // Validate exam ID if provided
      if (
        programProjectData.initialIndex &&
        programProjectData.initialIndex.examId
      ) {
        const examIdPattern = /^[0-9a-fA-F]{24}$/;
        if (!examIdPattern.test(programProjectData.initialIndex.examId)) {
          logger.error(
            `Invalid examId: ${programProjectData.initialIndex.examId}`
          );
          throw new InvalidExamIdError();
        }
      }

      // Validate phase IDs if provided
      if (
        programProjectData.phases_status &&
        Array.isArray(programProjectData.phases_status)
      ) {
        for (const phase of programProjectData.phases_status) {
          const phaseIdPattern = /^[0-9a-fA-F]{24}$/;
          if (phase.phaseId && !phaseIdPattern.test(phase.phaseId)) {
            logger.error(`Invalid phaseId: ${phase.phaseId}`);
            throw new InvalidPhaseIdError();
          }

          // Validate step IDs if provided
          if (phase.steps && Array.isArray(phase.steps)) {
            for (const step of phase.steps) {
              const stepIdPattern = /^[0-9a-fA-F]{24}$/;
              if (step.stepId && !stepIdPattern.test(step.stepId)) {
                logger.error(`Invalid stepId: ${step.stepId}`);
                throw new InvalidStepIdError();
              }
            }
          }
        }
      }

      logger.info(
        `Creating new program-project relationship: Program ${programId}, Project ${projectId}`
      );

      // Check if relationship already exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );

      if (existing) {
        logger.warn(
          `Program-project relationship already exists for Program ${programId} and Project ${projectId}`
        );
        return existing;
      }

      const programProject = await programProjectRepository.create(
        programProjectData
      );
      logger.info(
        `Program-project relationship created successfully with ID: ${programProject._id}`
      );
      return programProject;
    } catch (error) {
      logger.error(
        `Error creating program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program-project relationship by ID
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectById(id) {
    try {
      logger.info(`Getting program-project relationship by ID: ${id}`);
      const programProject = await programProjectRepository.findById(id);
      if (!programProject) {
        logger.warn(`Program-project relationship not found with ID: ${id}`);
        throw new ProgramProjectNotFoundError();
      }
      return programProject;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program-project relationship by ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program-project relationship by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectByProgramAndProject(programId, projectId) {
    try {
      logger.info(
        `Getting program-project relationship for Program ${programId} and Project ${projectId}`
      );
      const programProject =
        await programProjectRepository.findByProgramAndProject(
          programId,
          projectId
        );
      if (!programProject) {
        logger.warn(
          `Program-project relationship not found for Program ${programId} and Project ${projectId}`
        );
        throw new ProgramProjectNotFoundError();
      }
      return programProject;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program-project relationship by program and project: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all program-project relationships for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProgramId(programId) {
    try {
      logger.info(
        `Getting program-project relationships for Program ${programId}`
      );
      const programProjects = await programProjectRepository.findByProgramId(
        programId
      );
      return programProjects;
    } catch (error) {
      logger.error(
        `Error getting program-project relationships by program ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get all program-project relationships for a project
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProjectId(projectId) {
    try {
      logger.info(
        `Getting program-project relationships for Project ${projectId}`
      );
      const programProjects = await programProjectRepository.findByProjectId(
        projectId
      );
      return programProjects;
    } catch (error) {
      logger.error(
        `Error getting program-project relationships by project ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {Object} updateData - Updated ProgramProject data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateProgramProject(id, updateData) {
    try {
      logger.info(`Updating program-project relationship with ID: ${id}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for update with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.update(id, updateData);
      logger.info(
        `Program-project relationship updated successfully: ${updated._id}`
      );
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error updating program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Delete a program-project relationship
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProgramProject(id) {
    try {
      logger.info(`Deleting program-project relationship with ID: ${id}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for deletion with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      await programProjectRepository.delete(id);
      logger.info(`Program-project relationship deleted successfully: ${id}`);
      return {
        success: true,
        message: "Program-project relationship deleted successfully",
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error deleting program-project relationship: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update a phase status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updatePhaseStatus(programId, projectId, phaseId, status) {
    try {
      logger.info(
        `Updating phase status for Program ${programId}, Project ${projectId}, Phase ${phaseId} to ${status}`
      );

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for phase status update`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.updatePhaseStatus(
        programId,
        projectId,
        phaseId,
        status
      );
      logger.info(`Phase status updated successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating phase status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a step status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} stepId - Step ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateStepStatus(programId, projectId, phaseId, stepId, status) {
    try {
      logger.info(
        `Updating step status for Program ${programId}, Project ${projectId}, Phase ${phaseId}, Step ${stepId} to ${status}`
      );

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for step status update`
        );
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.updateStepStatus(
        programId,
        projectId,
        phaseId,
        stepId,
        status
      );
      logger.info(`Step status updated successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating step status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Add a phase to a program-project relationship
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {Object} phaseData - Phase data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async addPhase(programId, projectId, phaseData) {
    try {
      logger.info(`Adding phase to Program ${programId}, Project ${projectId}`);

      // Verify relationship exists
      const existing = await programProjectRepository.findByProgramAndProject(
        programId,
        projectId
      );
      if (!existing) {
        logger.warn(`Program-project relationship not found for adding phase`);
        throw new ProgramProjectNotFoundError();
      }

      const updated = await programProjectRepository.addPhaseStatus(
        programId,
        projectId,
        phaseData
      );
      logger.info(`Phase added successfully`);
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error adding phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update index for a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {string} indexType - Type of index to update
   * @param {string} examId - Exam ID
   * @param {number} score - Score value
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateIndex(id, indexType, examId, score) {
    try {
      logger.info(
        `Updating ${indexType} index for program-project ${id} with exam ${examId} and score ${score}`
      );

      // Validate input parameters
      if (!indexType || !["initialIndex", "finalIndex"].includes(indexType)) {
        logger.error(`Invalid index type: ${indexType}`);
        throw new InvalidIndexTypeError();
      }

      if (!examId || !examId.match(/^[0-9a-fA-F]{24}$/)) {
        logger.error(`Invalid examId: ${examId}`);
        throw new InvalidExamIdError();
      }

      if (typeof score !== "number" || score < 0 || score > 100) {
        logger.error(`Invalid score: ${score}`);
        throw new InvalidScoreError();
      }

      // Verify relationship exists
      const existing = await programProjectRepository.findById(id);
      if (!existing) {
        logger.warn(
          `Program-project relationship not found for update with ID: ${id}`
        );
        throw new ProgramProjectNotFoundError();
      }

      const indexData = {
        examId,
        score,
      };

      const updated = await programProjectRepository.updateIndex(
        id,
        indexType,
        indexData
      );

      logger.info(
        `Program-project ${indexType} index updated successfully: ${updated._id}`
      );
      return updated;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error updating program-project index: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get program-project relationship with populated fields
   * @param {string} id - ProgramProject ID
   * @param {Array|String} fields - Fields to populate
   * @returns {Promise<Object>} ProgramProject with populated fields
   */
  async getProgramProjectWithDetails(id, fields = ["programId", "projectId"]) {
    try {
      logger.info(
        `Getting program-project relationship with details, ID: ${id}`
      );
      const programProject = await programProjectRepository.findWithPopulate(
        { _id: id },
        fields
      );

      if (!programProject || programProject.length === 0) {
        logger.warn(`Program-project relationship not found with ID: ${id}`);
        throw new ProgramProjectNotFoundError();
      }

      return programProject[0];
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program-project relationship with details: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new ProgramProjectService();
