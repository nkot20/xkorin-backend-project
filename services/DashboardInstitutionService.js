const Program = require("../models/Program");
const Participant = require("../models/Participant");
const Resources = require("../models/Resources");
const Institution = require("../models/Institution");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const mongoose = require("mongoose");
const { ProgramStatus, ParticipantStatus } = require("../utils/enum");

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

  /**
   * Get dashboard statistics for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Object>} Dashboard statistics
   */
  async getDashboardStats(institutionId) {
    try {
      logger.info(`Getting dashboard stats for institution: ${institutionId}`);

      // Validate institutionId format
      if (!institutionId || !this.isValidObjectId(institutionId)) {
        logger.warn(`Invalid institution ID format: ${institutionId}`);
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid institution ID format",
          fr: "Format d'ID d'institution invalide",
        });
      }

      // Check if institution exists
      const institution = await Institution.findById(institutionId);
      if (!institution) {
        logger.warn(`Institution not found with ID: ${institutionId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "Institution not found",
          fr: "Institution non trouvée",
        });
      }

      // Get all programs for this institution
      const allPrograms = await Program.find({ institutionId });
      const programIds = allPrograms.map((p) => p._id);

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
      const successRate = totalPrograms > 0 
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
                "program.institutionId": new mongoose.Types.ObjectId(institutionId),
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

          supportRequests = resourcesCount.length > 0 ? resourcesCount[0].total : 0;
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
        `Dashboard stats retrieved successfully for institution: ${institutionId}`
      );
      return dashboardStats;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting institution dashboard stats: ${error.message}`);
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
            programProjectId: programProject._id 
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
                if (variable.financial_needs && variable.financial_needs.allowed) {
                  totalUsed += variable.financial_needs.allowed;
                }
              }
            }
          }
        } catch (error) {
          logger.warn(`Error calculating budget for program project ${programProject._id}: ${error.message}`);
        }
      }
      
      return { used: totalUsed };
    } catch (error) {
      logger.warn(`Error calculating budget usage for program ${programId}: ${error.message}`);
      return { used: 0 };
    }
  }

  /**
   * Get current phase for a program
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
      logger.warn(`Error getting current phase for program ${programId}: ${error.message}`);
      return null;
    }
  }

  /**
   * Get detailed programs list for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Array>} Detailed programs list
   */
  async getProgramsList(institutionId) {
    try {
      logger.info(`Getting programs list for institution: ${institutionId}`);

      // Validate institutionId format
      if (!institutionId || !this.isValidObjectId(institutionId)) {
        logger.warn(`Invalid institution ID format: ${institutionId}`);
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid institution ID format",
          fr: "Format d'ID d'institution invalide",
        });
      }

      // Check if institution exists
      const institution = await Institution.findById(institutionId);
      if (!institution) {
        logger.warn(`Institution not found with ID: ${institutionId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "Institution not found",
          fr: "Institution non trouvée",
        });
      }

      // Get all programs for this institution
      const programs = await Program.find({ institutionId }).sort({ createdAt: -1 });
      
      const detailedPrograms = [];

      for (const program of programs) {
        // Get participants statistics for this program
        const participants = await Participant.find({ programId: program._id });
        
        const participantStats = {
          total: participants.length,
          invited: participants.filter(p => p.status === ParticipantStatus.INVITED).length,
          registered: participants.filter(p => p.status === ParticipantStatus.REGISTERED).length,
          approved: participants.filter(p => p.status === ParticipantStatus.APPROVED).length,
        };

        // Calculate budget usage
        const budgetUsage = await this.calculateBudgetUsage(program._id);
        const totalBudget = program.amount || 0;
        const budgetRemaining = totalBudget - budgetUsage.used;
        const budgetUsagePercentage = totalBudget > 0 ? Math.round((budgetUsage.used / totalBudget) * 100) : 0;

        // Get current phase
        const currentPhase = await this.getCurrentPhase(program._id);

        // Calculate progress percentage
        const progressPercentage = this.calculateProgressPercentage(program.startDate, program.endDate);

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
          },
          currentPhase: currentPhase,
          createdAt: program.createdAt,
          updatedAt: program.updatedAt,
        };

        detailedPrograms.push(programDetails);
      }

      logger.info(
        `Retrieved ${detailedPrograms.length} detailed programs for institution: ${institutionId}`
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
   * @param {string} institutionId - Institution ID
   * @param {string} programId - Optional specific program ID
   * @returns {Promise<Object>} Gender distribution data
   */
  async getGenderDistribution(institutionId, programId = null) {
    try {
      logger.info(`Getting gender distribution for institution: ${institutionId}${programId ? `, program: ${programId}` : ''}`);

      // Validate institutionId format
      if (!institutionId || !this.isValidObjectId(institutionId)) {
        logger.warn(`Invalid institution ID format: ${institutionId}`);
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid institution ID format",
          fr: "Format d'ID d'institution invalide",
        });
      }

      // Validate programId if provided
      if (programId && !this.isValidObjectId(programId)) {
        logger.warn(`Invalid program ID format: ${programId}`);
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      // Check if institution exists
      const institution = await Institution.findById(institutionId);
      if (!institution) {
        logger.warn(`Institution not found with ID: ${institutionId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "Institution not found",
          fr: "Institution non trouvée",
        });
      }

      // Build program filter
      let programFilter = { institutionId };
      if (programId) {
        programFilter._id = programId;
        
        // Verify program belongs to institution
        const program = await Program.findOne(programFilter);
        if (!program) {
          throw new CustomError("PROGRAM_NOT_FOUND", 404, {
            en: "Program not found or doesn't belong to this institution",
            fr: "Programme non trouvé ou n'appartient pas à cette institution",
          });
        }
      }

      // Get programs for this institution (or specific program)
      const programs = await Program.find(programFilter);
      const programIds = programs.map(p => p._id);

      if (programIds.length === 0) {
        return {
          male: 0,
          female: 0,
          other: 0,
          total: 0,
          distribution: [
            { label: "Male", count: 0, percentage: 0, color: "#3B82F6" },
            { label: "Female", count: 0, percentage: 0, color: "#F59E0B" },
            { label: "Other", count: 0, percentage: 0, color: "#8B5CF6" }
          ]
        };
      }

      // Get participants for these programs
      const participants = await Participant.find({
        programId: { $in: programIds }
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
            { label: "Other", count: 0, percentage: 0, color: "#8B5CF6" }
          ]
        };
      }

      // Get unique participant emails to avoid duplicates
      const uniqueParticipants = participants.reduce((acc, participant) => {
        if (!acc.some(p => p.email === participant.email)) {
          acc.push(participant);
        }
        return acc;
      }, []);

      // Get gender data from User models linked to participants
      const User = require("../models/User");

      let genderCounts = {
        male: 0,
        female: 0,
        other: 0
      };

      for (const participant of uniqueParticipants) {
        try {
          // Find user by email
          const user = await User.findOne({ email: participant.email });
          if (user && user.gender) {
            const gender = user.gender.toLowerCase().trim();
            if (gender === 'male') {
              genderCounts.male++;
            } else if (gender === 'female') {
              genderCounts.female++;
            } else {
              genderCounts.other++;
            }
          } else {
            // No user found or no gender specified, count as other
            genderCounts.other++;
          }
        } catch (error) {
          logger.warn(`Error getting gender for participant ${participant.email}: ${error.message}`);
          genderCounts.other++;
        }
      }

      const total = genderCounts.male + genderCounts.female + genderCounts.other;

      const distribution = [
        {
          label: "Male",
          count: genderCounts.male,
          percentage: total > 0 ? Math.round((genderCounts.male / total) * 100) : 0,
          color: "#3B82F6"
        },
        {
          label: "Female", 
          count: genderCounts.female,
          percentage: total > 0 ? Math.round((genderCounts.female / total) * 100) : 0,
          color: "#F59E0B"
        },
        {
          label: "Other",
          count: genderCounts.other,
          percentage: total > 0 ? Math.round((genderCounts.other / total) * 100) : 0,
          color: "#8B5CF6"
        }
      ];

      const result = {
        male: genderCounts.male,
        female: genderCounts.female,
        other: genderCounts.other,
        total,
        distribution
      };

      logger.info(`Gender distribution retrieved for institution: ${institutionId}`);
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
   * Get program status distribution for an institution
   * @param {string} institutionId - Institution ID  
   * @returns {Promise<Object>} Program status distribution data
   */
  async getProgramStatusDistribution(institutionId) {
    try {
      logger.info(`Getting program status distribution for institution: ${institutionId}`);

      // Validate institutionId format
      if (!institutionId || !this.isValidObjectId(institutionId)) {
        logger.warn(`Invalid institution ID format: ${institutionId}`);
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid institution ID format",
          fr: "Format d'ID d'institution invalide",
        });
      }

      // Check if institution exists
      const institution = await Institution.findById(institutionId);
      if (!institution) {
        logger.warn(`Institution not found with ID: ${institutionId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "Institution not found",
          fr: "Institution non trouvée",
        });
      }

      // Get all programs for this institution
      const programs = await Program.find({ institutionId });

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

      const distribution = Object.keys(statusCounts).map(status => ({
        label: status,
        count: statusCounts[status],
        percentage: total > 0 ? Math.round((statusCounts[status] / total) * 100) : 0,
        color: statusColors[status]
      })).filter(item => item.count > 0); // Only include statuses with programs

      const result = {
        total,
        byStatus: statusCounts,
        distribution
      };

      logger.info(`Program status distribution retrieved for institution: ${institutionId}`);
      return result;

    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting program status distribution: ${error.message}`);
      throw new CustomError("PROGRAM_STATUS_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve program status distribution",
        fr: "Échec de la récupération de la répartition par statut de programme",
      });
    }
  }

  /**
   * Get resources comparison between institution and all Xkorin programs
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Object>} Resources comparison data
   */
  async getResourcesComparison(institutionId) {
    try {
      logger.info(`Getting resources comparison for institution: ${institutionId}`);

      // Validate institutionId format
      if (!institutionId || !this.isValidObjectId(institutionId)) {
        logger.warn(`Invalid institution ID format: ${institutionId}`);
        throw new CustomError("INVALID_INSTITUTION_ID", 400, {
          en: "Invalid institution ID format",
          fr: "Format d'ID d'institution invalide",
        });
      }

      // Check if institution exists
      const institution = await Institution.findById(institutionId);
      if (!institution) {
        logger.warn(`Institution not found with ID: ${institutionId}`);
        throw new CustomError("INSTITUTION_NOT_FOUND", 404, {
          en: "Institution not found",
          fr: "Institution non trouvée",
        });
      }

      // Get programs for this institution
      const institutionPrograms = await Program.find({ institutionId });
      const institutionProgramIds = institutionPrograms.map(p => p._id);

      // Get all programs in Xkorin
      const allPrograms = await Program.find({});
      const allProgramIds = allPrograms.map(p => p._id);

      const ProgramProject = require("../models/ProgramProject");

      // Get program projects for institution
      const institutionProgramProjects = institutionProgramIds.length > 0 
        ? await ProgramProject.find({ programId: { $in: institutionProgramIds } })
        : [];

      // Get all program projects in Xkorin
      const allProgramProjects = await ProgramProject.find({ programId: { $in: allProgramIds } });

      // Calculate institution resources
      const institutionResources = await this.calculateInstitutionResources(institutionProgramProjects);

      // Calculate all Xkorin resources
      const allXkorinResources = await this.calculateAllXkorinResources(allProgramProjects);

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
          financialPercentage: allXkorinResources.financial > 0 
            ? Math.round((institutionResources.financial / allXkorinResources.financial) * 100) 
            : 0,
          materialPercentage: allXkorinResources.material > 0 
            ? Math.round((institutionResources.material / allXkorinResources.material) * 100) 
            : 0,
        },
        chartData: {
          financial: [
            {
              label: "Me",
              value: institutionResources.financial,
              color: "#10B981"
            },
            {
              label: "All Xkorin Programs",
              value: allXkorinResources.financial,
              color: "#3B82F6"
            }
          ],
          material: [
            {
              label: "Me",
              value: institutionResources.material,
              color: "#10B981"
            },
            {
              label: "All Xkorin Programs", 
              value: allXkorinResources.material,
              color: "#3B82F6"
            }
          ]
        }
      };

      logger.info(`Resources comparison retrieved for institution: ${institutionId}`);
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
          programProjectId: programProject._id 
        });

        for (const resource of resources) {
          if (resource.variables) {
            for (const variable of resource.variables) {
              // Calculate financial resources
              if (variable.resourceType === 'financial' || variable.resourceType === 'both') {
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
              if (variable.resourceType === 'material' || variable.resourceType === 'both') {
                if (variable.materialItems) {
                  materialTotal += variable.materialItems.length;
                }
              }
            }
          }
        }
      } catch (error) {
        logger.warn(`Error calculating resources for program project ${programProject._id}: ${error.message}`);
      }
    }

    return {
      financial: financialTotal,
      material: materialTotal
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
          programProjectId: programProject._id 
        });

        for (const resource of resources) {
          if (resource.variables) {
            for (const variable of resource.variables) {
              // Calculate financial resources
              if (variable.resourceType === 'financial' || variable.resourceType === 'both') {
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
              if (variable.resourceType === 'material' || variable.resourceType === 'both') {
                if (variable.materialItems) {
                  materialTotal += variable.materialItems.length;
                }
              }
            }
          }
        }
      } catch (error) {
        logger.warn(`Error calculating resources for program project ${programProject._id}: ${error.message}`);
      }
    }

    return {
      financial: financialTotal,
      material: materialTotal
    };
  }
}

module.exports = new DashboardInstitutionService();