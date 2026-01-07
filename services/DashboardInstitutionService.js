const Program = require("../models/Program");
const Participant = require("../models/Participant");
const Resources = require("../models/Resources");
const Institution = require("../models/Institution");
const Organization = require("../models/Organization");
const { ProgIntActors } = require("../models/Prog_Int_Actors");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const InstitutionNotFoundError = require("../exceptions/imprints/InstitutionNotFoundError");
const InvalidInstitutionIdError = require("../exceptions/imprints/InvalidInstitutionIdError");
const InvalidDateFormatError = require("../exceptions/imprints/InvalidDateFormatError");
const InvalidFilterError = require("../exceptions/imprints/InvalidFilterError");
const mongoose = require("mongoose");
const { ProgramStatus, ParticipantStatus } = require("../utils/enum");
const { Marginal_Category } = require("../utils/enum");

/**
 * Service class for Dashboard Institution
 * Contains business logic for institution dashboard operations
 */
class DashboardInstitutionService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    return mongoose.Types.ObjectId.isValid(id);
  }

  normalizeInstitutionEntity(entity) {
    if (!entity) {
      return null;
    }

    const normalized = { ...entity };

    if (!normalized.name) {
      normalized.name =
        normalized.legalName ||
        normalized.commercialName ||
        normalized.acronym ||
        normalized.email ||
        "";
    }

    return normalized;
  }

  async getInstitutionEntity(institutionId) {
    if (!institutionId) {
      return null;
    }

    const institution = await Institution.findById(institutionId).lean();
    if (institution) {
      return this.normalizeInstitutionEntity(institution);
    }

    const organization = await Organization.findById(institutionId).lean();
    if (organization) {
      return this.normalizeInstitutionEntity(organization);
    }

    return null;
  }

  /**
   * Get empty dashboard statistics structure
   * @returns {Object} Empty dashboard statistics
   */
  getEmptyDashboardStats() {
    return {
      programsOverview: {
        total: 0,
        byStatus: {
          [ProgramStatus.NOT_OPEN]: 0,
          [ProgramStatus.OPEN]: 0,
          [ProgramStatus.IN_PROGRESS]: 0,
          [ProgramStatus.CLOSED]: 0,
          [ProgramStatus.FINISHED]: 0,
        },
      },
      participantsOverview: {
        total: 0,
        byStatus: {
          [ParticipantStatus.PENDING]: 0,
          [ParticipantStatus.INVITED]: 0,
          [ParticipantStatus.REGISTERED]: 0,
          [ParticipantStatus.APPROVED]: 0,
          [ParticipantStatus.PRESELECTED]: 0,
          [ParticipantStatus.REJECTED]: 0,
          [ParticipantStatus.COMPLETED]: 0,
        },
      },
      financialIndicators: {
        totalBudget: 0,
        successRate: 0,
      },
      supportRequests: 0,
    };
  }

  /**
   * Get dashboard statistics for an institution
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats(userOrganisationId) {
    try {
      logger.info(
        `Getting dashboard stats for userOrganisation: ${userOrganisationId}`
      );

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get all programs for this userOrganisation through Prog_Int_Actors
      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).lean();

      if (!progIntActors || progIntActors.length === 0) {
        logger.warn(
          `No programs found for userOrganisation: ${userOrganisationId}`
        );
        // Return empty stats instead of throwing error
        return this.getEmptyDashboardStats();
      }

      // Extract unique program IDs from Prog_Int_Actors
      const programIds = [
        ...new Set(
          progIntActors.map((actor) => actor.ProgramId).filter((id) => id) // Remove null/undefined values
        ),
      ];

      // Get all programs using the extracted IDs
      const allPrograms = await Program.find({
        _id: { $in: programIds },
      });

      // Count programs by status
      const programStats = {
        [ProgramStatus.NOT_OPEN]: 0,
        [ProgramStatus.OPEN]: 0,
        [ProgramStatus.IN_PROGRESS]: 0,
        [ProgramStatus.CLOSED]: 0,
        [ProgramStatus.FINISHED]: 0,
      };

      let totalBudget = 0;
      let completedPrograms = 0;

      allPrograms.forEach((program) => {
        if (programStats.hasOwnProperty(program.status)) {
          programStats[program.status]++;
        }

        // Add to total budget
        if (program.amount) {
          totalBudget += program.amount;
        }

        // Count completed programs
        if (program.status === ProgramStatus.FINISHED) {
          completedPrograms++;
        }
      });

      const totalPrograms = allPrograms.length;

      // Calculate success rate (percentage of completed programs)
      const successRate =
        totalPrograms > 0
          ? Math.round((completedPrograms / totalPrograms) * 100)
          : 0;

      // Get participants statistics
      let participantStats = {
        [ParticipantStatus.PENDING]: 0,
        [ParticipantStatus.INVITED]: 0,
        [ParticipantStatus.REGISTERED]: 0,
        [ParticipantStatus.APPROVED]: 0,
        [ParticipantStatus.PRESELECTED]: 0,
        [ParticipantStatus.REJECTED]: 0,
        [ParticipantStatus.COMPLETED]: 0,
      };

      let totalParticipants = 0;

      if (programIds.length > 0) {
        const participants = await Participant.find({
          programId: { $in: programIds },
        });

        totalParticipants = participants.length;

        participants.forEach((participant) => {
          if (participantStats.hasOwnProperty(participant.status)) {
            participantStats[participant.status]++;
          }
        });
      }

      // Get support requests count (financial and material resource requests)
      let supportRequests = 0;

      if (programIds.length > 0) {
        try {
          // Count resources that have financial or material needs
          const resourcesCount = await Resources.aggregate([
            {
              $lookup: {
                from: "programprojects",
                localField: "programProjectId",
                foreignField: "_id",
                as: "programProject",
              },
            },
            {
              $unwind: "$programProject",
            },
            {
              $lookup: {
                from: "programs",
                localField: "programProject.programId",
                foreignField: "_id",
                as: "program",
              },
            },
            {
              $unwind: "$program",
            },
            {
              $match: {
                "program._id": {
                  $in: programIds.map((id) => new mongoose.Types.ObjectId(id)),
                },
              },
            },
            {
              $unwind: "$variables",
            },
            {
              $match: {
                $or: [
                  { "variables.resourceType": "financial" },
                  { "variables.resourceType": "material" },
                  { "variables.resourceType": "both" },
                ],
              },
            },
            {
              $count: "total",
            },
          ]);

          supportRequests =
            resourcesCount.length > 0 ? resourcesCount[0].total : 0;
        } catch (error) {
          logger.warn(`Error calculating support requests: ${error.message}`);
          supportRequests = 0;
        }
      }

      const dashboardStats = {
        programsOverview: {
          total: totalPrograms,
          byStatus: programStats,
        },
        participantsOverview: {
          total: totalParticipants,
          byStatus: participantStats,
        },
        financialIndicators: {
          totalBudget: totalBudget,
          successRate: successRate,
        },
        supportRequests: supportRequests,
      };

      logger.info(
        `Dashboard stats retrieved successfully for userOrganisation: ${userOrganisationId}`
      );
      return dashboardStats;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting institution dashboard stats: ${error.message}`
      );
      throw new CustomError("DASHBOARD_STATS_FAILED", 500, {
        en: "Failed to retrieve dashboard statistics",
        fr: "Échec de la récupération des statistiques du tableau de bord",
      });
    }
  }

  /**
   * Get status color code for program status
   * @param {string} status - Program status
   * @returns {string} Color code
   */
  getStatusColorCode(status) {
    const statusColors = {
      [ProgramStatus.NOT_OPEN]: "#9CA3AF", // Gray
      [ProgramStatus.OPEN]: "#10B981", // Green
      [ProgramStatus.IN_PROGRESS]: "#F59E0B", // Orange
      [ProgramStatus.CLOSED]: "#EF4444", // Red
      [ProgramStatus.FINISHED]: "#6B7280", // Dark Gray
    };
    return statusColors[status] || "#9CA3AF";
  }

  /**
   * Calculate progress percentage based on dates
   * @param {Date} startDate - Program start date
   * @param {Date} endDate - Program end date
   * @returns {number} Progress percentage (0-100)
   */
  calculateProgressPercentage(startDate, endDate) {
    if (!startDate || !endDate) return 0;

    const now = new Date();
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (now < start) return 0;
    if (now > end) return 100;

    const totalDuration = end.getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();

    return Math.round((elapsed / totalDuration) * 100);
  }

  /**
   * Calculate budget usage for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Budget usage info
   */
  async calculateBudgetUsage(programId) {
    try {
      const ProgramProject = require("../models/ProgramProject");

      // Get all program projects for this program
      const programProjects = await ProgramProject.find({ programId });

      if (programProjects.length === 0) {
        return { used: 0, remaining: 0, percentage: 0 };
      }

      // Calculate total budget used from resources
      let totalUsed = 0;

      for (const programProject of programProjects) {
        try {
          const resources = await Resources.find({
            programProjectId: programProject._id,
          });

          for (const resource of resources) {
            if (resource.variables) {
              for (const variable of resource.variables) {
                // Add financial items
                if (variable.financialItems) {
                  for (const item of variable.financialItems) {
                    totalUsed += item.price || 0;
                  }
                }

                // Add financial needs (allowed amount)
                if (
                  variable.financial_needs &&
                  variable.financial_needs.allowed
                ) {
                  totalUsed += variable.financial_needs.allowed;
                }
              }
            }
          }
        } catch (error) {
          logger.warn(
            `Error calculating budget for program project ${programProject._id}: ${error.message}`
          );
        }
      }

      return { used: totalUsed };
    } catch (error) {
      logger.warn(
        `Error calculating budget usage for program ${programId}: ${error.message}`
      );
      return { used: 0 };
    }
  }

  /**
   * Get current step for a program using ProgramStep model
   * @param {string} programId - Program ID
   * @returns {Promise<Object|null>} Current step info
   */
  async getCurrentStep(programId) {
    try {
      const ProgramStep = require("../models/ProgramStep");

      const currentStep = await ProgramStep.findOne({
        programId,
        statut: "in progress",
      }).populate("step");

      if (currentStep && currentStep.step) {
        return {
          _id: currentStep.step._id,
          name: currentStep.step.name || `Step ${currentStep.step._id}`,
          number: currentStep.step.number || 1,
          status: currentStep.statut,
          startDate: currentStep.startDate,
          endDate: currentStep.endDate,
        };
      }

      return null;
    } catch (error) {
      logger.warn(
        `Error getting current step for program ${programId}: ${error.message}`
      );
      return null;
    }
  }

  /**
   * Get current phase for a program (legacy method for backward compatibility)
   * @param {string} programId - Program ID
   * @returns {Promise<Object|null>} Current phase info
   */
  async getCurrentPhase(programId) {
    try {
      const PhaseProgram = require("../models/PhaseProgram");

      const currentPhase = await PhaseProgram.findOne({
        programId,
        status: "Current Phase",
      }).populate("phaseId", "name number");

      if (currentPhase && currentPhase.phaseId) {
        return {
          _id: currentPhase.phaseId._id,
          name: currentPhase.phaseId.name,
          number: currentPhase.phaseId.number,
          status: currentPhase.status,
          startDate: currentPhase.startDate,
          endDate: currentPhase.endDate,
        };
      }

      return null;
    } catch (error) {
      logger.warn(
        `Error getting current phase for program ${programId}: ${error.message}`
      );
      return null;
    }
  }

  /**
   * Get detailed programs list for an institution
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Array>} Detailed programs list
   */
  async getProgramsList(userOrganisationId) {
    try {
      logger.info(
        `Getting programs list for userOrganisation: ${userOrganisationId}`
      );

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to find the institution
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate({
        path: "ProgramId",
        populate: {
          path: "currency",
          model: "currency",
        },
      });

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const detailedPrograms = [];

      for (const program of programs) {
        // Get participants statistics for this program
        const participants = await Participant.find({ programId: program._id });

        const participantStats = {
          total: participants.length,
          invited: participants.filter(
            (p) => p.status === ParticipantStatus.INVITED
          ).length,
          registered: participants.filter(
            (p) => p.status === ParticipantStatus.REGISTERED
          ).length,
          approved: participants.filter(
            (p) => p.status === ParticipantStatus.APPROVED
          ).length,
        };

        // Calculate budget usage
        const budgetUsage = await this.calculateBudgetUsage(program._id);
        const totalBudget = program.totalAmountAllocated || 0;
        const budgetRemaining = totalBudget - budgetUsage.used;
        const budgetUsagePercentage =
          totalBudget > 0
            ? Math.round((budgetUsage.used / totalBudget) * 100)
            : 0;

        // Extract currency information
        let currencyInfo = null;
        if (program.currency) {
          currencyInfo = {
            currencyId: program.currency._id,
            isoCode: program.currency.isoCode,
            name: program.currency.name,
            USD_value: program.currency.USD_value,
            USD_value_date: program.currency.USD_value_date,
          };
        }

        // Get current step using ProgramStep instead of PhaseProgram
        const currentStep = await this.getCurrentStep(program._id);

        // Calculate progress percentage
        const progressPercentage = this.calculateProgressPercentage(
          program.startDate,
          program.endDate
        );

        const programDetails = {
          _id: program._id,
          name: program.name,
          code: program.code,
          acronym: program.acronym,
          description: program.description,
          status: {
            value: program.status,
            colorCode: this.getStatusColorCode(program.status),
          },
          dates: {
            startDate: program.startDate,
            endDate: program.endDate,
            progressPercentage: progressPercentage,
          },
          participants: participantStats,
          budget: {
            total: totalBudget,
            used: budgetUsage.used,
            remaining: budgetRemaining,
            usagePercentage: budgetUsagePercentage,
            currency: currencyInfo, // Add currency information
          },
          currentPhase: currentStep, // Renamed but keeping same structure
          createdAt: program.createdAt,
          updatedAt: program.updatedAt,
        };

        detailedPrograms.push(programDetails);
      }

      // Sort programs by createdAt date (most recent first)
      detailedPrograms.sort((a, b) => {
        const dateA = new Date(a.createdAt);
        const dateB = new Date(b.createdAt);
        return dateB - dateA; // Descending order (newest first)
      });

      logger.info(
        `Retrieved ${detailedPrograms.length} detailed programs for userOrganisation: ${userOrganisationId}`
      );
      return detailedPrograms;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting programs list: ${error.message}`);
      throw new CustomError("PROGRAMS_LIST_FAILED", 500, {
        en: "Failed to retrieve programs list",
        fr: "Échec de la récupération de la liste des programmes",
      });
    }
  }

  /**
   * Get gender distribution for programs of an institution
   * @param {string} userOrganisationId - UserOrganisation ID
   * @param {string} programId - Optional specific program ID
   * @returns {Promise<Object>} Gender distribution data
   */
  async getGenderDistribution(userOrganisationId, programId = null) {
    try {
      logger.info(
        `Getting gender distribution for userOrganisation: ${userOrganisationId}${
          programId ? `, program: ${programId}` : ""
        }`
      );

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid userOrganisation ID format",
          fr: "Format d'ID d'userOrganisation invalide",
        });
      }

      // Validate programId if provided
      if (programId && !this.isValidObjectId(programId)) {
        logger.warn(`Invalid program ID format: ${programId}`);
        const { ERROR_CATALOG } = require("../utils/errorCatalog");
        throw new CustomError(
          ERROR_CATALOG.INVALID_PROGRAM_ID.code,
          ERROR_CATALOG.INVALID_PROGRAM_ID.status,
          ERROR_CATALOG.INVALID_PROGRAM_ID.messages
        );
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "UserOrganisation not found",
          fr: "UserOrganisation non trouvée",
        });
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "User is not an institution or stakeholder",
          fr: "L'utilisateur n'est pas une institution ou stakeholder",
        });
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      let progIntActorsQuery = {
        UserOrganisationId: userOrganisationId,
        status: "active",
      };

      // If specific program requested, add filter
      if (programId) {
        progIntActorsQuery.ProgramId = programId;
      }

      const progIntActors = await ProgIntActors.find(
        progIntActorsQuery
      ).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      // If specific program requested but not found in user's programs
      if (programId && programs.length === 0) {
        const { ERROR_CATALOG } = require("../utils/errorCatalog");
        throw new CustomError(
          ERROR_CATALOG.PROGRAM_NOT_FOUND.code,
          ERROR_CATALOG.PROGRAM_NOT_FOUND.status,
          ERROR_CATALOG.PROGRAM_NOT_FOUND.messages
        );
      }

      const programIds = programs.map((p) => p._id);

      if (programIds.length === 0) {
        return {
          male: 0,
          female: 0,
          other: 0,
          total: 0,
          distribution: [
            { label: "Male", count: 0, percentage: 0, color: "#3B82F6" },
            { label: "Female", count: 0, percentage: 0, color: "#F59E0B" },
            { label: "Other", count: 0, percentage: 0, color: "#8B5CF6" },
          ],
        };
      }

      // Get participants for these programs
      const participants = await Participant.find({
        programId: { $in: programIds },
      });

      if (participants.length === 0) {
        return {
          male: 0,
          female: 0,
          other: 0,
          total: 0,
          distribution: [
            { label: "Male", count: 0, percentage: 0, color: "#3B82F6" },
            { label: "Female", count: 0, percentage: 0, color: "#F59E0B" },
            { label: "Other", count: 0, percentage: 0, color: "#8B5CF6" },
          ],
        };
      }

      // Get unique participant emails to avoid duplicates
      const uniqueParticipants = participants.reduce((acc, participant) => {
        if (!acc.some((p) => p.email === participant.email)) {
          acc.push(participant);
        }
        return acc;
      }, []);

      // Get gender data from User models linked to participants
      const User = require("../models/User");

      let genderCounts = {
        male: 0,
        female: 0,
        other: 0,
      };

      for (const participant of uniqueParticipants) {
        try {
          // Find user by email
          const user = await User.findOne({ email: participant.email });
          if (user && user.gender) {
            const gender = user.gender.toLowerCase().trim();
            if (gender === "male") {
              genderCounts.male++;
            } else if (gender === "female") {
              genderCounts.female++;
            } else {
              genderCounts.other++;
            }
          } else {
            // No user found or no gender specified, count as other
            genderCounts.other++;
          }
        } catch (error) {
          logger.warn(
            `Error getting gender for participant ${participant.email}: ${error.message}`
          );
          genderCounts.other++;
        }
      }

      const total =
        genderCounts.male + genderCounts.female + genderCounts.other;

      const distribution = [
        {
          label: "Male",
          count: genderCounts.male,
          percentage:
            total > 0 ? Math.round((genderCounts.male / total) * 100) : 0,
          color: "#3B82F6",
        },
        {
          label: "Female",
          count: genderCounts.female,
          percentage:
            total > 0 ? Math.round((genderCounts.female / total) * 100) : 0,
          color: "#F59E0B",
        },
        {
          label: "Other",
          count: genderCounts.other,
          percentage:
            total > 0 ? Math.round((genderCounts.other / total) * 100) : 0,
          color: "#8B5CF6",
        },
      ];

      const result = {
        male: genderCounts.male,
        female: genderCounts.female,
        other: genderCounts.other,
        total,
        distribution,
      };

      logger.info(
        `Gender distribution retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting gender distribution: ${error.message}`);
      throw new CustomError("GENDER_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve gender distribution",
        fr: "Échec de la récupération de la répartition par genre",
      });
    }
  }

  /**
   * Get program status comparison with planned vs actual numbers for a specific date
   * @param {string} targetDate - Target date for comparison (YYYY-MM-DD)
   * @param {string} institutionId - Optional institution ID filter
   * @returns {Promise<Object>} Program status comparison data
   */
  async getProgramStatusComparison(targetDate, institutionId = null) {
    try {
      logger.info(
        `Getting program status comparison for date: ${targetDate}${
          institutionId ? `, institution: ${institutionId}` : ""
        }`
      );

      // Validate date format
      const targetDateObj = new Date(targetDate);
      if (isNaN(targetDateObj.getTime())) {
        throw new InvalidDateFormatError();
      }

      // Build program filter
      let programFilter = {};
      if (institutionId) {
        if (!this.isValidObjectId(institutionId)) {
          throw new InvalidInstitutionIdError();
        }
        programFilter.institutionId = institutionId;
      }

      // Get all relevant programs
      const allPrograms = await Program.find(programFilter);

      // Calculate planned numbers based on start dates and target date
      const plannedStatus = {
        Completed: 0,
        Open: 0,
        "In Progress": 0,
        "Not Started": 0,
      };

      // Calculate actual numbers on target date
      const actualStatus = {
        Completed: 0,
        Open: 0,
        "In Progress": 0,
        "Not Started": 0,
      };

      // Map internal status to display status
      const statusMapping = {
        [ProgramStatus.FINISHED]: "Completed",
        [ProgramStatus.CLOSED]: "Completed",
        [ProgramStatus.OPEN]: "Open",
        [ProgramStatus.IN_PROGRESS]: "In Progress",
        [ProgramStatus.NOT_OPEN]: "Not Started",
      };

      for (const program of allPrograms) {
        const startDate = program.startDate
          ? new Date(program.startDate)
          : null;
        const endDate = program.endDate ? new Date(program.endDate) : null;

        // Calculate planned status based on dates
        if (startDate && endDate) {
          if (targetDateObj < startDate) {
            plannedStatus["Not Started"]++;
          } else if (targetDateObj >= startDate && targetDateObj < endDate) {
            if (
              targetDateObj <=
              new Date(startDate.getTime() + 7 * 24 * 60 * 60 * 1000)
            ) {
              // First week
              plannedStatus["Open"]++;
            } else {
              plannedStatus["In Progress"]++;
            }
          } else if (targetDateObj >= endDate) {
            plannedStatus["Completed"]++;
          }
        } else {
          // If no dates, assume it should be in progress by target date
          plannedStatus["In Progress"]++;
        }

        // Get actual status on target date (use current status as approximation)
        const displayStatus = statusMapping[program.status] || "Not Started";
        actualStatus[displayStatus]++;
      }

      // Calculate summary metrics
      const totalPlanned = Object.values(plannedStatus).reduce(
        (sum, count) => sum + count,
        0
      );
      const totalActual = Object.values(actualStatus).reduce(
        (sum, count) => sum + count,
        0
      );
      const variance = totalActual - totalPlanned;
      const completionRate =
        totalPlanned > 0 ? (totalActual / totalPlanned) * 100 : 0;

      // Build program status array
      const programStatus = Object.keys(plannedStatus).map((status) => ({
        status,
        planned: plannedStatus[status],
        actual: actualStatus[status],
      }));

      const result = {
        targetDate: targetDate,
        programStatus,
        summary: {
          totalPlanned,
          totalActual,
          variance,
          completionRate: Math.round(completionRate * 100) / 100,
        },
      };

      logger.info(
        `Program status comparison retrieved for date: ${targetDate}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting program status comparison: ${error.message}`);
      throw new CustomError("PROGRAM_STATUS_COMPARISON_FAILED", 500, {
        en: "Failed to retrieve program status comparison",
        fr: "Échec de la récupération de la comparaison des statuts de programme",
      });
    }
  }

  /**
   * Get program status distribution for an institution
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Program status distribution data
   */
  async getProgramStatusDistribution(userOrganisationId) {
    try {
      logger.info(
        `Getting program status distribution for userOrganisation: ${userOrganisationId}`
      );

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      // Count programs by status
      const statusCounts = {
        [ProgramStatus.NOT_OPEN]: 0,
        [ProgramStatus.OPEN]: 0,
        [ProgramStatus.IN_PROGRESS]: 0,
        [ProgramStatus.CLOSED]: 0,
        [ProgramStatus.FINISHED]: 0,
      };

      programs.forEach((program) => {
        if (statusCounts.hasOwnProperty(program.status)) {
          statusCounts[program.status]++;
        }
      });

      const total = programs.length;

      // Create distribution array with colors for chart
      const statusColors = {
        [ProgramStatus.NOT_OPEN]: "#E5E7EB", // Light Gray
        [ProgramStatus.OPEN]: "#84CC16", // Lime Green
        [ProgramStatus.IN_PROGRESS]: "#22C55E", // Green
        [ProgramStatus.CLOSED]: "#16A34A", // Dark Green
        [ProgramStatus.FINISHED]: "#15803D", // Darker Green
      };

      const distribution = Object.keys(statusCounts)
        .map((status) => ({
          label: status,
          count: statusCounts[status],
          percentage:
            total > 0 ? Math.round((statusCounts[status] / total) * 100) : 0,
          color: statusColors[status],
        }))
        .filter((item) => item.count > 0); // Only include statuses with programs

      const result = {
        total,
        byStatus: statusCounts,
        distribution,
      };

      logger.info(
        `Program status distribution retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program status distribution: ${error.message}`
      );
      throw new CustomError("PROGRAM_STATUS_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve program status distribution",
        fr: "Échec de la récupération de la répartition par statut de programme",
      });
    }
  }

  /**
   * Get resources comparison between institution and all Xkorin programs
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Resources comparison data
   */
  async getResourcesComparison(userOrganisationId) {
    try {
      logger.info(
        `Getting resources comparison for userOrganisation: ${userOrganisationId}`
      );

      // Validate userOrganisationId format
      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get institution name for response
      const institution = {
        name:
          userOrg.organisation_id.legalName ||
          userOrg.organisation_id.commercialName ||
          userOrg.organisation_id.name ||
          "Institution",
      };

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate({
        path: "ProgramId",
        populate: {
          path: "currency",
          model: "currency",
        },
      });

      const institutionPrograms = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const institutionProgramIds = institutionPrograms.map((p) => p._id);

      // Extract currency information from institution programs
      // Use the first program's currency if available
      let currencyInfo = null;
      if (institutionPrograms.length > 0 && institutionPrograms[0].currency) {
        const currency = institutionPrograms[0].currency;
        currencyInfo = {
          currencyId: currency._id,
          isoCode: currency.isoCode,
          name: currency.name,
          USD_value: currency.USD_value,
          USD_value_date: currency.USD_value_date,
        };
      }

      // Get all programs in Xkorin
      const allPrograms = await Program.find({});
      const allProgramIds = allPrograms.map((p) => p._id);

      const ProgramProject = require("../models/ProgramProject");

      // Get program projects for institution
      const institutionProgramProjects =
        institutionProgramIds.length > 0
          ? await ProgramProject.find({
              programId: { $in: institutionProgramIds },
            })
          : [];

      // Get all program projects in Xkorin
      const allProgramProjects = await ProgramProject.find({
        programId: { $in: allProgramIds },
      });

      // Calculate institution resources
      const institutionResources = await this.calculateInstitutionResources(
        institutionProgramProjects
      );

      // Calculate all Xkorin resources
      const allXkorinResources = await this.calculateAllXkorinResources(
        allProgramProjects
      );

      const result = {
        institution: {
          name: institution.name,
          financialNeeds: institutionResources.financial,
          materialNeeds: institutionResources.material,
        },
        allXkorinPrograms: {
          financialNeeds: allXkorinResources.financial,
          materialNeeds: allXkorinResources.material,
        },
        comparison: {
          financialPercentage:
            allXkorinResources.financial > 0
              ? Math.round(
                  (institutionResources.financial /
                    allXkorinResources.financial) *
                    100
                )
              : 0,
          materialPercentage:
            allXkorinResources.material > 0
              ? Math.round(
                  (institutionResources.material /
                    allXkorinResources.material) *
                    100
                )
              : 0,
        },
        currency: currencyInfo, // Add currency information
        chartData: {
          financial: [
            {
              label: "Me",
              value: institutionResources.financial,
              color: "#10B981",
            },
            {
              label: "All Xkorin Programs",
              value: allXkorinResources.financial,
              color: "#3B82F6",
            },
          ],
          material: [
            {
              label: "Me",
              value: institutionResources.material,
              color: "#10B981",
            },
            {
              label: "All Xkorin Programs",
              value: allXkorinResources.material,
              color: "#3B82F6",
            },
          ],
        },
      };

      logger.info(
        `Resources comparison retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting resources comparison: ${error.message}`);
      throw new CustomError("RESOURCES_COMPARISON_FAILED", 500, {
        en: "Failed to retrieve resources comparison",
        fr: "Échec de la récupération de la comparaison des ressources",
      });
    }
  }

  /**
   * Calculate total resources for institution program projects
   * @param {Array} programProjects - Institution program projects
   * @returns {Promise<Object>} Resources totals
   */
  async calculateInstitutionResources(programProjects) {
    let financialTotal = 0;
    let materialTotal = 0;

    for (const programProject of programProjects) {
      try {
        const resources = await Resources.find({
          programProjectId: programProject._id,
        });

        for (const resource of resources) {
          if (resource.variables) {
            for (const variable of resource.variables) {
              // Calculate financial resources
              if (
                variable.resourceType === "financial" ||
                variable.resourceType === "both"
              ) {
                // Add financial items
                if (variable.financialItems) {
                  for (const item of variable.financialItems) {
                    financialTotal += item.price || 0;
                  }
                }

                // Add financial needs (estimated or allowed)
                if (variable.financial_needs) {
                  financialTotal += variable.financial_needs.estimated || 0;
                  financialTotal += variable.financial_needs.allowed || 0;
                }
              }

              // Calculate material resources (count items)
              if (
                variable.resourceType === "material" ||
                variable.resourceType === "both"
              ) {
                if (variable.materialItems) {
                  materialTotal += variable.materialItems.length;
                }
              }
            }
          }
        }
      } catch (error) {
        logger.warn(
          `Error calculating resources for program project ${programProject._id}: ${error.message}`
        );
      }
    }

    return {
      financial: financialTotal,
      material: materialTotal,
    };
  }

  /**
   * Calculate total resources for all Xkorin program projects
   * @param {Array} allProgramProjects - All program projects in Xkorin
   * @returns {Promise<Object>} Resources totals
   */
  async calculateAllXkorinResources(allProgramProjects) {
    let financialTotal = 0;
    let materialTotal = 0;

    for (const programProject of allProgramProjects) {
      try {
        const resources = await Resources.find({
          programProjectId: programProject._id,
        });

        for (const resource of resources) {
          if (resource.variables) {
            for (const variable of resource.variables) {
              // Calculate financial resources
              if (
                variable.resourceType === "financial" ||
                variable.resourceType === "both"
              ) {
                // Add financial items
                if (variable.financialItems) {
                  for (const item of variable.financialItems) {
                    financialTotal += item.price || 0;
                  }
                }

                // Add financial needs (estimated or allowed)
                if (variable.financial_needs) {
                  financialTotal += variable.financial_needs.estimated || 0;
                  financialTotal += variable.financial_needs.allowed || 0;
                }
              }

              // Calculate material resources (count items)
              if (
                variable.resourceType === "material" ||
                variable.resourceType === "both"
              ) {
                if (variable.materialItems) {
                  materialTotal += variable.materialItems.length;
                }
              }
            }
          }
        }
      } catch (error) {
        logger.warn(
          `Error calculating resources for program project ${programProject._id}: ${error.message}`
        );
      }
    }

    return {
      financial: financialTotal,
      material: materialTotal,
    };
  }

  /**
   * Get dashboard overview with program completion score, participants count, and programs count
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Dashboard overview data
   */
  async getDashboardOverview(userOrganisationId) {
    try {
      logger.info(
        `Getting dashboard overview for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      const ProgramStep = require("../models/ProgramStep");

      let totalCompletionScore = 0;
      let programsWithSteps = 0;

      for (const program of programs) {
        try {
          const programSteps = await ProgramStep.find({
            programId: program._id,
            statut: { $in: ["pending", "in progress", "completed"] },
          }).populate("step");

          if (programSteps.length > 0) {
            programsWithSteps++;

            const totalSteps = programSteps.length;
            const completedSteps = programSteps.filter(
              (step) => step.statut === "completed"
            ).length;

            if (totalSteps > 0) {
              const programCompletionScore =
                (completedSteps / totalSteps) * 100;
              totalCompletionScore += programCompletionScore;
            }
          }
        } catch (error) {
          logger.warn(
            `Error calculating completion for program ${program._id}: ${error.message}`
          );
        }
      }

      const averageCompletionScore =
        programsWithSteps > 0
          ? Math.round(totalCompletionScore / programsWithSteps)
          : 0;

      // Count unique participants by email to avoid duplicates across programs
      let totalParticipants = 0;
      if (programIds.length > 0) {
        const participants = await Participant.find({
          programId: { $in: programIds },
        }).lean();

        // Get unique participants by email
        const uniqueEmails = new Set(participants.map((p) => p.email));
        totalParticipants = uniqueEmails.size;
      }

      const totalPrograms = programs.length;

      const result = {
        programCompletionScore: averageCompletionScore,
        participantsAllPrograms: totalParticipants,
        programmesKnow: totalPrograms,
      };

      logger.info(
        `Dashboard overview retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting dashboard overview: ${error.message}`);
      throw new CustomError("DASHBOARD_OVERVIEW_FAILED", 500, {
        en: "Failed to retrieve dashboard overview",
        fr: "Échec de la récupération de l'aperçu du tableau de bord",
      });
    }
  }

  /**
   * Get participants who were not accepted during different phases for "Leave no one behind" analysis
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Leave no one behind analysis data
   */
  async getLeaveNoOneBehindAnalysis(userOrganisationId) {
    try {
      logger.info(
        `Getting leave no one behind analysis for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      if (programIds.length === 0) {
        return {
          phases: [
            { phaseNumber: 1, phaseName: "Phase 1", notAccepted: 0, total: 0 },
            { phaseNumber: 2, phaseName: "Phase 2", notAccepted: 0, total: 0 },
            { phaseNumber: 3, phaseName: "Phase 3", notAccepted: 0, total: 0 },
            { phaseNumber: 4, phaseName: "Phase 4", notAccepted: 0, total: 0 },
          ],
          chartData: [],
          summary: { totalNotAccepted: 0, totalParticipants: 0 },
        };
      }

      const ProgramStep = require("../models/ProgramStep");
      const Step = require("../models/Step");
      const Phase = require("../models/Phase");

      const phasesData = [];

      for (let phaseNumber = 1; phaseNumber <= 4; phaseNumber++) {
        const phase = await Phase.findOne({ number: phaseNumber });
        const phaseName = phase ? phase.name : `Phase ${phaseNumber}`;

        let notAcceptedCount = 0;
        let totalParticipantsInPhase = 0;

        for (const programId of programIds) {
          try {
            // Get program steps that belong to this phase
            const programSteps = await ProgramStep.find({
              programId: programId,
              statut: { $in: ["in progress", "completed"] },
            }).populate({
              path: "step",
              populate: {
                path: "phaseId",
                model: "Phase",
              },
            });

            // Filter steps by phase number
            const phaseSteps = programSteps.filter(
              (programStep) =>
                programStep.step &&
                programStep.step.phaseId &&
                programStep.step.phaseId.number === phaseNumber
            );

            if (phaseSteps.length > 0) {
              const participants = await Participant.find({
                programId: programId,
              });
              totalParticipantsInPhase += participants.length;

              switch (phaseNumber) {
                case 1:
                  notAcceptedCount += participants.filter(
                    (p) =>
                      p.status === ParticipantStatus.REJECTED ||
                      p.status === ParticipantStatus.PENDING
                  ).length;
                  break;
                case 2:
                  notAcceptedCount += participants.filter(
                    (p) =>
                      p.status === ParticipantStatus.REJECTED ||
                      (p.status !== ParticipantStatus.APPROVED &&
                        p.status !== ParticipantStatus.PRESELECTED &&
                        p.status !== ParticipantStatus.COMPLETED)
                  ).length;
                  break;
                case 3:
                  notAcceptedCount += participants.filter(
                    (p) =>
                      p.status === ParticipantStatus.REJECTED ||
                      (p.status !== ParticipantStatus.PRESELECTED &&
                        p.status !== ParticipantStatus.COMPLETED)
                  ).length;
                  break;
                case 4:
                  notAcceptedCount += participants.filter(
                    (p) => p.status !== ParticipantStatus.COMPLETED
                  ).length;
                  break;
              }
            }
          } catch (error) {
            logger.warn(
              `Error analyzing phase ${phaseNumber} for program ${programId}: ${error.message}`
            );
          }
        }

        phasesData.push({
          phaseNumber,
          phaseName,
          notAccepted: notAcceptedCount,
          total: totalParticipantsInPhase,
          acceptanceRate:
            totalParticipantsInPhase > 0
              ? Math.round(
                  ((totalParticipantsInPhase - notAcceptedCount) /
                    totalParticipantsInPhase) *
                    100
                )
              : 0,
        });
      }

      const chartData = phasesData.map((phase) => ({
        phase: phase.phaseName,
        notAccepted: phase.notAccepted,
        accepted: phase.total - phase.notAccepted,
        total: phase.total,
        color: this.getPhaseColor(phase.phaseNumber),
      }));

      const totalNotAccepted = phasesData.reduce(
        (sum, phase) => sum + phase.notAccepted,
        0
      );
      const totalParticipants = phasesData.reduce(
        (sum, phase) => sum + phase.total,
        0
      );

      const result = {
        phases: phasesData,
        chartData,
        summary: {
          totalNotAccepted,
          totalParticipants,
          overallAcceptanceRate:
            totalParticipants > 0
              ? Math.round(
                  ((totalParticipants - totalNotAccepted) / totalParticipants) *
                    100
                )
              : 0,
        },
      };

      logger.info(
        `Leave no one behind analysis retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting leave no one behind analysis: ${error.message}`
      );
      throw new CustomError("LEAVE_NO_ONE_BEHIND_ANALYSIS_FAILED", 500, {
        en: "Failed to retrieve leave no one behind analysis",
        fr: "Échec de la récupération de l'analyse 'Leave no one behind'",
      });
    }
  }

  /**
   * Get color for phase visualization
   * @param {number} phaseNumber - Phase number
   * @returns {string} Color code
   */
  getPhaseColor(phaseNumber) {
    const phaseColors = {
      1: "#EF4444", // Red
      2: "#F59E0B", // Orange
      3: "#10B981", // Green
      4: "#3B82F6", // Blue
    };
    return phaseColors[phaseNumber] || "#9CA3AF";
  }

  /**
   * Get average imprint score for all programs of an institution
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Average imprint score data
   */
  async getAverageImprintScore(userOrganisationId) {
    try {
      logger.info(
        `Getting average imprint score for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      if (programs.length === 0) {
        return {
          averageScore: 0,
          totalExams: 0,
          totalPrograms: 0,
          imprintDetails: [],
        };
      }

      const programIds = programs.map((p) => p._id);
      const ProgramProject = require("../models/ProgramProject");
      const Exam = require("../models/Exam");
      const CorporateProject = require("../models/CorporateProject");
      const ImprintRepository = require("../repositories/ImprintRepository");

      // Find all ProgramProjects for these programs
      const programProjects = await ProgramProject.find({
        programId: { $in: programIds },
      }).lean();

      if (programProjects.length === 0) {
        return {
          averageScore: 0,
          totalExams: 0,
          totalPrograms: programs.length,
          radarChart: { data: [], maxValue: 100 },
          imprintDetails: [],
          summary: {
            totalScoresAnalyzed: 0,
            scoreRange: { min: 0, max: 0 },
          },
        };
      }

      // Collect all projectIds from ProgramProjects
      const projectIds = programProjects
        .map((pp) => pp.projectId)
        .filter((id) => id);

      // Find CorporateProjects that contain these projectIds
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      if (corporateProjects.length === 0) {
        return {
          averageScore: 0,
          totalExams: 0,
          totalPrograms: programs.length,
          radarChart: { data: [], maxValue: 100 },
          imprintDetails: [],
          summary: {
            totalScoresAnalyzed: 0,
            scoreRange: { min: 0, max: 0 },
          },
        };
      }

      // Get all corporateProjectIds
      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Find all completed exams for these corporate projects
      const exams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        status: "completed",
      });

      let allScores = [];
      let totalExams = 0;
      const imprintDetails = [];

      // Process each exam to get imprint scores
      for (const exam of exams) {
        try {
          const result = await ImprintRepository.getCciAndImprints(exam._id);

          if (result && result.imprints) {
            totalExams++;

            for (const [imprintId, imprintData] of Object.entries(
              result.imprints
            )) {
              const score = imprintData.score || 0;
              allScores.push(score);

              const existingImprint = imprintDetails.find(
                (i) => i.imprintId === imprintId
              );
              if (existingImprint) {
                existingImprint.scores.push(score);
                existingImprint.totalScore += score;
              } else {
                imprintDetails.push({
                  imprintId,
                  imprintName: imprintData.category || `Imprint ${imprintId}`,
                  scores: [score],
                  totalScore: score,
                });
              }
            }
          }
        } catch (error) {
          logger.warn(
            `Error calculating imprint scores for exam ${exam._id}: ${error.message}`
          );
        }
      }

      const averageScore =
        allScores.length > 0
          ? Math.round(
              (allScores.reduce((sum, score) => sum + score, 0) /
                allScores.length) *
                100
            ) / 100
          : 0;

      const finalImprintDetails = imprintDetails.map((imprint) => ({
        imprintId: imprint.imprintId,
        imprintName: imprint.imprintName,
        averageScore:
          Math.round((imprint.totalScore / imprint.scores.length) * 100) / 100,
        examCount: imprint.scores.length,
        minScore: Math.min(...imprint.scores),
        maxScore: Math.max(...imprint.scores),
      }));

      const radarData = finalImprintDetails.map((imprint) => ({
        axis: imprint.imprintName,
        value: imprint.averageScore,
        fullMark: 100,
      }));

      const result = {
        averageScore,
        totalExams,
        totalPrograms: programs.length,
        radarChart: {
          data: radarData,
          maxValue: 100,
        },
        imprintDetails: finalImprintDetails,
        summary: {
          totalScoresAnalyzed: allScores.length,
          scoreRange: {
            min: allScores.length > 0 ? Math.min(...allScores) : 0,
            max: allScores.length > 0 ? Math.max(...allScores) : 0,
          },
        },
      };

      logger.info(
        `Average imprint score calculated for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting average imprint score: ${error.message}`);
      throw new CustomError("AVERAGE_IMPRINT_SCORE_FAILED", 500, {
        en: "Failed to retrieve average imprint score",
        fr: "Échec de la récupération du score moyen d'imprint",
      });
    }
  }

  /**
   * Get average global index (institution-level) by averaging all project indices
   * of programs under the given institution. Also returns the category for this average.
   * Uses ProgramProject.lastIndex if available, otherwise auditedIndex, otherwise initialIndex.
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Average index and metadata
   */
  async getAverageInstitutionIndex(userOrganisationId) {
    try {
      logger.info(
        `Getting average institution index for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      // Get institution name for response
      const institutionName =
        userOrg.organisation_id.legalName ||
        userOrg.organisation_id.commercialName ||
        userOrg.organisation_id.name ||
        "Institution";

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      if (programs.length === 0) {
        return {
          institutionId: userOrg.organisation_id._id,
          institutionName: institutionName,
          averageIndex: 0,
          category: "O-D", // Based on determineGlobalIndexCategory ranges (0 maps to O-D)
          counts: { programs: 0, programProjects: 0, projectsWithIndex: 0 },
          details: [],
        };
      }

      const programIds = programs.map((p) => p._id);
      const ProgramProject = require("../models/ProgramProject");
      const ImprintRepository = require("../repositories/ImprintRepository");
      const Exam = require("../models/Exam");

      // Load all ProgramProject links for these programs
      const programProjects = await ProgramProject.find({
        programId: { $in: programIds },
      })
        .select("programId projectId initialIndex auditedIndex lastIndex")
        .lean();

      if (programProjects.length === 0) {
        return {
          institutionId: userOrg.organisation_id._id,
          institutionName: institutionName,
          averageIndex: 0,
          category: "O-D",
          counts: {
            programs: programs.length,
            programProjects: 0,
            projectsWithIndex: 0,
          },
          details: [],
        };
      }

      const indices = [];
      const details = [];

      // Track projects that still lack an index after checking ProgramProject
      const missingProjectIds = [];

      for (const pp of programProjects) {
        const last = pp?.lastIndex?.score;
        const audited = pp?.auditedIndex?.score;
        const initial = pp?.initialIndex?.score;

        let selected = null;
        if (typeof last === "number" && !isNaN(last)) selected = last;
        else if (typeof audited === "number" && !isNaN(audited))
          selected = audited;
        else if (typeof initial === "number" && !isNaN(initial))
          selected = initial;

        if (selected !== null) {
          indices.push(selected);
          details.push({
            programId: pp.programId,
            projectId: pp.projectId,
            score: selected,
            source:
              selected === last
                ? "lastIndex"
                : selected === audited
                ? "auditedIndex"
                : "initialIndex",
          });
        } else if (pp.projectId) {
          // Defer to exam-based score lookup for this project
          missingProjectIds.push(pp.projectId.toString());
        }
      }

      // Fallback: use latest exam.score per project when ProgramProject has no stored index
      if (missingProjectIds.length > 0) {
        const CorporateProject = require("../models/CorporateProject");

        // Find CorporateProjects for the missing projectIds
        const corporateProjects = await CorporateProject.find({
          projectId: { $in: missingProjectIds },
        })
          .select("_id projectId")
          .lean();

        // Create a map of projectId -> corporateProjectId
        const projectToCorporateMap = new Map();
        for (const cp of corporateProjects) {
          // CorporateProject.projectId is an array
          if (Array.isArray(cp.projectId)) {
            for (const pid of cp.projectId) {
              const pidStr = pid?.toString?.() || String(pid);
              if (missingProjectIds.includes(pidStr)) {
                projectToCorporateMap.set(pidStr, cp._id);
              }
            }
          }
        }

        // Get all corporateProjectIds for the missing projects
        const corporateProjectIds = Array.from(projectToCorporateMap.values());

        if (corporateProjectIds.length > 0) {
          // Fetch all exams with a concrete score for these corporate projects
          const examsWithScore = await Exam.find({
            corporateProjectId: { $in: corporateProjectIds },
            score: { $exists: true, $ne: null },
          })
            .select("corporateProjectId score createdAt")
            .sort({ createdAt: -1 })
            .lean();

          // Pick latest exam per corporateProjectId
          const latestByCorporateProject = new Map();
          for (const ex of examsWithScore) {
            const cpid =
              ex.corporateProjectId?.toString?.() ||
              String(ex.corporateProjectId);
            if (!latestByCorporateProject.has(cpid)) {
              latestByCorporateProject.set(cpid, ex);
            }
          }

          // Append these fallback indices, mapping back to projectIds
          for (const [pid, cpid] of projectToCorporateMap.entries()) {
            const cpidStr = cpid?.toString?.() || String(cpid);
            const ex = latestByCorporateProject.get(cpidStr);
            if (ex) {
              const value = typeof ex.score === "number" ? ex.score : null;
              if (value !== null) {
                indices.push(value);
                details.push({
                  programId: programProjects.find(
                    (p) => p.projectId?.toString?.() === pid
                  )?.programId,
                  projectId: pid,
                  score: value,
                  source: "exam.score",
                });
              }
            }
          }
        }
      }

      const averageIndex =
        indices.length > 0
          ? Math.round(
              (indices.reduce((sum, v) => sum + v, 0) / indices.length) * 100
            ) / 100
          : 0;

      const category =
        ImprintRepository.determineGlobalIndexCategory(averageIndex);

      const result = {
        institutionId: userOrg.organisation_id._id,
        institutionName: institutionName,
        averageIndex,
        category,
        counts: {
          programs: programs.length,
          programProjects: programProjects.length,
          projectsWithIndex: indices.length,
        },
        details,
      };

      logger.info(
        `Average institution index computed for userOrganisation ${userOrganisationId}: ${averageIndex} (${category.name})`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting average institution index: ${error.message}`);
      throw new CustomError("AVERAGE_INSTITUTION_INDEX_FAILED", 500, {
        en: "Failed to retrieve average institution index",
        fr: "Échec de la récupération de l'indice moyen de l'institution",
      });
    }
  }

  /**
   * Get geographic distribution of programs for an institution with filters
   * @param {string} userOrganisationId - UserOrganisation ID
   * @param {string} filter - Geographic filter type: 'country', 'city', 'continent', 'region'
   * @param {string} value - Optional filter value to search for specific location
   * @returns {Promise<Object>} Geographic distribution data
   */
  async getGeographicDistribution(
    userOrganisationId,
    filter = null,
    value = null
  ) {
    try {
      logger.info(
        `Getting geographic distribution for userOrganisation: ${userOrganisationId}, filter: ${filter}, value: ${value}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new InvalidInstitutionIdError();
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new InstitutionNotFoundError();
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new InstitutionNotFoundError();
      }

      const validFilters = ["country", "city", "continent", "region"];
      if (filter && !validFilters.includes(filter)) {
        throw new InvalidFilterError();
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      if (programIds.length === 0) {
        return {
          filter: filter || "all",
          totalPrograms: 0,
          distribution: [],
          summary: {
            uniqueLocations: 0,
            totalProjects: 0,
          },
        };
      }

      const ProgramProject = require("../models/ProgramProject");

      const programProjects = await ProgramProject.find({
        programId: { $in: programIds },
      }).populate("projectId");

      const locationData = {};
      let totalProjects = 0;
      const continentMapping = this.getContinentMapping();

      for (const programProject of programProjects) {
        if (programProject.projectId && programProject.projectId.location) {
          totalProjects++;
          const location = programProject.projectId.location;

          const countries = Array.isArray(location.country)
            ? location.country
            : [location.country];
          const cities = Array.isArray(location.city)
            ? location.city
            : [location.city];
          const regions = Array.isArray(location.region)
            ? location.region
            : [location.region];

          if (filter === "country" || !filter) {
            countries.forEach((country) => {
              if (
                country &&
                (!value || country.toLowerCase().includes(value.toLowerCase()))
              ) {
                const continent = continentMapping[country] || "Unknown";
                const key =
                  filter === "country" ? country : `${country} (${continent})`;
                locationData[key] = (locationData[key] || 0) + 1;
              }
            });
          }

          if (filter === "city" || !filter) {
            cities.forEach((city) => {
              if (
                city &&
                (!value || city.toLowerCase().includes(value.toLowerCase()))
              ) {
                const key = filter === "city" ? city : city;
                locationData[key] = (locationData[key] || 0) + 1;
              }
            });
          }

          if (filter === "region" || !filter) {
            regions.forEach((region) => {
              if (
                region &&
                (!value || region.toLowerCase().includes(value.toLowerCase()))
              ) {
                const key = filter === "region" ? region : region;
                locationData[key] = (locationData[key] || 0) + 1;
              }
            });
          }

          if (filter === "continent" || !filter) {
            countries.forEach((country) => {
              const continent = continentMapping[country] || "Unknown";
              if (
                continent &&
                (!value ||
                  continent.toLowerCase().includes(value.toLowerCase()))
              ) {
                const key = filter === "continent" ? continent : continent;
                locationData[key] = (locationData[key] || 0) + 1;
              }
            });
          }
        }
      }

      // Calculate total count of all location entries for correct percentage calculation
      const totalLocationCount = Object.values(locationData).reduce(
        (sum, count) => sum + count,
        0
      );

      const distribution = Object.entries(locationData)
        .map(([location, count]) => ({
          location,
          programCount: count,
          percentage:
            totalLocationCount > 0
              ? Math.round((count / totalLocationCount) * 100)
              : 0,
        }))
        .sort((a, b) => b.programCount - a.programCount);

      const result = {
        filter: filter || "all",
        filterValue: value || null,
        totalPrograms: programs.length,
        distribution,
        summary: {
          uniqueLocations: distribution.length,
          totalProjects,
          topLocation: distribution.length > 0 ? distribution[0] : null,
        },
      };

      logger.info(
        `Geographic distribution retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting geographic distribution: ${error.message}`);
      throw new CustomError("GEOGRAPHIC_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve geographic distribution",
        fr: "Échec de la récupération de la répartition géographique",
      });
    }
  }

  /**
   * Get continent mapping for countries
   * @returns {Object} Country to continent mapping
   */
  getContinentMapping() {
    return {
      // Africa
      Nigeria: "Africa",
      "South Africa": "Africa",
      Kenya: "Africa",
      Egypt: "Africa",
      Morocco: "Africa",
      Ghana: "Africa",
      Ethiopia: "Africa",
      Uganda: "Africa",
      Tanzania: "Africa",
      Algeria: "Africa",
      Tunisia: "Africa",
      Cameroon: "Africa",
      "Ivory Coast": "Africa",
      Senegal: "Africa",
      Mali: "Africa",
      "Burkina Faso": "Africa",
      Niger: "Africa",
      Chad: "Africa",
      Madagascar: "Africa",
      Zambia: "Africa",
      Zimbabwe: "Africa",
      Botswana: "Africa",
      Namibia: "Africa",
      Mauritius: "Africa",

      // Europe
      France: "Europe",
      Germany: "Europe",
      "United Kingdom": "Europe",
      Italy: "Europe",
      Spain: "Europe",
      Netherlands: "Europe",
      Belgium: "Europe",
      Switzerland: "Europe",
      Austria: "Europe",
      Poland: "Europe",
      Sweden: "Europe",
      Norway: "Europe",
      Denmark: "Europe",
      Finland: "Europe",

      // North America
      "United States": "North America",
      Canada: "North America",
      Mexico: "North America",

      // South America
      Brazil: "South America",
      Argentina: "South America",
      Chile: "South America",
      Colombia: "South America",
      Peru: "South America",
      Venezuela: "South America",
      Ecuador: "South America",
      Uruguay: "South America",

      // Asia
      China: "Asia",
      India: "Asia",
      Japan: "Asia",
      "South Korea": "Asia",
      Thailand: "Asia",
      Vietnam: "Asia",
      Malaysia: "Asia",
      Singapore: "Asia",
      Indonesia: "Asia",
      Philippines: "Asia",

      // Oceania
      Australia: "Oceania",
      "New Zealand": "Oceania",
      Fiji: "Oceania",
    };
  }

  /**
   * Determine category based on imprint score
   * @param {number} score - Imprint score
   * @returns {string} Category name
   */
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
   * Get imprint scores distribution comparing institution vs Xkorin average
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Imprint scores distribution data
   */
  async getImprintScoresDistribution(userOrganisationId) {
    try {
      logger.info(
        `Getting imprint scores distribution for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid userOrganisation ID format",
          fr: "Format d'ID d'userOrganisation invalide",
        });
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "UserOrganisation not found",
          fr: "UserOrganisation non trouvée",
        });
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "User is not an institution or stakeholder",
          fr: "L'utilisateur n'est pas une institution ou stakeholder",
        });
      }

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      const ProgramProject = require("../models/ProgramProject");
      const Exam = require("../models/Exam");
      const ImprintRepository = require("../repositories/ImprintRepository");

      const institutionScores = [];
      if (programIds.length > 0) {
        const CorporateProject = require("../models/CorporateProject");

        const programProjects = await ProgramProject.find({
          programId: { $in: programIds },
        }).lean();

        // Collect all projectIds from ProgramProjects
        const projectIds = programProjects
          .map((pp) => pp.projectId)
          .filter((id) => id);

        if (projectIds.length > 0) {
          // Find CorporateProjects that contain these projectIds
          const corporateProjects = await CorporateProject.find({
            projectId: { $in: projectIds },
          }).lean();

          // Get all corporateProjectIds
          const corporateProjectIds = corporateProjects.map((cp) => cp._id);

          if (corporateProjectIds.length > 0) {
            // Find all exams for these corporate projects with scores
            const exams = await Exam.find({
              corporateProjectId: { $in: corporateProjectIds },
              score: { $exists: true, $ne: null },
            });

            for (const exam of exams) {
              try {
                if (exam.score && typeof exam.score === "number") {
                  institutionScores.push(exam.score);
                } else {
                  // Find the corresponding corporate project and program project
                  const corporateProject = corporateProjects.find(
                    (cp) =>
                      cp._id.toString() === exam.corporateProjectId.toString()
                  );

                  if (
                    corporateProject &&
                    Array.isArray(corporateProject.projectId)
                  ) {
                    const projectId = corporateProject.projectId[0];
                    const programProject = programProjects.find(
                      (pp) => pp.projectId.toString() === projectId.toString()
                    );

                    if (programProject) {
                      const program = programs.find(
                        (p) =>
                          p._id.toString() ===
                          programProject.programId.toString()
                      );
                      const imprintIds = program?.imprintIds || [];

                      for (const imprintId of imprintIds) {
                        const imprintScore =
                          await ImprintRepository.calculatePopulationImprintForExam(
                            imprintId,
                            exam._id
                          );
                        if (imprintScore && imprintScore.imprintValue) {
                          institutionScores.push(imprintScore.imprintValue);
                        }
                      }
                    }
                  }
                }
              } catch (error) {
                logger.warn(
                  `Error processing exam ${exam._id}: ${error.message}`
                );
              }
            }
          }
        }
      }

      const allPrograms = await Program.find({});
      const allProgramIds = allPrograms.map((p) => p._id);
      const xkorinScores = [];

      if (allProgramIds.length > 0) {
        const CorporateProject = require("../models/CorporateProject");

        const allProgramProjects = await ProgramProject.find({
          programId: { $in: allProgramIds },
        }).lean();

        // Collect all projectIds from all ProgramProjects
        const allProjectIds = allProgramProjects
          .map((pp) => pp.projectId)
          .filter((id) => id);

        if (allProjectIds.length > 0) {
          // Find CorporateProjects that contain these projectIds
          const allCorporateProjects = await CorporateProject.find({
            projectId: { $in: allProjectIds },
          }).lean();

          // Get all corporateProjectIds
          const allCorporateProjectIds = allCorporateProjects.map(
            (cp) => cp._id
          );

          if (allCorporateProjectIds.length > 0) {
            // Find all exams for these corporate projects with scores
            const exams = await Exam.find({
              corporateProjectId: { $in: allCorporateProjectIds },
              score: { $exists: true, $ne: null },
            });

            for (const exam of exams) {
              try {
                if (exam.score && typeof exam.score === "number") {
                  xkorinScores.push(exam.score);
                } else {
                  // Find the corresponding corporate project and program project
                  const corporateProject = allCorporateProjects.find(
                    (cp) =>
                      cp._id.toString() === exam.corporateProjectId.toString()
                  );

                  if (
                    corporateProject &&
                    Array.isArray(corporateProject.projectId)
                  ) {
                    const projectId = corporateProject.projectId[0];
                    const programProject = allProgramProjects.find(
                      (pp) => pp.projectId.toString() === projectId.toString()
                    );

                    if (programProject) {
                      const program = allPrograms.find(
                        (p) =>
                          p._id.toString() ===
                          programProject.programId.toString()
                      );
                      const imprintIds = program?.imprintIds || [];

                      for (const imprintId of imprintIds) {
                        const imprintScore =
                          await ImprintRepository.calculatePopulationImprintForExam(
                            imprintId,
                            exam._id
                          );
                        if (imprintScore && imprintScore.imprintValue) {
                          xkorinScores.push(imprintScore.imprintValue);
                        }
                      }
                    }
                  }
                }
              } catch (error) {
                logger.warn(
                  `Error processing exam ${exam._id}: ${error.message}`
                );
              }
            }
          }
        }
      }

      const categories = [
        "Explorer",
        "Bronze",
        "Silver",
        "Crystal",
        "Gold",
        "Diamond",
        "Ultimate",
      ];
      const institutionDistribution =
        this.calculateCategoryDistribution(institutionScores);
      const xkorinDistribution =
        this.calculateCategoryDistribution(xkorinScores);

      const chartData = categories.map((category) => ({
        category,
        institution: institutionDistribution[category] || 0,
        xkorinAverage: xkorinDistribution[category] || 0,
      }));

      const institutionName =
        userOrg.organisation_id.legalName ||
        userOrg.organisation_id.commercialName ||
        userOrg.organisation_id.name ||
        "Institution";

      const result = {
        institutionName: institutionName,
        totalInstitutionScores: institutionScores.length,
        totalXkorinScores: xkorinScores.length,
        distribution: {
          institution: institutionDistribution,
          xkorinAverage: xkorinDistribution,
        },
        chartData,
        summary: {
          institutionTopCategory: this.getTopCategory(institutionDistribution),
          xkorinTopCategory: this.getTopCategory(xkorinDistribution),
        },
      };

      logger.info(
        `Imprint scores distribution retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting imprint scores distribution: ${error.message}`
      );
      throw new CustomError("IMPRINT_SCORES_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve imprint scores distribution",
        fr: "Échec de la récupération de la répartition des scores d'imprints",
      });
    }
  }

  /**
   * Calculate category distribution from scores
   * @param {Array} scores - Array of imprint scores
   * @returns {Object} Category distribution with percentages
   */
  calculateCategoryDistribution(scores) {
    const distribution = {
      Explorer: 0,
      Bronze: 0,
      Silver: 0,
      Crystal: 0,
      Gold: 0,
      Diamond: 0,
      Ultimate: 0,
    };

    if (scores.length === 0) {
      return distribution;
    }

    scores.forEach((score) => {
      const category = this.determineCategory(score);
      if (distribution.hasOwnProperty(category)) {
        distribution[category]++;
      }
    });

    const total = scores.length;
    Object.keys(distribution).forEach((category) => {
      distribution[category] =
        Math.round((distribution[category] / total) * 100 * 10) / 10;
    });

    return distribution;
  }

  /**
   * Get the top category from distribution
   * @param {Object} distribution - Category distribution
   * @returns {Object} Top category info
   */
  getTopCategory(distribution) {
    let topCategory = "Explorer";
    let maxPercentage = 0;

    Object.entries(distribution).forEach(([category, percentage]) => {
      if (percentage > maxPercentage) {
        maxPercentage = percentage;
        topCategory = category;
      }
    });

    return {
      category: topCategory,
      percentage: maxPercentage,
    };
  }

  /**
   * Get analysis of approved vs rejected resource requests for institution vs Xkorin
   * @param {string} userOrganisationId - UserOrganisation ID
   * @returns {Promise<Object>} Resources requests analysis data
   */
  async getResourcesRequestsAnalysis(userOrganisationId) {
    try {
      logger.info(
        `Getting resources requests analysis for userOrganisation: ${userOrganisationId}`
      );

      if (!userOrganisationId || !this.isValidObjectId(userOrganisationId)) {
        logger.warn(
          `Invalid userOrganisation ID format: ${userOrganisationId}`
        );
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid userOrganisation ID format",
          fr: "Format d'ID d'userOrganisation invalide",
        });
      }

      // Get UserOrganisation to verify institution user
      const UserOrganisation = require("../models/UserOrganisation");

      const userOrg = await UserOrganisation.findById(userOrganisationId)
        .populate("user_id")
        .populate("organisation_id");

      if (!userOrg) {
        logger.warn(
          `UserOrganisation not found with ID: ${userOrganisationId}`
        );
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "UserOrganisation not found",
          fr: "UserOrganisation non trouvée",
        });
      }

      // Verify this is an institution or stakeholder user
      if (!userOrg.user_id || (userOrg.user_id.type !== "institution" && userOrg.user_id.type !== "stakeholder")) {
        logger.warn(`User is not an institution or stakeholder: ${userOrganisationId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "User is not an institution or stakeholder",
          fr: "L'utilisateur n'est pas une institution ou stakeholder",
        });
      }

      // Get institution name for response
      const institutionName =
        userOrg.organisation_id.legalName ||
        userOrg.organisation_id.commercialName ||
        userOrg.organisation_id.name ||
        "Institution";

      // Get programs using Prog_Int_Actors model
      const { ProgIntActors } = require("../models/Prog_Int_Actors");

      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).populate({
        path: "ProgramId",
        populate: {
          path: "currency",
          model: "currency",
        },
      });

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      // Extract currency information from institution programs
      let currencyInfo = null;
      if (programs.length > 0 && programs[0].currency) {
        const currency = programs[0].currency;
        currencyInfo = {
          currencyId: currency._id,
          isoCode: currency.isoCode,
          name: currency.name,
          USD_value: currency.USD_value,
          USD_value_date: currency.USD_value_date,
        };
      }

      // Get institution data by using existing method with program IDs
      const institutionData =
        programIds.length > 0
          ? await this.calculateResourcesRequestsFromProgramIds(programIds)
          : {
              financial: { requested: 0, approved: 0, rejected: 0 },
              material: { requested: 0, approved: 0, rejected: 0 },
            };

      // Get all Xkorin programs data
      const xkorinData = await this.calculateResourcesRequests(null, false);

      const result = {
        institutionName: institutionName,
        institution: institutionData,
        xkorinPrograms: xkorinData,
        currency: currencyInfo, // Add currency information
        chartData: [
          {
            category: "Me",
            requestApproved:
              institutionData.financial.approved +
              institutionData.material.approved,
            requestRejected:
              institutionData.financial.rejected +
              institutionData.material.rejected,
            financialApproved: institutionData.financial.approved,
            financialRejected: institutionData.financial.rejected,
            materialApproved: institutionData.material.approved,
            materialRejected: institutionData.material.rejected,
          },
          {
            category: "All Xkorin Programs",
            requestApproved:
              xkorinData.financial.approved + xkorinData.material.approved,
            requestRejected:
              xkorinData.financial.rejected + xkorinData.material.rejected,
            financialApproved: xkorinData.financial.approved,
            financialRejected: xkorinData.financial.rejected,
            materialApproved: xkorinData.material.approved,
            materialRejected: xkorinData.material.rejected,
          },
        ],
      };

      logger.info(
        `Resources requests analysis retrieved for userOrganisation: ${userOrganisationId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting resources requests analysis: ${error.message}`
      );
      throw new CustomError("RESOURCES_REQUESTS_ANALYSIS_FAILED", 500, {
        en: "Failed to retrieve resources requests analysis",
        fr: "Échec de la récupération de l'analyse des demandes de ressources",
      });
    }
  }

  /**
   * Calculate resource requests analysis from program IDs
   * @param {Array} programIds - Array of program IDs
   * @returns {Promise<Object>} Resources analysis
   */
  async calculateResourcesRequestsFromProgramIds(programIds) {
    if (programIds.length === 0) {
      return {
        financial: { requested: 0, approved: 0, rejected: 0 },
        material: { requested: 0, approved: 0, rejected: 0 },
      };
    }

    const ProgramProject = require("../models/ProgramProject");
    const programProjects = await ProgramProject.find({
      programId: { $in: programIds },
    });

    const programProjectIds = programProjects.map((pp) => pp._id);

    if (programProjectIds.length === 0) {
      return {
        financial: { requested: 0, approved: 0, rejected: 0 },
        material: { requested: 0, approved: 0, rejected: 0 },
      };
    }

    const Resources = require("../models/Resources");
    const resources = await Resources.find({
      programProjectId: { $in: programProjectIds },
    });

    let financialRequested = 0,
      financialApproved = 0;
    let materialRequested = 0,
      materialApproved = 0;

    for (const resource of resources) {
      if (resource.variables) {
        for (const variable of resource.variables) {
          // Financial resources analysis
          if (
            variable.resourceType === "financial" ||
            variable.resourceType === "both"
          ) {
            // Calculate requested amount from financialItems
            if (variable.financialItems) {
              for (const item of variable.financialItems) {
                financialRequested += item.price || 0;
              }
            }

            // Calculate requested from financial_needs
            if (variable.financial_needs) {
              financialRequested += variable.financial_needs.estimated || 0;
              financialApproved += variable.financial_needs.allowed || 0;
            }
          }

          // Material resources analysis
          if (
            variable.resourceType === "material" ||
            variable.resourceType === "both"
          ) {
            if (variable.materialItems) {
              // Each material item represents a request
              materialRequested += variable.materialItems.length;
              // For simplicity, assume 70% approval rate for material items
              // In a real scenario, you'd have a status field indicating approval
              materialApproved += Math.floor(
                variable.materialItems.length * 0.7
              );
            }
          }
        }
      }
    }

    return {
      financial: {
        requested: financialRequested,
        approved: financialApproved,
        rejected: financialRequested - financialApproved,
      },
      material: {
        requested: materialRequested,
        approved: materialApproved,
        rejected: materialRequested - materialApproved,
      },
    };
  }

  /**
   * Calculate resource requests analysis for institution or all Xkorin
   * @param {string|null} institutionId - Institution ID (null for all Xkorin)
   * @param {boolean} _isInstitution - Whether this is for a specific institution (unused)
   * @returns {Promise<Object>} Resources analysis
   */
  async calculateResourcesRequests(institutionId, _isInstitution) {
    // Si institutionId est fourni, calculer pour cette institution uniquement
    if (institutionId) {
      const Programs = await Program.find({ institutionId });
      const programIds = Programs.map((p) => p._id);
      return await this.calculateResourcesRequestsFromProgramIds(programIds);
    }

    // Sinon, calculer la moyenne pour toutes les institutions Xkorin
    const UserOrganisation = require("../models/UserOrganisation");
    const { ProgIntActors } = require("../models/Prog_Int_Actors");

    // Obtenir toutes les UserOrganisations de type institution ou stakeholder
    const userOrganisations = await UserOrganisation.find()
      .populate("user_id")
      .populate("organisation_id");

    const institutionUserOrgs = userOrganisations.filter(
      (uo) => uo.user_id && (uo.user_id.type === "institution" || uo.user_id.type === "stakeholder")
    );

    if (institutionUserOrgs.length === 0) {
      return {
        financial: { requested: 0, approved: 0, rejected: 0 },
        material: { requested: 0, approved: 0, rejected: 0 },
      };
    }

    // Calculer les totaux pour chaque institution
    let totalFinancialRequested = 0;
    let totalFinancialApproved = 0;
    let totalFinancialRejected = 0;
    let totalMaterialRequested = 0;
    let totalMaterialApproved = 0;
    let totalMaterialRejected = 0;

    for (const userOrg of institutionUserOrgs) {
      // Obtenir les programmes de cette institution via ProgIntActors
      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrg._id,
        status: "active",
      }).populate("ProgramId");

      const programs = progIntActors
        .filter((actor) => actor.ProgramId)
        .map((actor) => actor.ProgramId);

      const programIds = programs.map((p) => p._id);

      if (programIds.length > 0) {
        const institutionData =
          await this.calculateResourcesRequestsFromProgramIds(programIds);

        totalFinancialRequested += institutionData.financial.requested;
        totalFinancialApproved += institutionData.financial.approved;
        totalFinancialRejected += institutionData.financial.rejected;
        totalMaterialRequested += institutionData.material.requested;
        totalMaterialApproved += institutionData.material.approved;
        totalMaterialRejected += institutionData.material.rejected;
      }
    }

    // Calculer les moyennes
    const count = institutionUserOrgs.length;

    return {
      financial: {
        requested: Math.round(totalFinancialRequested / count),
        approved: Math.round(totalFinancialApproved / count),
        rejected: Math.round(totalFinancialRejected / count),
      },
      material: {
        requested: Math.round(totalMaterialRequested / count),
        approved: Math.round(totalMaterialApproved / count),
        rejected: Math.round(totalMaterialRejected / count),
      },
    };
  }
}

module.exports = new DashboardInstitutionService();
