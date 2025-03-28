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
const institutionService = require("./InstitutionService");

/**
 * Service for program setup in multiple stages
 * Manages creation of general information, eligibility criteria,
 * assessment criteria, and phases/steps
 */
class ProgramSetupService {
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

          // Create eligibility criterion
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
        `${createdCriteria.length} eligibility criteria added to program ${programId}`
      );
      return createdCriteria;
    } catch (error) {
      logger.error(`Error adding eligibility criteria: ${error.message}`);
      if (
        !(
          error instanceof ProgramNotFoundError ||
          error instanceof StandardFieldNotFoundError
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
   * Complete program setup in a single operation
   * @param {Object} programSetupData - Complete program data
   * @returns {Promise<Object>} Configured program with all associated data
   */
  async setupCompleteProgram(programSetupData) {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Step 1: General information
      const program = await this.createGeneralInformation(
        programSetupData.generalInfo
      );

      // Step 2: Eligibility criteria (if provided)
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

      // Step 3: Assessment criteria (if provided)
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

      // Step 4: Phases and steps (if provided)
      let programPhases = [];
      if (programSetupData.phases && programSetupData.phases.length > 0) {
        programPhases = await this.setupProgramPhases(
          program._id,
          programSetupData.phases
        );
      }

      await session.commitTransaction();
      session.endSession();

      logger.info(`Program ${program._id} configured successfully`);

      // Return object with all data
      return {
        program,
        eligibilityCriteria,
        assessmentCriteria,
        programPhases,
      };
    } catch (error) {
      await session.abortTransaction();
      session.endSession();
      logger.error(`Error during complete program setup: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ProgramSetupService();
