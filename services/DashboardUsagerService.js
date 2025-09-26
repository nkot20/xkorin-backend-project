const Project = require("../models/Project");
const ProgramProject = require("../models/ProgramProject");
const Exam = require("../models/Exam");
const Usager = require("../models/Usager");
const User = require("../models/User");
const UserOrganisation = require("../models/UserOrganisation");
const CorporateProject = require("../models/CorporateProject");
const Participant = require("../models/Participant");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const InvalidUsagerIdError = require("../exceptions/usager/InvalidUsagerIdError");
const ProgramService = require("./ProgramService");
const mongoose = require("mongoose");

/**
 * Service class for Dashboard Usager
 * Contains business logic for user dashboard operations
 */
class DashboardUsagerService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  /**
   * Validate a single validation rule against user value
   * @param {Object} rule - Validation rule
   * @param {any} userValue - User's value for the field
   * @returns {boolean} - True if rule passes
   */
  validateRule(rule, userValue) {
    const { type, value, values } = rule;

    switch (type) {
      case "REQUIRED":
        return (
          userValue !== undefined && userValue !== null && userValue !== ""
        );

      case "MIN_VALUE":
        return userValue !== undefined && Number(userValue) >= Number(value);

      case "MAX_VALUE":
        return userValue !== undefined && Number(userValue) <= Number(value);

      case "MIN_LENGTH":
        return (
          userValue !== undefined && String(userValue).length >= Number(value)
        );

      case "MAX_LENGTH":
        return (
          userValue !== undefined && String(userValue).length <= Number(value)
        );

      case "REGEX":
        if (!userValue || !value) return false;
        try {
          const regex = new RegExp(value);
          return regex.test(String(userValue));
        } catch (e) {
          logger.warn(`Invalid regex pattern: ${value}`);
          return false;
        }

      case "MIN_DATE":
        if (!userValue || !value) return false;
        return new Date(userValue) >= new Date(value);

      case "MAX_DATE":
        if (!userValue || !value) return false;
        return new Date(userValue) <= new Date(value);

      case "IN_LIST":
        if (!userValue || !values || !Array.isArray(values)) return false;
        return values.includes(userValue);

      case "NOT_IN_LIST":
        if (!values || !Array.isArray(values)) return true;
        return !values.includes(userValue);

      case "EQUALS":
        return userValue === value;

      case "NOT_EQUALS":
        return userValue !== value;

      case "GREATER_THAN":
        return userValue !== undefined && Number(userValue) > Number(value);

      case "LESS_THAN":
        return userValue !== undefined && Number(userValue) < Number(value);

      case "BETWEEN":
        if (!values || !Array.isArray(values) || values.length !== 2)
          return false;
        const numValue = Number(userValue);
        return numValue >= Number(values[0]) && numValue <= Number(values[1]);

      default:
        logger.warn(`Unknown validation rule type: ${type}`);
        return true; // Unknown rules pass by default
    }
  }

  /**
   * Get user data combined from User and Usager models
   * @param {string} usagerId - Usager ID
   * @returns {Promise<Object>} Combined user data
   */
  async getUserData(usagerId) {
    try {
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        return {};
      }

      let userData = { ...usager.toObject() };

      // Get user data if user_id exists
      if (usager.user_id && usager.user_id.length > 0) {
        const user = await User.findOne({ _id: { $in: usager.user_id } });
        if (user) {
          // Merge user data, usager data takes precedence
          userData = {
            ...user.toObject(),
            ...userData,
          };

          // Remove sensitive fields
          delete userData.password;
          delete userData.salt;
          delete userData.resetToken;
          delete userData.resetTokenExpiration;
          delete userData.validationToken;
          delete userData.validationExpirationToken;
        }
      }

      return userData;
    } catch (error) {
      logger.warn(`Error getting user data for ${usagerId}: ${error.message}`);
      return {};
    }
  }

  /**
   * Check if user is eligible for a program based on criteria
   * @param {string} programId - Program ID
   * @param {Object} userData - User data
   * @returns {Promise<boolean>} True if user is eligible
   */
  async isUserEligibleForProgram(programId, userData) {
    try {
      // Get active eligibility criteria for this program
      const eligibilityCriteria = await CriteriaEligibility.find({
        programId,
        isActive: true,
      }).populate("standardFieldId");

      // If no criteria defined, log and decide based on program policy
      if (!eligibilityCriteria || eligibilityCriteria.length === 0) {
        logger.debug(
          `No eligibility criteria defined for program ${programId} - considering eligible by default`
        );
        return true;
      }

      logger.debug(
        `Checking ${eligibilityCriteria.length} eligibility criteria for program ${programId}`
      );

      // Check each criterion
      for (const criterion of eligibilityCriteria) {
        const standardField = criterion.standardFieldId;
        if (!standardField) continue;

        const fieldName = standardField.name;
        const userValue = userData[fieldName];

        // Check all validation rules for this criterion
        for (const rule of criterion.validationRules || []) {
          const ruleResult = this.validateRule(rule, userValue);
          logger.debug(
            `Rule validation for program ${programId}, field ${fieldName}, rule ${
              rule.type
            }: ${ruleResult ? "PASS" : "FAIL"} (value: ${userValue})`
          );

          if (!ruleResult) {
            // If any rule fails, user is not eligible
            logger.debug(
              `User failed eligibility rule ${rule.type} for field ${fieldName} in program ${programId}`
            );
            return false;
          }
        }
      }

      // All criteria passed
      return true;
    } catch (error) {
      logger.warn(
        `Error checking eligibility for program ${programId}: ${error.message}`
      );
      return false; // In case of error, consider not eligible
    }
  }

  /**
   * Get eligible open programs count for a user
   * Uses CriteriaEligibility validation rules to check eligibility
   * @param {Object} usager - Usager object
   * @returns {Promise<number>} Count of eligible open programs
   */
  async getEligibleOpenProgramsCount(usager) {
    try {
      // Get open programs
      const openPrograms = await ProgramService.getOpenPrograms();
      if (openPrograms.length === 0) {
        return 0;
      }

      // Get user data
      const userData = await this.getUserData(usager._id);
      if (!userData || Object.keys(userData).length === 0) {
        return 0;
      }

      let eligibleCount = 0;

      // Check eligibility for each open program
      logger.debug(
        `Checking eligibility for ${openPrograms.length} open programs`
      );

      for (const program of openPrograms) {
        const isEligible = await this.isUserEligibleForProgram(
          program._id,
          userData
        );
        logger.debug(
          `Program "${program.name}" (${program._id}): ${
            isEligible ? "ELIGIBLE" : "NOT ELIGIBLE"
          }`
        );

        if (isEligible) {
          eligibleCount++;
        }
      }

      logger.debug(
        `Total eligible programs: ${eligibleCount} out of ${openPrograms.length}`
      );
      return eligibleCount;
    } catch (error) {
      logger.warn(`Error calculating eligible open programs: ${error.message}`);
      return 0;
    }
  }

  /**
   * Get dashboard statistics for a user
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats(usagerId) {
    try {
      logger.info(`Getting dashboard stats for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get all projects for this user
      const userProjects = await Project.find({ usagerId });
      const totalProjects = userProjects.length;
      const projectIds = userProjects.map((p) => p._id);

      // Get evaluated projects (projects with exams)
      let evaluatedProjects = 0;
      let totalEvaluations = 0;

      if (projectIds.length > 0) {
        // Count projects that have at least one exam
        const projectsWithExams = await Exam.distinct("projectId", {
          projectId: { $in: projectIds },
        });
        evaluatedProjects = projectsWithExams.length;

        // Count total evaluations (total exams for user projects)
        totalEvaluations = await Exam.countDocuments({
          projectId: { $in: projectIds },
        });
      }

      // Get applications statistics (ProgramProject relationships)
      let totalApplications = 0;
      let acceptedApplications = 0;
      let rejectedApplications = 0;
      let pendingApplications = 0;

      if (projectIds.length > 0) {
        try {
          const applications = await ProgramProject.find({
            projectId: { $in: projectIds },
          }).populate({
            path: "programId",
            model: "program",
          });

          totalApplications = applications.length;

          // Count applications by status (based on program status or custom logic)
          for (const app of applications) {
            if (app.programId) {
              // You can customize this logic based on your business rules
              // For now, using program status as application status
              const programStatus = app.programId.status;

              if (programStatus === "active" || programStatus === "open") {
                acceptedApplications++;
              } else if (
                programStatus === "closed" ||
                programStatus === "cancelled"
              ) {
                rejectedApplications++;
              } else {
                pendingApplications++;
              }
            } else {
              pendingApplications++;
            }
          }
        } catch (error) {
          logger.warn(`Error fetching applications: ${error.message}`);
          // Continue with zero values if populate fails
        }
      }

      // Get open programs count (total and eligible for this user)
      let totalOpenPrograms = 0;
      let eligibleOpenPrograms = 0;
      try {
        const openPrograms = await ProgramService.getOpenPrograms();
        totalOpenPrograms = openPrograms.length;

        // Get count of programs where user is eligible
        eligibleOpenPrograms = await this.getEligibleOpenProgramsCount(usager);
      } catch (error) {
        logger.warn(`Error fetching open programs: ${error.message}`);
        // Continue with zero if service fails
      }

      const dashboardStats = {
        myProjects: {
          total: totalProjects,
          evaluated: evaluatedProjects,
          totalEvaluations: totalEvaluations,
        },
        myApplications: {
          total: totalApplications,
          accepted: acceptedApplications,
          rejected: rejectedApplications,
          pending: pendingApplications,
        },
        openPrograms: {
          total: totalOpenPrograms,
          eligible: eligibleOpenPrograms,
        },
      };

      logger.info(
        `Dashboard stats retrieved successfully for user: ${usagerId}`
      );
      return dashboardStats;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting dashboard stats: ${error.message}`);
      throw new CustomError("DASHBOARD_STATS_FAILED", 500, {
        en: "Failed to retrieve dashboard statistics",
        fr: "Échec de la récupération des statistiques du tableau de bord",
      });
    }
  }

  /**
   * Get detailed projects for a user
   * @param {string} usagerId - User ID
   * @returns {Promise<Array>} Detailed projects list
   */
  async getUserProjectsDetailed(usagerId) {
    try {
      logger.info(`Getting detailed projects for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get user projects with populated activity sector
      const projects = await Project.find({ usagerId })
        .populate("activitySector", "ACTIVITY_SECTOR")
        .sort({ createdAt: -1 });

      const detailedProjects = [];

      for (const project of projects) {
        // Get latest exam for this project
        const latestExam = await Exam.findOne({ projectId: project._id }).sort({
          createdAt: -1,
        });

        // Get applications for this project
        let applications = [];
        try {
          applications = await ProgramProject.find({
            projectId: project._id,
          }).populate({
            path: "programId",
            model: "program",
            select: "name acronym status",
          });
        } catch (error) {
          logger.warn(
            `Error fetching applications for project ${project._id}: ${error.message}`
          );
        }

        const projectDetails = {
          _id: project._id,
          title: project.title,
          description: project.description,
          activitySector: project.activitySector
            ? project.activitySector.ACTIVITY_SECTOR
            : null,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
          evaluation: latestExam
            ? {
                _id: latestExam._id,
                status: latestExam.status,
                score: latestExam.score || 0,
                completionRate: latestExam.completionRate || 0,
                createdAt: latestExam.createdAt,
              }
            : null,
          applications: applications.map((app) => ({
            _id: app._id,
            program: app.programId
              ? {
                  _id: app.programId._id,
                  name: app.programId.name,
                  acronym: app.programId.acronym,
                  status: app.programId.status,
                }
              : null,
            createdAt: app.createdAt,
          })),
        };

        detailedProjects.push(projectDetails);
      }

      logger.info(
        `Retrieved ${detailedProjects.length} detailed projects for user: ${usagerId}`
      );
      return detailedProjects;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting detailed projects: ${error.message}`);
      throw new CustomError("PROJECTS_DETAILED_FAILED", 500, {
        en: "Failed to retrieve detailed projects",
        fr: "Échec de la récupération des projets détaillés",
      });
    }
  }

  /**
   * Get detailed applications for a user
   * @param {string} usagerId - User ID
   * @returns {Promise<Array>} Detailed applications list
   */
  async getUserApplicationsDetailed(usagerId) {
    try {
      logger.info(`Getting detailed applications for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get user projects
      const userProjects = await Project.find({ usagerId }).select("_id title");
      const projectIds = userProjects.map((p) => p._id);

      if (projectIds.length === 0) {
        return [];
      }

      // Get applications with populated data
      let applications = [];
      try {
        applications = await ProgramProject.find({
          projectId: { $in: projectIds },
        })
          .populate({
            path: "programId",
            model: "program",
            select:
              "name acronym status amount endDate logoProgram description",
          })
          .populate("projectId", "title description")
          .sort({ createdAt: -1 });
      } catch (error) {
        logger.warn(`Error fetching detailed applications: ${error.message}`);
        // Return empty array if populate fails
      }

      const detailedApplications = applications.map((app) => ({
        _id: app._id,
        project: {
          _id: app.projectId._id,
          title: app.projectId.title,
          description: app.projectId.description,
        },
        program: app.programId
          ? {
              _id: app.programId._id,
              name: app.programId.name,
              acronym: app.programId.acronym,
              status: app.programId.status,
              amount: app.programId.amount,
              endDate: app.programId.endDate,
              logoProgram: app.programId.logoProgram,
              description: app.programId.description,
            }
          : null,
        initialIndex: app.initialIndex,
        auditedIndex: app.auditedIndex,
        lastIndex: app.lastIndex,
        phases_status: app.phases_status || [],
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
      }));

      logger.info(
        `Retrieved ${detailedApplications.length} detailed applications for user: ${usagerId}`
      );
      return detailedApplications;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting detailed applications: ${error.message}`);
      throw new CustomError("APPLICATIONS_DETAILED_FAILED", 500, {
        en: "Failed to retrieve detailed applications",
        fr: "Échec de la récupération des candidatures détaillées",
      });
    }
  }

  /**
   * Calculate eligibility percentage for a program using same logic as CandidaterService
   * @param {Object} criteria - Eligibility criteria
   * @param {Object} userData - User data
   * @returns {number} Eligibility percentage
   */
  calculateEligibilityPercentage(criteria, userData) {
    try {
      // Group criteria by target (same as CandidaterService)
      const groups = this.groupCriteriaByTarget(criteria);
      let maxPercentage = 0;

      // Calculate percentage for each group
      Object.keys(groups).forEach((groupKey) => {
        const groupCriteria = groups[groupKey];
        if (groupCriteria.length === 0) return;

        let totalWeight = 0;
        let passedWeight = 0;

        groupCriteria.forEach((criterion) => {
          const fieldName = criterion.standardFieldId.name;
          const fieldValue = userData[fieldName];
          const weight = this.getFieldWeight(criterion);

          totalWeight += weight;

          // Check if all validation rules pass
          let criterionPassed = true;
          criterion.validationRules.forEach((rule) => {
            const ruleResult = this.validateRule(rule, fieldValue);
            if (!ruleResult) {
              criterionPassed = false;
            }
          });

          if (criterionPassed) {
            passedWeight += weight;
          }
        });

        const groupPercentage =
          totalWeight > 0 ? Math.round((passedWeight / totalWeight) * 100) : 0;
        maxPercentage = Math.max(maxPercentage, groupPercentage);
      });

      return maxPercentage;
    } catch (error) {
      logger.warn(`Error calculating eligibility percentage: ${error.message}`);
      return 0;
    }
  }

  /**
   * Group criteria by target (same as CandidaterService)
   * @param {Array} criteria - Eligibility criteria
   * @returns {Object} Grouped criteria
   */
  groupCriteriaByTarget(criteria) {
    const groups = {};
    criteria.forEach((criterion) => {
      const target = criterion.target || "default";
      if (!groups[target]) {
        groups[target] = [];
      }
      groups[target].push(criterion);
    });
    return groups;
  }

  /**
   * Get field weight (same as CandidaterService)
   * @param {Object} criterion - Criterion object
   * @returns {number} Weight value
   */
  getFieldWeight(criterion) {
    return criterion.weight || 1;
  }

  /**
   * Get programs that user has applied to (candidated)
   * @param {string} usagerId - User ID
   * @returns {Promise<Array>} List of programs the user has applied to
   */
  async getUserAppliedPrograms(usagerId) {
    try {
      logger.info(`Getting applied programs for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get user projects
      const userProjects = await Project.find({ usagerId }).select("_id");
      const projectIds = userProjects.map((p) => p._id);

      if (projectIds.length === 0) {
        return [];
      }

      // Get applications with program details only
      let applications = [];
      try {
        applications = await ProgramProject.find({
          projectId: { $in: projectIds },
        })
          .populate({
            path: "programId",
            model: "program",
            select:
              "name acronym status amount endDate logoProgram description",
          })
          .sort({ createdAt: -1 });
      } catch (error) {
        logger.warn(`Error fetching applied programs: ${error.message}`);
        return [];
      }

      // Extract unique programs (in case user applied multiple times to same program)
      const uniquePrograms = new Map();

      for (const app of applications) {
        if (
          app.programId &&
          !uniquePrograms.has(app.programId._id.toString())
        ) {
          // Get current phase for this program
          let currentPhase = null;
          try {
            const PhaseProgram = require("../models/PhaseProgram");
            const currentPhaseData = await PhaseProgram.findOne({
              programId: app.programId._id,
              status: "Current Phase",
            }).populate("phaseId", "name");

            if (currentPhaseData && currentPhaseData.phaseId) {
              currentPhase = {
                _id: currentPhaseData.phaseId._id,
                name: currentPhaseData.phaseId.name,
                status: currentPhaseData.status,
                startDate: currentPhaseData.startDate,
                endDate: currentPhaseData.endDate,
              };
            }
          } catch (error) {
            logger.warn(
              `Error fetching current phase for program ${app.programId._id}: ${error.message}`
            );
          }

          uniquePrograms.set(app.programId._id.toString(), {
            _id: app.programId._id,
            name: app.programId.name,
            acronym: app.programId.acronym,
            status: app.programId.status,
            amount: app.programId.amount,
            endDate: app.programId.endDate,
            logoProgram: app.programId.logoProgram,
            description: app.programId.description,
            appliedAt: app.createdAt,
            currentPhase: currentPhase,
          });
        }
      }

      const appliedPrograms = Array.from(uniquePrograms.values());

      logger.info(
        `Retrieved ${appliedPrograms.length} applied programs for user: ${usagerId}`
      );
      return appliedPrograms;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting applied programs: ${error.message}`);
      throw new CustomError("APPLIED_PROGRAMS_FAILED", 500, {
        en: "Failed to retrieve applied programs",
        fr: "Échec de la récupération des programmes candidatés",
      });
    }
  }

  /**
   * Get projects per phase statistics for a user compared to all users
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Statistics showing user projects vs all projects per phase
   */
  async getProjectsPerPhaseStats(usagerId) {
    try {
      logger.info(`Getting projects per phase stats for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get user projects
      const userProjects = await Project.find({ usagerId }).select("_id");
      const userProjectIds = userProjects.map((p) => p._id);

      // Get all phases from all programs
      const PhaseProgram = require("../models/PhaseProgram");
      const allPhases = await PhaseProgram.find({})
        .populate("phaseId", "name number")
        .sort({ order: 1 });

      // Create phase mapping
      const phaseMap = new Map();
      allPhases.forEach((phaseProgram) => {
        if (phaseProgram.phaseId) {
          const phaseId = phaseProgram.phaseId._id.toString();
          if (!phaseMap.has(phaseId)) {
            phaseMap.set(phaseId, {
              _id: phaseProgram.phaseId._id,
              name: phaseProgram.phaseId.name,
              number: phaseProgram.phaseId.number || 0,
            });
          }
        }
      });

      // Get all ProgramProject relationships
      const ProgramProject = require("../models/ProgramProject");

      // Get user's program projects
      const userProgramProjects =
        userProjectIds.length > 0
          ? await ProgramProject.find({
              projectId: { $in: userProjectIds },
            }).select("projectId phases_status")
          : [];

      // Get all program projects for comparison
      const allProgramProjects = await ProgramProject.find({}).select(
        "projectId phases_status"
      );

      // Initialize phase statistics
      const phaseStats = [];
      const sortedPhases = Array.from(phaseMap.values()).sort(
        (a, b) => (a.number || 0) - (b.number || 0)
      );

      for (const phase of sortedPhases) {
        const phaseId = phase._id.toString();

        // Count unique user projects in this phase (only in progress or completed)
        const userProjectsInPhaseSet = new Set();
        userProgramProjects.forEach((programProject) => {
          if (
            programProject.phases_status &&
            Array.isArray(programProject.phases_status) &&
            programProject.projectId
          ) {
            const hasPhase = programProject.phases_status.some(
              (phaseStatus) =>
                phaseStatus.phaseId &&
                phaseStatus.phaseId.toString() === phaseId &&
                ["in progress", "completed"].includes(phaseStatus.status)
            );
            if (hasPhase) {
              userProjectsInPhaseSet.add(programProject.projectId.toString());
            }
          }
        });

        // Count unique all projects in this phase (only in progress or completed)
        const allProjectsInPhaseSet = new Set();
        allProgramProjects.forEach((programProject) => {
          if (
            programProject.phases_status &&
            Array.isArray(programProject.phases_status) &&
            programProject.projectId
          ) {
            const hasPhase = programProject.phases_status.some(
              (phaseStatus) =>
                phaseStatus.phaseId &&
                phaseStatus.phaseId.toString() === phaseId &&
                ["in progress", "completed"].includes(phaseStatus.status)
            );
            if (hasPhase) {
              allProjectsInPhaseSet.add(programProject.projectId.toString());
            }
          }
        });

        phaseStats.push({
          phase: {
            _id: phase._id,
            name: phase.name,
            number: phase.number,
          },
          userProjects: userProjectsInPhaseSet.size,
          allProjects: allProjectsInPhaseSet.size,
        });
      }

      logger.info(`Retrieved projects per phase stats for user: ${usagerId}`);
      return {
        userId: usagerId,
        phases: phaseStats,
        summary: {
          totalPhases: phaseStats.length,
          userTotalProjects: userProgramProjects.length,
          allTotalProjects: allProgramProjects.length,
        },
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting projects per phase stats: ${error.message}`);
      throw new CustomError("PROJECTS_PER_PHASE_STATS_FAILED", 500, {
        en: "Failed to retrieve projects per phase statistics",
        fr: "Échec de la récupération des statistiques des projets par phase",
      });
    }
  }

  /**
   * Debug method to show exactly which projects are in which phases
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Debug information about user projects and phases
   */
  async debugProjectsPerPhase(usagerId) {
    try {
      logger.info(`Debugging projects per phase for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        throw new UsagerNotFoundError();
      }

      // Get user projects
      const userProjects = await Project.find({ usagerId }).select("_id title");
      const userProjectIds = userProjects.map((p) => p._id);

      // Get user's program projects with full details
      const ProgramProject = require("../models/ProgramProject");
      const Program = require("../models/Program");
      const userProgramProjects =
        userProjectIds.length > 0
          ? await ProgramProject.find({
              projectId: { $in: userProjectIds },
            })
              .populate("projectId", "title")
              .populate({
                path: "programId",
                model: Program,
                select: "name",
              })
          : [];

      // Get all phases
      const PhaseProgram = require("../models/PhaseProgram");
      const Phase = require("../models/Phase");
      const allPhases = await PhaseProgram.find({})
        .populate({
          path: "phaseId",
          model: Phase,
          select: "name number",
        })
        .sort({ order: 1 });

      const phaseMap = new Map();
      allPhases.forEach((phaseProgram) => {
        if (phaseProgram.phaseId) {
          const phaseId = phaseProgram.phaseId._id.toString();
          if (!phaseMap.has(phaseId)) {
            phaseMap.set(phaseId, {
              _id: phaseProgram.phaseId._id,
              name: phaseProgram.phaseId.name,
              number: phaseProgram.phaseId.number || 0,
            });
          }
        }
      });

      // Debug output
      const debug = {
        user: { id: usagerId },
        userProjects: userProjects.map((p) => ({
          id: p._id.toString(),
          title: p.title,
        })),
        userProgramProjects: userProgramProjects.map((pp) => ({
          id: pp._id.toString(),
          project: {
            id: pp.projectId._id.toString(),
            title: pp.projectId.title,
          },
          program: pp.programId
            ? {
                id: pp.programId._id.toString(),
                name: pp.programId.name,
              }
            : null,
          phases_status: pp.phases_status || [],
        })),
        phases: Array.from(phaseMap.values()),
        phaseBreakdown: {},
      };

      // For each phase, show which projects are in it
      for (const phase of Array.from(phaseMap.values())) {
        const phaseId = phase._id.toString();
        const projectsInPhase = [];

        userProgramProjects.forEach((programProject) => {
          if (
            programProject.phases_status &&
            Array.isArray(programProject.phases_status) &&
            programProject.projectId
          ) {
            const phaseStatus = programProject.phases_status.find(
              (ps) => ps.phaseId && ps.phaseId.toString() === phaseId
            );

            if (phaseStatus) {
              projectsInPhase.push({
                projectId: programProject.projectId._id.toString(),
                projectTitle: programProject.projectId.title,
                status: phaseStatus.status,
                isCountedInStats: [
                  "pending",
                  "in progress",
                  "completed",
                ].includes(phaseStatus.status),
              });
            }
          }
        });

        debug.phaseBreakdown[phase.name] = {
          phaseId: phaseId,
          totalProjectsFound: projectsInPhase.length,
          projectsCountedInStats: projectsInPhase.filter(
            (p) => p.isCountedInStats
          ).length,
          projectDetails: projectsInPhase,
        };
      }

      return debug;
    } catch (error) {
      logger.error(`Error debugging projects per phase: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get detailed eligible open programs for a user with eligibility percentage
   * @param {string} usagerId - User ID
   * @returns {Promise<Array>} Detailed eligible open programs list with eligibility percentage
   */
  async getUserEligibleOpenPrograms(usagerId) {
    try {
      logger.info(`Getting eligible open programs for user: ${usagerId}`);

      // Validate usagerId format
      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid usager ID format: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Check if usager exists
      const usager = await Usager.findById(usagerId);
      if (!usager) {
        logger.warn(`Usager not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get open programs
      const openPrograms = await ProgramService.getOpenPrograms();
      if (openPrograms.length === 0) {
        return [];
      }

      // Get user data
      const userData = await this.getUserData(usagerId);
      if (!userData || Object.keys(userData).length === 0) {
        return [];
      }

      const eligiblePrograms = [];

      // Check eligibility for each open program
      for (const program of openPrograms) {
        // Get eligibility criteria details for this program
        const eligibilityCriteria = await CriteriaEligibility.find({
          programId: program._id,
          isActive: true,
        }).populate("standardFieldId");

        if (eligibilityCriteria.length === 0) {
          // No criteria = eligible by default with 100%
          eligiblePrograms.push({
            _id: program._id,
            name: program.name,
            acronym: program.acronym,
            description: program.description,
            amount: program.amount,
            endDate: program.endDate,
            logoProgram: program.logoProgram,
            status: program.status,
            eligibilityPercentage: 100,
            isEligible: true,
            eligibilityCriteria: [],
          });
        } else {
          // Calculate eligibility percentage
          const eligibilityPercentage = this.calculateEligibilityPercentage(
            eligibilityCriteria,
            userData
          );

          // Only include if eligible (percentage > 0)
          if (eligibilityPercentage > 0) {
            const criteriaDetails = eligibilityCriteria.map((criterion) => {
              const standardField = criterion.standardFieldId;
              const fieldName = standardField ? standardField.name : "unknown";
              const userValue = userData[fieldName];

              return {
                fieldName,
                fieldType: standardField ? standardField.type : "unknown",
                userValue,
                rules: criterion.validationRules || [],
                weight: criterion.weight || 1,
                target: criterion.target || "default",
              };
            });

            eligiblePrograms.push({
              _id: program._id,
              name: program.name,
              acronym: program.acronym,
              description: program.description,
              amount: program.amount,
              endDate: program.endDate,
              logoProgram: program.logoProgram,
              status: program.status,
              eligibilityPercentage,
              isEligible: eligibilityPercentage === 100,
              eligibilityCriteria: criteriaDetails,
            });
          }
        }
      }

      logger.info(
        `Retrieved ${eligiblePrograms.length} eligible open programs for user: ${usagerId}`
      );
      return eligiblePrograms;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting eligible open programs: ${error.message}`);
      throw new CustomError("ELIGIBLE_PROGRAMS_FAILED", 500, {
        en: "Failed to retrieve eligible open programs",
        fr: "Échec de la récupération des programmes ouverts éligibles",
      });
    }
  }

  /**
   * Get financial and material resource needs for a user
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} User resource needs
   */
  async getUserResourceNeeds(usagerId) {
    try {
      logger.info(`Getting resource needs for user: ${usagerId}`);

      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid user ID format: ${usagerId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if user exists
      const user = await Usager.findById(usagerId);
      if (!user) {
        logger.warn(`User not found with ID: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get all projects for this user
      const userProjects = await Project.find({ usagerId });
      if (userProjects.length === 0) {
        return {
          financialNeeds: {
            requests: 0,
            totalAmount: 0,
            certified: 0, // For the moment 0, will be implemented later
            vsAveragePercentage: 0,
          },
          materialNeeds: {
            requests: 0,
            totalItems: 0,
            certified: 0, // For the moment 0, will be implemented later
            vsAveragePercentage: 0,
          },
        };
      }

      const projectIds = userProjects.map((p) => p._id);

      // Get all program projects for these projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      });

      if (programProjects.length === 0) {
        return {
          financialNeeds: {
            requests: 0,
            totalAmount: 0,
            certified: 0,
            vsAveragePercentage: 0,
          },
          materialNeeds: {
            requests: 0,
            totalItems: 0,
            certified: 0,
            vsAveragePercentage: 0,
          },
        };
      }

      const programProjectIds = programProjects.map((pp) => pp._id);

      // Get all resources for these program projects
      const Resources = require("../models/Resources");
      const resources = await Resources.find({
        programProjectId: { $in: programProjectIds },
      });

      let financialRequests = 0;
      let totalFinancialAmount = 0;
      let materialRequests = 0;
      let totalMaterialItems = 0;

      // Analyze resources
      for (const resource of resources) {
        if (resource.variables) {
          for (const variable of resource.variables) {
            // Financial resources
            if (
              variable.resourceType === "financial" ||
              variable.resourceType === "both"
            ) {
              // Count financial items
              if (
                variable.financialItems &&
                variable.financialItems.length > 0
              ) {
                financialRequests += variable.financialItems.length;
                for (const item of variable.financialItems) {
                  totalFinancialAmount += item.price || 0;
                }
              }

              // Count financial needs
              if (
                variable.financial_needs &&
                variable.financial_needs.estimated > 0
              ) {
                financialRequests += 1;
                totalFinancialAmount += variable.financial_needs.estimated || 0;
              }
            }

            // Material resources
            if (
              variable.resourceType === "material" ||
              variable.resourceType === "both"
            ) {
              if (variable.materialItems && variable.materialItems.length > 0) {
                materialRequests += variable.materialItems.length;
                totalMaterialItems += variable.materialItems.length;
              }
            }
          }
        }
      }

      // Calculate average comparison (simplified for now)
      // In a real scenario, you would calculate the actual average from all users
      const averageFinancialAmount = 50; // Mock average
      const averageMaterialItems = 25; // Mock average

      const financialVsAverage =
        averageFinancialAmount > 0
          ? Math.round(
              ((totalFinancialAmount - averageFinancialAmount) /
                averageFinancialAmount) *
                100
            )
          : 0;

      const materialVsAverage =
        averageMaterialItems > 0
          ? Math.round(
              ((totalMaterialItems - averageMaterialItems) /
                averageMaterialItems) *
                100
            )
          : 0;

      const result = {
        financialNeeds: {
          requests: financialRequests,
          totalAmount: totalFinancialAmount,
          certified: 0, //implement when the certified data will be available
          vsAveragePercentage: financialVsAverage,
        },
        materialNeeds: {
          requests: materialRequests,
          totalItems: totalMaterialItems,
          certified: 0, //implement when the certified data will be available
          vsAveragePercentage: materialVsAverage,
        },
      };

      logger.info(`Resource needs retrieved for user: ${usagerId}`);
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting user resource needs: ${error.message}`);
      throw new CustomError("USER_RESOURCE_NEEDS_FAILED", 500, {
        en: "Failed to retrieve user resource needs",
        fr: "Échec de la récupération des besoins en ressources de l'utilisateur",
      });
    }
  }

  /**
   * Get the last inclusive confidence index for a user with project and program details
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Last confidence index data
   */
  async getLastConfidenceIndex(usagerId) {
    try {
      logger.info(`Getting last confidence index for user: ${usagerId}`);

      if (!usagerId || !this.isValidObjectId(usagerId)) {
        logger.warn(`Invalid user ID format: ${usagerId}`);
        throw new InvalidUsagerIdError();
      }

      const defaultResponse = {
        score: 0,
        maxScore: 6080,
        project: null,
        program: null,
        vsAveragePercentage: 0,
        hasData: false,
        scoreSource: null,
        lastUpdated: null,
      };

      // Try to interpret identifier as a User ID first
      let user = await User.findById(usagerId).lean();
      let usager = null;

      if (!user) {
        // Fallback: treat identifier as legacy usagerId
        usager = await Usager.findById(usagerId).lean();
        if (!usager) {
          logger.warn(`User not found with ID: ${usagerId}`);
          throw new UsagerNotFoundError();
        }

        if (usager.user_id && usager.user_id.length > 0) {
          user = await User.findById(usager.user_id[0]).lean();
        }
      } else {
        // If user found directly, try to resolve related legacy usager (if any)
        usager = await Usager.findOne({ user_id: user._id }).lean();
      }

      // Resolve projects linked to the user via UserOrganisation -> CorporateProject
      let projectIdSet = new Set();

      if (user) {
        const userOrganisations = await UserOrganisation.find({
          user_id: user._id,
        })
          .select("_id")
          .lean();

        if (userOrganisations.length > 0) {
          const userOrganisationIds = userOrganisations.map((uo) => uo._id);

          const corporateLinks = await CorporateProject.find({
            userOrganisationId: { $in: userOrganisationIds },
          })
            .select("projectId userOrganisationId")
            .lean();

          for (const link of corporateLinks) {
            const linkProjects = Array.isArray(link.projectId)
              ? link.projectId
              : link.projectId
              ? [link.projectId]
              : [];

            linkProjects
              .filter(Boolean)
              .forEach((projId) => projectIdSet.add(projId.toString()));
          }
        }
      }

      // Legacy fallback: projects directly referencing usagerId (older schema)
      if (projectIdSet.size === 0 && usager) {
        const legacyProjects = await Project.collection
          .find({ usagerId: usager._id })
          .project({ _id: 1 })
          .toArray();

        legacyProjects.forEach((project) =>
          projectIdSet.add(project._id.toString())
        );
      }

      if (projectIdSet.size === 0) {
        return { ...defaultResponse };
      }

      const projectIds = Array.from(projectIdSet).map(
        (id) => new mongoose.Types.ObjectId(id)
      );

      // Get all program projects for these projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      })
        .populate("projectId", "title description")
        .populate("programId", "name acronym description")
        .sort({ updatedAt: -1 })
        .lean();

      if (programProjects.length === 0) {
        return { ...defaultResponse };
      }

      let bestScore = 0;
      let bestProgramProject = null;
      let scoreSource = null;

      // Find the highest score from lastIndex, auditedIndex, or initialIndex
      for (const pp of programProjects) {
        let currentScore = 0;
        let currentSource = null;

        if (pp.lastIndex && pp.lastIndex.score) {
          currentScore = pp.lastIndex.score;
          currentSource = "lastIndex";
        } else if (pp.auditedIndex && pp.auditedIndex.score) {
          currentScore = pp.auditedIndex.score;
          currentSource = "auditedIndex";
        } else if (pp.initialIndex && pp.initialIndex.score) {
          currentScore = pp.initialIndex.score;
          currentSource = "initialIndex";
        } else {
          // If no score in ProgramProject, check if there's an exam with a score
          const projectRef =
            pp.projectId && pp.projectId._id ? pp.projectId._id : pp.projectId;
          const exams = await Exam.find({
            projectId: projectRef,
            score: { $exists: true, $ne: null },
          })
            .sort({ createdAt: -1 })
            .limit(1);

          if (exams.length > 0) {
            currentScore = exams[0].score;
            currentSource = "exam";
          }
        }

        if (currentScore > bestScore) {
          bestScore = currentScore;
          bestProgramProject = pp;
          scoreSource = currentSource;
        }
      }

      // If no score found anywhere
      if (!bestProgramProject) {
        return { ...defaultResponse };
      }

      // Calculate average comparison (simplified for now)
      // In a real scenario, you would calculate the actual average from all users
      const averageScore = 4000; // Mock average confidence index
      const vsAveragePercentage =
        averageScore > 0
          ? Math.round(
              ((bestScore - averageScore) / averageScore) * 100 * 100
            ) / 100
          : 0;

      const result = {
        score: Math.round(bestScore),
        maxScore: 6080,
        project: bestProgramProject.projectId
          ? {
              id:
                bestProgramProject.projectId._id ||
                bestProgramProject.projectId,
              title: bestProgramProject.projectId.title || null,
              description: bestProgramProject.projectId.description || null,
            }
          : null,
        program: bestProgramProject.programId
          ? {
              id:
                bestProgramProject.programId._id ||
                bestProgramProject.programId,
              name: bestProgramProject.programId.name || null,
              acronym: bestProgramProject.programId.acronym || null,
              description: bestProgramProject.programId.description || null,
            }
          : null,
        vsAveragePercentage: vsAveragePercentage,
        hasData: true,
        scoreSource: scoreSource,
        lastUpdated: bestProgramProject.updatedAt || null,
      };

      logger.info(
        `Last confidence index retrieved for user: ${usagerId}, score: ${bestScore}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting last confidence index: ${error.message}`);
      throw new CustomError("LAST_CONFIDENCE_INDEX_FAILED", 500, {
        en: "Failed to retrieve last confidence index",
        fr: "Échec de la récupération du dernier indice de confiance",
      });
    }
  }
}

module.exports = new DashboardUsagerService();
