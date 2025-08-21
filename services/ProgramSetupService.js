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
const { ProgramStatus } = require("../utils/enum");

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
const ProgramUpdateValidationFailedError = require("../exceptions/programs/ProgramUpdateValidationFailedError");
const ProgramUpdateUnauthorizedError = require("../exceptions/programs/ProgramUpdateUnauthorizedError");
const ProgramUpdateConflictError = require("../exceptions/programs/ProgramUpdateConflictError");
const ProgramSetupInvalidDatesError = require("../exceptions/programs/ProgramSetupInvalidDatesError");
const ProgramSetupMissingDataError = require("../exceptions/programs/ProgramSetupMissingDataError");
const ProgramSetupModificationFailedError = require("../exceptions/programs/ProgramSetupModificationFailedError");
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
   * If the program starts today, automatically:
   * - set program status to OPEN
   * - set the phase 'Identification of the Beneficiaries' to 'Current Phase'
   * - set the step 'Candidature' within that phase to 'In Progress'
   * @param {Object} program - Program mongoose document
   * @param {Array} createdPhasePrograms - Array<PhaseProgram> just created
   */
     async checkAndAutoOpenProgram(program, createdPhasePrograms) {
     try {
       if (!program || !program.startDate) {
         logger.info(`checkAndAutoOpenProgram: Program or startDate missing`);
         return;
       }

       const today = new Date();
       today.setHours(0, 0, 0, 0);
       const start = new Date(program.startDate);
       start.setHours(0, 0, 0, 0);

       logger.info(`checkAndAutoOpenProgram: today=${today.toISOString()}, start=${start.toISOString()}, program.startDate=${program.startDate}`);

       if (start.getTime() !== today.getTime()) {
         logger.info(`checkAndAutoOpenProgram: Date mismatch, not auto-opening. Today=${today.getTime()}, Start=${start.getTime()}`);
         return; // not created for today, nothing to auto-open
       }

       // 1) Open the program
       if (program.status !== ProgramStatus.OPEN) {
         program.status = ProgramStatus.OPEN;
         await program.save();
         logger.info(`Program ${program._id} set to OPEN automatically`);
       } else {
         logger.info(`Program ${program._id} already OPEN`);
       }

       if (!createdPhasePrograms || createdPhasePrograms.length === 0) {
         logger.info(`checkAndAutoOpenProgram: No phases to process`);
         return;
       }

       logger.info(`checkAndAutoOpenProgram: Processing ${createdPhasePrograms.length} phases`);

       // 2) Set current phase and step
       for (const pp of createdPhasePrograms) {
         try {
           const phase = await Phase.findById(pp.phaseId);
           if (!phase) {
             logger.warn(`checkAndAutoOpenProgram: Phase ${pp.phaseId} not found`);
             continue;
           }

           logger.info(`checkAndAutoOpenProgram: Checking phase "${phase.name}" (ID: ${phase._id})`);

           if (
             typeof phase.name === "string" &&
             phase.name.trim().toLowerCase() ===
               "identification of the beneficiaries".toLowerCase()
           ) {
             logger.info(`checkAndAutoOpenProgram: Found matching phase "${phase.name}"`);
             
             const phaseProgram = await PhaseProgram.findById(pp._id);
             if (!phaseProgram) {
               logger.warn(`checkAndAutoOpenProgram: PhaseProgram ${pp._id} not found`);
               continue;
             }

             // Mark phase as current
             phaseProgram.status = "Current Phase";
             logger.info(`checkAndAutoOpenProgram: Set phase "${phase.name}" to Current Phase`);

             // Find the 'Candidature' step among the steps of this phase
             let candidatureStepId = null;
             const stepIds = (phaseProgram.steps || []).map((s) => s.stepId);
             logger.info(`checkAndAutoOpenProgram: Found ${stepIds.length} steps in phase`);
             
             if (stepIds.length > 0) {
               const steps = await Step.find({ _id: { $in: stepIds } });
               logger.info(`checkAndAutoOpenProgram: Step names: ${steps.map(s => `"${s.name}"`).join(', ')}`);
               
               const candidature = steps.find(
                 (s) => s.name && s.name.trim().toLowerCase() === "candidature"
               );
               if (candidature) {
                 candidatureStepId = candidature._id.toString();
                 logger.info(`checkAndAutoOpenProgram: Found candidature step "${candidature.name}" (ID: ${candidatureStepId})`);
               } else {
                 logger.warn(`checkAndAutoOpenProgram: No "candidature" step found. Available steps: ${steps.map(s => `"${s.name}"`).join(', ')}`);
               }
             }

             // Update step status to 'In Progress' if found
             if (candidatureStepId) {
               phaseProgram.steps = (phaseProgram.steps || []).map((s) => {
                 if (s.stepId.toString() === candidatureStepId) {
                   s.status = "In Progress";
                   logger.info(`checkAndAutoOpenProgram: Set step to "In Progress"`);
                 }
                 return s;
               });
             }

             await phaseProgram.save();
             logger.info(
               `Phase '${phase.name}' set to Current Phase and step 'Candidature' set to In Progress for program ${program._id}`
             );

             // Only the first matching phase needs to be updated
             break;
           } else {
             logger.info(`checkAndAutoOpenProgram: Phase "${phase.name}" does not match "identification of the beneficiaries"`);
           }
         } catch (innerErr) {
           logger.error(
             `Failed to auto-open phase/step for program ${program._id}: ${innerErr.message}`
           );
         }
       }
     } catch (e) {
       logger.error(
         `Auto open program post-setup failed for program ${program?._id}: ${e.message}`
       );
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

        // Step 5: Check if program should be auto-opened (created today)
        await this.checkAndAutoOpenProgram(result.program, result.phases);
        
        // Step 6: Reload phases to reflect any auto-opening changes
        if (result.phases && result.phases.length > 0) {
          const PhaseProgram = require("../models/PhaseProgram");
          result.phases = await PhaseProgram.find({ programId: result.program._id });
          logger.info(`Reloaded ${result.phases.length} phases after auto-opening check`);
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

  /**
   * Update a complete program in a single operation
   * @param {string} programId - Program ID to update
   * @param {Object} programSetupData - Complete program setup data for update
   * @returns {Promise<Object>} Update result with program and updated elements
   */
  async updateCompleteProgram(programId, programSetupData) {
    try {
      logger.info(`Updating complete program: ${programId}`);

      // Check if program exists
      const existingProgram = await programRepository.findById(programId);
      if (!existingProgram) {
        throw new ProgramNotFoundError();
      }

      const result = {};

      // Step 1: Update general information if provided
      if (programSetupData.generalInfo) {
        // Verify institution if changed
        if (programSetupData.generalInfo.institutionId) {
          const institution = await institutionService.getInstitutionById(
            programSetupData.generalInfo.institutionId
          );
          if (!institution) {
            throw new InstitutionNotFoundError();
          }
        }

        // Configure target institution if necessary
        if (programSetupData.generalInfo.targetInstitutionId === "Nothing") {
          const defaultInstitution =
            await institutionService.getInstitutionByName("Xkorin");
          programSetupData.generalInfo.targetInstitutionId = defaultInstitution._id;
        }

        // Validate imprints if provided
        if (programSetupData.generalInfo.imprintIds) {
          await this.validateImprints(programSetupData.generalInfo.imprintIds);
        }

        // Update program general information
        const updatedProgram = await programRepository.update(
          programId,
          programSetupData.generalInfo
        );
        result.program = updatedProgram;

        // Update imprints associations if provided
        if (programSetupData.generalInfo.imprintIds) {
          // Remove existing associations
          await programImprintService.deleteByProgramId(programId);
          
          // Create new associations
          if (programSetupData.generalInfo.imprintIds.length > 0) {
            await Promise.all(
              programSetupData.generalInfo.imprintIds.map(async (imprintId) => {
                return await programImprintService.create({
                  imprintId,
                  programId: programId,
                });
              })
            );
          }
        }
      }

      // Step 2: Update eligibility criteria if provided
      if (
        programSetupData.eligibilityCriteria &&
        Array.isArray(programSetupData.eligibilityCriteria)
      ) {
        // Remove existing eligibility criteria
        await CriteriaEligibility.deleteMany({ programId });
        
        // Add new eligibility criteria if any
        if (programSetupData.eligibilityCriteria.length > 0) {
          result.eligibilityCriteria = await this.addEligibilityCriteria(
            programId,
            programSetupData.eligibilityCriteria
          );
        } else {
          result.eligibilityCriteria = [];
        }
      }

      // Step 3: Update assessment criteria if provided
      if (
        programSetupData.assessmentCriteria &&
        Array.isArray(programSetupData.assessmentCriteria)
      ) {
        // Remove existing assessment criteria
        await CriteriaAssessment.deleteMany({ programId });
        
        // Add new assessment criteria if any
        if (programSetupData.assessmentCriteria.length > 0) {
          result.assessmentCriteria = await this.addAssessmentCriteria(
            programId,
            programSetupData.assessmentCriteria
          );
        } else {
          result.assessmentCriteria = [];
        }
      }

      // Step 4: Update phases if provided
      if (programSetupData.phases && Array.isArray(programSetupData.phases)) {
        // Remove existing phase programs
        await PhaseProgram.deleteMany({ programId });
        
        // Add new phases if any
        if (programSetupData.phases.length > 0) {
          result.phases = await this.setupProgramPhases(
            programId,
            programSetupData.phases
          );
        } else {
          result.phases = [];
        }
      }

      // Get the updated program for auto-opening check
      const finalProgram = result.program || existingProgram;
      
      // Step 5: Check if program should be auto-opened (if updated to start today)
      if (result.phases) {
        await this.checkAndAutoOpenProgram(finalProgram, result.phases);
        
        // Reload phases to reflect any auto-opening changes
        if (result.phases.length > 0) {
          result.phases = await PhaseProgram.find({ programId: programId });
          logger.info(`Reloaded ${result.phases.length} phases after auto-opening check`);
        }
      }

      logger.info(`Complete program update successful for program: ${programId}`);
      return result;
    } catch (error) {
      logger.error(`Error during complete program update: ${error.message}`);

      // Rethrow specific errors
      if (
        error instanceof ProgramNotFoundError ||
        error instanceof InstitutionNotFoundError ||
        error instanceof ImprintNotFoundError ||
        error instanceof InvalidProgramDatesError ||
        error instanceof StandardFieldNotFoundError ||
        error instanceof OptionNotFoundError ||
        error instanceof ProgramUpdateValidationFailedError ||
        error instanceof ProgramUpdateUnauthorizedError ||
        error instanceof ProgramUpdateConflictError ||
        error instanceof ProgramSetupInvalidDatesError ||
        error instanceof ProgramSetupMissingDataError
      ) {
        throw error;
      }

      throw new ProgramSetupModificationFailedError();
    }
  }
}

module.exports = new ProgramSetupService();
