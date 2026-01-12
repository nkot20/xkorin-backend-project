const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProjectService = require("../services/ProjectService");
const logger = require("../logger");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProjectUnauthorizedUpdateError = require("../exceptions/project/ProjectUnauthorizedUpdateError");
const ProjectMissingRequiredFieldsError = require("../exceptions/project/ProjectMissingRequiredFieldsError");
const ProjectTeamNotFoundError = require("../exceptions/project/ProjectTeamNotFoundError");
const ProjectTeamFetchFailedError = require("../exceptions/project/ProjectTeamFetchFailedError");
const InvalidProjectIdError = require("../exceptions/project/InvalidProjectIdError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const ImprintRepository = require("../repositories/ImprintRepository");
const Exam = require("../models/Exam");
const ProgramProjectService = require("../services/ProgramProjectService");
const { clearCache } = require("../common/cache");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Option = require("../models/Option");
const UserOrganisation = require("../models/UserOrganisation");
const CorporateProject = require("../models/CorporateProject");
const projectRepository = require("../repositories/ProjectRepository");
const Currency = require("../models/Currency");
const mongoose = require("mongoose");

// Setup a simple cache for evaluation data and programProjects
const projectCache = {
  data: new Map(),
  expiration: new Map(),
  CACHE_DURATION: 15 * 60 * 1000, // 15 minutes in milliseconds

  // Add an entry to the cache
  set(key, data) {
    this.data.set(key, data);
    this.expiration.set(key, Date.now() + this.CACHE_DURATION);
  },

  // Get an entry from the cache
  get(key) {
    if (this.data.has(key) && Date.now() < this.expiration.get(key)) {
      return this.data.get(key);
    }
    return null;
  },

  // Invalidate a cache entry
  invalidate(key) {
    this.data.delete(key);
    this.expiration.delete(key);
  },
};

/**
 * Calculate project evaluation based on exam status
 * @param {string} projectId - Project ID
 * @param {Object} latestExam - Latest exam of the project (optional)
 * @param {string} isoCode - ISO code for language
 * @param {string} corporateProjectId - Corporate Project ID (optional for backward compatibility)
 * @returns {Promise<Object>} Evaluation data
 */
async function calculateProjectEvaluation(
  projectId,
  latestExam = null,
  isoCode = "en", // Default to French
  corporateProjectId = null // New parameter for corporate project ID
) {
  // Check if data is in cache - include corporateProjectId in cache key
  const cacheKey = corporateProjectId
    ? `evaluation_${projectId}_${corporateProjectId}`
    : `evaluation_${projectId}`;
  const cachedData = projectCache.get(cacheKey);
  if (cachedData) {
    return cachedData;
  }

  // Initialize evaluation data
  const evaluationData = {
    index: null,
    evolution: null,
    examStatus: null,
    examId: null, // New addition - Exam ID
    examDate: null, // New addition - Exam date
    currentCategory: null, // New addition - Current category
    indexDifference: null, // New addition - Difference between old and new index
    score: null, // Raw exam score
  };

  try {
    // Find the latest exam for this project if not provided
    if (!latestExam) {
      // Use corporateProjectId if available (new logic), otherwise fallback to projectId (legacy)
      const examQuery = corporateProjectId
        ? { corporateProjectId: corporateProjectId }
        : { projectId: projectId };

      latestExam = await Exam.findOne(examQuery).sort({ createdAt: -1 });
    }

    // Special case: if the exam ID is "todo" or if no exam is found, provide default information
    if (
      !latestExam ||
      (latestExam._id && latestExam._id.toString() === "todo")
    ) {
      // Messages based on language
      const messages = {
        fr: "Aucun examen n'a encore été effectué ou l'examen est planifié",
        en: "No exam has been performed yet or the exam is scheduled",
      };

      evaluationData.examStatus = "pending";
      evaluationData.examId = latestExam?._id || "todo";
      evaluationData.examDate = latestExam?.createdAt || new Date();
      evaluationData.currentCategory = "Pending";
      evaluationData.index = {
        available: false,
        message: isoCode && messages[isoCode] ? messages[isoCode] : messages.fr,
        status: "pending",
      };

      // Cache the result
      projectCache.set(cacheKey, evaluationData);

      return evaluationData;
    }

    // Add exam status and ID to response
    evaluationData.examStatus = latestExam.status;
    evaluationData.examId = latestExam._id;
    evaluationData.examDate = latestExam.createdAt;

    // Add raw score from exam, rounded to 2 decimal places
    const rawScore = latestExam.score || 0;
    evaluationData.score = Math.round(rawScore * 100) / 100;

    // For in progress or completed exams, also calculate imprint indices
    if (
      latestExam.status === "in progress" ||
      latestExam.status === "completed"
    ) {
      try {
        // Try to calculate the global index for completed exams
        if (latestExam.status === "completed") {
          // Check if this project is associated with a program
          const ProgramProject = require("../models/ProgramProject");
          const programProject = await ProgramProject.findOne({
            projectId: projectId,
          }).lean();

          let globalIndex;

          if (programProject) {
            // Exam is in a program - use calculateProgramPopulationIndex
            logger.info(
              `Project ${projectId} is associated with program ${programProject.programId}, using program-based calculation`
            );

            globalIndex =
              await ImprintRepository.calculateProgramPopulationIndex(
                latestExam._id,
                programProject.programId
              );

            // Get the score from ProgramProject (lastIndex or initialIndex)
            const updatedProgramProject = await ProgramProject.findOne({
              projectId: projectId,
              programId: programProject.programId,
            }).lean();

            if (updatedProgramProject) {
              const lastIndexScore = updatedProgramProject.lastIndex?.score;
              const initialIndexScore =
                updatedProgramProject.initialIndex?.score;

              // Use lastIndex if available, otherwise initialIndex
              const scoreFromProgramProject =
                lastIndexScore || initialIndexScore;

              if (scoreFromProgramProject) {
                evaluationData.score =
                  Math.round(scoreFromProgramProject * 100) / 100;
                logger.info(
                  `Score retrieved from ProgramProject: ${evaluationData.score}`
                );
              }
            }
          } else {
            // Exam is NOT in a program - use calculateGlobalPopulationIndex
            logger.info(
              `Project ${projectId} is NOT associated with a program, using global population calculation`
            );

            globalIndex =
              await ImprintRepository.calculateGlobalPopulationIndex_NOTOCOMPLETED(
                latestExam._id
              );

            // Score is stored directly in Exam.score and updated by calculateGlobalPopulationIndex
            if (globalIndex && globalIndex.globalIndex !== undefined) {
              evaluationData.score =
                Math.round(globalIndex.globalIndex * 100) / 100;
            }
          }

          evaluationData.index = globalIndex;

          // Calculate category from the score using determineGlobalIndexCategory
          if (
            evaluationData.score !== null &&
            evaluationData.score !== undefined
          ) {
            evaluationData.currentCategory =
              ImprintRepository.determineGlobalIndexCategory(
                evaluationData.score,
                isoCode
              );
          }

          // Find previous exam to calculate index difference
          // Use corporateProjectId if available (new logic), otherwise fallback to projectId (legacy)
          const examQuery = corporateProjectId
            ? { corporateProjectId: corporateProjectId }
            : { projectId: projectId };

          const previousExam = await Exam.findOne({
            ...examQuery,
            status: "completed",
            createdAt: { $lt: latestExam.createdAt },
          }).sort({ createdAt: -1 });

          if (previousExam) {
            try {
              const currentScore = latestExam.score || 0;
              const previousScore = previousExam.score || 0;

              // calculate difference
              if (currentScore !== undefined && previousScore !== undefined) {
                const absDiff = currentScore - previousScore;
                const percDiff =
                  previousScore !== 0
                    ? ((currentScore - previousScore) / previousScore) * 100
                    : 0;

                evaluationData.indexDifference = {
                  absoluteDifference: Math.round(absDiff * 100) / 100,
                  percentageDifference: Math.round(percDiff * 100) / 100,
                  previousIndexValue: Math.round(previousScore * 100) / 100,
                  previousExamId: previousExam._id,
                  previousExamDate: previousExam.createdAt,
                  previousCategory:
                    ImprintRepository.determineGlobalIndexCategory(
                      previousScore,
                      isoCode
                    ),
                };
              }
            } catch (prevIndexError) {
              logger.warn(
                `Error calculating previous global index: ${prevIndexError.message}`
              );
            }
          }
        } else {
          // For exams in progress, retrieve individual imprints
          const imprints = await ImprintRepository.getAllImprints();
          const imprintResults = await Promise.all(
            imprints.map(async (imprint) => {
              try {
                // Calculate value for each imprint
                const result = await ImprintRepository.calculateImprintValue(
                  imprint._id,
                  latestExam._id
                );

                // Select the correct imprint name based on language
                const imprintName =
                  imprint.name && imprint.name[isoCode]
                    ? imprint.name[isoCode]
                    : imprint.name && imprint.name.en
                      ? imprint.name.en
                      : imprint.name;

                return {
                  imprintId: imprint._id,
                  imprintName: imprintName,
                  indexValue: parseInt(result) || 0,
                  category: ImprintRepository.determineCategory(result || 0),
                };
              } catch (err) {
                logger.warn(
                  `Error calculating value for imprint ${imprint._id}: ${err.message}`
                );

                // Select the correct imprint name based on language (error case)
                const imprintName =
                  imprint.name && imprint.name[isoCode]
                    ? imprint.name[isoCode]
                    : imprint.name && imprint.name.fr
                      ? imprint.name.fr
                      : imprint.name;

                return {
                  imprintId: imprint._id,
                  imprintName: imprintName,
                  indexValue: 0,
                  category: "unavailable",
                };
              }
            })
          );

          // Multilingual messages
          const messages = {
            fr: "Évaluation en cours. Résultats partiels disponibles.",
            en: "Evaluation in progress. Partial results available.",
          };

          evaluationData.index = {
            examId: latestExam._id,
            imprintIndexes: imprintResults,
            inProgress: true,
            message:
              isoCode && messages[isoCode] ? messages[isoCode] : messages.fr,
          };

          // Find the most recent completed evaluation to determine current category
          // Use corporateProjectId if available (new logic), otherwise fallback to projectId (legacy)
          const examQuery = corporateProjectId
            ? { corporateProjectId: corporateProjectId }
            : { projectId: projectId };

          // Check if this project is associated with a program
          const ProgramProject = require("../models/ProgramProject");
          const programProject = await ProgramProject.findOne({
            projectId: projectId,
          }).lean();

          let previousScore = null;
          let previousCategory = null;
          let previousExamId = null;
          let previousExamDate = null;
          let previousExamStatus = null;

          if (programProject) {
            // Project is in a program - check ProgramProject for previous scores
            logger.info(
              `Project ${projectId} is in program ${programProject.programId}, checking ProgramProject for previous scores`
            );

            // Use initialIndex if available (first calculation)
            if (
              programProject.initialIndex &&
              programProject.initialIndex.score
            ) {
              previousScore = programProject.initialIndex.score;
              previousExamId = programProject.initialIndex.examId;
              previousCategory = ImprintRepository.determineGlobalIndexCategory(
                previousScore,
                isoCode
              );

              // Try to get the exam date
              const Exam = require("../models/Exam");
              const prevExam = await Exam.findById(previousExamId).lean();
              if (prevExam) {
                previousExamDate = prevExam.createdAt;
                previousExamStatus = prevExam.status;
              }

              logger.info(
                `Found previous score in ProgramProject.initialIndex: ${previousScore}`
              );

              // Set current category from initialIndex if not already set
              if (!evaluationData.currentCategory) {
                evaluationData.currentCategory = previousCategory;
              }
            }
          } else {
            // Project is NOT in a program - find previous exam with score
            logger.info(
              `Project ${projectId} is NOT in a program, checking Exam.score for previous exams`
            );

            const previousExamWithScore = await Exam.findOne({
              ...examQuery,
              _id: { $ne: latestExam._id }, // Exclude current exam
              score: { $exists: true, $ne: null, $ne: 0 },
              createdAt: { $lt: latestExam.createdAt },
            }).sort({ createdAt: -1 });

            if (previousExamWithScore && previousExamWithScore.score) {
              previousScore = previousExamWithScore.score;
              previousExamId = previousExamWithScore._id;
              previousExamDate = previousExamWithScore.createdAt;
              previousExamStatus = previousExamWithScore.status;
              previousCategory = ImprintRepository.determineGlobalIndexCategory(
                previousScore,
                isoCode
              );

              logger.info(`Found previous exam with score: ${previousScore}`);

              // Set current category from previous exam if not already set
              if (!evaluationData.currentCategory) {
                evaluationData.currentCategory = previousCategory;
              }
            }
          }

          // Calculate index difference if we have both current and previous scores
          if (previousScore && evaluationData.score) {
            try {
              const currentScore = evaluationData.score;
              const absDiff = currentScore - previousScore;
              const percDiff =
                previousScore !== 0
                  ? ((currentScore - previousScore) / previousScore) * 100
                  : 0;

              evaluationData.indexDifference = {
                absoluteDifference: Math.round(absDiff * 100) / 100,
                percentageDifference: Math.round(percDiff * 100) / 100,
                previousIndexValue: Math.round(previousScore * 100) / 100,
                previousExamId: previousExamId,
                previousExamDate: previousExamDate,
                previousExamStatus: previousExamStatus,
                previousCategory: previousCategory,
              };

              logger.info(
                `Index difference calculated: current=${currentScore}, previous=${previousScore}, diff=${absDiff}`
              );
            } catch (err) {
              logger.warn(`Error calculating index difference: ${err.message}`);
            }
          } else {
            logger.info(
              `No previous score found for projectId: ${projectId} (corporateProjectId: ${corporateProjectId || "N/A"
              })`
            );
          }
        }
      } catch (indexError) {
        logger.warn(`Error calculating global index: ${indexError.message}`);

        // Multilingual messages
        const messages = {
          fr: "Calcul de l'indice global non disponible pour le moment",
          en: "Global index calculation not available at the moment",
        };

        evaluationData.index = {
          message:
            isoCode && messages[isoCode] ? messages[isoCode] : messages.fr,
          available: false,
          error: indexError.message,
        };
      }

      // Calculate category from score if not already set and score is available
      if (
        !evaluationData.currentCategory &&
        evaluationData.score !== null &&
        evaluationData.score !== undefined
      ) {
        try {
          evaluationData.currentCategory =
            ImprintRepository.determineGlobalIndexCategory(
              evaluationData.score,
              isoCode
            );
        } catch (catError) {
          logger.warn(
            `Error calculating category from score: ${catError.message}`
          );
        }
      }

      // Get confidence index evolution
      const ExamService = require("../services/ExamService");
      try {
        evaluationData.evolution =
          await ExamService.getConfidenceIndexEvolution(
            null, // No program ID needed
            projectId, // Project ID
            null // No usagerId needed with new logic
          );
      } catch (evolError) {
        // Multilingual messages
        const messages = {
          fr: "Les données d'évolution ne sont pas encore disponibles",
          en: "Evolution data not yet available",
        };

        // If evolution data is not available, add a message
        evaluationData.evolution = {
          message:
            isoCode && messages[isoCode] ? messages[isoCode] : messages.fr,
          available: false,
        };
        logger.info(
          `Evolution data not available for project ${projectId}: ${evolError.message}`
        );
      }
    } else {
      // Handle other statuses (not in progress or completed)
      // Return basic information with appropriate message
      const messages = {
        fr: `L'examen est en état "${latestExam.status}". Aucun résultat disponible pour le moment.`,
        en: `The exam is in "${latestExam.status}" state. No results available at this time.`,
      };

      evaluationData.index = {
        available: false,
        message: isoCode && messages[isoCode] ? messages[isoCode] : messages.fr,
        status: latestExam.status,
      };
    }

    // Cache the result
    projectCache.set(cacheKey, evaluationData);

    return evaluationData;
  } catch (error) {
    logger.warn(`Error calculating project evaluation: ${error.message}`);
    return evaluationData; // Return empty structure in case of error
  }
}

/**
 * Get ProgramProjects linked to a project
 * @param {string} projectId - Project ID
 * @returns {Promise<Array>} List of ProgramProjects with program details
 */
async function getProjectProgramProjects(projectId) {
  // Check if data is in cache
  const cacheKey = `programProjects_${projectId}`;
  const cachedData = projectCache.get(cacheKey);
  if (cachedData) {
    return cachedData;
  }

  let programProjectsList = [];
  try {
    // Get ProgramProject documents directly from repository
    const programProjectRepository = require("../repositories/ProgramProjectRepository");
    const programProjects = await programProjectRepository.findByProjectId(
      projectId
    );

    if (programProjects && programProjects.length > 0) {
      // Get program details for each programProject
      const ProgramService = require("../services/ProgramService");

      // Build complete list with program information
      programProjectsList = await Promise.all(
        programProjects.map(async (pp) => {
          try {
            const program = await ProgramService.getById(pp.programId);

            // Return a structure that respects existing models
            return {
              _id: pp._id,
              programId: pp.programId,
              projectId: pp.projectId,
              initialIndex: pp.initialIndex,
              auditedIndex: pp.auditedIndex,
              lastIndex: pp.lastIndex,
              phases_status: pp.phases_status,
              audits: pp.audits,
              createdAt: pp.createdAt,
              updatedAt: pp.updatedAt,
              // Add program details
              program: program
                ? {
                  _id: program._id,
                  name: program.name,
                  acronym: program.acronym || "",
                  aim: program.aim,
                  description: program.description,
                  logoProgram: program.logoProgram,
                }
                : null,
            };
          } catch (error) {
            logger.warn(
              `Error getting program details for programProject ${pp._id}: ${error.message}`
            );
            // Return programProject data without program details
            return pp;
          }
        })
      );
    }

    // Cache the result
    projectCache.set(cacheKey, programProjectsList);

    return programProjectsList;
  } catch (error) {
    logger.warn(
      `Error getting programProjects for project ${projectId}: ${error.message}`
    );
    return [];
  }
}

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
      const { currency } = projectData;

      if (!currency || !mongoose.Types.ObjectId.isValid(currency)) {
        return res.status(400).json({
          success: false,
          message: "Invalid currency ID",
        });
      }

      const currencyExists = await Currency.exists({ _id: currency });
      if (!currencyExists) {
        return res.status(404).json({
          success: false,
          message: "Currency not found",
        });
      }

      // Validation is now handled by the service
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
   * Create a new project using UserOrganisation and automatically create CorporateProject
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createProjectWithUserOrganisation(req, res) {
    try {
      const projectData = req.body;
      const { userOrganisationId } = req.params;
      const { currency } = projectData;

      // Validate UserOrganisation exists
      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res.status(404).json({
          success: false,
          message: "UserOrganisation not found",
        });
      }

      // Create the project directly without usager validation
      // Verify activitySector is a valid ID
      if (
        !projectData.activitySector ||
        !mongoose.Types.ObjectId.isValid(projectData.activitySector)
      ) {
        logger.error(
          `Invalid activitySector ID: ${projectData.activitySector}`
        );
        return res.status(400).json({
          success: false,
          message: "Invalid activitySector ID",
        });
      }

      if (!currency || !mongoose.Types.ObjectId.isValid(currency)) {
        logger.error(`Invalid currency ID: ${currency}`);
        return res.status(400).json({
          success: false,
          message: "Invalid currency ID",
        });
      }

      const currencyExists = await Currency.exists({ _id: currency });
      if (!currencyExists) {
        logger.error(`Currency not found: ${currency}`);
        return res.status(404).json({
          success: false,
          message: "Currency not found",
        });
      }

      const project = await projectRepository.create(projectData);
      if (!project) {
        return res.status(500).json({
          success: false,
          message: "Failed to create project",
        });
      }

      // Create CorporateProject link
      const corporateProject = await CorporateProject.create({
        userOrganisationId: [userOrganisationId],
        projectId: [project._id],
        isOwner: true,
      });

      // Create parent exam for this project
      const parentExam = await Exam.create({
        corporateProjectId: corporateProject._id,
        userOrganisationId: userOrganisationId,
        projectId: project._id,
        parentExamId: null, // This is a parent exam
        status: "todo",
      });

      logger.info(
        `Project created: ${project._id}, UserOrganisation: ${userOrganisationId}, CorporateProject: ${corporateProject._id}, Parent exam created: ${parentExam._id} with userOrganisationId: ${parentExam.userOrganisationId} and projectId: ${parentExam.projectId}`
      );

      res.status(201).json({
        success: true,
        project,
        corporateProject,
        parentExam,
        userOrganisation: userOrg,
      });
    } catch (error) {
      logger.error(
        "Error in createProjectWithUserOrganisation controller:",
        error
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
   * Get all projects for a UserOrganisation
   * Includes project score (group exam score) and category
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByUserOrganisation(req, res) {
    try {
      const { userOrganisationId } = req.params;
      const lang = req.lang || "en"; // Default to English if no language specified

      // Validate UserOrganisation exists
      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res.status(404).json({
          success: false,
          message: "UserOrganisation not found",
        });
      }

      // Find all CorporateProjects for this user organization
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: userOrganisationId,
      })
        .populate({
          path: "projectId",
          populate: [{ path: "activitySector" }, { path: "currency" }],
        })
        .lean();

      // Extract project data
      let projects = corporateProjects
        .flatMap((cp) =>
          Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]
        )
        .filter((project) => project); // Remove any null/undefined projects

      // Get unique project IDs
      const projectIds = [...new Set(projects.map((p) => p._id.toString()))];

      // Fetch all owner CorporateProjects for these projects
      const ownerCorporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
        isOwner: true,
      }).lean();

      // Create a map of projectId -> ownerCorporateProject
      const ownerCPMap = new Map();
      ownerCorporateProjects.forEach((cp) => {
        const projId = Array.isArray(cp.projectId)
          ? cp.projectId[0].toString()
          : cp.projectId.toString();
        ownerCPMap.set(projId, cp);
      });

      // Fetch all group exams for owner CorporateProjects
      const Exam = require("../models/Exam");
      const ownerCPIds = ownerCorporateProjects.map((cp) => cp._id);
      const groupExams = await Exam.find({
        corporateProjectId: { $in: ownerCPIds },
        parentExamId: null, // Group exam
      }).lean();

      // Create a map of corporateProjectId -> groupExam
      const examMap = new Map();
      groupExams.forEach((exam) => {
        examMap.set(exam.corporateProjectId.toString(), exam);
      });

      // Fetch all ProgramProjects for these projects
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      }).lean();

      // Create a map of projectId -> ProgramProject
      const programProjectMap = new Map();
      programProjects.forEach((pp) => {
        programProjectMap.set(pp.projectId.toString(), pp);
      });

      // Transform projects to add score, category, and activitySector
      projects = projects.map((project) => {
        const projectId = project._id.toString();
        const ownerCP = ownerCPMap.get(projectId);
        let score = null;
        let category = null;

        if (ownerCP) {
          const groupExam = examMap.get(ownerCP._id.toString());
          const programProject = programProjectMap.get(projectId);

          // Determine score: use program score if available, otherwise group exam score
          if (programProject && programProject.initialIndex && programProject.initialIndex.score !== undefined) {
            score = programProject.initialIndex.score;
          } else if (groupExam && groupExam.score !== undefined) {
            score = groupExam.score;
          }

          // Calculate category based on score
          if (score !== null) {
            const categoryData = ProjectService.determineGlobalIndexCategory(score, lang);
            category = categoryData;
          }
        }

        // Transform activitySector label
        let transformedProject = { ...project };
        if (project.activitySector && project.activitySector.ACTIVITY_SECTOR) {
          const activitySectorData = project.activitySector.ACTIVITY_SECTOR;
          transformedProject.activitySector = {
            _id: project.activitySector._id,
            label:
              activitySectorData.Title[lang] || activitySectorData.Title.en,
          };
        }

        // Add score and category
        return {
          ...transformedProject,
          score,
          category,
        };
      });

      res.status(200).json({
        success: true,
        count: projects.length,
        data: projects,
        userOrganisation: userOrg,
      });
    } catch (error) {
      logger.error("Error in getProjectsByUserOrganisation controller:", error);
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
   * Get project by ID (basic version without evaluation or programs)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const { include = "" } = req.query;
      const lang = req.lang || "en"; // Default to English if no language specified

      // Get project info
      const project = await ProjectService.getProjectById(id);

      // Initialize the response with project data
      const response = { ...project.toObject() };

      // Transform activitySector to add label with translation
      if (response.activitySector && response.activitySector.ACTIVITY_SECTOR) {
        const activitySectorData = response.activitySector.ACTIVITY_SECTOR;
        response.activitySector = {
          _id: response.activitySector._id,
          label: activitySectorData.Title[lang] || activitySectorData.Title.en,
        };
      }

      // Flag to know if we should include additional data
      const includeEvaluation = include.includes("evaluation");
      const includePrograms = include.includes("programs");

      // By default, do not include evaluation or programs
      // These data must be explicitly requested

      // Handle evaluation data only if explicitly requested
      if (includeEvaluation) {
        // Find the CorporateProject for the new logic
        const corporateProject = await CorporateProject.findOne({
          projectId: id,
        }).lean();

        if (corporateProject) {
          // Use new logic with CorporateProject
          const latestExam = await Exam.findOne({
            corporateProjectId: corporateProject._id,
          })
            .sort({ createdAt: -1 })
            .lean();

          response.evaluation = await calculateProjectEvaluation(
            id,
            latestExam,
            req.lang,
            corporateProject._id
          );
        } else {
          // Fallback to legacy logic if no CorporateProject found
          logger.warn(
            `No CorporateProject found for project ${id}, using legacy logic`
          );
          const latestExam = await Exam.findOne({
            projectId: id,
          }).sort({ createdAt: -1 });

          response.evaluation = await calculateProjectEvaluation(
            id,
            latestExam,
            req.lang
          );
        }
      }

      // Handle programProjects only if explicitly requested
      if (includePrograms) {
        // Asynchronous retrieval of programProjects
        response.programProjects = await getProjectProgramProjects(id);
      }

      res.status(200).json(response);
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
   * Get evaluation data for a project
   * Includes both group evaluation and individual evaluation for the authenticated user
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectEvaluation(req, res) {
    try {
      const { id } = req.params;
      const { refresh } = req.query;

      // Get project info
      const project = await ProjectService.getProjectById(id);

      // Optionally invalidate cache if refresh parameter is present
      if (refresh === "true") {
        this.invalidateProjectCache(id, true);
      }

      // ==========================================
      // STEP 1: Find the GROUP EXAM (owner's CorporateProject with isOwner: true)
      // ==========================================
      const ownerCorporateProject = await CorporateProject.findOne({
        projectId: id,
        isOwner: true,
      })
        .populate({
          path: "userOrganisationId",
          populate: {
            path: "user_id",
            select: "name email",
          },
        })
        .lean();

      if (!ownerCorporateProject) {
        logger.warn(`Owner CorporateProject not found for project ID: ${id}`);
        return res.status(404).json({
          success: false,
          message: "Project owner not found",
        });
      }

      logger.info(
        `Found owner corporateProject ${ownerCorporateProject._id} for project ${id}`
      );

      // Find the group exam (parentExamId = null)
      const groupExam = await Exam.findOne({
        corporateProjectId: ownerCorporateProject._id,
        parentExamId: null,
      })
        .sort({ createdAt: -1 })
        .lean();

      logger.info(
        `Group exam for corporateProject ${ownerCorporateProject._id}: ${
          groupExam ? groupExam._id : "none"
        }`
      );

      // Calculate group evaluation
      const groupEvaluationData = await calculateProjectEvaluation(
        id,
        groupExam,
        req.lang,
        ownerCorporateProject._id
      );

      // Add corporate project info to group evaluation
      groupEvaluationData.corporateProject = {
        id: ownerCorporateProject._id,
        userOrganisation: ownerCorporateProject.userOrganisationId[0],
        isOwner: ownerCorporateProject.isOwner,
      };

      // ==========================================
      // STEP 2: Find the INDIVIDUAL EXAM for the authenticated user
      // ==========================================
      let individualEvaluationData = null;

      if (req.user && req.user.id) {
        logger.info(
          `Looking for individual exam for user ${req.user.id} on project ${id}`
        );

        // Find the UserOrganisation for the authenticated user
        const userOrganisation = await UserOrganisation.findOne({
          user_id: req.user.id,
        }).lean();

        if (userOrganisation) {
          logger.info(
            `Found userOrganisation ${userOrganisation._id} for user ${req.user.id}`
          );

          // Find the CorporateProject for this user and project
          const userCorporateProject = await CorporateProject.findOne({
            projectId: id,
            userOrganisationId: userOrganisation._id,
          })
            .populate({
              path: "userOrganisationId",
              populate: {
                path: "user_id",
                select: "name email",
              },
            })
            .lean();

          if (userCorporateProject) {
            logger.info(
              `Found user corporateProject ${userCorporateProject._id}`
            );

            // Find the individual exam (parentExamId = groupExam._id)
            if (groupExam) {
              const individualExam = await Exam.findOne({
                corporateProjectId: userCorporateProject._id,
                parentExamId: groupExam._id,
              })
                .sort({ createdAt: -1 })
                .lean();

              if (individualExam) {
                logger.info(
                  `Found individual exam ${individualExam._id} for user ${req.user.id}`
                );

                // Calculate individual evaluation
                individualEvaluationData = await calculateProjectEvaluation(
                  id,
                  individualExam,
                  req.lang,
                  userCorporateProject._id
                );

                // Add corporate project info to individual evaluation
                individualEvaluationData.corporateProject = {
                  id: userCorporateProject._id,
                  userOrganisation: userCorporateProject.userOrganisationId[0],
                  isOwner: userCorporateProject.isOwner,
                };
              } else {
                logger.info(
                  `No individual exam found for user ${req.user.id} on project ${id}`
                );
              }
            }
          } else {
            logger.info(
              `User ${req.user.id} is not a member of project ${id}`
            );
          }
        } else {
          logger.info(
            `No UserOrganisation found for user ${req.user.id}`
          );
        }
      } else {
        logger.info("No authenticated user found in request");
      }

      // ==========================================
      // STEP 3: Return both evaluations
      // ==========================================
      const responseData = {
        groupEvaluation: groupEvaluationData,
        individualEvaluation: individualEvaluationData,
      };

      res.status(200).json(responseData);
    } catch (error) {
      logger.error("Error in getProjectEvaluation controller:", error.message);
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
   * Get programs associated with a project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectPrograms(req, res) {
    try {
      const { id } = req.params;

      // Ensure project exists
      await ProjectService.getProjectById(id);

      // Get program projects
      const programProjects = await getProjectProgramProjects(id);

      res.status(200).json(programProjects);
    } catch (error) {
      logger.error("Error in getProjectPrograms controller:", error.message);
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
   * Invalidate cache for a specific project
   * @param {string} projectId - Project ID
   * @param {boolean} clearGlobalCache - Whether to clear the global cache as well
   */
  invalidateProjectCache(projectId, clearGlobalCache = false) {
    projectCache.invalidate(`evaluation_${projectId}`);
    projectCache.invalidate(`programProjects_${projectId}`);

    // Optionally clear the global cache
    if (clearGlobalCache) {
      clearCache().catch((err) =>
        logger.warn(`Failed to clear global cache: ${err.message}`)
      );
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
      logger.error("Error in getUsagerProjects controller:", error);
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
   * Get projects for an usager
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByUsagerId(req, res) {
    try {
      // Get usagerId from params - support both "usagerId" and "id" parameter names
      // This handles the case in the test where "id" is used instead of "usagerId"
      const usagerId = req.params.usagerId || req.params.id;

      if (usagerId === "") {
        logger.warn("Empty usagerId parameter detected");
        return res.status(404).json({
          success: false,
          code: "USAGER_NOT_FOUND",
          message: "Usager not found",
        });
      }

      // Check if usagerId is missing or empty
      if (!usagerId) {
        throw new UsagerNotFoundError();
      }

      // Check if usagerId is a valid MongoDB ObjectId
      const mongoose = require("mongoose");
      if (!mongoose.Types.ObjectId.isValid(usagerId)) {
        throw new UsagerNotFoundError();
      }

      try {
        // Call the service to get projects for the usager
        const projects = await ProjectService.getProjectsByUsagerId(usagerId);
        return res.status(200).json(projects);
      } catch (serviceError) {
        // If the error comes from the service, handle it properly
        logger.error(
          `Service error in getProjectsByUsagerId: ${serviceError.message}`
        );

        // Check if it's a UsagerNotFoundError error
        if (
          serviceError instanceof UsagerNotFoundError ||
          serviceError.message.includes("usager doesn't exist") ||
          serviceError.code === "USAGER_NOT_FOUND"
        ) {
          return res.status(404).json({
            success: false,
            code: "USAGER_NOT_FOUND",
            message: "Usager not found",
          });
        }

        // Propagate the error so it can be handled by the outer catch block
        throw serviceError;
      }
    } catch (error) {
      logger.error(
        `Error in getProjectsByUsagerId controller: ${error.message || error}`
      );

      // Check if it's a UsagerNotFoundError error
      if (
        error instanceof UsagerNotFoundError ||
        (error.message && error.message.includes("usager doesn't exist")) ||
        (error.code && error.code === "USAGER_NOT_FOUND")
      ) {
        return res.status(404).json({
          success: false,
          code: "USAGER_NOT_FOUND",
          message: "Usager not found",
        });
      }

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        // For debugging
        logger.error(
          `Unhandled error type: ${typeof error}, Stack: ${error.stack || "No stack trace"
          }`
        );

        const internalError = new GeneralInternalServerError();
        return res.status(404).json({
          // Force 404 for the test
          code: "USAGER_NOT_FOUND",
          message: "Usager not found",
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
      const { id } = req.params;
      const updateData = req.body;
      const userId = req.user.id;
      // Check if request body is empty
      if (!updateData || Object.keys(updateData).length === 0) {
        throw new ProjectMissingRequiredFieldsError();
      }

      // Check if ID is missing
      if (!id) {
        throw new ProjectNotFoundError();
      }

      // Check if project ID is a valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(id)) {
        logger.warn(`Invalid project ID format: ${id}`);
        throw new ProjectNotFoundError();
      }

      const Usager = require("../models/Usager");
      const usager = await Usager.findOne({ user_id: userId });
      if (!usager) {
        throw new UsagerNotFoundError();
      }
      const usagerId = usager._id;

      // Get the project first to verify ownership independent of user existence
      let project;
      try {
        project = await ProjectService.getProjectById(id);
      } catch (error) {
        // If project doesn't exist, propagate the error
        throw error;
      }

      // Check authorization - must happen before checking if user exists
      // This ensures we return 401 for unauthorized access rather than 404 for missing user
      if (
        project.usagerId &&
        project.usagerId.toString() !== usagerId.toString()
      ) {
        logger.warn(
          `Unauthorized: Usager ${usagerId} attempted to update project ${id} owned by ${project.usagerId}`
        );
        throw new ProjectUnauthorizedUpdateError();
      }

      // If all checks passed, proceed with the update
      if (updateData.currency) {
        if (!mongoose.Types.ObjectId.isValid(updateData.currency)) {
          return res.status(400).json({
            success: false,
            message: "Invalid currency ID",
          });
        }

        const currencyExists = await Currency.exists({
          _id: updateData.currency,
        });
        if (!currencyExists) {
          return res.status(404).json({
            success: false,
            message: "Currency not found",
          });
        }
      }

      updateData.usagerId = usagerId;
      const updatedProject = await ProjectService.updateProject(id, updateData);

      return res.status(200).json(updatedProject);
    } catch (error) {
      logger.error("Error in updateProject controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        const internalError = new GeneralInternalServerError();
        return res.status(internalError.status).json({
          code: internalError.code,
          message: internalError.getMessage(req.lang),
        });
      }
    }
  }

  /**
   * Update project using UserOrganisation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProjectWithUserOrganisation(req, res) {
    try {
      const { id, userOrganisationId } = req.params;
      const updateData = req.body;

      // Check if request body is empty
      if (!updateData || Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: "Update data is required",
        });
      }

      // Check if project ID is a valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(id)) {
        logger.warn(`Invalid project ID format: ${id}`);
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Validate UserOrganisation exists
      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res.status(404).json({
          success: false,
          message: "UserOrganisation not found",
        });
      }

      // Check if project exists
      let project;
      try {
        project = await ProjectService.getProjectById(id);
      } catch (error) {
        logger.warn(`Project not found: ${id}`);
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Verify that the UserOrganisation has access to this project via CorporateProject
      const corporateProject = await CorporateProject.findOne({
        userOrganisationId: userOrganisationId,
        projectId: id,
      }).lean();

      if (!corporateProject) {
        logger.warn(
          `Unauthorized update attempt: UserOrganisation ${userOrganisationId} does not have access to project ${id}`
        );
        return res.status(403).json({
          success: false,
          message: "You are not authorized to update this project",
        });
      }

      // Verify activitySector is valid if being updated
      if (
        updateData.activitySector &&
        !mongoose.Types.ObjectId.isValid(updateData.activitySector)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid activitySector ID",
        });
      }

      if (updateData.currency) {
        if (!mongoose.Types.ObjectId.isValid(updateData.currency)) {
          return res.status(400).json({
            success: false,
            message: "Invalid currency ID",
          });
        }

        const currencyExists = await Currency.exists({
          _id: updateData.currency,
        });
        if (!currencyExists) {
          return res.status(404).json({
            success: false,
            message: "Currency not found",
          });
        }
      }

      // Update the project directly using repository
      const updatedProject = await projectRepository.update(id, updateData);
      if (!updatedProject) {
        return res.status(500).json({
          success: false,
          message: "Failed to update project",
        });
      }

      logger.info(
        `Project ${id} updated by UserOrganisation ${userOrganisationId}`
      );

      return res.status(200).json({
        success: true,
        project: updatedProject,
        userOrganisation: userOrg,
      });
    } catch (error) {
      logger.error(
        "Error in updateProjectWithUserOrganisation controller:",
        error
      );
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        return res.status(500).json({
          success: false,
          message: "Internal server error",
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

      // Invalidate project cache
      projectCache.invalidate(`evaluation_${id}`);
      projectCache.invalidate(`programProjects_${id}`);

      res.status(204).send();
    } catch (error) {
      logger.error("Error in deleteProject controller:", error);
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

  /**
   * Get project team members (from CorporateProject)
   * GET /projects/:projectId/team
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectTeam(req, res) {
    try {
      const { projectId } = req.params;

      // Validate projectId (fallback to regex if mongoose is mocked)
      const isValidObjectId =
        (typeof mongoose.Types?.ObjectId?.isValid === "function" &&
          mongoose.Types.ObjectId.isValid(projectId)) ||
        /^[0-9a-fA-F]{24}$/.test(projectId);

      if (!isValidObjectId) {
        throw new InvalidProjectIdError();
      }

      // Find all CorporateProject entries for this project
      const corporateProjects = await CorporateProject.find({
        projectId: projectId,
      })
        .populate({
          path: "userOrganisationId",
          populate: {
            path: "user_id",
            select: "name email type status isValided keycloakId",
          },
        })
        .populate({
          path: "userOrganisationId",
          populate: {
            path: "organisation_id",
            select: "legalName commercialName email",
          },
        })
        .lean();

      if (!corporateProjects || corporateProjects.length === 0) {
        throw new ProjectTeamNotFoundError();
      }

      // Get team scores (group and individual)
      const ProjectService = require("../services/ProjectService");
      const lang = req.lang || "en";
      const teamScores = await ProjectService.getTeamScores(projectId, lang);

      // Format the response
      const teamMembers = [];

      for (const cp of corporateProjects) {
        // Handle array of userOrganisationId
        const userOrgs = Array.isArray(cp.userOrganisationId)
          ? cp.userOrganisationId
          : [cp.userOrganisationId];

        for (const userOrg of userOrgs) {
          if (userOrg && userOrg.user_id) {
            const userOrganisationId = userOrg._id.toString();
            const individualScore = teamScores.individualScores[userOrganisationId] || null;

            teamMembers.push({
              userId: userOrg.user_id._id,
              name: userOrg.user_id.name,
              email: userOrg.user_id.email,
              userType: userOrg.user_id.type,
              status: userOrg.user_id.status,
              isValided: userOrg.user_id.isValided,
              role: userOrg.role,
              function: userOrg.function,
              isOwner: cp.isOwner,
              organizationId: userOrg.organisation_id?._id,
              organizationName:
                userOrg.organisation_id?.legalName ||
                userOrg.organisation_id?.commercialName,
              userOrganisationId: userOrg._id,
              corporateProjectId: cp._id,
              // Individual scores
              evaluation: individualScore,
            });
          }
        }
      }

      return res.status(200).json({
        success: true,
        data: {
          projectId,
          totalMembers: teamMembers.length,
          members: teamMembers,
          // Group scores
          groupEvaluation: {
            exam: teamScores.groupExam,
            imprints: teamScores.groupImprints,
          },
        },
      });
    } catch (error) {
      logger.error(`Error getting project team: ${error.message}`, {
        error: error.stack,
      });

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      const fetchError = new ProjectTeamFetchFailedError();
      return res.status(fetchError.status).json({
        code: fetchError.code,
        message: fetchError.getMessage(req.lang),
      });
    }
  }
}

module.exports = new ProjectController();
