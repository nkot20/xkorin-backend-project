const Project = require("../models/Project");
const Program = require("../models/Program");
const ProgramProject = require("../models/ProgramProject");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const Step = require("../models/Step");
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
const { ProgramStatus, ParticipantStatus } = require("../utils/enum");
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats(userOrganisationId) {
    try {
      logger.info(`Getting dashboard stats for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: [userOrganisationId] }
      }).populate('projectId');

      // Extract all project IDs from CorporateProject (projectId is an array)
      const allProjectIds = [];
      corporateProjects.forEach(cp => {
        if (cp.projectId && Array.isArray(cp.projectId)) {
          // Add all projects from this CorporateProject
          cp.projectId.forEach(project => {
            if (project && project._id) {
              allProjectIds.push(project._id.toString());
            }
          });
        }
      });

      // Remove duplicates (a project could be in multiple CorporateProjects)
      const uniqueProjectIds = [...new Set(allProjectIds)];
      const totalProjects = uniqueProjectIds.length;
      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Get evaluated projects (projects with exams)
      let evaluatedProjects = 0;
      let totalEvaluations = 0;

      if (corporateProjectIds.length > 0) {
        // Get CorporateProjects that have at least one exam (excluding "todo" status)
        const corporateProjectIdsWithExams = await Exam.distinct("corporateProjectId", {
          corporateProjectId: { $in: corporateProjectIds },
          status: { $ne: "todo" },
        });

        // Count the total number of Projects in these CorporateProjects
        const corporateProjectsWithExams = corporateProjects.filter(cp =>
          corporateProjectIdsWithExams.some(examCpId =>
            examCpId.toString() === cp._id.toString()
          )
        );

        // Count projects in these evaluated CorporateProjects
        corporateProjectsWithExams.forEach(cp => {
          if (cp.projectId && Array.isArray(cp.projectId)) {
            evaluatedProjects += cp.projectId.length;
          }
        });

        // Count total evaluations (total exams for user's corporate projects, excluding "completed" status)
        totalEvaluations = await Exam.countDocuments({
          corporateProjectId: { $in: corporateProjectIds },
          status: { $ne: "completed" },
        });
      }

      // Get applications statistics from Participant model (based on user email)
      let totalApplications = 0;
      let acceptedApplications = 0;
      let rejectedApplications = 0;
      let pendingApplications = 0;

      try {
        // Get user email to find their participant records
        const userEmail = userOrganisation.user_id.email;

        if (userEmail) {
          // Find all participant records for this user
          const participants = await Participant.find({
            email: userEmail,
          });

          totalApplications = participants.length;

          // Count applications by participant status
          for (const participant of participants) {
            const status = participant.status;

            if (status === ParticipantStatus.APPROVED || status === ParticipantStatus.REGISTERED || status === ParticipantStatus.COMPLETED || status === ParticipantStatus.PRESELECTED) {
              acceptedApplications++;
            } else if (status === ParticipantStatus.REJECTED) {
              rejectedApplications++;
            } else {
              // pending, invited, or any other status
              pendingApplications++;
            }
          }
        }
      } catch (error) {
        logger.warn(`Error fetching participant applications: ${error.message}`);
        // Continue with zero values if query fails
      }

      // Get open programs count (total and eligible for this user)
      let totalOpenPrograms = 0;
      let eligibleOpenPrograms = 0;
      try {
        const openPrograms = await ProgramService.getOpenPrograms();
        totalOpenPrograms = openPrograms.length;

        // Get count of programs where user is eligible (using User model)
        eligibleOpenPrograms = await this.getEligibleOpenProgramsCount({ _id: userOrganisation.user_id._id });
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
        `Dashboard stats retrieved successfully for userOrganisation: ${userOrganisationId}`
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} Detailed projects list
   */
  async getUserProjectsDetailed(userOrganisationId) {
    try {
      logger.info(`Getting detailed projects for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model
      const corporateProjects = await CorporateProject.find({ 
        userOrganisationId: { $in: [userOrganisationId] }
      }).populate({
        path: 'projectId',
        populate: {
          path: 'activitySector',
          select: 'ACTIVITY_SECTOR'
        }
      });
      
      const projects = corporateProjects
        .filter(cp => cp.projectId)
        .map(cp => cp.projectId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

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
        `Retrieved ${detailedProjects.length} detailed projects for userOrganisation: ${userOrganisationId}`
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} Detailed applications list
   */
  async getUserApplicationsDetailed(userOrganisationId) {
    try {
      logger.info(`Getting detailed applications for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model
      const corporateProjects = await CorporateProject.find({ 
        userOrganisationId: { $in: [userOrganisationId] }
      }).populate('projectId', '_id title');
      
      const userProjects = corporateProjects
        .filter(cp => cp.projectId)
        .map(cp => cp.projectId);
      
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
        createdAt: app.createdAt,
        updatedAt: app.updatedAt,
      }));

      logger.info(
        `Retrieved ${detailedApplications.length} detailed applications for userOrganisation: ${userOrganisationId}`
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} List of programs the user has applied to
   */
  async getUserAppliedPrograms(userOrganisationId) {
    try {
      logger.info(`Getting applied programs for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model  
      const corporateProjects = await CorporateProject.find({ 
        userOrganisationId: { $in: [userOrganisationId] }
      });
      
      if (corporateProjects.length === 0) {
        return [];
      }

      // Extract all project IDs from CorporateProject (handling arrays)
      const projectIds = [];
      corporateProjects.forEach(cp => {
        if (Array.isArray(cp.projectId)) {
          projectIds.push(...cp.projectId);
        } else if (cp.projectId) {
          projectIds.push(cp.projectId);
        }
      });

      if (projectIds.length === 0) {
        return [];
      }

      // Get applications (ProgramProject) for these projects with program details
      let applications = [];
      try {
        applications = await ProgramProject.find({
          projectId: { $in: projectIds },
        })
          .populate({
            path: "programId",
            model: "Program",
            match: { status: { $in: [ProgramStatus.OPEN, ProgramStatus.IN_PROGRESS] } },
            select: "name acronym status amount endDate logoProgram description",
          })
          .populate({
            path: "projectId",
            model: "Project",
            select: "title"
          })
          .sort({ createdAt: -1 });
      } catch (error) {
        logger.warn(`Error fetching applied programs: ${error.message}`);
        return [];
      }

      // Filter out applications where programId is null (didn't match status filter)
      applications = applications.filter(app => app.programId != null);

      // Extract unique programs (in case user applied multiple times to same program)
      const uniquePrograms = new Map();

      for (const app of applications) {
        if (
          app.programId &&
          !uniquePrograms.has(app.programId._id.toString())
        ) {
          // Get current step for this project
          let currentStep = null;
          try {
            // ProgramProjectStep already imported at top of file
            const currentStepData = await ProgramProjectStep.findOne({
              programProjectId: app._id,
              status: { $in: ["pending_action", "pending_review"] }
            }).populate({
              path: "stepId",
              select: "name number phaseId",
              populate: {
                path: "phaseId",
                select: "name"
              }
            });

            if (currentStepData && currentStepData.stepId) {
              currentStep = {
                _id: currentStepData.stepId._id,
                name: currentStepData.stepId.name,
                number: currentStepData.stepId.number,
                status: currentStepData.status,
                phase: currentStepData.stepId.phaseId ? {
                  _id: currentStepData.stepId.phaseId._id,
                  name: currentStepData.stepId.phaseId.name
                } : null,
                completedAt: currentStepData.completedAt,
                updatedAt: currentStepData.updatedAt
              };
            }
          } catch (error) {
            logger.warn(
              `Error fetching current step for program project ${app._id}: ${error.message}`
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
            currentStep: currentStep,
          });
        }
      }

      const appliedPrograms = Array.from(uniquePrograms.values());

      logger.info(
        `Retrieved ${appliedPrograms.length} applied programs for userOrganisation: ${userOrganisationId}`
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Statistics showing user projects vs all projects per phase
   */
  async getProjectsPerPhaseStats(userOrganisationId) {
    try {
      logger.info(`Getting projects per phase stats for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: [userOrganisationId] }
      }).populate('projectId', '_id');

      // Extract all projectIds from the arrays (since projectId is an array in CorporateProject)
      const userProjectIds = [];
      corporateProjects.forEach(cp => {
        if (cp.projectId && Array.isArray(cp.projectId)) {
          cp.projectId.forEach(project => {
            if (project && project._id) {
              userProjectIds.push(project._id);
            }
          });
        }
      });

      logger.info(`Found ${corporateProjects.length} CorporateProjects for userOrganisation ${userOrganisationId}`);
      logger.info(`User has ${userProjectIds.length} projects: ${JSON.stringify(userProjectIds)}`);

      // Get all steps from all program project steps
      // ProgramProjectStep and Step already imported at top of file
      
      const allSteps = await Step.find({})
        .populate("phaseId", "name number")
        .sort({ number: 1 });

      // Create step mapping grouped by phase
      const phaseMap = new Map();
      allSteps.forEach((step) => {
        if (step.phaseId) {
          const phaseId = step.phaseId._id.toString();
          if (!phaseMap.has(phaseId)) {
            phaseMap.set(phaseId, {
              _id: step.phaseId._id,
              name: step.phaseId.name,
              number: step.phaseId.number || 0,
              steps: []
            });
          }
          phaseMap.get(phaseId).steps.push({
            _id: step._id,
            name: step.name,
            number: step.number || 0
          });
        }
      });

      // Get all ProgramProject relationships
      // ProgramProject already imported at top of file

      // Get user's program projects
      const userProgramProjects =
        userProjectIds.length > 0
          ? await ProgramProject.find({
              projectId: { $in: userProjectIds },
            }).select("_id projectId")
          : [];

      logger.info(`Found ${userProgramProjects.length} ProgramProjects for user's projects`);
      logger.info(`User ProgramProject IDs: ${JSON.stringify(userProgramProjects.map(pp => pp._id))}`);

      // Get all program projects for comparison
      const allProgramProjects = await ProgramProject.find({}).select(
        "_id projectId"
      );

      const userProgramProjectIds = userProgramProjects.map(pp => pp._id);
      const allProgramProjectIds = allProgramProjects.map(pp => pp._id);

      // Get user's program project steps (include all statuses including 'locked')
      const userProjectSteps = userProgramProjectIds.length > 0
        ? await ProgramProjectStep.find({
            programProjectId: { $in: userProgramProjectIds }
          }).populate("stepId", "_id name number phaseId")
        : [];

      logger.info(`Found ${userProjectSteps.length} ProgramProjectSteps for user's program projects`);
      if (userProjectSteps.length > 0) {
        logger.info(`First user step: ${JSON.stringify({
          programProjectId: userProjectSteps[0].programProjectId,
          stepId: userProjectSteps[0].stepId?._id,
          phaseId: userProjectSteps[0].stepId?.phaseId,
          status: userProjectSteps[0].status
        })}`);
      }

      // Get all program project steps for comparison
      const allProjectSteps = await ProgramProjectStep.find({
        programProjectId: { $in: allProgramProjectIds }
      }).populate("stepId", "_id name number phaseId");

      // Initialize phase statistics
      const phaseStats = [];
      const sortedPhases = Array.from(phaseMap.values()).sort(
        (a, b) => (a.number || 0) - (b.number || 0)
      );

      for (const phase of sortedPhases) {
        const phaseId = phase._id.toString();

        // Count unique user projects CURRENTLY in this phase (not just having steps in this phase)
        const userProjectsInPhaseSet = new Set();

        // Group user project steps by programProjectId to find the current step for each project
        const userStepsByProgramProject = new Map();
        userProjectSteps.forEach((projectStep) => {
          const ppId = projectStep.programProjectId.toString();
          if (!userStepsByProgramProject.has(ppId)) {
            userStepsByProgramProject.set(ppId, []);
          }
          userStepsByProgramProject.get(ppId).push(projectStep);
        });

        // For each program project, find the current step (active/in-progress)
        userStepsByProgramProject.forEach((steps, programProjectId) => {
          // Find the current step (status: pending_action, pending_review, or in_progress)
          const currentStep = steps.find(s =>
            s.status === 'pending_action' ||
            s.status === 'pending_review' ||
            s.status === 'in_progress'
          );

          // If current step belongs to this phase, count this project
          if (currentStep &&
              currentStep.stepId &&
              currentStep.stepId.phaseId &&
              currentStep.stepId.phaseId.toString() === phaseId) {
            const programProject = userProgramProjects.find(pp =>
              pp._id.toString() === programProjectId
            );
            if (programProject && programProject.projectId) {
              userProjectsInPhaseSet.add(programProject.projectId.toString());
            }
          }
        });

        // Count unique all projects CURRENTLY in this phase
        const allProjectsInPhaseSet = new Set();

        // Group all project steps by programProjectId
        const allStepsByProgramProject = new Map();
        allProjectSteps.forEach((projectStep) => {
          const ppId = projectStep.programProjectId.toString();
          if (!allStepsByProgramProject.has(ppId)) {
            allStepsByProgramProject.set(ppId, []);
          }
          allStepsByProgramProject.get(ppId).push(projectStep);
        });

        // For each program project, find the current step
        allStepsByProgramProject.forEach((steps, programProjectId) => {
          const currentStep = steps.find(s =>
            s.status === 'pending_action' ||
            s.status === 'pending_review' ||
            s.status === 'in_progress'
          );

          if (currentStep &&
              currentStep.stepId &&
              currentStep.stepId.phaseId &&
              currentStep.stepId.phaseId.toString() === phaseId) {
            const programProject = allProgramProjects.find(pp =>
              pp._id.toString() === programProjectId
            );
            if (programProject && programProject.projectId) {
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

      logger.info(`Retrieved projects per phase stats for userOrganisation: ${userOrganisationId}`);
      return {
        userOrganisationId: userOrganisationId,
        phases: phaseStats,
        summary: {
          totalPhases: phaseStats.length,
          userTotalProjectSteps: userProjectSteps.length,
          allTotalProjectSteps: allProjectSteps.length,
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
      // ProgramProject already imported at top of file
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

      // Get user's program project steps
      // ProgramProjectStep and Step already imported at top of file
      
      const userProgramProjectIds = userProgramProjects.map(pp => pp._id);
      const userProjectSteps = userProgramProjectIds.length > 0
        ? await ProgramProjectStep.find({
            programProjectId: { $in: userProgramProjectIds }
          }).populate({
            path: "stepId",
            populate: {
              path: "phaseId",
              select: "name number"
            }
          })
        : [];

      // Get all phases from steps
      const allSteps = await Step.find({})
        .populate("phaseId", "name number")
        .sort({ number: 1 });

      const phaseMap = new Map();
      allSteps.forEach((step) => {
        if (step.phaseId) {
          const phaseId = step.phaseId._id.toString();
          if (!phaseMap.has(phaseId)) {
            phaseMap.set(phaseId, {
              _id: step.phaseId._id,
              name: step.phaseId.name,
              number: step.phaseId.number || 0,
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
        })),
        userProjectSteps: userProjectSteps.map((ps) => ({
          id: ps._id.toString(),
          programProjectId: ps.programProjectId.toString(),
          status: ps.status,
          step: ps.stepId ? {
            id: ps.stepId._id.toString(),
            name: ps.stepId.name,
            phase: ps.stepId.phaseId ? {
              id: ps.stepId.phaseId._id.toString(),
              name: ps.stepId.phaseId.name
            } : null
          } : null,
          completedAt: ps.completedAt,
          updatedAt: ps.updatedAt
        })),
        phases: Array.from(phaseMap.values()),
        phaseBreakdown: {},
      };

      // For each phase, show which projects are in it through their steps
      for (const phase of Array.from(phaseMap.values())) {
        const phaseId = phase._id.toString();
        const projectsInPhase = [];

        userProjectSteps.forEach((projectStep) => {
          if (
            projectStep.stepId &&
            projectStep.stepId.phaseId &&
            projectStep.stepId.phaseId._id.toString() === phaseId
          ) {
            // Find the corresponding program project to get project details
            const programProject = userProgramProjects.find(pp => 
              pp._id.toString() === projectStep.programProjectId.toString()
            );

            if (programProject && programProject.projectId) {
              projectsInPhase.push({
                projectId: programProject.projectId._id.toString(),
                projectTitle: programProject.projectId.title,
                stepName: projectStep.stepId.name,
                stepStatus: projectStep.status,
                isCountedInStats: [
                  "pending_action",
                  "pending_review",
                  "completed",
                ].includes(projectStep.status),
                completedAt: projectStep.completedAt,
                updatedAt: projectStep.updatedAt
              });
            }
          }
        });

        debug.phaseBreakdown[phase.name] = {
          phaseId: phaseId,
          totalStepsFound: projectsInPhase.length,
          stepsCountedInStats: projectsInPhase.filter(
            (p) => p.isCountedInStats
          ).length,
          stepDetails: projectsInPhase,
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} Detailed eligible open programs list with eligibility percentage
   */
  async getUserEligibleOpenPrograms(userOrganisationId) {
    try {
      logger.info(`Getting eligible open programs for userOrganisation: ${userOrganisationId}`);

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get open programs
      const openPrograms = await ProgramService.getOpenPrograms();
      if (openPrograms.length === 0) {
        return [];
      }

      // Get user data from the User model
      const userData = userOrganisation.user_id.toObject();
      // Remove sensitive fields
      delete userData.password;
      delete userData.salt;
      delete userData.resetToken;
      delete userData.resetTokenExpiration;
      delete userData.validationToken;
      delete userData.validationExpirationToken;
      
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
        `Retrieved ${eligiblePrograms.length} eligible open programs for userOrganisation: ${userOrganisationId}`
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} User resource needs
   */
  async getUserResourceNeeds(userOrganisationId) {
    try {
      logger.info(`Getting resource needs for userOrganisation: ${userOrganisationId}`);

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
        throw new InvalidUsagerIdError();
      }

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get projects through CorporateProject model
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: [userOrganisationId] }
      }).populate('projectId');

      // Extract all projectIds from the arrays (since projectId is an array in CorporateProject)
      const projectIds = [];
      corporateProjects.forEach(cp => {
        if (cp.projectId && Array.isArray(cp.projectId)) {
          cp.projectId.forEach(project => {
            if (project && project._id) {
              projectIds.push(project._id);
            }
          });
        }
      });

      if (projectIds.length === 0) {
        return {
          financialNeeds: {
            requests: 0,
            totalAmount: 0,
            currency: "USD", // Default currency
            certified: 0, // For the moment 0, will be implemented later
            vsAveragePercentage: -100, // 100% below average since no resources
          },
          materialNeeds: {
            requests: 0,
            totalItems: 0,
            certified: 0, // For the moment 0, will be implemented later
            vsAveragePercentage: -100, // 100% below average since no resources
          },
        };
      }

      // Get all program projects for these projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      });

      if (programProjects.length === 0) {
        return {
          financialNeeds: {
            requests: 0,
            totalAmount: 0,
            currency: "USD", // Default currency
            certified: 0,
            vsAveragePercentage: -100, // 100% below average since no resources
          },
          materialNeeds: {
            requests: 0,
            totalItems: 0,
            certified: 0,
            vsAveragePercentage: -100, // 100% below average since no resources
          },
        };
      }

      const programProjectIds = programProjects.map((pp) => pp._id);

      // Get all resources for these program projects
      const Resources = require("../models/Resources");
      const Currency = require("../models/Currency");
      const resources = await Resources.find({
        programProjectId: { $in: programProjectIds },
      });

      let financialRequests = 0;
      let totalFinancialAmount = 0;
      let materialRequests = 0;
      let totalMaterialItems = 0;
      let currency = "USD"; // Default currency
      let currencyId = null; // Store the first currency ID we find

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
                  // Capture currency ID from first financial item if available
                  if (item.currency && !currencyId) {
                    currencyId = item.currency;
                  }
                }
              }

              // Count financial needs
              if (
                variable.financial_needs &&
                variable.financial_needs.estimated > 0
              ) {
                financialRequests += 1;
                totalFinancialAmount += variable.financial_needs.estimated || 0;
                // Capture currency ID from financial needs if available
                if (variable.financial_needs.currency && !currencyId) {
                  currencyId = variable.financial_needs.currency;
                }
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

      // Get currency isoCode from Currency model if we have a currencyId
      if (currencyId) {
        try {
          const currencyDoc = await Currency.findById(currencyId);
          if (currencyDoc && currencyDoc.isoCode) {
            currency = currencyDoc.isoCode;
          }
        } catch (error) {
          logger.warn(`Error fetching currency with ID ${currencyId}: ${error.message}`);
          // Keep default currency if lookup fails
        }
      }

      // Calculate average comparison (simplified for now)
      // In a real scenario, you would calculate the actual average from all users
      const averageFinancialAmount = 50000; // Mock average in same currency
      const averageMaterialItems = 25; // Mock average

      // Calculate percentage difference (positive if above average, negative if below)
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
          currency: currency,
          certified: 0, //implement when the certified data will be available
          vsAveragePercentage: financialVsAverage, // Positive if above average, negative if below
        },
        materialNeeds: {
          requests: materialRequests,
          totalItems: totalMaterialItems,
          certified: 0, //implement when the certified data will be available
          vsAveragePercentage: materialVsAverage, // Positive if above average, negative if below
        },
      };

      logger.info(`Resource needs retrieved for userOrganisation: ${userOrganisationId}`);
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
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Last confidence index data
   */
  async getLastConfidenceIndex(userOrganisationId) {
    try {
      logger.info(`Getting last confidence index for userOrganisation: ${userOrganisationId}`);

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(`Invalid userOrganisation ID format: ${userOrganisationId}`);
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

      // Check if userOrganisation exists and user is type 'company'
      const userOrganisation = await UserOrganisation.findById(userOrganisationId).populate('user_id');
      if (!userOrganisation) {
        logger.warn(`UserOrganisation not found with ID: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      logger.info(`UserOrganisation found: ${userOrganisation._id}, User type: ${userOrganisation.user_id?.type}`);

      // Verify user type is 'company'
      if (!userOrganisation.user_id || userOrganisation.user_id.type !== 'company') {
        logger.warn(`User is not of type 'company' for userOrganisation: ${userOrganisationId}`);
        throw new UsagerNotFoundError();
      }

      // Get all CorporateProjects for this userOrganisation
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: [userOrganisationId] }
      });

      logger.info(`Found ${corporateProjects.length} corporate projects for userOrganisation: ${userOrganisationId}`);

      if (corporateProjects.length === 0) {
        logger.info(`No corporate projects found, returning default response`);
        return { ...defaultResponse };
      }

      // Extract all corporateProject IDs
      const corporateProjectIds = corporateProjects.map(cp => cp._id);
      logger.info(`Corporate project IDs: ${corporateProjectIds.map(id => id.toString())}`);

      // Find the most recent exam across all corporate projects
      const latestExam = await Exam.findOne({
        corporateProjectId: { $in: corporateProjectIds }
      })
        .sort({ createdAt: -1 })
        .lean();

      if (!latestExam) {
        logger.info(`No exam found for these corporate projects, returning default response`);
        return { ...defaultResponse };
      }

      logger.info(`Latest exam found: ${latestExam._id}, corporateProjectId: ${latestExam.corporateProjectId}, createdAt: ${latestExam.createdAt}`);

      // Get the CorporateProject for this exam to extract projectIds
      const corporateProject = await CorporateProject.findById(latestExam.corporateProjectId).lean();

      if (!corporateProject || !corporateProject.projectId || corporateProject.projectId.length === 0) {
        logger.warn(`No valid projectId found in CorporateProject ${latestExam.corporateProjectId}`);
        return { ...defaultResponse };
      }

      // Get the first projectId (since it's an array)
      const projectId = Array.isArray(corporateProject.projectId)
        ? corporateProject.projectId[0]
        : corporateProject.projectId;

      logger.info(`Project ID from corporate project: ${projectId}`);

      // Check if this project exists in ProgramProject
      const programProject = await ProgramProject.findOne({
        projectId: projectId
      })
        .populate("projectId", "title description")
        .populate("programId", "name acronym description")
        .lean();

      let score = 0;
      let scoreSource = null;
      let projectData = null;
      let programData = null;
      let lastUpdated = latestExam.createdAt;

      if (programProject) {
        // Project is in a program - use lastIndex or initialIndex
        logger.info(`Project is in a program: ${programProject.programId?.name}`);
        logger.info(`  - lastIndex: ${JSON.stringify(programProject.lastIndex)}`);
        logger.info(`  - initialIndex: ${JSON.stringify(programProject.initialIndex)}`);

        if (programProject.lastIndex && programProject.lastIndex.score) {
          score = programProject.lastIndex.score;
          scoreSource = "lastIndex";
          logger.info(`  - Using lastIndex score: ${score}`);
        } else if (programProject.initialIndex && programProject.initialIndex.score) {
          score = programProject.initialIndex.score;
          scoreSource = "initialIndex";
          logger.info(`  - Using initialIndex score: ${score}`);
        } else {
          logger.info(`  - No score found in ProgramProject indexes`);
        }

        // Get project and program data
        projectData = programProject.projectId ? {
          id: programProject.projectId._id || programProject.projectId,
          title: programProject.projectId.title || null,
          description: programProject.projectId.description || null,
        } : null;

        programData = programProject.programId ? {
          id: programProject.programId._id || programProject.programId,
          name: programProject.programId.name || null,
          acronym: programProject.programId.acronym || null,
          description: programProject.programId.description || null,
        } : null;

        lastUpdated = programProject.updatedAt || latestExam.createdAt;
      } else {
        // Project is not in a program - use exam score directly
        logger.info(`Project is NOT in a program, using exam score`);
        score = latestExam.score || 0;
        scoreSource = "exam";
        logger.info(`  - Using exam score: ${score}`);

        // Get project data
        const Project = require("../models/Project");
        const project = await Project.findById(projectId).select("title description").lean();

        if (project) {
          projectData = {
            id: project._id,
            title: project.title || null,
            description: project.description || null,
          };
        }
      }

      // If no score found, return default
      if (!score) {
        logger.info(`No score found, returning default response`);
        return { ...defaultResponse };
      }

      // Calculate average comparison (simplified for now)
      // In a real scenario, you would calculate the actual average from all users
      const averageScore = 4000; // Mock average confidence index
      const vsAveragePercentage =
        averageScore > 0
          ? Math.round(
              ((score - averageScore) / averageScore) * 100 * 100
            ) / 100
          : 0;

      const result = {
        score: Math.round(score),
        maxScore: 6080,
        project: projectData,
        program: programData,
        vsAveragePercentage: vsAveragePercentage,
        hasData: true,
        scoreSource: scoreSource,
        lastUpdated: lastUpdated,
      };

      logger.info(
        `Last confidence index retrieved for userOrganisation: ${userOrganisationId}, score: ${score}, source: ${scoreSource}`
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
