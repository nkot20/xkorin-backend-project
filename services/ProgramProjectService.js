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
const ProjectService = require("./ProjectService");
const ProgramService = require("./ProgramService");
const ExamService = require("./ExamService");
const { Marginal_Category } = require("../utils/enum");
const ExamRepository = require("../repositories/ExamRepository");
const ImprintService = require("./ImprintService");
const mongoose = require("mongoose");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramProject = require("../models/ProgramProject");
const UserOrganisation = require("../models/UserOrganisation");
const CorporateProject = require("../models/CorporateProject");

// Cache for trust indices
const confidenceIndexCache = {
  data: new Map(),
  expiration: new Map(),
  CACHE_DURATION: 24 * 60 * 60 * 1000, // 24 hours to milliseconds

  // Add an entry to the cache
  set(examId, data) {
    this.data.set(examId, data);
    this.expiration.set(examId, Date.now() + this.CACHE_DURATION);
  },

  // Retrieve a cache entry
  get(examId) {
    // Check if the entry exists and is not expired
    if (this.data.has(examId) && Date.now() < this.expiration.get(examId)) {
      return this.data.get(examId);
    }
    return null;
  },

  // Check if an entry is in the cache and valid
  has(examId) {
    return this.data.has(examId) && Date.now() < this.expiration.get(examId);
  },

  // Delete a cache entry
  delete(examId) {
    this.data.delete(examId);
    this.expiration.delete(examId);
  },

  // Clean up expired entries
  cleanup() {
    const now = Date.now();
    for (const [examId, expiry] of this.expiration.entries()) {
      if (now > expiry) {
        this.delete(examId);
      }
    }
  },
};

// // Import memory manager for proper cleanup
// const memoryManager = require("../utils/memoryManager");

// // Register cache with memory manager and create managed interval for cleanup
// memoryManager.registerCache(confidenceIndexCache);
// const cacheCleanupInterval = memoryManager.createManagedInterval(() => {
//   confidenceIndexCache.cleanup();
// }, 3600000); // 1 hour to milliseconds

/**
 * Service class for ProgramProject
 * Contains business logic for program-project relationship operations
 */
