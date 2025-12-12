const programStatsRepository = require("../repositories/ProgramStatsRepository");
const resourceRepository = require("../repositories/ResourceRepository");
const Resources = require("../models/Resources");
const NeedRange = require("../models/NeedRange");
const ProgramProject = require("../models/ProgramProject");
const Exam = require("../models/Exam");
const Project = require("../models/Project");
const Program = require("../models/Program");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const { Marginal_Category } = require("../utils/enum");

class ProgramStatsService {
  async getProgramStatistics(programId) {
    try {
      logger.info(`Getting program statistics for program: ${programId}`);

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const [
        applicationsReceived,
        approvedApplications,
        programCompletionScore,
      ] = await Promise.all([
        programStatsRepository.countApplicationsReceived(programId),
        programStatsRepository.countApprovedApplications(programId),
        this.calculateProgramCompletionScore(programId),
      ]);

      const allocatedResource = {
        amount: program.totalAmountAllocated || 0,
        currency: program.currency
          ? program.currency.symbol || program.currency.code
          : "XAF",
      };

      const result = {
        applicationsReceived,
        approvedApplications,
        allocatedResource,
        programCompletionScore: Math.round(programCompletionScore),
        programDetails: {
          name: program.name,
          code: program.code,
          status: program.status,
          category: program.category,
        },
      };

      logger.info(
        `Program statistics retrieved successfully for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting program statistics: ${error.message}`);
      throw new CustomError("PROGRAM_STATS_FAILED", 500, {
        en: "Failed to retrieve program statistics",
        fr: "Échec de la récupération des statistiques du programme",
      });
    }
  }

  async calculateProgramCompletionScore(programId) {
    try {
      // Retrieve the program to get start and end dates
      const program = await programStatsRepository.findProgramById(programId);

      if (!program) {
        return 0;
      }

      // Retrieve ProgramSteps to calculate total duration
      const programSteps =
        await programStatsRepository.findProgramStepsWithPhases(programId);

      let startDate, endDate;

      // Priority to ProgramSteps dates if available
      if (programSteps.length > 0) {
        // Find the earliest start date and latest end date
        const sortedByStart = [...programSteps].sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );
        const sortedByEnd = [...programSteps].sort(
          (a, b) => new Date(b.endDate) - new Date(a.endDate)
        );

        startDate = new Date(sortedByStart[0].startDate);
        endDate = new Date(sortedByEnd[0].endDate);
      } else if (program.startDate && program.endDate) {
        // Use program dates if no ProgramSteps
        startDate = new Date(program.startDate);
        endDate = new Date(program.endDate);
      } else {
        // No dates available
        return 0;
      }

      const currentDate = new Date();

      // If the program has not started yet
      if (currentDate < startDate) {
        return 0;
      }

      // If the program is finished
      if (currentDate >= endDate) {
        return 100;
      }

      // Calculate the total number of days of the program
      const totalDays = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (totalDays <= 0) {
        return 0;
      }

      // Calculate the number of elapsed days
      const elapsedDays = Math.ceil(
        (currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );

      // Calculate completion percentage
      const completionPercentage = (elapsedDays / totalDays) * 100;

      // Ensure percentage is between 0 and 100
      return Math.min(Math.max(completionPercentage, 0), 100);
    } catch (error) {
      logger.error("Error calculating program completion score:", error);
      return 0;
    }
  }

