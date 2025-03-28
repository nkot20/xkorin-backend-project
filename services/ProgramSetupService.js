const mongoose = require("mongoose");
const logger = require("../logger");
const Program = require("../models/Program");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const CriteriaAssessment = require("../models/CriteriaAssessment");
const Phase = require("../models/Phase");
const Step = require("../models/Step");
const PhaseProgram = require("../models/PhaseProgram");
const programRepository = require("../repositories/ProgramRepository");
const phaseService = require("./PhaseService");
const standardFieldRepository = require("../repositories/StandardFieldRepository");
const optionRepository = require("../repositories/OptionRepository");
const programImprintService = require("./ProgramImprintService");

// Exceptions
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramCreationFailedError = require("../exceptions/programs/ProgramCreationFailedError");
const CustomError = require("../exceptions/CustomError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const institutionService = require("./InstitutionService");

/**
 * Service pour la configuration des programmes en plusieurs étapes
 * Gère la création des informations générales, critères d'éligibilité,
 * critères d'évaluation, et phases/étapes
 */
class ProgramSetupService {
  /**
   * Étape 1: Création des informations générales du programme
   * @param {Object} programData - Données générales du programme
   * @returns {Promise<Object>} Programme créé
   */
  async createGeneralInformation(programData) {
    try {
      logger.info("Création des informations générales du programme");

      // Vérifier l'institution
      const institution = await institutionService.getInstitutionById(
        programData.institutionId
      );
      if (!institution) {
        throw new InstitutionNotFoundError();
      }

      // Configurer l'institution cible si nécessaire
      if (programData.targetInstitutionId === "Nothing") {
        const defaultInstitution =
          await institutionService.getInstitutionByName("Xkorin");
        programData.targetInstitutionId = defaultInstitution._id;
      }

      // Créer le programme
      const newProgram = await programRepository.save(programData);

      // Associer les empreintes
      if (programData.imprintIds && programData.imprintIds.length > 0) {
        await Promise.all(
          programData.imprintIds.map(async (imprintId) => {
            return await programImprintService.create({
              imprintId,
              programId: newProgram._id,
            });
          })
        );
      }

      logger.info(`Programme créé avec succès: ${newProgram._id}`);
      return newProgram;
    } catch (error) {
      logger.error(
        `Erreur lors de la création des informations générales: ${error.message}`
      );
      throw new ProgramCreationFailedError();
    }
  }

  /**
   * Étape 2: Ajout des critères d'éligibilité au programme
   * @param {string} programId - ID du programme
   * @param {Array} eligibilityCriteria - Liste des critères d'éligibilité
   * @returns {Promise<Array>} Liste des critères créés
   */
  async addEligibilityCriteria(programId, eligibilityCriteria) {
    try {
      logger.info(
        `Ajout des critères d'éligibilité pour le programme: ${programId}`
      );

      // Vérifier que le programme existe
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Créer chaque critère d'éligibilité
      const createdCriteria = await Promise.all(
        eligibilityCriteria.map(async (criteria) => {
          // Vérifier que le standard field existe
          const standardField = await standardFieldRepository.findById(
            criteria.standardFieldId
          );
          if (!standardField) {
            throw new CustomError("STANDARD_FIELD_NOT_FOUND", 404, {
              en: "Standard field not found",
              fr: "Champ standard non trouvé",
            });
          }

          // Créer le critère d'éligibilité
          return await CriteriaEligibility.create({
            programId,
            standardFieldId: criteria.standardFieldId,
            name: criteria.name || standardField.name,
            description: criteria.description,
            validationRules: criteria.validationRules,
            isActive: true,
          });
        })
      );

      logger.info(
        `${createdCriteria.length} critères d'éligibilité ajoutés au programme ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error(
        `Erreur lors de l'ajout des critères d'éligibilité: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Étape 3: Ajout des critères d'évaluation au programme
   * @param {string} programId - ID du programme
   * @param {Array} assessmentCriteria - Liste des critères d'évaluation
   * @returns {Promise<Array>} Liste des critères créés
   */
  async addAssessmentCriteria(programId, assessmentCriteria) {
    try {
      logger.info(
        `Ajout des critères d'évaluation pour le programme: ${programId}`
      );

      // Vérifier que le programme existe
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Créer chaque critère d'évaluation
      const createdCriteria = await Promise.all(
        assessmentCriteria.map(async (criteria) => {
          // Vérifier que l'option existe
          const option = await optionRepository.findById(criteria.optionId);
          if (!option) {
            throw new CustomError("OPTION_NOT_FOUND", 404, {
              en: "Option not found",
              fr: "Option non trouvée",
            });
          }

          // Créer le critère d'évaluation
          return await CriteriaAssessment.create({
            programId,
            optionId: criteria.optionId,
            description: criteria.description,
          });
        })
      );

      logger.info(
        `${createdCriteria.length} critères d'évaluation ajoutés au programme ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error(
        `Erreur lors de l'ajout des critères d'évaluation: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Étape 4: Configuration des phases et étapes du programme
   * @param {string} programId - ID du programme
   * @param {Array} phases - Liste des phases avec leurs étapes et dates
   * @returns {Promise<Array>} Liste des phases créées
   */
  async setupProgramPhases(programId, phases) {
    try {
      logger.info(`Configuration des phases pour le programme: ${programId}`);

      // Vérifier que le programme existe
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Créer les associations PhaseProgram
      const createdPhasePrograms = await Promise.all(
        phases.map(async (phaseData) => {
          // Vérifier que l'ID de phase est fourni
          if (!phaseData.phaseId) {
            throw new CustomError("PHASE_ID_REQUIRED", 400, {
              en: "Phase ID is required",
              fr: "L'ID de la phase est requis",
            });
          }

          // Vérifier que la phase existe
          const phase = await Phase.findById(phaseData.phaseId);
          if (!phase) {
            throw new CustomError("PHASE_NOT_FOUND", 404, {
              en: `Phase with ID ${phaseData.phaseId} not found`,
              fr: `Phase avec l'ID ${phaseData.phaseId} non trouvée`,
            });
          }

          // Vérifier si cette phase est déjà associée au programme
          const existingPhaseProgram = await PhaseProgram.findOne({
            phaseId: phase._id,
            programId,
          });

          if (existingPhaseProgram) {
            throw new CustomError("PHASE_ALREADY_EXISTS", 400, {
              en: `Phase ${phase.name} is already associated with this program`,
              fr: `La phase ${phase.name} est déjà associée à ce programme`,
            });
          }

          // Préparer les étapes avec leurs dates
          const steps = [];

          if (phaseData.steps && phaseData.steps.length > 0) {
            for (const stepData of phaseData.steps) {
              // Vérifier que l'ID d'étape est fourni
              if (!stepData.stepId) {
                throw new CustomError("STEP_ID_REQUIRED", 400, {
                  en: "Step ID is required",
                  fr: "L'ID de l'étape est requis",
                });
              }

              // Vérifier que l'étape existe
              const step = await Step.findById(stepData.stepId);
              if (!step) {
                throw new CustomError("STEP_NOT_FOUND", 404, {
                  en: `Step with ID ${stepData.stepId} not found`,
                  fr: `Étape avec l'ID ${stepData.stepId} non trouvée`,
                });
              }

              // Vérifier que l'étape appartient à cette phase
              if (step.phaseId.toString() !== phase._id.toString()) {
                throw new CustomError("STEP_PHASE_MISMATCH", 400, {
                  en: `Step ${step.name} does not belong to phase ${phase.name}`,
                  fr: `L'étape ${step.name} n'appartient pas à la phase ${phase.name}`,
                });
              }

              // Ajouter l'étape avec ses dates
              steps.push({
                stepId: step._id,
                startDate: stepData.startDate,
                endDate: stepData.endDate,
              });
            }
          }

          // Créer l'association PhaseProgram
          return await PhaseProgram.create({
            phaseId: phase._id,
            programId,
            startDate: phaseData.startDate,
            endDate: phaseData.endDate,
            steps,
          });
        })
      );

      logger.info(
        `${createdPhasePrograms.length} phases configurées pour le programme ${programId}`
      );
      return createdPhasePrograms;
    } catch (error) {
      logger.error(
        `Erreur lors de la configuration des phases: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Configuration complète d'un programme en une seule opération
   * @param {Object} programSetupData - Données complètes du programme
   * @returns {Promise<Object>} Programme configuré avec toutes ses données associées
   */
  async setupCompleteProgram(programSetupData) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Étape 1: Informations générales
      const program = await this.createGeneralInformation(
        programSetupData.generalInfo
      );

      // Étape 2: Critères d'éligibilité (si fournis)
      let eligibilityCriteria = [];
      if (
        programSetupData.eligibilityCriteria &&
        programSetupData.eligibilityCriteria.length > 0
      ) {
        eligibilityCriteria = await this.addEligibilityCriteria(
          program._id,
          programSetupData.eligibilityCriteria
        );
      }

      // Étape 3: Critères d'évaluation (si fournis)
      let assessmentCriteria = [];
      if (
        programSetupData.assessmentCriteria &&
        programSetupData.assessmentCriteria.length > 0
      ) {
        assessmentCriteria = await this.addAssessmentCriteria(
          program._id,
          programSetupData.assessmentCriteria
        );
      }

      // Étape 4: Phases et étapes (si fournis)
      let programPhases = [];
      if (programSetupData.phases && programSetupData.phases.length > 0) {
        programPhases = await this.setupProgramPhases(
          program._id,
          programSetupData.phases
        );
      }

      await session.commitTransaction();
      session.endSession();

      logger.info(`Programme ${program._id} configuré avec succès`);

      // Retourner un objet avec toutes les données
      return {
        program,
        eligibilityCriteria,
        assessmentCriteria,
        programPhases,
      };
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      logger.error(
        `Erreur lors de la configuration complète du programme: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new ProgramSetupService();
