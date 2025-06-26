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
const Imprint = require("../models/Imprint");

// Exceptions
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramCreationFailedError = require("../exceptions/programs/ProgramCreationFailedError");
const ProgramEligibilityCriteriaError = require("../exceptions/programs/ProgramEligibilityCriteriaError");
const ProgramAssessmentCriteriaError = require("../exceptions/programs/ProgramAssessmentCriteriaError");
const ProgramPhasesSetupError = require("../exceptions/programs/ProgramPhasesSetupError");
const StandardFieldNotFoundError = require("../exceptions/programs/StandardFieldNotFoundError");
const OptionNotFoundError = require("../exceptions/programs/OptionNotFoundError");
const PhaseIdRequiredError = require("../exceptions/programs/PhaseIdRequiredError");
const StepIdRequiredError = require("../exceptions/programs/StepIdRequiredError");
const StepPhaseMismatchError = require("../exceptions/programs/StepPhaseMismatchError");
const PhaseAlreadyExistsError = require("../exceptions/programs/PhaseAlreadyExistsError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const InvalidProgramDatesError = require("../exceptions/programs/InvalidProgramDatesError");
const institutionService = require("./InstitutionService");

/**
 * Service for program setup in multiple stages
 * Manages creation of general information, eligibility criteria,
 * assessment criteria, and phases/steps
 */
class ProgramSetupService {
  /**
   * Validates that all imprints in the array exist
   * @param {Array} imprintIds - Array of imprint IDs to validate
   * @throws {ImprintNotFoundError} If any imprint doesn't exist
   * @returns {Promise<boolean>} Returns true if all imprints exist
   */
  async validateImprints(imprintIds) {
    if (!imprintIds || !Array.isArray(imprintIds) || imprintIds.length === 0) {
      return true; // No imprints to validate, return true
    }

    logger.info(`Validating existence of ${imprintIds.length} imprints`);

    for (const imprintId of imprintIds) {
      const imprint = await Imprint.findById(imprintId);
      if (!imprint) {
        logger.error(`Imprint with ID ${imprintId} not found`);
        throw new ImprintNotFoundError();
      }
    }

    return true;
  }

  /**
   * Step 1: Creation of program general information
   * @param {Object} programData - General program data
   * @returns {Promise<Object>} Created program
   */
  async createGeneralInformation(programData) {
    try {
      logger.info("Creating program general information");

      // Verify institution
      const institution = await institutionService.getInstitutionById(
        programData.institutionId
      );
      if (!institution) {
        throw new InstitutionNotFoundError();
      }

      // Configure target institution if necessary
      if (programData.targetInstitutionId === "Nothing") {
        const defaultInstitution =
          await institutionService.getInstitutionByName("Xkorin");
        programData.targetInstitutionId = defaultInstitution._id;
      }

      // Validate imprints before creating the program
      if (programData.imprintIds) {
        await this.validateImprints(programData.imprintIds);
      }

      // Create program
      const newProgram = await programRepository.save(programData);

      // Associate imprints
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

      logger.info(`Program created successfully: ${newProgram._id}`);
      return newProgram;
    } catch (error) {
      logger.error(`Error creating general information: ${error.message}`);

      // Rethrow specific errors
      if (
        error instanceof InstitutionNotFoundError ||
        error instanceof ImprintNotFoundError ||
        error instanceof InvalidProgramDatesError
      ) {
        throw error;
      }

      throw new ProgramCreationFailedError();
    }
  }

  /**
   * Step 2: Adding eligibility criteria to the program
   * @param {string} programId - Program ID
   * @param {Array} eligibilityCriteria - List of eligibility criteria
   * @returns {Promise<Array>} List of created criteria
   */
  async addEligibilityCriteria(programId, eligibilityCriteria) {
    try {
      logger.info(`Adding eligibility criteria for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Create each eligibility criterion
      const createdCriteria = await Promise.all(
        eligibilityCriteria.map(async (criteria) => {
          // Verify that standard field exists
          const standardField = await standardFieldRepository.findById(
            criteria.standardFieldId
          );
          if (!standardField) {
            throw new StandardFieldNotFoundError();
          }

          // Verify that option exists (required for weighting)
          if (!criteria.optionId) {
            throw new Error("optionId is required for eligibility criteria");
          }

          const option = await optionRepository.findById(criteria.optionId);
          if (!option) {
            throw new OptionNotFoundError();
          }

          // Create eligibility criterion
          return await CriteriaEligibility.create({
            programId,
            standardFieldId: criteria.standardFieldId,
            optionId: criteria.optionId,
            name: criteria.name || standardField.name,
            description: criteria.description,
            validationRules: criteria.validationRules,
            isActive: true,
          });
        })
      );

      logger.info(
        `${createdCriteria.length} eligibility criteria added to program ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error(`Error adding eligibility criteria: ${error.message}`);
      if (
        !(
          error instanceof ProgramNotFoundError ||
          error instanceof StandardFieldNotFoundError ||
          error instanceof OptionNotFoundError
        )
      ) {
        throw new ProgramEligibilityCriteriaError();
      }
      throw error;
    }
  }

  /**
   * Step 3: Adding assessment criteria to the program
   * @param {string} programId - Program ID
   * @param {Array} assessmentCriteria - List of assessment criteria
   * @returns {Promise<Array>} List of created criteria
   */
  async addAssessmentCriteria(programId, assessmentCriteria) {
    try {
      logger.info(`Adding assessment criteria for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Create each assessment criterion
      const createdCriteria = await Promise.all(
        assessmentCriteria.map(async (criteria) => {
          // Verify that option exists
          const option = await optionRepository.findById(criteria.optionId);
          if (!option) {
            throw new OptionNotFoundError();
          }

          // Create assessment criterion
          return await CriteriaAssessment.create({
            programId,
            optionId: criteria.optionId,
            description: criteria.description,
          });
        })
      );

      logger.info(
        `${createdCriteria.length} assessment criteria added to program ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error(`Error adding assessment criteria: ${error.message}`);
      if (
        !(
          error instanceof ProgramNotFoundError ||
          error instanceof OptionNotFoundError
        )
      ) {
        throw new ProgramAssessmentCriteriaError();
      }
      throw error;
    }
  }

  /**
   * Step 4: Setting up program phases and steps
   * @param {string} programId - Program ID
   * @param {Array} phases - List of phases with their steps and dates
   * @returns {Promise<Array>} List of created phases
   */
  async setupProgramPhases(programId, phases) {
    try {
      logger.info(`Setting up phases for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Create PhaseProgram associations
      const createdPhasePrograms = await Promise.all(
        phases.map(async (phaseData) => {
          // Verify that phase ID is provided
          if (!phaseData.phaseId) {
            throw new PhaseIdRequiredError();
          }

          // Verify that phase exists
          const phase = await Phase.findById(phaseData.phaseId);
          if (!phase) {
            throw new ProgramPhasesSetupError();
          }

          // Verify if this phase is already associated with the program
          const existingPhaseProgram = await PhaseProgram.findOne({
            phaseId: phase._id,
            programId,
          });

          if (existingPhaseProgram) {
            throw new PhaseAlreadyExistsError();
          }

          // Prepare steps with their dates
          const steps = [];

          if (phaseData.steps && phaseData.steps.length > 0) {
            for (const stepData of phaseData.steps) {
              // Verify that step ID is provided
              if (!stepData.stepId) {
                throw new StepIdRequiredError();
              }

              // Verify that step exists
              const step = await Step.findById(stepData.stepId);
              if (!step) {
                throw new ProgramPhasesSetupError();
              }

              // Verify that step belongs to this phase
              if (step.phaseId.toString() !== phase._id.toString()) {
                throw new StepPhaseMismatchError();
              }

              // Add step with its dates
              steps.push({
                stepId: step._id,
                startDate: stepData.startDate,
                endDate: stepData.endDate,
              });
            }
          }

          // Create PhaseProgram association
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
        `${createdPhasePrograms.length} phases configured for program ${programId}`
      );
      return createdPhasePrograms;
    } catch (error) {
      logger.error(`Error setting up program phases: ${error.message}`);
      if (
        !(
          error instanceof ProgramNotFoundError ||
          error instanceof PhaseIdRequiredError ||
          error instanceof StepIdRequiredError ||
          error instanceof StepPhaseMismatchError ||
          error instanceof PhaseAlreadyExistsError
        )
      ) {
        throw new ProgramPhasesSetupError();
      }
      throw error;
    }
  }

  /**
   * Complete setup of a program in a single operation
   * @param {Object} programSetupData - Complete program setup data
   * @returns {Promise<Object>} Setup result with program and created elements
   */
  async setupCompleteProgram(programSetupData) {
    try {
      logger.info("Setting up complete program");
      const result = {};

      // Step 1: Create general information
      if (programSetupData.generalInfo) {
        // Validate imprints before creating the program
        if (programSetupData.generalInfo.imprintIds) {
          await this.validateImprints(programSetupData.generalInfo.imprintIds);
        }

        const program = await this.createGeneralInformation(
          programSetupData.generalInfo
        );
        result.program = program;
        const programId = program._id;

        // Step 2: Add eligibility criteria if provided
        if (
          programSetupData.eligibilityCriteria &&
          programSetupData.eligibilityCriteria.length > 0
        ) {
          result.eligibilityCriteria = await this.addEligibilityCriteria(
            programId,
            programSetupData.eligibilityCriteria
          );
        }

        // Step 3: Add assessment criteria if provided
        if (
          programSetupData.assessmentCriteria &&
          programSetupData.assessmentCriteria.length > 0
        ) {
          result.assessmentCriteria = await this.addAssessmentCriteria(
            programId,
            programSetupData.assessmentCriteria
          );
        }

        // Step 4: Setup phases if provided
        if (programSetupData.phases && programSetupData.phases.length > 0) {
          result.phases = await this.setupProgramPhases(
            programId,
            programSetupData.phases
          );
        }
      } else {
        throw new Error("General information is required for program setup");
      }

      logger.info("Complete program setup successful");
      return result;
    } catch (error) {
      logger.error(`Error during complete program setup: ${error.message}`);

      // Rethrow specific errors
      if (
        error instanceof InstitutionNotFoundError ||
        error instanceof ImprintNotFoundError ||
        error instanceof InvalidProgramDatesError ||
        error instanceof ProgramNotFoundError ||
        error instanceof StandardFieldNotFoundError ||
        error instanceof OptionNotFoundError
      ) {
        throw error;
      }

      throw error;
    }
  }
}

module.exports = new ProgramSetupService();