  async getProgramDemographics(programId) {
    try {
      logger.info(`Getting program demographics for program: ${programId}`);

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const [participantsDemographics, participantsWithEligibility] =
        await Promise.all([
          programStatsRepository.getParticipantsDemographics(programId),
          programStatsRepository.getParticipantsWithEligibility(programId),
        ]);

      const genderRepartition = this.calculateGenderRepartition(
        participantsDemographics
      );
      const ageRepartition = this.calculateAgeRepartition(
        participantsDemographics
      );
      const dominantAgeGroup = this.getDominantAgeGroup(ageRepartition);
      const averageEligibility = this.calculateAverageEligibility(
        participantsWithEligibility
      );
      const participantValidationRate = this.calculateValidationRate(
        participantsWithEligibility
      );

      const result = {
        genderRepartition,
        ageRepartition,
        dominantAgeGroup,
        averageEligibility,
        participantValidationRate,
        totalParticipants: participantsDemographics.length,
      };

      logger.info(
        `Program demographics retrieved successfully for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting program demographics: ${error.message}`);
      throw new CustomError("PROGRAM_DEMOGRAPHICS_FAILED", 500, {
        en: "Failed to retrieve program demographics",
        fr: "Échec de la récupération des données démographiques du programme",
      });
    }
  }

  calculateGenderRepartition(participants) {
    const total = participants.length;
    if (total === 0) return { males: 0, females: 0 };

    const males = participants.filter(
      (p) =>
        p.gender &&
        (p.gender.toLowerCase() === "male" ||
          p.gender.toLowerCase() === "homme" ||
          p.gender.toLowerCase() === "m")
    ).length;

    const females = participants.filter(
      (p) =>
        p.gender &&
        (p.gender.toLowerCase() === "female" ||
          p.gender.toLowerCase() === "femme" ||
          p.gender.toLowerCase() === "f")
    ).length;

    return {
      males: total > 0 ? Math.round((males / total) * 100 * 10) / 10 : 0,
      females: total > 0 ? Math.round((females / total) * 100 * 10) / 10 : 0,
    };
  }

  calculateAgeRepartition(participants) {
    const currentDate = new Date();
    const ageGroups = {
      "18-30": 0,
      "31-45": 0,
      "46-65": 0,
      "65+": 0,
    };

    participants.forEach((participant) => {
      if (participant.birthdate) {
        const birthDate = new Date(participant.birthdate);
        const age = Math.floor(
          (currentDate - birthDate) / (365.25 * 24 * 60 * 60 * 1000)
        );

        if (age >= 18 && age <= 30) {
          ageGroups["18-30"]++;
        } else if (age >= 31 && age <= 45) {
          ageGroups["31-45"]++;
        } else if (age >= 46 && age <= 65) {
          ageGroups["46-65"]++;
        } else if (age > 65) {
          ageGroups["65+"]++;
        }
      }
    });

    const total = participants.length;
    const percentageGroups = {};

    for (const [group, count] of Object.entries(ageGroups)) {
      percentageGroups[group] =
        total > 0 ? Math.round((count / total) * 100 * 10) / 10 : 0;
    }

    return percentageGroups;
  }

  getDominantAgeGroup(ageRepartition) {
    let maxPercentage = 0;
    let dominantGroup = "18-30";

    for (const [group, percentage] of Object.entries(ageRepartition)) {
      if (percentage > maxPercentage) {
        maxPercentage = percentage;
        dominantGroup = group;
      }
    }

    return {
      group: dominantGroup,
      percentage: maxPercentage,
    };
  }

  calculateAverageEligibility(participants) {
    if (participants.length === 0) return 0;

    const totalEligibility = participants.reduce((sum, participant) => {
      return sum + (participant.eligibilityPercentage || 0);
    }, 0);

    return Math.round((totalEligibility / participants.length) * 10) / 10;
  }

  calculateValidationRate(participants) {
    if (participants.length === 0) return 0;

    const approvedParticipants = participants.filter(
      (p) => p.status === "APPROVED"
    ).length;
    return (
      Math.round((approvedParticipants / participants.length) * 100 * 10) / 10
    );
  }