class ProgramProjectService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Create a new program-project relationship
   * @param {Object} programProjectData - ProgramProject data
   * @returns {Promise<Object>} Created ProgramProject
   */
  async createProgramProject(programProjectData) {
    try {
      const { programId, projectId } = programProjectData;

      // Check if required fields are present
      if (!programId) {
        logger.error("Missing required field: programId");
        throw new InvalidProgramIdError();
      }

      if (!projectId) {
        logger.error("Missing required field: projectId");
        throw new InvalidProjectIdError();
      }

      if (
        !programProjectData.initialIndex ||
        !programProjectData.initialIndex.examId
      ) {
        logger.error("Missing required field: initialIndex.examId");
        throw new InvalidExamIdError();
      }

      // Make sure phases_status is present and contains at least one phase
      if (
        !programProjectData.phases_status ||
        !Array.isArray(programProjectData.phases_status) ||
        programProjectData.phases_status.length === 0
      ) {
        logger.error("Missing required field: phases_status");
        throw new InvalidPhaseIdError();
      }

      // Validate the first phase has a phaseId
      if (!programProjectData.phases_status[0].phaseId) {
        logger.error("Missing required field: phases_status[0].phaseId");
        throw new InvalidPhaseIdError();
      }

      // Validate the first phase has steps and the first step has a stepId
      if (
        !programProjectData.phases_status[0].steps ||
        !Array.isArray(programProjectData.phases_status[0].steps) ||
        programProjectData.phases_status[0].steps.length === 0 ||
        !programProjectData.phases_status[0].steps[0].stepId
      ) {
        logger.error("Missing required field: steps or stepId");
        throw new CustomError("MISSING_STEP_ID", 400, {
          en: "Step ID is required",
          fr: "L'ID de l'étape est requis",
        });
      }

      // Validate programId format and existence
      if (!this.isValidObjectId(programId)) {
        logger.error(`Invalid programId format: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Verify program exists
      try {
        await ProgramService.getProgramById(programId);
      } catch (error) {
        logger.error(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Validate projectId format and existence
      if (!this.isValidObjectId(projectId)) {
        logger.error(`Invalid projectId format: ${projectId}`);
        throw new ProjectNotFoundError();
      }

      // Verify project exists
      try {
        await ProjectService.getProjectById(projectId);
      } catch (error) {
        logger.error(`Project not found: ${projectId}`);
        throw new ProjectNotFoundError();
      }

      // Validate exam ID format and existence
      const examId = programProjectData.initialIndex.examId;
      if (!this.isValidObjectId(examId)) {
        logger.error(`Invalid examId format: ${examId}`);
        throw new InvalidExamIdError();
      }

      // Verify exam exists
      try {
        await ExamService.getExamById(examId);
      } catch (error) {
        logger.error(`Exam not found: ${examId}`);
        throw new InvalidExamIdError();
      }

      // Validate phase and step IDs
      for (const phase of programProjectData.phases_status) {
        if (!this.isValidObjectId(phase.phaseId)) {
          logger.error(`Invalid phaseId format: ${phase.phaseId}`);
          throw new InvalidPhaseIdError();
        }

        // Validate step IDs
        if (phase.steps && Array.isArray(phase.steps)) {
          for (const step of phase.steps) {
            if (!this.isValidObjectId(step.stepId)) {
              logger.error(`Invalid stepId format: ${step.stepId}`);
              throw new InvalidStepIdError();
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
      if (error instanceof CustomError) {
        throw error;
      }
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
   * Determine the category based on the score
   * @param {number} score - The score to evaluate
   * @returns {string} The corresponding category
   */
  determineGlobalIndexCategory(score, lang = "fr") {
    return require("../repositories/ImprintRepository").determineGlobalIndexCategory(
      score,
      lang
    );
  }

  determineCategory(score) {
    let left = 0;
    let right = Marginal_Category.length - 1;

    // Binary search to find the appropriate category
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (score < Marginal_Category[mid].threshold) {
        right = mid - 1; // search in the left half
      } else {
        left = mid + 1; // search in the right half
      }
    }

    // if the score is less than the first threshold, return the first category
    if (right < 0) {
      return Marginal_Category[0].name;
    }

    // return the corresponding category
    return Marginal_Category[right].name;
  }

  /**
   * Récupère l'indice de confiance pour un examen avec gestion de cache
   * @param {string} examId - ID de l'examen
   * @returns {Promise<Object>} - Indice de confiance et catégorie
   */
  async getConfidenceIndexWithCache(examId) {
    // Check if the index is in the cache
    const cachedIndex = confidenceIndexCache.get(examId);
    if (cachedIndex) {
      logger.debug(`Confidence index for exam ${examId} retrieved from cache`);
      return cachedIndex;
    }

    try {
      // Retrieve the index from the service
      const imprintScore = await ImprintService.getConfidenceIndex(examId);

      let result = {
        confidenceIndex: 0,
        category: "Explorer",
      };

      if (imprintScore && imprintScore.confidenceIndex) {
        result.confidenceIndex = imprintScore.confidenceIndex;

        // Retrieve the first category of the imprints (if available)
        const imprintKeys = Object.keys(imprintScore.imprintScores || {});
        if (imprintKeys.length > 0) {
          result.category = imprintScore.imprintScores[imprintKeys[0]].category;
        }
      }

      // Cache the result
      confidenceIndexCache.set(examId, result);

      return result;
    } catch (error) {
      logger.error(`Error getting confidence index for exam ${examId}:`, error);
      return {
        confidenceIndex: 0,
        category: "Explorer",
      };
    }
  }

  /**
   * Gets all projects for a user with their confidence indices
   *
   * @param {string} usagerId - The ID of the user
   * @returns {Promise<Array>} Array of projects with their indices
   */
  async getUserProjectsWithIndices(usagerId) {
    try {
      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects that actually belong to the user
      const userProjects = await ProjectService.getProjectsByUsagerId(usagerId);
      if (!userProjects || userProjects.length === 0) {
        logger.info(`No projects found for user ${usagerId}`);
        return [];
      }

      // Get project IDs for which we'll look for exams
      const projectIds = userProjects.map((project) => project._id.toString());

      // Get all exams for the user's projects
      const exams = await ExamRepository.findByUsagerId(usagerId);
      if (!exams || exams.length === 0) {
        // Return projects without exam data
        return userProjects.map((project) => ({
          _id: project._id,
          date: project.createdAt,
          title: project.title,
          description: project.description,
          score: 0,
          category: this.determineCategory(0),
          status: "todo",
          exam: null,
        }));
      }

      // Filter exams that belong to the user's projects
      const relevantExams = exams.filter(
        (exam) =>
          exam.projectId && projectIds.includes(exam.projectId.toString())
      );

      // Create a map of project to exam for quick access
      const projectExamMap = {};
      relevantExams.forEach((exam) => {
        const projectId = exam.projectId.toString();
        // Keep the most recent exam for each project
        if (
          !projectExamMap[projectId] ||
          new Date(exam.createdAt) >
            new Date(projectExamMap[projectId].createdAt)
        ) {
          projectExamMap[projectId] = exam;
        }
      });

      // Process each user project
      const projectsWithDetails = userProjects.map((project) => {
        const projectId = project._id.toString();
        const exam = projectExamMap[projectId];

        const score = exam ? exam.score || 0 : 0;
        const category = this.determineGlobalIndexCategory(score);

        return {
          _id: project._id,
          date: exam ? exam.createdAt : project.createdAt,
          title: project.title,
          description: project.description,
          score: parseInt(score),
          value: score,
          category,
          status: exam ? exam.status : "todo",
          exam: exam
            ? {
                _id: exam._id,
                createdAt: exam.createdAt,
                updatedAt: exam.updatedAt,
                status: exam.status,
                completionRate: exam.completionRate || 0,
                lastQuestionAnswered: exam.lastQuestionAnswered,
                totalQuestions: exam.totalQuestions,
                type: exam.type || "standard",
                programId: exam.programId,
                projectId: exam.projectId,
                usagerId: exam.usagerId,
                audited: exam.audited,
              }
            : null,
        };
      });

      return projectsWithDetails;
    } catch (error) {
      logger.error(`Error in getUserProjectsWithIndices: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      return [];
    }
  }

  /**
   * Gets all projects for a user organisation with their confidence indices
   *
   * @param {string} userOrganisationId - The ID of the UserOrganisation
   * @returns {Promise<Array>} Array of projects with their indices
   */
  async getUserProjectsWithIndicesByUserOrganisation(userOrganisationId) {
    try {
      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid UserOrganisation ID format: ${userOrganisationId}`
        );
        throw new CustomError("USER_ORGANISATION_NOT_FOUND", 404, {
          en: "User organisation not found",
          fr: "Organisation utilisateur non trouvée",
        });
      }

      // Find the specific UserOrganisation
      const userOrganisation = await UserOrganisation.findById(
        userOrganisationId
      )
        .populate("organisation_id")
        .populate("user_id");

      if (!userOrganisation) {
        logger.info(`UserOrganisation not found: ${userOrganisationId}`);
        return [];
      }

      // Find CorporateProject entries for this UserOrganisation
      const corporateProjects = await CorporateProject.find({
        userOrganisationId,
      })
        .select("_id projectId isOwner userOrganisationId")
        .lean();

      if (!corporateProjects || corporateProjects.length === 0) {
        logger.info(
          `No projects found for UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      // Build a lookup of projects to the corporate projects that reference them
      const projectAggregates = new Map();
      const corporateProjectIds = [];

      corporateProjects.forEach((corporateProject) => {
        if (!corporateProject || !corporateProject._id) {
          return;
        }

        const corporateProjectId = corporateProject._id.toString();
        corporateProjectIds.push(corporateProjectId);

        const projectRefs = Array.isArray(corporateProject.projectId)
          ? corporateProject.projectId
          : [corporateProject.projectId];

        projectRefs.filter(Boolean).forEach((projectRef) => {
          const projectId = projectRef.toString();

          if (!projectAggregates.has(projectId)) {
            projectAggregates.set(projectId, {
              projectId,
              corporateProjectIds: new Set(),
            });
          }

          projectAggregates
            .get(projectId)
            .corporateProjectIds.add(corporateProjectId);
        });
      });

      if (projectAggregates.size === 0) {
        logger.info(
          `No valid projects found for UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      // Get project details
      const projectIds = Array.from(projectAggregates.keys());
      const Project = require("../models/Project");
      const userProjects = await Project.find({
        _id: { $in: projectIds },
      })
        .select("_id title description createdAt updatedAt")
        .lean();

      if (!userProjects || userProjects.length === 0) {
        logger.info(
          `No project details found for UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      const projectMap = new Map(
        userProjects.map((project) => [project._id.toString(), project])
      );

      // Get ProgramProjects for these projects to check if they're in a program
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      })
        .select("projectId lastIndex initialIndex")
        .lean();

      // Create a map of projectId -> ProgramProject
      const programProjectMap = new Map(
        programProjects.map((pp) => [pp.projectId.toString(), pp])
      );

      // Get exams by corporate project IDs (for projects NOT in a program)
      const examsByCorporateProject = corporateProjectIds.length
        ? await ExamRepository.findByCorporateProjectIds(corporateProjectIds)
        : [];

      // Also get exams created with userOrganisationId + projectId (parent exams created at project creation)
      const Exam = require("../models/Exam");
      const mongoose = require("mongoose");

      // Convert projectIds to ObjectId for MongoDB query
      const projectObjectIds = projectIds.map(id =>
        typeof id === 'string' ? new mongoose.Types.ObjectId(id) : id
      );

      const examsByUserOrgAndProject = await Exam.find({
        userOrganisationId: new mongoose.Types.ObjectId(userOrganisationId),
        projectId: { $in: projectObjectIds },
        parentExamId: null, // Only parent exams
      }).lean();

      logger.info(
        `Found ${examsByUserOrgAndProject.length} exams with userOrganisationId + projectId for UserOrganisation ${userOrganisationId}`
      );

      // Merge both exam sources
      const allExams = [...examsByCorporateProject, ...examsByUserOrgAndProject];
      const totalExamsFetched = allExams?.length || 0;

      const normalizeExam = (examDoc) =>
        typeof examDoc?.toObject === "function" ? examDoc.toObject() : examDoc;

      // Track the most recent GROUP exam per corporate project (parentExamId = null)
      // Also track exams by projectId for direct userOrganisation + project exams
      const examByCorporateProjectId = new Map();
      const examByProjectId = new Map();
      const groupExamIds = [];

      allExams.forEach((examDoc) => {
        const exam = normalizeExam(examDoc);

        // Only consider GROUP exams (parentExamId = null) for the main exam
        if (!exam.parentExamId) {
          groupExamIds.push(exam._id.toString());

          // Track by corporateProjectId if available
          const corporateProjectId = exam?.corporateProjectId?.toString?.();
          if (corporateProjectId) {
            const current = examByCorporateProjectId.get(corporateProjectId);
            if (
              !current ||
              new Date(exam.createdAt || 0) > new Date(current.createdAt || 0)
            ) {
              examByCorporateProjectId.set(corporateProjectId, exam);
            }
          }

          // Track by projectId if available (for direct userOrg + project exams)
          const projectId = exam?.projectId?.toString?.();
          if (projectId) {
            const current = examByProjectId.get(projectId);
            if (
              !current ||
              new Date(exam.createdAt || 0) > new Date(current.createdAt || 0)
            ) {
              examByProjectId.set(projectId, exam);
            }
          }
        }
      });

      // Get individual exams (child exams) that reference group exams
      const individualExams =
        groupExamIds.length > 0
          ? await Exam.find({
              parentExamId: { $in: groupExamIds },
            }).lean()
          : [];

      logger.info(
        `Found ${individualExams.length} individual exams for ${groupExamIds.length} group exams`
      );
      if (individualExams.length > 0) {
        logger.info(
          `Individual exams details: ${JSON.stringify(individualExams.map((e) => ({
            _id: e._id,
            parentExamId: e.parentExamId,
            userOrganisationId: e.userOrganisationId,
            projectId: e.projectId,
            corporateProjectId: e.corporateProjectId,
          })))}`
        );
      }

      // Map individual exams by their parentExamId for quick lookup
      const individualExamsByParentId = new Map();
      individualExams.forEach((exam) => {
        const parentId = exam.parentExamId?.toString();
        if (parentId) {
          if (!individualExamsByParentId.has(parentId)) {
            individualExamsByParentId.set(parentId, []);
          }
          individualExamsByParentId.get(parentId).push(exam);
        }
      });

      // Process each project and attach its most relevant exam (if any)
      const projectsWithDetails = [];

      for (const [projectId, aggregate] of projectAggregates) {
        const project = projectMap.get(projectId);
        if (!project) {
          continue;
        }

        // Check if project is in a program
        const programProject = programProjectMap.get(projectId);

        let numericScore = 0;
        let selectedExam = null;
        let examIdToUse = null;

        if (programProject) {
          // Project is in a program - use lastIndex or initialIndex
          if (
            programProject.lastIndex &&
            programProject.lastIndex.score != null
          ) {
            numericScore = programProject.lastIndex.score;
            examIdToUse = programProject.lastIndex.examId;
          } else if (
            programProject.initialIndex &&
            programProject.initialIndex.score != null
          ) {
            numericScore = programProject.initialIndex.score;
            examIdToUse = programProject.initialIndex.examId;
          }

          // If we have an examId, try to find the corresponding exam
          if (examIdToUse) {
            // Search in all exams we fetched
            for (const examDoc of allExams) {
              const exam = normalizeExam(examDoc);
              if (exam._id && exam._id.toString() === examIdToUse.toString()) {
                selectedExam = exam;
                break;
              }
            }
          }
        } else {
          // Project is NOT in a program - use the latest exam
          // First, check if there's a direct exam with userOrganisationId + projectId
          selectedExam = examByProjectId.get(projectId);

          // If no direct exam, fall back to the corporate project exams
          if (!selectedExam) {
            const candidateExams = [];

            // Get all exams for this project's corporate projects
            aggregate.corporateProjectIds.forEach((corporateProjectId) => {
              const exam = examByCorporateProjectId.get(corporateProjectId);
              if (exam) {
                candidateExams.push(exam);
              }
            });

            // Select the most recent exam
            selectedExam = candidateExams.reduce((latest, exam) => {
              if (!exam) {
                return latest;
              }

              if (!latest) {
                return exam;
              }

              const latestDate = new Date(latest.createdAt || 0);
              const examDate = new Date(exam.createdAt || 0);

              return examDate > latestDate ? exam : latest;
            }, null);
          }

          // Use exam score
          const rawScore = selectedExam?.score;
          numericScore =
            typeof rawScore === "number" ? rawScore : parseFloat(rawScore) || 0;
        }

        const category =
          selectedExam || totalExamsFetched > 0 || programProject
            ? this.determineGlobalIndexCategory(numericScore)
            : this.determineCategory(numericScore);

        // Find the corporateProject for this user (the one containing userOrganisationId)
        let userCorporateProject = null;
        let userCorporateProjectId = null;

        for (const cpId of aggregate.corporateProjectIds) {
          const cp = corporateProjects.find((c) => c._id.toString() === cpId);
          if (cp) {
            userCorporateProject = cp;
            userCorporateProjectId = cpId;
            break;
          }
        }

        // Find individual exam (child exam) for this member if it exists
        // Individual exam has parentExamId != null and is linked to the member
        let individualExam = null;

        // Search through ALL individual exams for this project, not just selectedExam's children
        // This handles cases where multiple parent exams exist for the same project
        logger.info(
          `Looking for individual exam for userOrganisationId: ${userOrganisationId}, projectId: ${projectId}`
        );

        for (const childExam of individualExams) {
          // Check if this individual exam belongs to this project
          if (childExam.projectId?.toString() !== projectId) {
            continue;
          }

          // First check if child exam has direct userOrganisationId + projectId
          const childUserOrgId = childExam.userOrganisationId?.toString();
          const childProjectId = childExam.projectId?.toString();

          logger.info(
            `Checking child exam ${childExam._id}: userOrganisationId=${childUserOrgId}, projectId=${childProjectId}, corporateProjectId=${childExam.corporateProjectId}`
          );

          if (childUserOrgId && childProjectId) {
            // Direct match: child exam created with userOrganisationId + projectId
            if (
              childUserOrgId === userOrganisationId &&
              childProjectId === projectId
            ) {
              logger.info(
                `Found individual exam by direct match: ${childExam._id}`
              );
              individualExam = childExam;
              break;
            }
          } else if (childExam.corporateProjectId) {
            // Fallback match: child exam created with corporateProjectId only
            const childCpId = childExam.corporateProjectId.toString();
            const childCp = await CorporateProject.findById(childCpId)
              .select("userOrganisationId projectId")
              .lean();

            if (childCp) {
              // Extract userOrganisationId (handle both array and single value)
              const childCpUserOrgIds = Array.isArray(
                childCp.userOrganisationId
              )
                ? childCp.userOrganisationId
                : [childCp.userOrganisationId];

              // Extract projectId (handle both array and single value)
              const childCpProjectIds = Array.isArray(childCp.projectId)
                ? childCp.projectId
                : [childCp.projectId];

              // Check if the userOrganisationId matches
              const userOrgMatches = childCpUserOrgIds.some(
                (id) => id?.toString() === userOrganisationId
              );

              // Check if the projectId matches
              const projectMatches = childCpProjectIds.some(
                (id) => id?.toString() === projectId
              );

              if (userOrgMatches && projectMatches) {
                logger.info(
                  `Found individual exam by corporateProject match: ${childExam._id}`
                );
                individualExam = childExam;
                break;
              }
            }
          }
        }

        if (!individualExam) {
          logger.info(
            `No individual exam found for userOrganisationId: ${userOrganisationId}, projectId: ${projectId}`
          );
        }

        projectsWithDetails.push({
          _id: project._id,
          date: selectedExam?.createdAt || project.createdAt,
          title: project.title,
          description: project.description,
          score: parseInt(numericScore, 10) || 0,
          value: numericScore,
          category,
          status: selectedExam?.status || "todo",
          inProgram: !!programProject,
          // Add corporateProject info
          corporateProject: userCorporateProject
            ? {
                _id: userCorporateProject._id,
                projectId: userCorporateProject.projectId,
                isOwner: userCorporateProject.isOwner,
              }
            : null,
          // Group exam (parent exam)
          exam: selectedExam
            ? {
                _id: selectedExam._id,
                corporateProjectId: selectedExam.corporateProjectId,
                userOrganisationId: selectedExam.userOrganisationId,
                projectId: selectedExam.projectId,
                parentExamId: selectedExam.parentExamId || null,
                createdAt: selectedExam.createdAt,
                updatedAt: selectedExam.updatedAt,
                status: selectedExam.status,
                score: selectedExam.score,
                completionRate: selectedExam.completionRate || 0,
                lastQuestionAnswered: selectedExam.lastQuestionAnswered,
                totalQuestions: selectedExam.totalQuestions,
                type: selectedExam.type || "standard",
                programId: selectedExam.programId,
                userId: selectedExam.userId,
                audited: selectedExam.audited,
              }
            : null,
          // Individual exam (child exam) - null if member hasn't done individual evaluation
          individualExam: individualExam
            ? {
                _id: individualExam._id,
                corporateProjectId: individualExam.corporateProjectId,
                userOrganisationId: individualExam.userOrganisationId,
                projectId: individualExam.projectId,
                parentExamId: individualExam.parentExamId,
                createdAt: individualExam.createdAt,
                updatedAt: individualExam.updatedAt,
                status: individualExam.status,
                score: individualExam.score,
                completionRate: individualExam.completionRate || 0,
                audited: individualExam.audited,
              }
            : null,
        });
      }

      // Sort projects by date (most recent first)
      projectsWithDetails.sort((a, b) => {
        const dateA = new Date(a.date || 0);
        const dateB = new Date(b.date || 0);
        return dateB - dateA; // Descending order (most recent first)
      });

      return projectsWithDetails;
    } catch (error) {
      logger.error(
        `Error in getUserProjectsWithIndicesByUserOrganisation: ${error.message}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      return [];
    }
  }

  /**
   * Gets all programs associated with the projects linked to a user organisation
   *
   * @param {string} userOrganisationId - The ID of the UserOrganisation
   * @param {string} projectId - Optional project ID to filter results
   * @returns {Promise<Array>} Array of programs with their associated project details
   */
  async getUserProjectPrograms(userOrganisationId, projectId = null) {
    try {
      // Validate identifiers format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid UserOrganisation ID format: ${userOrganisationId}`
        );
        throw new CustomError("USER_ORGANISATION_NOT_FOUND", 404, {
          en: "User organisation not found",
          fr: "Organisation utilisateur non trouvée",
        });
      }

      // If projectId is provided, validate the format
      if (projectId && !this.isValidObjectId(projectId)) {
        logger.warn(`Invalid project ID format: ${projectId}`);
        throw new ProjectNotFoundError();
      }

      const userOrganisation = await UserOrganisation.findById(
        userOrganisationId
      )
        .populate("user_id")
        .lean();

      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found: ${userOrganisationId}`);
        return [];
      }

      const corporateProjects = await CorporateProject.find({
        userOrganisationId,
      })
        .select("projectId")
        .lean();

      if (!corporateProjects || corporateProjects.length === 0) {
        logger.info(
          `No projects linked to UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      const linkedProjectIds = new Set();

      corporateProjects.forEach((corporateProject) => {
        const projectRefs = Array.isArray(corporateProject.projectId)
          ? corporateProject.projectId
          : [corporateProject.projectId];

        projectRefs
          .filter(Boolean)
          .forEach((projectRef) => linkedProjectIds.add(projectRef.toString()));
      });

      if (linkedProjectIds.size === 0) {
        logger.info(
          `No project references found for UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      const requestedProjectId = projectId ? projectId.toString() : null;

      if (requestedProjectId && !linkedProjectIds.has(requestedProjectId)) {
        logger.info(
          `Project ${requestedProjectId} not linked to UserOrganisation ${userOrganisationId}`
        );
        throw new ProjectNotFoundError();
      }

      const projectIdsToFetch = requestedProjectId
        ? [requestedProjectId]
        : Array.from(linkedProjectIds);

      const Project = require("../models/Project");
      const projects = await Project.find({
        _id: { $in: projectIdsToFetch },
      })
        .select("_id title description createdAt updatedAt")
        .lean();

      if (!projects || projects.length === 0) {
        logger.info(
          `No project documents found for UserOrganisation ${userOrganisationId}`
        );
        return [];
      }

      const projectMap = new Map(
        projects.map((project) => [project._id.toString(), project])
      );

      const orderedProjectIds = projectIdsToFetch.filter((id) =>
        projectMap.has(id)
      );

      const projectResults = [];

      for (const projectIdRef of orderedProjectIds) {
        const project = projectMap.get(projectIdRef);
        if (!project) {
          continue;
        }

        const programProjects = await programProjectRepository.findByProjectId(
          projectIdRef
        );

        if (programProjects.length === 0) {
          projectResults.push({
            project: {
              _id: project._id,
              title: project.title,
              description: project.description,
            },
            programs: [],
          });
          continue;
        }

        const programsForProject = [];

        for (const pp of programProjects) {
          try {
            const program = await ProgramService.getById(pp.programId);

            if (!program) {
              logger.warn(`Program not found for ID ${pp.programId}`);
              continue;
            }

            programsForProject.push({
              program: {
                _id: program._id,
                name: program.name,
                acronym: program.acronym || "",
                aim: program.aim,
                description: program.description || "",
                status: program.status,
                amount: program.amount,
                endDate: program.endDate,
                logoProgram: program.logoProgram || "",
                specificObjectives: program.specificObjectives || "",
                projectManagerName: program.projectManagerName || "",
                coordinatorName: program.coordinatorName || "",
                generalObjectives: program.generalObjective || "",
                numberOfParticipants: program.numberOfParticipants,
                institutionId: program.institutionId,
                targetInstitutionId: program.targetInstitutionId,
                evaluationCount: program.evaluationCount || 0,
              },
              programProject: {
                initIndex: parseInt(pp.initialIndex?.score) || null,
                firstAuditedIndex: pp.auditedIndex?.score || null,
                lastAuditedIndex: pp.lastIndex?.score || null,
                lastModificationDate: pp.updatedAt,
                phases_status: pp.phases_status || [],
                audits: pp.audits || [],
                createdAt: pp.createdAt,
                updatedAt: pp.updatedAt,
              },
            });
          } catch (error) {
            logger.error(
              `Error fetching program ${pp.programId}: ${error.message}`
            );
            continue;
          }
        }

        projectResults.push({
          project: {
            _id: project._id,
            title: project.title,
            description: project.description,
          },
          programs: programsForProject,
        });
      }

      return projectResults;
    } catch (error) {
      logger.error(`Error in getUserProjectPrograms: ${error.message}`);
      throw error;
    }
  }

  /**
   * Retrieves business sector statistics for a given program
   * @param {string} programId - ID du programme
   * @returns {Object} Distribution of sectors of activity in percentage
   */
  async getProgramActivitySectorsStats(programId) {
    try {
      // Retrieve all ProgramProjects for this program
      const programProjects = await ProgramProject.find({ programId }).populate(
        {
          path: "projectId",
          select: "activitySector",
          // Avoid compiling the Project template directly
          populate: {
            path: "activitySector",
            model: "ActivitySector",
            select: "ACTIVITY_SECTOR",
          },
        }
      );

      // If no project found for this program
      if (!programProjects || programProjects.length === 0) {
        return {
          success: false,
          message: "No projects found for this program",
          sectors: [],
        };
      }

      // Extract business sectors
      const sectors = {};
      let totalProjects = 0;

      // Count the occurrences of each sector
      programProjects.forEach((programProject) => {
        if (
          programProject.projectId &&
          programProject.projectId.activitySector
        ) {
          const sector = programProject.projectId.activitySector;
          const sectorId = sector._id.toString();

          if (!sectors[sectorId]) {
            sectors[sectorId] = {
              _id: sectorId,
              title: sector.ACTIVITY_SECTOR.Title,
              count: 0,
            };
          }
          sectors[sectorId].count++;
          totalProjects++;
        }
      });

      // Calculate percentages
      const sectorStats = Object.values(sectors).map((sector) => ({
        _id: sector._id,
        title: sector.title,
        count: sector.count,
        percentage: (sector.count / totalProjects) * 100,
      }));

      return {
        success: true,
        totalProjects,
        sectors: sectorStats,
      };
    } catch (error) {
      logger.error(
        `Error retrieving business sector statistics: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get program-project with populated fields
   * @param {string} programProjectId - ProgramProject ID
   * @param {Array<string>} fields - Fields to populate (optional)
   * @returns {Promise<Object>} ProgramProject with populated fields
   */
  async getProgramProjectWithDetails(programProjectId, fields = []) {
    try {
      logger.info(
        `Retrieving program-project with details: ${programProjectId}`
      );

      const filter = { _id: programProjectId };
      const result = await programProjectRepository.findWithPopulate(
        filter,
        fields
      );

      if (!result || result.length === 0) {
        logger.error(`Program-project not found: ${programProjectId}`);
        throw new ProgramProjectNotFoundError();
      }

      logger.info(
        `Retrieved program-project with details: ${programProjectId}`
      );
      return result[0];
    } catch (error) {
      if (error instanceof ProgramProjectNotFoundError) {
        throw error;
      }
      logger.error(
        `Error retrieving program-project with details: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new ProgramProjectService();