  async getProgramGenderDistribution(programId) {
    try {
      logger.info(`Getting gender distribution for program: ${programId}`);

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const participants =
        await programStatsRepository.getParticipantsForGenderDistribution(
          programId
        );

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

      const uniqueParticipants = participants.reduce((acc, participant) => {
        if (!acc.some((p) => p.email === participant.email)) {
          acc.push(participant);
        }
        return acc;
      }, []);

      let genderCounts = {
        male: 0,
        female: 0,
        other: 0,
      };

      for (const participant of uniqueParticipants) {
        try {
          const user = await programStatsRepository.findUserByEmail(
            participant.email
          );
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

      logger.info(`Gender distribution retrieved for program: ${programId}`);
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program gender distribution: ${error.message}`
      );
      throw new CustomError("PROGRAM_GENDER_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve program gender distribution",
        fr: "Échec de la récupération de la répartition par genre du programme",
      });
    }
  }

  async getProgramActivitySectorDistribution(programId) {
    try {
      logger.info(
        `Getting activity sector distribution for program: ${programId}`
      );

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const projectsBySector =
        await programStatsRepository.getProjectsByActivitySector(programId);

      if (projectsBySector.length === 0) {
        return {
          total: 0,
          distribution: [],
          sectors: [],
        };
      }

      const total = projectsBySector.reduce(
        (sum, sector) => sum + sector.count,
        0
      );

      const distribution = projectsBySector.map((sector, index) => ({
        sectorId: sector._id,
        sectorTitle: {
          fr: sector.sectorTitle?.fr || "Secteur inconnu",
          en: sector.sectorTitle?.en || "Unknown sector",
        },
        count: sector.count,
        percentage: Math.round((sector.count / total) * 100),
        color: this.generateSectorColor(index),
        projects: sector.projects,
      }));

      const sectors = distribution.map((d) => ({
        id: d.sectorId,
        title: d.sectorTitle,
        count: d.count,
        percentage: d.percentage,
      }));

      const result = {
        total,
        distribution,
        sectors,
        topSector:
          distribution.length > 0
            ? {
              title: distribution[0].sectorTitle,
              percentage: distribution[0].percentage,
            }
            : null,
      };

      logger.info(
        `Activity sector distribution retrieved for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program activity sector distribution: ${error.message}`
      );
      throw new CustomError(
        "PROGRAM_ACTIVITY_SECTOR_DISTRIBUTION_FAILED",
        500,
        {
          en: "Failed to retrieve program activity sector distribution",
          fr: "Échec de la récupération de la répartition par secteur d'activité du programme",
        }
      );
    }
  }

  async getProgramResourceStatistics(programId) {
    try {
      logger.info(
        `Getting program resource statistics for program: ${programId}`
      );

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      // Récupérer toutes les ressources du programme via les ProgramProjects
      const resourcesData = await this.getDetailedResourcesByProgramId(
        programId
      );

      // Calcul du Medium Need (valeur moyenne des besoins financiers exprimés)
      const mediumNeed = this.calculateMediumNeedFromItems(resourcesData);

      // Calcul du Consumption Rate (taux de consommation: alloué vs utilisé)
      const consumptionRate =
        this.calculateConsumptionRateFromItems(resourcesData);

      // Calcul de la Budgetary Consumption (consommation budgétaire totale)
      const budgetaryConsumption =
        this.calculateBudgetaryConsumptionFromItems(resourcesData);

      const result = {
        mediumNeed: {
          amount: mediumNeed,
          currency: program.currency
            ? program.currency.symbol || program.currency.code
            : "XAF",
          description: "Valeur moyenne des besoins financiers exprimés",
        },
        consumptionRate: {
          percentage: consumptionRate,
          description:
            "Taux de consommation des ressources (alloué vs utilisé)",
        },
        budgetaryConsumption: {
          budgetAllocated: budgetaryConsumption.budgetAllocated,
          budgetUsed: budgetaryConsumption.budgetUsed,
          currency: program.currency
            ? program.currency.symbol || program.currency.code
            : "XAF",
          description: "Consommation budgétaire",
        },
        summary: {
          totalProjects: resourcesData.projectCount,
          totalResources: resourcesData.resourceCount,
          totalEstimatedFromItems: resourcesData.totalEstimatedFromItems,
          totalAudited: resourcesData.totalAudited,
          totalAllowed: resourcesData.totalAllowed,
        },
      };

      logger.info(
        `Program resource statistics retrieved successfully for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        `Error getting program resource statistics: ${error.message}`
      );
      throw new CustomError("PROGRAM_RESOURCE_STATS_FAILED", 500, {
        en: "Failed to retrieve program resource statistics",
        fr: "Échec de la récupération des statistiques de ressources du programme",
      });
    }
  }

  calculateMediumNeed(cumulativeData) {
    // Medium Need = valeur moyenne des besoins financiers exprimés
    // On utilise totalEstimated comme base pour les besoins exprimés
    if (cumulativeData.projectCount === 0) {
      return 0;
    }

    return Math.round(
      cumulativeData.totalEstimated / cumulativeData.projectCount
    );
  }

  calculateConsumptionRate(cumulativeData) {
    // Consumption Rate = (totalAudited / totalAllowed) * 100
    // Représente le taux d'utilisation par rapport à ce qui a été alloué
    if (cumulativeData.totalAllowed === 0) {
      return 0;
    }

    const rate =
      (cumulativeData.totalAudited / cumulativeData.totalAllowed) * 100;
    return Math.round(rate * 10) / 10; // Arrondi à 1 décimale
  }

  calculateBudgetaryConsumption(cumulativeData, program) {
    // Budgetary Consumption = comparaison entre budget alloué et budget utilisé
    const budgetAllocated = cumulativeData.totalAllowed;
    const budgetUsed = cumulativeData.totalAudited;

    return {
      budgetAllocated,
      budgetUsed,
    };
  }

  // Nouvelles méthodes pour calculer à partir des items réels
  async getDetailedResourcesByProgramId(programId) {
    try {
      // 1. Récupérer tous les ProgramProjects du programme
      const programProjects = await ProgramProject.find({ programId });

      if (programProjects.length === 0) {
        return {
          projectCount: 0,
          resourceCount: 0,
          totalEstimatedFromItems: 0,
          totalAudited: 0,
          totalAllowed: 0,
          resources: [],
        };
      }

      const programProjectIds = programProjects.map((pp) => pp._id);

      // 2. Récupérer toutes les ressources pour ces ProgramProjects
      const resources = await Resources.find({
        programProjectId: { $in: programProjectIds },
      }).populate({
        path: "variables.materialItems.priceRangeId",
        model: "NeedRange",
      });

      // 3. Calculer les totaux à partir des items
      let totalEstimatedFromItems = 0;
      let totalAudited = 0;
      let totalAllowed = 0;

      for (const resource of resources) {
        for (const variable of resource.variables) {
          // Calculer le total des financialItems
          const financialTotal = variable.financialItems.reduce(
            (sum, item) => sum + (item.price || 0),
            0
          );

          // Calculer le total des materialItems
          let materialTotal = 0;
          for (const materialItem of variable.materialItems) {
            if (materialItem.priceRangeId) {
              // Utiliser la valeur moyenne du range de prix (FCFA)
              const priceRange = materialItem.priceRangeId;
              if (priceRange && priceRange.FCFA) {
                const averagePrice =
                  (priceRange.FCFA.min + priceRange.FCFA.max) / 2;
                materialTotal += averagePrice * (materialItem.quantity || 1);
              }
            }
          }

          // Total estimé = financialItems + materialItems
          totalEstimatedFromItems += financialTotal + materialTotal;

          // Utiliser les valeurs de financial_needs pour audited et allowed
          totalAudited += variable.financial_needs?.audited || 0;
          totalAllowed += variable.financial_needs?.allowed || 0;
        }
      }

      return {
        projectCount: programProjects.length,
        resourceCount: resources.length,
        totalEstimatedFromItems,
        totalAudited,
        totalAllowed,
        resources,
      };
    } catch (error) {
      logger.error(
        `Error in getDetailedResourcesByProgramId: ${error.message}`
      );
      throw error;
    }
  }

  calculateMediumNeedFromItems(resourcesData) {
    // Medium Need = valeur moyenne des besoins financiers exprimés
    if (resourcesData.projectCount === 0) {
      return 0;
    }

    return Math.round(
      resourcesData.totalEstimatedFromItems / resourcesData.projectCount
    );
  }

  calculateConsumptionRateFromItems(resourcesData) {
    // Consumption Rate = (totalAudited / totalAllowed) * 100
    // Si totalAllowed est 0, on utilise totalEstimatedFromItems comme base
    const denominator =
      resourcesData.totalAllowed > 0
        ? resourcesData.totalAllowed
        : resourcesData.totalEstimatedFromItems;

    if (denominator === 0) {
      return 0;
    }

    const rate = (resourcesData.totalAudited / denominator) * 100;
    return Math.round(rate * 10) / 10; // Arrondi à 1 décimale
  }

  calculateBudgetaryConsumptionFromItems(resourcesData) {
    // Budgetary Consumption = comparaison entre budget alloué et budget utilisé
    // Si totalAllowed est 0, on utilise totalEstimatedFromItems comme budget alloué
    const budgetAllocated =
      resourcesData.totalAllowed > 0
        ? resourcesData.totalAllowed
        : resourcesData.totalEstimatedFromItems;
    const budgetUsed = resourcesData.totalAudited;

    return {
      budgetAllocated,
      budgetUsed,
    };
  }

  async getProgramGlobalScore(programId) {
    try {
      logger.info(`Getting program global score for program: ${programId}`);

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      // 1. Récupérer tous les ProgramProjects du programme
      const programProjects = await ProgramProject.find({ programId });

      if (programProjects.length === 0) {
        return {
          programScore: {
            current: 0,
            maximum: 6080,
            percentage: 0,
          },
          globalAverage: {
            percentage: 0,
          },
          comparison: {
            differencePoints: 0,
            performanceDifference: 0,
            isAboveAverage: false,
          },
          summary: {
            totalExams: 0,
            completedExams: 0,
          },
        };
      }

      const projectIds = programProjects.map((pp) => pp.projectId);

      // 2. Utiliser CorporateProject pour obtenir les corporateProjectIds
      const CorporateProject = require("../models/CorporateProject");
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // 3. Récupérer tous les examens complétés via corporateProjectId
      const completedExams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        status: "completed",
      });

      if (completedExams.length === 0) {
        return {
          programScore: {
            current: 0,
            maximum: 6080,
            percentage: 0,
          },
          globalAverage: {
            percentage: 0,
          },
          comparison: {
            differencePoints: 0,
            performanceDifference: 0,
            isAboveAverage: false,
          },
          summary: {
            totalExams: 0,
            completedExams: 0,
          },
        };
      }

      // 4. Calculer le score total du programme à partir des ProgramProjects
      let totalProgramScore = 0;
      let validScoresCount = 0;

      for (const programProject of programProjects) {
        // Utiliser lastIndex en priorité, sinon initialIndex
        const scoreData =
          programProject.lastIndex || programProject.initialIndex;
        if (scoreData && typeof scoreData.score === "number") {
          totalProgramScore += scoreData.score;
          validScoresCount++;
        }
      }

      // Score moyen du programme
      const averageProgramScore =
        validScoresCount > 0 ? totalProgramScore / validScoresCount : 0;

      // 5. Calculer la moyenne globale de tous les programmes Xkorin
      const globalAverageScore = await this.calculateGlobalAverageScore();

      // 6. Calculer les métriques
      const maximum = 6080;
      const programPercentage = (averageProgramScore / maximum) * 100;
      const globalPercentage = (globalAverageScore / maximum) * 100;

      const performanceDifference = programPercentage - globalPercentage;
      const differencePoints = averageProgramScore - globalAverageScore;

      const result = {
        programScore: {
          current: Math.round(averageProgramScore),
          maximum: maximum,
          percentage: Math.round(programPercentage),
        },
        globalAverage: {
          percentage: Math.round(globalPercentage),
        },
        comparison: {
          differencePoints: Math.round(differencePoints * 10) / 10, // 1 décimale
          performanceDifference: Math.round(performanceDifference * 10) / 10, // 1 décimale
          isAboveAverage: performanceDifference > 0,
        },
        summary: {
          totalExams: completedExams.length,
          completedExams: completedExams.length,
          validScores: validScoresCount,
        },
      };

      logger.info(
        `Program global score calculated successfully for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting program global score: ${error.message}`);
      throw new CustomError("PROGRAM_GLOBAL_SCORE_FAILED", 500, {
        en: "Failed to retrieve program global score",
        fr: "Échec de la récupération du score global du programme",
      });
    }
  }

  async calculateGlobalAverageScore() {
    try {
      // Récupérer tous les ProgramProjects avec des scores valides
      const allProgramProjects = await ProgramProject.find({
        $or: [
          { "lastIndex.score": { $exists: true, $ne: null } },
          { "initialIndex.score": { $exists: true, $ne: null } },
        ],
      });

      if (allProgramProjects.length === 0) {
        return 0;
      }

      let totalScore = 0;
      let validScoresCount = 0;

      for (const programProject of allProgramProjects) {
        // Utiliser lastIndex en priorité, sinon initialIndex
        const scoreData =
          programProject.lastIndex || programProject.initialIndex;
        if (scoreData && typeof scoreData.score === "number") {
          totalScore += scoreData.score;
          validScoresCount++;
        }
      }

      return validScoresCount > 0 ? totalScore / validScoresCount : 0;
    } catch (error) {
      logger.error(`Error calculating global average score: ${error.message}`);
      return 0; // Retourner 0 en cas d'erreur pour ne pas faire échouer le calcul principal
    }
  }

  generateSectorColor(index) {
    const colors = [
      "#3B82F6", // Blue
      "#F59E0B", // Orange
      "#10B981", // Green
      "#8B5CF6", // Purple
      "#EF4444", // Red
      "#F97316", // Orange
      "#06B6D4", // Cyan
      "#84CC16", // Lime
      "#F472B6", // Pink
      "#6B7280", // Gray
    ];
    return colors[index % colors.length];
  }

  async getImprintScoresDistribution(programId) {
    try {
      logger.info(
        `Getting imprint scores distribution for program: ${programId}`
      );

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const ImprintRepository = require("../repositories/ImprintRepository");

      // 1. Récupérer les scores du programme spécifique
      const programScores = [];
      const programProjects = await ProgramProject.find({ programId });

      if (programProjects.length === 0) {
        logger.info("No program projects found");
      }

      const projectIds = programProjects.map((pp) => pp.projectId);

      // 2. Utiliser CorporateProject pour obtenir les corporateProjectIds
      const CorporateProject = require("../models/CorporateProject");
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // 3. Récupérer tous les examens via corporateProjectId
      if (corporateProjectIds.length > 0) {
        const exams = await Exam.find({
          corporateProjectId: { $in: corporateProjectIds },
          score: { $exists: true, $ne: null },
        });

        for (const exam of exams) {
          try {
            if (exam.score && typeof exam.score === "number") {
              programScores.push(exam.score);
            } else {
              // Utiliser les imprintIds du programme si disponibles
              const imprintIds = program?.imprintIds || [];

              for (const imprintId of imprintIds) {
                const imprintScore =
                  await ImprintRepository.calculatePopulationImprintForExam(
                    imprintId,
                    exam._id
                  );
                if (imprintScore && imprintScore.imprintValue) {
                  programScores.push(imprintScore.imprintValue);
                }
              }
            }
          } catch (error) {
            logger.warn(`Error processing exam ${exam._id}: ${error.message}`);
          }
        }
      }

      logger.info(
        "Calculating Xkorin average scores using optimized aggregation"
      );
      const xkorinScores = await this.getXkorinAverageScoresOptimized();

      const categories = [
        "Explorer",
        "Bronze",
        "Silver",
        "Crystal",
        "Gold",
        "Diamond",
        "Ultimate",
      ];
      const programDistribution =
        this.calculateCategoryDistribution(programScores);
      const xkorinDistribution =
        this.calculateCategoryDistribution(xkorinScores);

      const chartData = categories.map((category) => ({
        category,
        program: programDistribution[category] || 0,
        xkorinAverage: xkorinDistribution[category] || 0,
      }));

      const result = {
        programName: program.name,
        totalProgramScores: programScores.length,
        totalXkorinScores: xkorinScores.length,
        distribution: {
          program: programDistribution,
          xkorinAverage: xkorinDistribution,
        },
        chartData,
        summary: {
          programTopCategory: this.getTopCategory(programDistribution),
          xkorinTopCategory: this.getTopCategory(xkorinDistribution),
        },
      };

      logger.info(
        `Imprint scores distribution retrieved for program: ${programId}`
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
   * Optimized method to get Xkorin average scores using aggregation
   * @returns {Promise<Array>} Array of scores
   */
  async getXkorinAverageScoresOptimized() {
    try {
      // Use aggregation pipeline to get scores more efficiently
      // Flow: Program → ProgramProject → CorporateProject → Exam
      const pipeline = [
        {
          $lookup: {
            from: "programprojects",
            localField: "_id",
            foreignField: "programId",
            as: "programProjects",
          },
        },
        {
          $unwind: "$programProjects",
        },
        {
          $lookup: {
            from: "corporateprojects",
            localField: "programProjects.projectId",
            foreignField: "projectId",
            as: "corporateProjects",
          },
        },
        {
          $unwind: "$corporateProjects",
        },
        {
          $lookup: {
            from: "exams",
            localField: "corporateProjects._id",
            foreignField: "corporateProjectId",
            as: "exams",
          },
        },
        {
          $unwind: "$exams",
        },
        {
          $match: {
            "exams.score": { $exists: true, $ne: null, $type: "number" },
          },
        },
        {
          $project: {
            score: "$exams.score",
          },
        },
        {
          $limit: 10000, // Limit to prevent infinite processing
        },
      ];

      const result = await Program.aggregate(pipeline);
      return result.map((item) => item.score).filter((score) => score != null);
    } catch (error) {
      logger.warn(
        `Error in optimized Xkorin scores calculation: ${error.message}`
      );
      // Fallback to a simplified calculation with limited data
      return await this.getFallbackXkorinScores();
    }
  }

  /**
   * Fallback method for Xkorin scores if aggregation fails
   * @returns {Promise<Array>} Array of scores
   */
  async getFallbackXkorinScores() {
    try {
      // Get a sample of programs instead of all programs
      const samplePrograms = await Program.find({}).limit(50);
      const programIds = samplePrograms.map((p) => p._id);
      const scores = [];

      if (programIds.length > 0) {
        const programProjects = await ProgramProject.find({
          programId: { $in: programIds },
        }).limit(1000);

        // Get all project IDs
        const projectIds = programProjects
          .map((pp) => pp.projectId)
          .filter((id) => id);

        if (projectIds.length > 0) {
          // Use CorporateProject to get corporateProjectIds
          const CorporateProject = require("../models/CorporateProject");
          const corporateProjects = await CorporateProject.find({
            projectId: { $in: projectIds },
          })
            .select("_id")
            .limit(1000)
            .lean();

          const corporateProjectIds = corporateProjects.map((cp) => cp._id);

          if (corporateProjectIds.length > 0) {
            // Get exams via corporateProjectId
            const exams = await Exam.find({
              corporateProjectId: { $in: corporateProjectIds },
              score: { $exists: true, $ne: null, $type: "number" },
            }).limit(1000);

            scores.push(
              ...exams
                .map((exam) => exam.score)
                .filter((score) => score != null)
            );
          }
        }
      }

      return scores;
    } catch (error) {
      logger.error(`Error in fallback Xkorin scores: ${error.message}`);
      return [];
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

    // Convert to percentages
    const total = scores.length;
    Object.keys(distribution).forEach((key) => {
      distribution[key] =
        Math.round((distribution[key] / total) * 100 * 10) / 10;
    });

    return distribution;
  }

  /**
   * Determine category based on score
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
   * Get the top category from distribution
   * @param {Object} distribution - Category distribution
   * @returns {Object} Top category with percentage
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

  async getProgramOrganizationDistribution(programId) {
    try {
      logger.info(
        `Getting organization distribution for program: ${programId}`
      );

      if (!programId || !this.isValidObjectId(programId)) {
        throw new CustomError("INVALID_PROGRAM_ID", 400, {
          en: "Invalid program ID format",
          fr: "Format d'ID de programme invalide",
        });
      }

      const program = await programStatsRepository.findProgramById(programId);
      if (!program) {
        throw new CustomError("PROGRAM_NOT_FOUND", 404, {
          en: "Program not found",
          fr: "Programme non trouvé",
        });
      }

      const participantsDemographics =
        await programStatsRepository.getParticipantsDemographics(programId);

      // Analyser la distribution des organisations
      const organizationStats = new Map();
      let totalParticipants = 0;
      let participantsWithOrganization = 0;

      participantsDemographics.forEach((participant) => {
        totalParticipants++;

        if (participant.organizationName) {
          participantsWithOrganization++;
          const orgName = participant.organizationName;

          if (organizationStats.has(orgName)) {
            const stats = organizationStats.get(orgName);
            stats.count++;
            stats.participants.push({
              email: participant.email,
              function: participant.userFunction,
              role: participant.userRole,
              status: participant.status,
            });
          } else {
            organizationStats.set(orgName, {
              name: orgName,
              count: 1,
              participants: [
                {
                  email: participant.email,
                  function: participant.userFunction,
                  role: participant.userRole,
                  status: participant.status,
                },
              ],
            });
          }
        }
      });

      // convert to array and sort by number of participants
      const organizationArray = Array.from(organizationStats.values()).sort(
        (a, b) => b.count - a.count
      );

      // calculate percentages
      const distribution = organizationArray.map((org, index) => ({
        organizationName: org.name,
        participantCount: org.count,
        percentage:
          totalParticipants > 0
            ? Math.round((org.count / totalParticipants) * 100 * 10) / 10
            : 0,
        color: this.generateSectorColor(index),
        participants: org.participants,
      }));

      // calculate organization coverage statistics
      const organizationCoverage =
        totalParticipants > 0
          ? Math.round(
            (participantsWithOrganization / totalParticipants) * 100 * 10
          ) / 10
          : 0;

      const result = {
        programName: program.name,
        totalParticipants,
        participantsWithOrganization,
        organizationCoverage,
        totalOrganizations: organizationArray.length,
        distribution,
        summary: {
          topOrganization:
            organizationArray.length > 0
              ? {
                name: organizationArray[0].name,
                count: organizationArray[0].count,
                percentage:
                  organizationArray[0].count > 0
                    ? Math.round(
                      (organizationArray[0].count / totalParticipants) *
                      100 *
                      10
                    ) / 10
                    : 0,
              }
              : null,
          averageParticipantsPerOrganization:
            organizationArray.length > 0
              ? Math.round(
                (participantsWithOrganization / organizationArray.length) * 10
              ) / 10
              : 0,
        },
      };

      logger.info(
        `Organization distribution retrieved for program: ${programId}`
      );
      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting organization distribution: ${error.message}`);
      throw new CustomError("ORGANIZATION_DISTRIBUTION_FAILED", 500, {
        en: "Failed to retrieve organization distribution",
        fr: "Échec de la récupération de la répartition des organisations",
      });
    }
  }

  isValidObjectId(id) {
    return /^[0-9a-fA-F]{24}$/.test(id);
  }
}

module.exports = new ProgramStatsService();
