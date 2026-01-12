const mongoose = require("mongoose");
const logger = require("../logger");
const { validatePhoneNumber } = require("../utils/phoneValidation");
const {
  validateCriterion,
  filterOptionalCriteria,
  requiresCriteria,
} = require("../utils/criteriaValidation");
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
const userOrganizationRepository = require("../repositories/UserOrganizationRepository");
const Imprint = require("../models/Imprint");
const { ProgramStatus, UserType } = require("../utils/enum");

// Import des nouveaux modèles
const {
  ProgIntActors,
  UserOrganisation,
  ProgramLocation,
  City,
  Country,
} = require("../models");
const User = require("../models/User");
const ProgramStep = require("../models/ProgramStep");
const StandardField = require("../models/StandardField");
const Currency = require("../models/Currency");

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
   * Creates program stakeholders as Prog_Int_Actors
   * @param {string} programId - Program ID
   * @param {Array} stakeholders - Array of stakeholder objects
   * @returns {Promise<Array>} Array of created Prog_Int_Actors
   */
  async createProgramStakeholders(programId, stakeholders) {
    try {
      logger.info(`Creating stakeholders for program: ${programId}`);

      if (
        !stakeholders ||
        !Array.isArray(stakeholders) ||
        stakeholders.length === 0
      ) {
        logger.info("No stakeholders to create");
        return [];
      }

      // Validate that at least one programCoordinator exists
      const hasCoordinator = stakeholders.some(
        (s) => s.role === "programCoordinator"
      );
      if (!hasCoordinator) {
        throw new Error(
          "At least one stakeholder with role 'programCoordinator' is required"
        );
      }

      const createdStakeholders = [];

      for (const stakeholder of stakeholders) {
        // For now, we'll create a basic UserOrganisation if needed
        // In a real implementation, you might want to find existing users/organizations
        let userOrgId;

        // This is a simplified approach - in practice, you'd want to:
        // 1. Find existing user by email
        // 2. Find or create appropriate organization
        // 3. Link them via UserOrganisation
        const tempUserOrg = await UserOrganisation.create({
          organisation_id: [], // Would be filled with actual organization
          user_id: [], // Would be filled with actual user
          function: stakeholder.role,
        });
        userOrgId = tempUserOrg._id;

        const progIntActor = await ProgIntActors.create({
          creator: stakeholder.email,
          role: stakeholder.role,
          UserOrganisationId: userOrgId,
          ProgramId: programId,
        });

        createdStakeholders.push(progIntActor);
      }

      logger.info(
        `Created ${createdStakeholders.length} stakeholders for program ${programId}`
      );
      return createdStakeholders;
    } catch (error) {
      logger.error(`Error creating program stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Creates program location using ProgramLocation model
   * @param {string} programId - Program ID
   * @param {string} locationString - Location string (city, country format)
   * @returns {Promise<Object|null>} Created ProgramLocation or null if no location
   */
  async createProgramLocation(programId, locationString) {
    try {
      if (!locationString) {
        logger.info("No location specified for program");
        return null;
      }

      logger.info(
        `Creating location for program: ${programId}, location: ${locationString}`
      );

      // Parse location string - assuming format like "Paris, France"
      const locationParts = locationString
        .split(",")
        .map((part) => part.trim());

      if (locationParts.length < 2) {
        logger.warn(
          `Invalid location format: ${locationString}. Expected format: "City, Country"`
        );
        return null;
      }

      const cityName = locationParts[0];
      const countryName = locationParts[1];

      // Find city and country - in a real implementation, you'd have more sophisticated matching
      const country = await Country.findOne({
        name: { $regex: new RegExp(countryName, "i") },
      });

      if (!country) {
        logger.warn(`Country not found: ${countryName}`);
        return null;
      }

      const city = await City.findOne({
        name: { $regex: new RegExp(cityName, "i") },
      });

      if (!city) {
        logger.warn(`City not found: ${cityName}`);
        return null;
      }

      const programLocation = await ProgramLocation.create({
        programId,
        cityId: city._id,
        countryId: country._id,
      });

      logger.info(`Created program location: ${programLocation._id}`);
      return programLocation;
    } catch (error) {
      logger.error(`Error creating program location: ${error.message}`);
      throw error;
    }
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

          // Validate that entity matches the standardField's entity
          const entity = criteria.entity || "applicant";
          if (!standardField.entity.includes(entity)) {
            throw new Error(
              `Entity mismatch: criterion has entity "${entity}" but StandardField "${
                standardField.name
              }" only supports [${standardField.entity.join(
                ", "
              )}]. Please use entity: "${
                standardField.entity[0]
              }" for this field.`
            );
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
            entity,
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

      logger.info(
        `checkAndAutoOpenProgram: today=${today.toISOString()}, start=${start.toISOString()}, program.startDate=${
          program.startDate
        }`
      );

      if (start.getTime() !== today.getTime()) {
        logger.info(
          `checkAndAutoOpenProgram: Date mismatch, not auto-opening. Today=${today.getTime()}, Start=${start.getTime()}`
        );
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

      logger.info(
        `checkAndAutoOpenProgram: Processing ${createdPhasePrograms.length} phases`
      );

      // 2) Set current phase and step
      for (const pp of createdPhasePrograms) {
        try {
          const phase = await Phase.findById(pp.phaseId);
          if (!phase) {
            logger.warn(
              `checkAndAutoOpenProgram: Phase ${pp.phaseId} not found`
            );
            continue;
          }

          logger.info(
            `checkAndAutoOpenProgram: Checking phase "${phase.name}" (ID: ${phase._id})`
          );

          if (
            typeof phase.name === "string" &&
            phase.name.trim().toLowerCase() ===
              "identification of the beneficiaries".toLowerCase()
          ) {
            logger.info(
              `checkAndAutoOpenProgram: Found matching phase "${phase.name}"`
            );

            const phaseProgram = await PhaseProgram.findById(pp._id);
            if (!phaseProgram) {
              logger.warn(
                `checkAndAutoOpenProgram: PhaseProgram ${pp._id} not found`
              );
              continue;
            }

            // Mark phase as current
            phaseProgram.status = "Current Phase";
            logger.info(
              `checkAndAutoOpenProgram: Set phase "${phase.name}" to Current Phase`
            );

            // Find the 'Candidature' step among the steps of this phase
            let candidatureStepId = null;
            const stepIds = (phaseProgram.steps || []).map((s) => s.stepId);
            logger.info(
              `checkAndAutoOpenProgram: Found ${stepIds.length} steps in phase`
            );

            if (stepIds.length > 0) {
              const steps = await Step.find({ _id: { $in: stepIds } });
              logger.info(
                `checkAndAutoOpenProgram: Step names: ${steps
                  .map((s) => `"${s.name}"`)
                  .join(", ")}`
              );

              const candidature = steps.find(
                (s) => s.name && s.name.trim().toLowerCase() === "candidature"
              );
              if (candidature) {
                candidatureStepId = candidature._id.toString();
                logger.info(
                  `checkAndAutoOpenProgram: Found candidature step "${candidature.name}" (ID: ${candidatureStepId})`
                );
              } else {
                logger.warn(
                  `checkAndAutoOpenProgram: No "candidature" step found. Available steps: ${steps
                    .map((s) => `"${s.name}"`)
                    .join(", ")}`
                );
              }
            }

            // Update step status to 'In Progress' if found
            if (candidatureStepId) {
              phaseProgram.steps = (phaseProgram.steps || []).map((s) => {
                if (s.stepId.toString() === candidatureStepId) {
                  s.status = "In Progress";
                  logger.info(
                    `checkAndAutoOpenProgram: Set step to "In Progress"`
                  );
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
            logger.info(
              `checkAndAutoOpenProgram: Phase "${phase.name}" does not match "identification of the beneficiaries"`
            );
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
   * Complete setup of a program in a single operation with new structure
   * @param {Object} programSetupData - Complete program setup data
   * @returns {Promise<Object>} Setup result with program and created elements
   */
  async setupCompleteProgram(programSetupData) {
    try {
      logger.info("Setting up complete program with new structure");
      const result = {};

      // Validate required data structure
      if (!programSetupData.generalInformation) {
        throw new Error("generalInformation is required for program setup");
      }

      const generalInfo = programSetupData.generalInformation;

      // Step 1: Create general information
      const programData = {
        name: generalInfo.name,
        acronym: generalInfo.acronym,
        category: generalInfo.category,
        description: generalInfo.description,
        generalObjective: generalInfo.generalObjective,
        specificObjectives: generalInfo.specificObjectives,
        totalAmountAllocated: generalInfo.totalAmountAllocated,
        currency: generalInfo.currency,
        participantCount: generalInfo.participantCount,
        logoUrl: generalInfo.logoUrl,
        startDate: programSetupData.planning?.startDate,
        // Map existing fields for compatibility
        institutionId:
          generalInfo.institutionId || programSetupData.institutionId,
        targetInstitutionId:
          generalInfo.targetInstitutionId ||
          programSetupData.targetInstitutionId,
        imprintIds: programSetupData.imprints || generalInfo.imprintIds,
      };

      // Validate imprints before creating the program
      if (programData.imprintIds) {
        await this.validateImprints(programData.imprintIds);
      }

      const program = await this.createGeneralInformation(programData);
      result.program = program;
      const programId = program._id;

      // Step 2: Create stakeholders (Prog_Int_Actors)
      if (generalInfo.stakeholders && generalInfo.stakeholders.length > 0) {
        result.stakeholders = await this.createProgramStakeholders(
          programId,
          generalInfo.stakeholders
        );
      }

      // Step 3: Create program location
      if (generalInfo.location) {
        result.location = await this.createProgramLocation(
          programId,
          generalInfo.location
        );
      }

      // Step 4: Add eligibility criteria if provided
      if (
        programSetupData.eligibility &&
        programSetupData.eligibility.criteria
      ) {
        const eligibilityCriteria = this.transformEligibilityCriteria(
          programSetupData.eligibility
        );
        if (eligibilityCriteria.length > 0) {
          result.eligibilityCriteria = await this.addEligibilityCriteria(
            programId,
            eligibilityCriteria
          );
        }
      }

      // Step 5: Add assessment criteria if provided (evaluation)
      if (programSetupData.evaluation && programSetupData.evaluation.criteria) {
        const assessmentCriteria = this.transformAssessmentCriteria(
          programSetupData.evaluation.criteria
        );
        if (assessmentCriteria.length > 0) {
          result.assessmentCriteria = await this.addAssessmentCriteria(
            programId,
            assessmentCriteria
          );
        }
      }

      // Step 6: Setup phases if provided (planning)
      if (programSetupData.planning && programSetupData.planning.phases) {
        const phases = this.transformPhasesData(
          programSetupData.planning.phases,
          programSetupData.planning.startDate
        );
        if (phases.length > 0) {
          result.phases = await this.setupProgramPhases(programId, phases);
        }
      }

      // Step 7: Check if program should be auto-opened (created today)
      await this.checkAndAutoOpenProgram(result.program, result.phases);

      // Step 8: Reload phases to reflect any auto-opening changes
      if (result.phases && result.phases.length > 0) {
        const PhaseProgram = require("../models/PhaseProgram");
        result.phases = await PhaseProgram.find({
          programId: result.program._id,
        });
        logger.info(
          `Reloaded ${result.phases.length} phases after auto-opening check`
        );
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
   * Transforms new eligibility criteria structure to old format
   * @param {Object} eligibilityData - New eligibility data structure
   * @returns {Array} Transformed eligibility criteria
   */
  transformEligibilityCriteria(eligibilityData) {
    try {
      if (
        !eligibilityData.criteria ||
        !Array.isArray(eligibilityData.criteria)
      ) {
        return [];
      }

      return eligibilityData.criteria.map((criterion) => ({
        standardFieldId: criterion.standardFieldId,
        optionId: criterion.optionId || null, // May need to be mapped from condition/value
        name: criterion.name || criterion.standardFieldId,
        description: `${criterion.condition}: ${JSON.stringify(
          criterion.value
        )}`,
        validationRules: {
          entity: criterion.entity || "applicant",
          condition: criterion.condition,
          value: criterion.value,
        },
      }));
    } catch (error) {
      logger.error(`Error transforming eligibility criteria: ${error.message}`);
      return [];
    }
  }

  /**
   * Transforms new assessment criteria structure to old format
   * @param {Array} evaluationCriteria - New evaluation criteria array
   * @returns {Array} Transformed assessment criteria
   */
  transformAssessmentCriteria(evaluationCriteria) {
    try {
      if (!Array.isArray(evaluationCriteria)) {
        return [];
      }

      return evaluationCriteria.map((criterion) => ({
        optionId: criterion.optionId || null, // May need to be created or mapped
        description: `${criterion.name}: ${criterion.description} (Importance: ${criterion.importance}/7)`,
        name: criterion.name,
        importance: criterion.importance,
      }));
    } catch (error) {
      logger.error(`Error transforming assessment criteria: ${error.message}`);
      return [];
    }
  }

  /**
   * Transforms new phases structure to old format
   * @param {Array} phasesData - New phases data array
   * @param {string} startDate - Program start date
   * @returns {Array} Transformed phases data
   */
  transformPhasesData(phasesData, startDate) {
    try {
      if (!Array.isArray(phasesData) || !startDate) {
        return [];
      }

      let currentDate = new Date(startDate);

      return phasesData.map((phase) => {
        const phaseStartDate = new Date(currentDate);
        const phaseEndDate = new Date(
          currentDate.getTime() + phase.durationInDays * 24 * 60 * 60 * 1000
        );

        // Update current date for next phase
        currentDate = new Date(phaseEndDate.getTime() + 24 * 60 * 60 * 1000); // Add 1 day gap

        return {
          phaseId: phase.phaseId,
          startDate: phaseStartDate,
          endDate: phaseEndDate,
          steps: phase.steps || [], // If steps are provided
        };
      });
    } catch (error) {
      logger.error(`Error transforming phases data: ${error.message}`);
      return [];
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
          programSetupData.generalInfo.targetInstitutionId =
            defaultInstitution._id;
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
          logger.info(
            `Reloaded ${result.phases.length} phases after auto-opening check`
          );
        }
      }

      logger.info(
        `Complete program update successful for program: ${programId}`
      );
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

  /**
   * Creates a new program with simplified structure (without PhaseProgram)
   * @param {Object} programData - New program data structure
   * @returns {Promise<Object>} Created program with associated data
   */
  async createNewProgram(
    programData,
    creatorUser = null,
    organizationId = null
  ) {
    try {
      logger.info("Creating new program with simplified structure");

      const {
        generalInformation,
        program_In_Actors,
        eligibility,
        evaluation,
        imprints,
        planning,
        programSteps,
      } = programData;

      // 1. Validate imprints if provided
      if (imprints && imprints.length > 0) {
        await this.validateImprints(imprints);
      }

      // 1.5. Validate currency
      await this.validateCurrency(generalInformation.currency);

      // 2. Calculate end date from planning
      const startDate = new Date(planning.startDate);
      const endDate = new Date(
        startDate.getTime() + planning.durationInDays * 24 * 60 * 60 * 1000
      );

      // 3. Create the main program document
      const programPayload = {
        name: generalInformation.name,
        acronym: generalInformation.acronym || "",
        category: generalInformation.category,
        description: generalInformation.description,
        generalObjective: generalInformation.generalObjective || "",
        specificObjectives: generalInformation.specificObjectives || [],
        totalAmountAllocated: generalInformation.totalAmountAllocated,
        currency: generalInformation.currency,
        participantCount: generalInformation.participantCount,
        executionLocation: generalInformation.location || "",
        logoProgram: generalInformation.logoUrl || "",
        startDate: startDate,
        endDate: endDate,
        status: ProgramStatus.NOT_OPEN,
        aim:
          generalInformation.category === "financing"
            ? "Financing"
            : generalInformation.category === "training"
            ? "Grant"
            : "Support", // Map category to valid AimType
        eligibility: {
          applicantType: eligibility?.applicantType || "legalEntity",
          criteria: [], // Will be populated after creating eligibility criteria
        },
        criteriaAssessmentIds: {
          criteria: [], // Will be populated after creating assessment criteria
        },
        imprintIds: imprints || [],
      };

      // 4. Create program actors (Prog_Int_Actors) FIRST
      const createdActors = [];
      if (program_In_Actors && program_In_Actors.length > 0) {
        for (const actor of program_In_Actors) {
          // 1. Find or create user by email
          let user = await User.findOne({ email: actor.email });
          if (!user) {
            // Create a basic user if not exists
            user = new User({
              name: actor.name,
              email: actor.email,
              mobile_no: actor.phone || "",
              type: "institution", // Default type
              role: [1], // Default role
              status: "Active",
            });
            await user.save();
            logger.info(`Created new user: ${user.email}`);
          }

          // 2. Create or find UserOrganisation link
          let userOrganisation = null;
          if (organizationId) {
            userOrganisation = await UserOrganisation.findOne({
              user_id: user._id,
              organisation_id: organizationId,
            });

            if (!userOrganisation) {
              userOrganisation = new UserOrganisation({
                organisation_id: [organizationId],
                user_id: [user._id],
                function: actor.role,
              });
              await userOrganisation.save();
              logger.info(
                `Created UserOrganisation link for user: ${user.email}`
              );
            }
          }

          // 3. Create ProgIntActor
          const progIntActor = new ProgIntActors({
            role: actor.role,
            creator: creatorUser ? creatorUser.name : actor.name, // Use the actual creator
            UserOrganisationId: userOrganisation ? userOrganisation._id : null,
            ProgramId: null, // Will be updated after program creation
          });

          await progIntActor.save();
          createdActors.push(progIntActor);

          // Add to program payload
          programPayload.program_In_Actors =
            programPayload.program_In_Actors || [];
          programPayload.program_In_Actors.push(progIntActor._id);
        }
      }

      // Create the program with actors already included
      const program = new Program(programPayload);
      await program.save();

      logger.info(`Program created with ID: ${program._id}`);

      // Update actors with program ID
      for (const actor of createdActors) {
        actor.ProgramId = [program._id];
        await actor.save();
      }

      // 5. Create eligibility criteria if provided
      let eligibilityCriteria = [];
      if (
        eligibility &&
        eligibility.criteria &&
        eligibility.criteria.length > 0
      ) {
        for (const criterion of eligibility.criteria) {
          // Map condition to valid enum values
          const mapConditionToType = (condition) => {
            const conditionMap = {
              // SELECT conditions
              select: "EQUALS",
              SELECT: "EQUALS",

              // EQUALS conditions
              equals: "EQUALS",
              EQUALS: "EQUALS",
              equal: "EQUALS",

              // NOT EQUALS conditions
              not_equals: "NOT_EQUALS",
              NOT_EQUALS: "NOT_EQUALS",
              notEquals: "NOT_EQUALS",

              // GREATER THAN conditions
              greater_than: "GREATER_THAN",
              GREATER_THAN: "GREATER_THAN",
              gt: "GREATER_THAN",

              // LESS THAN conditions
              less_than: "LESS_THAN",
              LESS_THAN: "LESS_THAN",
              lt: "LESS_THAN",

              // GREATER OR EQUAL conditions
              greater_than_or_equal_to: "GREATER_OR_EQUALS",
              GREATER_THAN_OR_EQUAL_TO: "GREATER_OR_EQUALS",
              greater_or_equal: "GREATER_OR_EQUALS",
              gte: "GREATER_OR_EQUALS",

              // LESS OR EQUAL conditions
              less_than_or_equal_to: "LESS_OR_EQUALS",
              LESS_THAN_OR_EQUAL_TO: "LESS_OR_EQUALS",
              less_or_equal: "LESS_OR_EQUALS",
              lte: "LESS_OR_EQUALS",

              // BETWEEN conditions
              between: "BETWEEN",
              BETWEEN: "BETWEEN",

              // IN LIST conditions
              in: "IN_LIST",
              IN: "IN_LIST",
              in_list: "IN_LIST",

              // NOT IN LIST conditions
              not_in: "NOT_IN_LIST",
              NOT_IN: "NOT_IN_LIST",
              not_in_list: "NOT_IN_LIST",

              // REGEX conditions
              contains: "REGEX",
              REGEX: "REGEX",
              not_contains: "REGEX",

              // BOOLEAN conditions
              is_true: "EQUALS",
              is_false: "EQUALS",
            };
            return conditionMap[condition] || "EQUALS";
          };

          // Use provided optionId or create a default one
          let criterionOptionId;
          if (criterion.optionId) {
            // Use the provided optionId from the request
            criterionOptionId = new mongoose.Types.ObjectId(criterion.optionId);
          } else {
            // Find or create a default option for criteria without optionId
            const Option = require("../models/Option");
            let defaultOption = await Option.findOne({
              en: "Default Eligibility Weight",
              type: "eligibility",
            });

            if (!defaultOption) {
              defaultOption = await Option.create({
                value: 1, // Default weight of 1 point per criterion
                isItImportant: false,
                en: "Default Eligibility Weight",
                fr: "Poids d'éligibilité par défaut",
                type: "eligibility",
                position: "default",
              });
              logger.info(
                `Created default eligibility option with ID: ${defaultOption._id}`
              );
            }
            criterionOptionId = defaultOption._id;
          }

          // Use provided standardFieldId
          const standardFieldObjectId = criterion.standardFieldId
            ? new mongoose.Types.ObjectId(criterion.standardFieldId)
            : new mongoose.Types.ObjectId();

          const criteriaEligibility = new CriteriaEligibility({
            programId: program._id,
            standardFieldId: standardFieldObjectId,
            optionId: criterionOptionId,
            name: criterion.standardFieldId,
            description: `${criterion.entity}.${criterion.standardFieldId} ${
              criterion.condition
            } ${JSON.stringify(criterion.value)}`,
            validationRules: [
              {
                type: mapConditionToType(criterion.condition),
                value: Array.isArray(criterion.value)
                  ? criterion.value[0] // Take first value if array
                  : criterion.value,
                values: Array.isArray(criterion.value) ? criterion.value : [],
                errorMessage: `${criterion.standardFieldId} validation failed`,
              },
            ],
          });

          await criteriaEligibility.save();
          eligibilityCriteria.push(criteriaEligibility);

          // Add to program's eligibility criteria
          program.eligibility.criteria.push(criteriaEligibility._id);
        }
      }

      // 6. Create evaluation criteria (assessment criteria)
      let assessmentCriteria = [];
      if (evaluation && evaluation.criteria && evaluation.criteria.length > 0) {
        for (const criterion of evaluation.criteria) {
          const criteriaAssessment = new CriteriaAssessment({
            programId: program._id,
            optionId: criterion.optionId,
            description: criterion.description,
            name: criterion.description, // Use description as name for now
          });

          await criteriaAssessment.save();
          assessmentCriteria.push(criteriaAssessment);

          // Add to program's assessment criteria
          program.criteriaAssessmentIds.criteria.push(criteriaAssessment._id);
        }
      }

      // 7. Create ProgramSteps based on provided steps configuration
      const createdProgramSteps = [];
      if (programSteps && programSteps.length > 0) {
        logger.info(`Creating ${programSteps.length} program steps`);

        for (const stepData of programSteps) {
          const { stepId, startDate, endDate, status = "pending" } = stepData;

          // Validate that the step exists
          const stepExists = await require("../models/Step").findById(stepId);
          if (!stepExists) {
            logger.warn(`Step with ID ${stepId} not found, skipping...`);
            continue;
          }

          // Create ProgramStep - durationInDays will be calculated automatically by the pre-save hook
          const programStep = new (require("../models/ProgramStep"))({
            programId: program._id,
            step: stepId,
            statut: status,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            // durationInDays will be calculated automatically in pre-save hook
          });

          await programStep.save();
          createdProgramSteps.push(programStep);

          // Add to program's programSteps array
          program.programSteps.push(programStep._id);

          logger.info(
            `Created program step for step ${stepExists.name} (${stepId})`
          );
        }

        logger.info(
          `Created ${createdProgramSteps.length} program steps successfully`
        );
      } else if (planning && planning.startDate && planning.durationInDays) {
        // Fallback: create a simple program step that covers the entire duration if no specific steps provided
        logger.info(
          "No program steps provided, creating default program step based on planning"
        );

        const programStep = new (require("../models/ProgramStep"))({
          programId: program._id,
          step: new mongoose.Types.ObjectId(), // Temporary step reference
          statut: "pending",
          startDate: new Date(planning.startDate),
          endDate: endDate,
          // durationInDays will be calculated automatically in pre-save hook
        });

        await programStep.save();
        createdProgramSteps.push(programStep);

        // Add to program's programSteps array
        program.programSteps.push(programStep._id);

        logger.info(`Created fallback program step`);
      }

      // 8. Save the updated program with all references
      await program.save();

      // 8. Create imprint associations if provided
      if (imprints && imprints.length > 0) {
        try {
          await Promise.all(
            imprints.map(async (imprintId) => {
              return await programImprintService.create({
                imprintId,
                programId: program._id,
              });
            })
          );
          logger.info(`Created ${imprints.length} imprint associations`);
        } catch (imprintError) {
          logger.warn(
            `Failed to create imprint associations: ${imprintError.message}`
          );
          // Continue without failing the entire program creation
        }
      }

      // 9. Auto-open program if it starts today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const programStartDate = new Date(startDate);
      programStartDate.setHours(0, 0, 0, 0);

      if (programStartDate.getTime() === today.getTime()) {
        program.status = ProgramStatus.OPEN;
        await program.save();
        logger.info(
          `Program ${program._id} automatically set to OPEN (starts today)`
        );
      }

      logger.info("New program creation completed successfully");

      return {
        program,
        actors: createdActors,
        eligibilityCriteria,
        assessmentCriteria,
        imprintAssociations: imprints ? imprints.length : 0,
      };
    } catch (error) {
      logger.error(`Error creating new program: ${error.message}`);

      // Rethrow specific errors
      if (
        error instanceof ImprintNotFoundError ||
        error instanceof InvalidProgramDatesError ||
        error instanceof ProgramCreationFailedError
      ) {
        throw error;
      }

      throw new ProgramCreationFailedError(
        `Failed to create new program: ${error.message}`
      );
    }
  }
  /**
   * Add stakeholders to an existing program (Step 2)
   * @param {String} programId - Program ID
   * @param {Array} programActors - Array of program actors
   * @param {Object} creatorUser - Creator user info
   * @param {String} organizationId - Organization ID
   * @returns {Promise<Object>} Created actors
   */
  async addProgramStakeholders(
    programId,
    programActors,
    creatorUser = null,
    organizationId = null
  ) {
    try {
      logger.info(`Adding stakeholders to program: ${programId}`);

      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      const createdActors = [];

      // Create actors
      for (const actor of programActors) {
        const { role, name, email, phone, company } = actor;

        // Find or create user
        let user = await User.findOne({ email });
        if (!user) {
          user = new User({
            name,
            email,
            mobile_no: phone || "",
            type: "stakeholder",
            role: role,
            status: "active",
          });
          await user.save();
          logger.info(`Created new user: ${email}`);
        }

        // Find or create user organization link
        let userOrganisation = null;
        if (organizationId) {
          userOrganisation = await UserOrganisation.findOne({
            user_id: user._id,
            organisation_id: organizationId,
          });

          if (!userOrganisation) {
            userOrganisation = new UserOrganisation({
              user_id: user._id,
              organisation_id: organizationId,
              role: role,
              status: "active",
            });
            await userOrganisation.save();
            logger.info(`Created user organization link for: ${email}`);
          }
        }

        // Create program actor
        const progIntActor = new ProgIntActors({
          role,
          UserOrganisationId: userOrganisation ? userOrganisation._id : null,
          ProgramId: program._id,
          creator: creatorUser?.name || "System",
        });

        await progIntActor.save();
        createdActors.push(progIntActor);

        // Add to program's actors array
        program.program_In_Actors.push(progIntActor._id);

        logger.info(`Created program actor for: ${email} (${role})`);
      }

      // Save program with new actors
      await program.save();

      logger.info(
        `Added ${createdActors.length} stakeholders to program ${programId}`
      );

      return {
        programId,
        actors: createdActors,
        count: createdActors.length,
      };
    } catch (error) {
      logger.error(`Error adding program stakeholders: ${error.message}`);
      throw error;
    }
  }

  /**
   * Setup program planning with steps (Step 5)
   * @param {String} programId - Program ID
   * @param {Object} planning - Planning data
   * @param {Array} programSteps - Array of program steps
   * @returns {Promise<Object>} Created program steps
   */
  async setupProgramPlanning(programId, planning, programSteps) {
    try {
      logger.info(`Setting up planning for program: ${programId}`);

      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new Error(`Program not found: ${programId}`);
      }

      const createdProgramSteps = [];

      // Update program start date if provided
      if (planning && planning.startDate) {
        program.startDate = new Date(planning.startDate);
      }

      // Create program steps
      if (programSteps && programSteps.length > 0) {
        logger.info(`Creating ${programSteps.length} program steps`);

        for (const stepData of programSteps) {
          const { stepId, startDate, endDate, status = "pending" } = stepData;

          // Validate that the step exists
          const stepExists = await require("../models/Step").findById(stepId);
          if (!stepExists) {
            logger.warn(`Step with ID ${stepId} not found, skipping...`);
            continue;
          }

          // Create ProgramStep - durationInDays will be calculated automatically
          const programStep = new (require("../models/ProgramStep"))({
            programId: program._id,
            step: stepId,
            statut: status,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            // durationInDays will be calculated automatically in pre-save hook
          });

          await programStep.save();
          createdProgramSteps.push(programStep);

          // Add to program's programSteps array
          program.programSteps.push(programStep._id);

          logger.info(
            `Created program step for step ${stepExists.name} (${stepId})`
          );
        }

        // Calculate program end date from latest step
        if (createdProgramSteps.length > 0) {
          const latestEndDate = createdProgramSteps.reduce((latest, step) => {
            return step.endDate > latest ? step.endDate : latest;
          }, createdProgramSteps[0].endDate);

          program.endDate = latestEndDate;
        }

        logger.info(
          `Created ${createdProgramSteps.length} program steps successfully`
        );
      }

      // Save program with planning updates
      await program.save();

      logger.info(`Program planning setup completed for program ${programId}`);

      return {
        programId,
        programSteps: createdProgramSteps,
        count: createdProgramSteps.length,
        startDate: program.startDate,
        endDate: program.endDate,
      };
    } catch (error) {
      logger.error(`Error setting up program planning: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get available standard fields for eligibility criteria
   * @returns {Promise<Array>} List of standard fields
   */
  async getStandardFields() {
    try {
      logger.info("Getting available standard fields");

      const StandardField = require("../models/StandardField");
      const standardFields = await StandardField.find({}).sort({ name: 1 });

      logger.info(`Found ${standardFields.length} standard fields`);

      return standardFields.map((field) => ({
        _id: field._id,
        name: field.name,
        description: field.description,
        type: field.type,
        options: field.options || [],
      }));
    } catch (error) {
      logger.error(`Error getting standard fields: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create a complete program with all steps in one operation (simplified)
   * @param {Object} programData - Complete program data
   * @param {Object} creatorUser - Creator user info
   * @param {String} organizationId - Organization ID
   * @returns {Promise<Object>} Created program with all components
   */
  async createCompleteProgram(
    programData,
    creatorUser = null,
    organizationId = null
  ) {
    try {
      logger.info("Creating complete program with all steps");

      const {
        generalInformation,
        program_In_Actors,
        eligibility,
        evaluation,
        planning,
        imprints,
      } = programData;

      // 1. Validate imprints if provided
      if (imprints && imprints.length > 0) {
        await this.validateImprints(imprints);
      }

      // 1.5. Validate currency
      await this.validateCurrency(generalInformation.currency);

      // 2. Calculate end date from planning
      const startDate = new Date(planning.startDate);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + planning.durationInDays);

      // 3. Create stakeholders FIRST (Step 2: Stakeholders)
      const createdActors = [];
      for (const actor of program_In_Actors) {
        const { role, name, email, phone, company } = actor;

        // Find or create user
        let user = await User.findOne({ email });
        if (!user) {
          user = new User({
            name,
            email,
            mobile_no: phone || "",
            type: "stakeholder",
            role: role,
            status: "active",
          });
          await user.save();
          logger.info(`Created new user: ${email}`);
        }

        // Find or create user organization link
        let userOrganisation = null;
        if (organizationId) {
          userOrganisation = await UserOrganisation.findOne({
            user_id: user._id,
            organisation_id: organizationId,
          });

          if (!userOrganisation) {
            userOrganisation = new UserOrganisation({
              user_id: user._id,
              organisation_id: organizationId,
              role: role,
              status: "active",
            });
            await userOrganisation.save();
            logger.info(`Created user organization link for: ${email}`);
          }
        } else {
          // Create a default organization link if no organizationId provided
          const defaultOrganization =
            await require("../models/Organization").findOne();
          if (defaultOrganization) {
            userOrganisation = new UserOrganisation({
              user_id: user._id,
              organisation_id: defaultOrganization._id,
              role: role,
              status: "active",
            });
            await userOrganisation.save();
            logger.info(`Created default organization link for: ${email}`);
          }
        }

        // Create program actor with creator and current date (only if userOrganisation exists)
        if (userOrganisation) {
          const progIntActor = new ProgIntActors({
            role,
            UserOrganisationId: userOrganisation._id,
            ProgramId: null, // Will be set after program creation
            creator: creatorUser?.name || "System",
          });

          await progIntActor.save();
          createdActors.push(progIntActor);

          logger.info(
            `Created program actor for: ${email} (${role}) by ${
              creatorUser?.name || "System"
            }`
          );
        } else {
          logger.error(
            `Could not create program actor for ${email} - no organization found`
          );
        }
      }

      // 4. Create the main program (Step 1: General Information) with actors
      const programPayload = {
        ...generalInformation,
        location: [], // Will be populated after program creation
        category:
          generalInformation.category || generalInformation.aim || "financing", // Ensure category is set
        logoProgram: programData.logoProgram || generalInformation.logoProgram,
        coordinatorSignature:
          programData.coordinatorSignature ||
          generalInformation.coordinatorSignature,
        startDate: startDate,
        endDate: endDate,
        status: ProgramStatus.DRAFT,
        // Ensure numberOfParticipants is set from participantCount or numberOfParticipants
        numberOfParticipants:
          generalInformation.participantCount ||
          generalInformation.numberOfParticipants ||
          0,
        eligibility: {
          applicantType: eligibility.applicantType,
          criteria: [], // Will be populated later
        },
        criteriaAssessmentIds: {
          criteria: [], // Will be populated later
        },
        program_In_Actors: createdActors.map((actor) => actor._id), // Add created actors
        programSteps: [], // Will be populated later
      };

      const program = new Program(programPayload);
      await program.save();
      logger.info(
        `Created program: ${program._id} with ${createdActors.length} actors`
      );

      // Update actors with program ID
      for (const actor of createdActors) {
        actor.ProgramId = program._id;
        await actor.save();
      }

      // 4.5. Create program locations if provided
      if (
        generalInformation.location &&
        Array.isArray(generalInformation.location)
      ) {
        const locationIds = await this.createProgramLocations(
          program._id.toString(),
          generalInformation.location
        );
        program.location = locationIds;
        await program.save();
        logger.info(
          `Added ${locationIds.length} locations to program: ${program._id}`
        );
      }

      // 5. Create eligibility criteria (Step 3: Eligibility)
      const eligibilityCriteria = [];
      if (eligibility.criteria && eligibility.criteria.length > 0) {
        for (const criterion of eligibility.criteria) {
          const { entity, standardFieldId, condition, value } = criterion;

          // Map condition to validation rule type
          const conditionTypeMap = {
            // SELECT conditions (dropdown, radio, single choice)
            select: "EQUALS",
            SELECT: "EQUALS",

            // EQUALS conditions
            equals: "EQUALS",
            EQUALS: "EQUALS",
            equal: "EQUALS",
            EQUAL: "EQUALS",

            // NOT EQUALS conditions
            not_equals: "NOT_EQUALS",
            NOT_EQUALS: "NOT_EQUALS",
            notEquals: "NOT_EQUALS",
            different: "NOT_EQUALS",
            DIFFERENT: "NOT_EQUALS",

            // IN LIST conditions (multiple choice, checkbox)
            in: "IN_LIST",
            IN: "IN_LIST",
            in_list: "IN_LIST",
            IN_LIST: "IN_LIST",
            inList: "IN_LIST",
            belongs_to: "IN_LIST",
            BELONGS_TO: "IN_LIST",

            // NOT IN LIST conditions
            not_in: "NOT_IN_LIST",
            NOT_IN: "NOT_IN_LIST",
            not_in_list: "NOT_IN_LIST",
            NOT_IN_LIST: "NOT_IN_LIST",
            notInList: "NOT_IN_LIST",
            doesnt_belong_to: "NOT_IN_LIST",
            DOESNT_BELONG_TO: "NOT_IN_LIST",

            // GREATER THAN conditions
            greater_than: "GREATER_THAN",
            GREATER_THAN: "GREATER_THAN",
            greaterThan: "GREATER_THAN",
            gt: "GREATER_THAN",
            GT: "GREATER_THAN",

            // GREATER OR EQUAL conditions
            greater_than_or_equal_to: "GREATER_OR_EQUALS",
            GREATER_THAN_OR_EQUAL_TO: "GREATER_OR_EQUALS",
            greater_or_equal: "GREATER_OR_EQUALS",
            GREATER_OR_EQUAL: "GREATER_OR_EQUALS",
            greaterOrEqual: "GREATER_OR_EQUALS",
            gte: "GREATER_OR_EQUALS",
            GTE: "GREATER_OR_EQUALS",

            // LESS THAN conditions
            less_than: "LESS_THAN",
            LESS_THAN: "LESS_THAN",
            lessThan: "LESS_THAN",
            lt: "LESS_THAN",
            LT: "LESS_THAN",

            // LESS OR EQUAL conditions
            less_than_or_equal_to: "LESS_OR_EQUALS",
            LESS_THAN_OR_EQUAL_TO: "LESS_OR_EQUALS",
            less_or_equal: "LESS_OR_EQUALS",
            LESS_OR_EQUAL: "LESS_OR_EQUALS",
            lessOrEqual: "LESS_OR_EQUALS",
            lte: "LESS_OR_EQUALS",
            LTE: "LESS_OR_EQUALS",

            // BETWEEN conditions
            between: "BETWEEN",
            BETWEEN: "BETWEEN",

            // REGEX conditions
            regex: "REGEX",
            REGEX: "REGEX",
            pattern: "REGEX",
            PATTERN: "REGEX",
            matches: "REGEX",
            MATCHES: "REGEX",

            // REQUIRED conditions
            required: "REQUIRED",
            REQUIRED: "REQUIRED",
            is_required: "REQUIRED",
            IS_REQUIRED: "REQUIRED",
          };

          const validationRuleType = conditionTypeMap[condition] || "EQUALS";

          // Types that need array values
          const arrayValueTypes = ["IN_LIST", "NOT_IN_LIST", "BETWEEN"];

          // Prepare value based on validation type
          let ruleValue;
          let ruleValues = [];

          if (arrayValueTypes.includes(validationRuleType)) {
            // For array types, use values field
            ruleValues = Array.isArray(value) ? value : [value];
            ruleValue = undefined;
          } else {
            // For comparison types (EQUALS, LESS_THAN, etc.), use value field
            ruleValue = Array.isArray(value) ? value[0] : value;
            ruleValues = [];
          }

          // Use provided optionId or create a default one
          let criterionOptionId;
          if (optionId) {
            // Use the provided optionId from the request
            criterionOptionId = new mongoose.Types.ObjectId(optionId);
          } else {
            // Find or create a default option for criteria without optionId
            const Option = require("../models/Option");
            let defaultOption = await Option.findOne({
              en: "Default Eligibility Weight",
              type: "eligibility",
            });

            if (!defaultOption) {
              defaultOption = await Option.create({
                value: 1, // Default weight of 1 point per criterion
                isItImportant: false,
                en: "Default Eligibility Weight",
                fr: "Poids d'éligibilité par défaut",
                type: "eligibility",
                position: "default",
              });
              logger.info(
                `Created default eligibility option with ID: ${defaultOption._id}`
              );
            }
            criterionOptionId = defaultOption._id;
          }

          const criteriaEligibility = new CriteriaEligibility({
            programId: program._id,
            entity,
            standardFieldId: new mongoose.Types.ObjectId(standardFieldId),
            optionId: criterionOptionId, // Use the actual optionId or default
            validationRules: [
              {
                type: validationRuleType,
                value: ruleValue,
                values: ruleValues,
              },
            ],
            isActive: true,
          });

          await criteriaEligibility.save();
          eligibilityCriteria.push(criteriaEligibility);

          // Add to program's eligibility criteria
          program.eligibility.criteria.push(criteriaEligibility._id);
        }
      }

      // 6. Create assessment criteria (Step 4: Evaluation)
      const assessmentCriteria = [];
      for (const criterion of evaluation.criteria) {
        const { optionId, description } = criterion;

        const criteriaAssessment = new CriteriaAssessment({
          optionId: optionId,
          description: description,
        });

        await criteriaAssessment.save();
        assessmentCriteria.push(criteriaAssessment);

        // Add to program's assessment criteria
        program.criteriaAssessmentIds.criteria.push(criteriaAssessment._id);
      }

      // 7. Planning is already handled (Step 5: Planning)
      // The start date, end date, and duration are already set in the program

      // 8. Save the updated program with all references
      await program.save();

      // 9. Create imprint associations if provided
      let imprintAssociationsCount = 0;
      if (imprints && imprints.length > 0) {
        try {
          await Promise.all(
            imprints.map(async (imprintId) => {
              return await programImprintService.create({
                programId: program._id,
                imprintId: imprintId,
              });
            })
          );
          imprintAssociationsCount = imprints.length;
          logger.info(`Created ${imprints.length} imprint associations`);
        } catch (imprintError) {
          logger.warn(
            `Failed to create imprint associations: ${imprintError.message}`
          );
          // Continue without failing the entire program creation
        }
      }

      // 10. Auto-open program if it starts today
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const programStartDate = new Date(startDate);
      programStartDate.setHours(0, 0, 0, 0);

      if (programStartDate.getTime() === today.getTime()) {
        program.status = ProgramStatus.OPEN;
        await program.save();
        logger.info(
          `Program ${program._id} automatically set to OPEN (starts today)`
        );
      }

      logger.info("Complete program creation finished successfully");

      return {
        program,
        actors: createdActors,
        eligibilityCriteria,
        assessmentCriteria,
        imprintAssociationsCount,
        planning: {
          startDate: program.startDate,
          endDate: program.endDate,
          durationInDays: planning.durationInDays,
        },
      };
    } catch (error) {
      logger.error(`Error creating complete program: ${error.message}`);

      // Rethrow specific errors
      if (
        error instanceof ImprintNotFoundError ||
        error instanceof InvalidProgramDatesError ||
        error instanceof ProgramCreationFailedError
      ) {
        throw error;
      }

      throw new ProgramCreationFailedError(
        `Failed to create complete program: ${error.message}`
      );
    }
  }

  /**
   * Get available currencies
   * @returns {Promise<Array>} List of currencies
   */
  async getCurrencies() {
    try {
      logger.info("Getting available currencies");

      const Currency = require("../models/Currency");
      const currencies = await Currency.find({}).sort({ name: 1 });

      logger.info(`Found ${currencies.length} currencies`);

      return currencies.map((currency) => ({
        _id: currency._id,
        name: currency.name,
        isoCode: currency.isoCode,
        USD_value: currency.USD_value,
        USD_value_date: currency.USD_value_date,
      }));
    } catch (error) {
      logger.error(`Error getting currencies: ${error.message}`);
      throw error;
    }
  }

  /**
   * Validate currency exists in database
   * @param {String} currencyIdentifier - Currency ISO code or ObjectId
   * @returns {Promise<Object>} Currency object if found
   * @throws {Error} If currency not found
   */
  async validateCurrency(currencyIdentifier) {
    try {
      let currency;

      // Check if it's a valid ObjectId
      if (mongoose.Types.ObjectId.isValid(currencyIdentifier)) {
        currency = await Currency.findById(currencyIdentifier);
      } else {
        // Otherwise, search by ISO code
        currency = await Currency.findOne({ isoCode: currencyIdentifier });
      }

      if (!currency) {
        throw new Error(
          `Currency with identifier "${currencyIdentifier}" not found`
        );
      }

      logger.info(
        `Currency validated: ${currencyIdentifier} - ${currency.name} (${currency.isoCode})`
      );
      return currency;
    } catch (error) {
      logger.error(`Error validating currency: ${error.message}`);
      throw error;
    }
  }

  /**
   * Create program locations
   * @param {string} programId - Program ID
   * @param {Array<string>} locations - Array of location strings
   * @returns {Promise<Array>} Array of location IDs
   */
  async createProgramLocations(programId, locations) {
    try {
      const locationIds = [];

      for (const locationString of locations) {
        // Parse the location string (assuming format: "city, country" or just "city")
        const locationParts = locationString
          .split(",")
          .map((part) => part.trim());
        const cityName = locationParts[0];
        const countryName = locationParts.length > 1 ? locationParts[1] : null;

        // Find or create city
        let city = await City.findOne({ name: new RegExp(cityName, "i") });
        if (!city) {
          // Create a default city if not found
          city = new City({
            name: cityName,
            countryId: null, // Will be updated when country is found
          });
          await city.save();
          logger.info(`Created new city: ${cityName}`);
        }

        // Find or create country if specified
        let country = null;
        if (countryName) {
          country = await Country.findOne({
            name: new RegExp(countryName, "i"),
          });
          if (!country) {
            // Create a default country if not found
            country = new Country({
              name: countryName,
              isoCode: countryName.substring(0, 2).toUpperCase(),
            });
            await country.save();
            logger.info(`Created new country: ${countryName}`);
          }
        }

        // Create program location
        const programLocation = new ProgramLocation({
          programId: new mongoose.Types.ObjectId(programId),
          cityId: city._id,
          countryId: country ? country._id : city.countryId,
        });

        await programLocation.save();
        locationIds.push(programLocation._id);
        logger.info(
          `Created program location: ${cityName}${
            countryName ? `, ${countryName}` : ""
          }`
        );
      }

      return locationIds;
    } catch (error) {
      logger.error(`Error creating program locations: ${error.message}`);
      throw error;
    }
  }

  // ===== NEW STEP-BY-STEP PROGRAM CREATION METHODS =====

  /**
   * Step 1: Creates program general information
   * @param {Object} programData - General program data
   * @param {Object} creatorUser - Creator user information
   * @returns {Promise<Object>} Created program
   */
  async createProgramStep1(programData, creatorUser) {
    try {
      logger.info("Creating program Step 1 - General information");

      // Debug: Log the creator user object
      logger.info("Creator user object:", JSON.stringify(creatorUser, null, 2));

      // Validate creator user
      const userId = creatorUser._id || creatorUser.id;
      if (!creatorUser || !userId) {
        logger.error("Creator user validation failed:", {
          creatorUser: creatorUser,
          hasId: !!creatorUser?.id,
          has_id: !!creatorUser?._id,
        });
        throw new Error("Creator user is required and must have an ID");
      }

      logger.info(`Creator user ID: ${userId}`);

      // Validate required fields for Step 1
      if (!programData.name) {
        throw new Error("Program name is required");
      }
      if (!programData.description) {
        throw new Error("Program description is required");
      }
      if (!programData.category) {
        throw new Error("Program category is required");
      }
      if (!programData.aim) {
        throw new Error("Program aim is required");
      }
      if (!programData.organizationId) {
        throw new Error("Organization ID is required");
      }

      // Get the user organization (use the userId already defined above)
      const userOrganization =
        await userOrganizationRepository.findByUserAndOrganization(
          userId,
          programData.organizationId
        );

      if (!userOrganization) {
        throw new Error(
          "User is not associated with the specified organization"
        );
      }

      // Validate imprints if provided
      if (programData.imprints && programData.imprints.length > 0) {
        await this.validateImprints(programData.imprints);
      }

      // Validate currency if provided
      let validatedCurrency = null;
      if (programData.currency) {
        validatedCurrency = await this.validateCurrency(programData.currency);
      }

      // Create program data for Step 1
      const programPayload = {
        name: programData.name,
        acronym: programData.acronym || "",
        category: programData.category,
        aim: programData.aim,
        description: programData.description,
        generalObjective: programData.generalObjective || "",
        specificObjectives: programData.specificObjectives || [],
        totalAmountAllocated: programData.totalAmountAllocated,
        currency: programData.currency,
        participantCount: programData.participantCount,
        numberOfParticipants:
          programData.participantCount || programData.numberOfParticipants || 0,
        executionLocation: programData.executionLocation || "",
        logoProgram: programData.logoProgram,
        coordinatorSignature: programData.coordinatorSignature,
        imprintIds: programData.imprints || [],
        status: "Not open", // Initial status
        eligibility: {
          applicantType: "naturalPerson", // Default value
          criteria: [],
        },
        criteriaAssessmentIds: {
          criteria: [],
        },
        location: [], // Will be populated with ProgramLocation references
      };

      // Create the program
      const program = await programRepository.save(programPayload);

      // Create program locations using ProgramLocation model if provided
      let createdLocations = [];
      if (
        programData.locations &&
        Array.isArray(programData.locations) &&
        programData.locations.length > 0
      ) {
        const locationIds = await this.createProgramLocations(
          program._id.toString(),
          programData.locations
        );

        // Update program with location references
        await programRepository.update(program._id, {
          location: locationIds,
        });

        // Get created locations for response
        createdLocations = await ProgramLocation.find({
          _id: { $in: locationIds },
        }).populate(["cityId", "countryId"]);

        logger.info(
          `Added ${locationIds.length} locations to program: ${program._id}`
        );
      }

      logger.info(
        `Program Step 1 created successfully with ID: ${program._id}`
      );

      return {
        _id: program._id,
        name: program.name,
        acronym: program.acronym,
        category: program.category,
        aim: program.aim,
        description: program.description,
        generalObjective: program.generalObjective,
        specificObjectives: program.specificObjectives,
        totalAmountAllocated: program.totalAmountAllocated,
        currency: program.currency,
        currencyDetails: validatedCurrency,
        participantCount: program.participantCount,
        executionLocation: program.executionLocation,
        logoProgram: program.logoProgram,
        coordinatorSignature: program.coordinatorSignature,
        locations: createdLocations,
        status: program.status,
        createdAt: program.createdAt,
        updatedAt: program.updatedAt,
      };
    } catch (error) {
      logger.error("Error creating program Step 1:", error);
      throw error;
    }
  }

  /**
   * Step 2: Adds stakeholders to the program using Prog_Int_Actors
   * @param {string} programId - Program ID
   * @param {Array} stakeholders - Array of stakeholder data
   * @param {Object} creatorUser - Creator user information
   * @returns {Promise<Object>} Created stakeholders and updated program
   */
  async addProgramStep2Stakeholders(programId, stakeholders, creatorUser) {
    try {
      logger.info(`Adding stakeholders for program Step 2: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate stakeholders data
      if (!stakeholders || stakeholders.length === 0) {
        throw new Error("At least one stakeholder is required");
      }

      // Validate each stakeholder
      for (const stakeholder of stakeholders) {
        if (!stakeholder.role) {
          throw new Error("Stakeholder role is required");
        }
        if (!stakeholder.name) {
          throw new Error("Stakeholder name is required");
        }
        if (!stakeholder.email) {
          throw new Error("Stakeholder email is required");
        }
        // Validate role
        const validRoles = ["coordinator", "participant", "evaluator", "admin"];
        if (!validRoles.includes(stakeholder.role)) {
          throw new Error(
            `Invalid role: ${
              stakeholder.role
            }. Must be one of: ${validRoles.join(", ")}`
          );
        }
      }

      // Get user organization
      const userOrganization = await userOrganizationRepository.findById(
        program.userOrganizationId
      );
      if (!userOrganization) {
        throw new Error("User organization not found");
      }

      // Remove existing stakeholders for this program
      await progIntActorsRepository.deleteMany({ ProgramId: programId });

      // Create new stakeholders using Prog_Int_Actors
      const createdStakeholders = [];
      const progIntActorIds = [];
      const keycloakService = require("./keycloakService");
      const emailService = require("./emailService");
      let emailsSentCount = 0;
      let emailsFailedCount = 0;

      // Get admin token for Keycloak operations
      const adminAccessToken = await keycloakService.getAdminAccessToken();

      for (const stakeholder of stakeholders) {
        // Create or find user for this stakeholder
        let stakeholderUser = await userRepository.findByEmail(
          stakeholder.email
        );

        let isNewUser = false;
        let tempPassword = null;

        if (!stakeholderUser) {
          isNewUser = true;
          // Generate a secure temporary password (20 chars with uppercase, lowercase, numbers)
          tempPassword =
            Math.random().toString(36).slice(-10) +
            Math.random().toString(36).slice(-10).toUpperCase() +
            Math.random().toString(10).slice(-4);

          // Create user in Keycloak with permanent password
          try {
            await keycloakService.createUserInKeycloak(
              stakeholder.email,
              tempPassword,
              adminAccessToken
            );

            // Find the created Keycloak user to get the keycloakId
            const keycloakUser = await keycloakService.findKeycloakUserByEmail(
              stakeholder.email,
              adminAccessToken
            );

            // Create a basic user entry for the stakeholder
            stakeholderUser = await userRepository.create({
              name: stakeholder.name,
              email: stakeholder.email,
              phone: stakeholder.phone || "",
              password: tempPassword, // Store hashed version if needed
              role: "stakeholder",
              isActive: true,
              keycloakId: keycloakUser.id,
              emailVerified: true, // Auto-verify email for stakeholders
              isValided: true, // Mark as validated so they can login
            });

            logger.info(
              `Created new user and Keycloak account for stakeholder: ${stakeholder.email}`
            );
          } catch (keycloakError) {
            logger.error(
              `Failed to create Keycloak account for ${stakeholder.email}:`,
              keycloakError
            );
            throw new Error(
              `Failed to create account for stakeholder ${stakeholder.email}: ${keycloakError.message}`
            );
          }
        }

        // Create or find UserOrganisation for the stakeholder
        let stakeholderUserOrg =
          await userOrganizationRepository.findByUserAndOrganization(
            stakeholderUser._id,
            userOrganization.organisation_id
          );

        if (!stakeholderUserOrg) {
          stakeholderUserOrg = await userOrganizationRepository.create({
            user_id: stakeholderUser._id,
            organisation_id: userOrganization.organisation_id,
            function: stakeholder.company || "",
            role: stakeholder.role,
            status: "active",
          });
        }

        // Create Prog_Int_Actors entry
        const progIntActor = await progIntActorsRepository.create({
          creator: creatorUser.name || creatorUser.email,
          role: stakeholder.role,
          UserOrganisationId: stakeholderUserOrg._id,
          ProgramId: programId,
        });

        progIntActorIds.push(progIntActor._id);
        createdStakeholders.push({
          _id: progIntActor._id,
          role: progIntActor.role,
          user: {
            name: stakeholderUser.name,
            email: stakeholderUser.email,
            phone: stakeholderUser.phone,
          },
          organization: stakeholderUserOrg,
          createdAt: progIntActor.created_date,
        });

        // Send invitation email to all stakeholders (new and existing users)
        try {
          // Get frontend URL from env (use first URL if multiple)
          const frontendUrls = process.env.FRONTEND_URLS;
          const frontendUrl = frontendUrls
            .split(",")[0]
            .trim()
            .replace(/'/g, "");

          const loginUrl = `${frontendUrl}/sign-in`;
          const acceptInvitationUrl = `${frontendUrl}/accept-invitation?programId=${programId}&stakeholderId=${progIntActor._id}`;

          await emailService.sendStakeholderInvitationEmail({
            to: stakeholder.email,
            subject: `Invitation to join ${program.name} program`,
            userName: stakeholder.name,
            programName: program.name,
            role: stakeholder.role,
            subRole: stakeholder.subRole || null,
            organizationName:
              userOrganization.organisation_id?.name || "Organization",
            invitationToken: progIntActor._id.toString(),
            isNewUser: isNewUser,
            tempPassword: isNewUser ? tempPassword : null,
            loginUrl: loginUrl,
            acceptInvitationUrl: acceptInvitationUrl,
            language: stakeholder.language || "fr",
          });

          emailsSentCount++;
          logger.info(
            `✓ Invitation email sent successfully to ${stakeholder.email} (${
              isNewUser ? "new user" : "existing user"
            })`
          );
        } catch (emailError) {
          emailsFailedCount++;
          logger.error(
            `✗ Failed to send invitation email to ${stakeholder.email}:`,
            emailError.message
          );
          // Don't throw error here - stakeholder was created successfully, email is just a notification
        }
      }

      // Update program with stakeholder references
      await programRepository.update(programId, {
        program_In_Actors: progIntActorIds,
      });

      logger.info(
        `Successfully added ${createdStakeholders.length} stakeholders to program ${programId}`
      );

      // Log email summary
      if (emailsSentCount > 0 || emailsFailedCount > 0) {
        logger.info(
          `📧 Email Summary: ${emailsSentCount} invitation email(s) sent successfully, ${emailsFailedCount} failed`
        );
      } else {
        logger.info(
          `📧 No invitation emails sent (no additional stakeholders provided)`
        );
      }

      return {
        programId: programId,
        stakeholders: createdStakeholders,
        totalStakeholders: createdStakeholders.length,
        emailsSent: emailsSentCount,
        emailsFailed: emailsFailedCount,
      };
    } catch (error) {
      logger.error("Error adding program Step 2 stakeholders:", error);
      throw error;
    }
  }

  /**
   * Step 3: Sets eligibility criteria for the program
   * @param {string} programId - Program ID
   * @param {Object} eligibilityData - Eligibility criteria data
   * @returns {Promise<Object>} Updated program with eligibility criteria
   */
  async setProgramStep3Eligibility(programId, eligibilityData) {
    try {
      logger.info(
        `Setting eligibility criteria for program Step 3: ${programId}`
      );

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate eligibility data
      if (!eligibilityData.applicantType) {
        throw new Error("Applicant type is required");
      }

      const validApplicantTypes = ["naturalPerson", "legalEntity"];
      if (!validApplicantTypes.includes(eligibilityData.applicantType)) {
        throw new Error(
          `Invalid applicant type. Must be one of: ${validApplicantTypes.join(
            ", "
          )}`
        );
      }

      // Remove existing eligibility criteria for this program
      await CriteriaEligibility.deleteMany({ programId });

      const createdCriteria = [];
      let processedCriteria = {};

      // Process criteria based on applicant type
      if (eligibilityData.applicantType === "naturalPerson") {
        // Handle Natural Person criteria (using StandardFields)
        if (eligibilityData.criteria && eligibilityData.criteria.length > 0) {
          // Get all standardFields for validation
          const standardFields = await standardFieldRepository.findAll();

          // Filter optional criteria (TEXT, URL, EMAIL, PHONE)
          const filteredCriteria = filterOptionalCriteria(
            eligibilityData.criteria,
            standardFields
          );

          logger.info(
            `Original criteria: ${eligibilityData.criteria.length}, Filtered: ${filteredCriteria.length}`
          );

          for (const criterion of filteredCriteria) {
            // Validate criterion data
            if (!criterion.standardFieldId) {
              throw new Error(
                "Standard field ID is required for natural person criteria"
              );
            }

            // Get standardField for validation
            const standardField = standardFields.find(
              (field) =>
                field._id.toString() === criterion.standardFieldId.toString()
            );

            if (!standardField) {
              throw new Error(
                `Standard field not found: ${criterion.standardFieldId}`
              );
            }

            // Validate that entity matches the standardField's entity
            const criterionEntity = criterion.entity || "applicant";
            if (!standardField.entity.includes(criterionEntity)) {
              throw new Error(
                `Entity mismatch: criterion has entity "${criterionEntity}" but StandardField "${
                  standardField.name
                }" only supports [${standardField.entity.join(
                  ", "
                )}]. Please use entity: "${
                  standardField.entity[0]
                }" for this field.`
              );
            }

            // Validation adapted to the field type
            const validation = validateCriterion(criterion, standardField);
            if (!validation.isValid && !validation.isOptional) {
              throw new Error(validation.error || "Invalid criterion");
            }

            // Validation of the phone if it is a PHONE field
            if (standardField.type === "PHONE" && criterion.value) {
              const phoneValidation = validatePhoneNumber(
                criterion.value,
                "CM"
              ); // Default Cameroon
              if (!phoneValidation.isValid) {
                logger.warn(
                  `Invalid phone number in criterion: ${phoneValidation.error}`
                );
              }
            }

            // Transform condition and value to validationRules format
            const validationRules = [];
            if (criterion.condition && criterion.value) {
              // Map the condition to a proper validation rule type
              const conditionMap = {
                SELECT: "EQUALS",
                select: "EQUALS",
                EQUALS: "EQUALS",
                equals: "EQUALS",
                IN_LIST: "IN_LIST",
                in_list: "IN_LIST",
                in: "IN_LIST",
                NOT_IN_LIST: "NOT_IN_LIST",
                not_in_list: "NOT_IN_LIST",
                not_in: "NOT_IN_LIST",
                BETWEEN: "BETWEEN",
                between: "BETWEEN",
                GREATER_THAN: "GREATER_THAN",
                greater_than: "GREATER_THAN",
                LESS_THAN: "LESS_THAN",
                less_than: "LESS_THAN",
                GREATER_OR_EQUALS: "GREATER_OR_EQUALS",
                greater_or_equals: "GREATER_OR_EQUALS",
                LESS_OR_EQUALS: "LESS_OR_EQUALS",
                less_or_equals: "LESS_OR_EQUALS",
              };

              const ruleType =
                conditionMap[criterion.condition] || criterion.condition;
              const arrayValueTypes = ["IN_LIST", "NOT_IN_LIST", "BETWEEN"];

              let ruleValue;
              let ruleValues = [];

              if (arrayValueTypes.includes(ruleType)) {
                // For array types, use values field
                ruleValues = Array.isArray(criterion.value)
                  ? criterion.value
                  : [criterion.value];
                ruleValue = undefined;
              } else {
                // For comparison types, use value field
                ruleValue = Array.isArray(criterion.value)
                  ? criterion.value[0]
                  : criterion.value;
                ruleValues = [];
              }

              validationRules.push({
                type: ruleType,
                value: ruleValue,
                values: ruleValues,
              });
            }

            const criteriaPayload = {
              programId: programId,
              entity: criterionEntity,
              standardFieldId: criterion.standardFieldId,
              optionId: criterion.optionId,
              name: criterion.name || "",
              description: criterion.description || "",
              validationRules: validationRules,
              isActive: true,
            };

            const createdCriterion = await CriteriaEligibility.create(
              criteriaPayload
            );
            createdCriteria.push(createdCriterion);
          }
        }

        processedCriteria = {
          type: "naturalPerson",
          standardFieldCriteria: createdCriteria,
        };
      } else if (eligibilityData.applicantType === "legalEntity") {
        // Handle Legal Entity criteria (structured format)
        const legalEntityCriteria = eligibilityData.legalEntityCriteria || {};
        const enabledCriteria = {};

        // Process Legal Name
        if (legalEntityCriteria.legalName?.enabled) {
          enabledCriteria.legalName = {
            enabled: true,
            required: legalEntityCriteria.legalName.required || false,
          };
        }

        // Process Creation Date
        if (legalEntityCriteria.creationDate?.enabled) {
          enabledCriteria.creationDate = {
            enabled: true,
            condition: legalEntityCriteria.creationDate.condition,
            value: legalEntityCriteria.creationDate.value,
          };
        }

        // Process Number of Employees
        if (legalEntityCriteria.numberOfEmployees?.enabled) {
          enabledCriteria.numberOfEmployees = {
            enabled: true,
            condition: legalEntityCriteria.numberOfEmployees.condition,
            value: legalEntityCriteria.numberOfEmployees.value,
          };
        }

        // Process Country
        if (legalEntityCriteria.country?.enabled) {
          enabledCriteria.country = {
            enabled: true,
            criteria: legalEntityCriteria.country.criteria || [],
          };
        }

        // Process Project Information
        if (legalEntityCriteria.projectInformation?.enabled) {
          enabledCriteria.projectInformation = {
            enabled: true,
            criteria: legalEntityCriteria.projectInformation.criteria || [],
          };
        }

        // Store the legal entity criteria configuration in a special format
        // We'll store it as JSON in a special eligibility criterion
        const legalEntityConfigPayload = {
          programId: programId,
          entity: "applicant",
          standardFieldId: null, // Special marker for legal entity config
          condition: "legal_entity_config",
          value: JSON.stringify(enabledCriteria),
          name: "Legal Entity Configuration",
          description: "Configuration for legal entity eligibility criteria",
          isActive: true,
        };

        const configCriterion = await CriteriaEligibility.create(
          legalEntityConfigPayload
        );
        createdCriteria.push(configCriterion);

        processedCriteria = {
          type: "legalEntity",
          configuration: enabledCriteria,
          totalEnabledCriteria: Object.keys(enabledCriteria).length,
        };
      }

      // Update program with eligibility information
      const updateData = {
        eligibility: {
          applicantType: eligibilityData.applicantType,
          criteria: createdCriteria.map((c) => c._id),
        },
      };

      await programRepository.update(programId, updateData);

      logger.info(
        `Successfully set eligibility criteria for program ${programId}`
      );

      return {
        programId: programId,
        applicantType: eligibilityData.applicantType,
        criteria: processedCriteria,
        totalCriteria: createdCriteria.length,
      };
    } catch (error) {
      logger.error("Error setting program Step 3 eligibility:", error);
      throw error;
    }
  }

  /**
   * Step 4: Sets evaluation criteria for the program
   * @param {string} programId - Program ID
   * @param {Object} evaluationData - Evaluation criteria data
   * @returns {Promise<Object>} Created evaluation criteria
   */
  async setProgramStep4Evaluation(programId, evaluationData) {
    try {
      logger.info(
        `Setting evaluation criteria for program Step 4: ${programId}`
      );

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate evaluation data
      if (!evaluationData.criteria || evaluationData.criteria.length === 0) {
        throw new Error("At least one evaluation criterion is required");
      }

      // Remove existing assessment criteria for this program
      await CriteriaAssessment.deleteMany({ programId });

      const createdCriteria = [];

      // Create new evaluation criteria
      for (const criterion of evaluationData.criteria) {
        // Validate criterion data
        if (!criterion.title) {
          throw new Error("Evaluation criterion title is required");
        }
        if (!criterion.optionId) {
          throw new Error("Evaluation criterion optionId is required");
        }
        if (!criterion.description) {
          throw new Error("Evaluation criterion description is required");
        }

        const criteriaPayload = {
          programId: programId,
          title: criterion.title,
          optionId: criterion.optionId,
          description: criterion.description,
          isActive: true,
        };

        const createdCriterion = await CriteriaAssessment.create(
          criteriaPayload
        );
        createdCriteria.push(createdCriterion);
      }

      // Update program with evaluation criteria references
      const updateData = {
        criteriaAssessmentIds: {
          criteria: createdCriteria.map((c) => c._id),
        },
      };

      await programRepository.update(programId, updateData);

      logger.info(
        `Successfully set evaluation criteria for program ${programId}`
      );

      return {
        programId: programId,
        criteria: createdCriteria,
        totalCriteria: createdCriteria.length,
      };
    } catch (error) {
      logger.error("Error setting program Step 4 evaluation:", error);
      throw error;
    }
  }

  /**
   * Step 5: Sets program planning and program steps with automatic phase calculation
   * @param {string} programId - Program ID
   * @param {Object} planningData - Planning and steps data
   * @returns {Promise<Object>} Updated program with planning, steps and calculated phases
   */
  async setProgramStep5Planning(programId, planningData) {
    try {
      logger.info(`Setting planning for program Step 5: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate planning data
      if (!planningData.startDate) {
        throw new Error("Program start date is required");
      }
      if (
        !planningData.programSteps ||
        planningData.programSteps.length === 0
      ) {
        throw new Error("At least one program step is required");
      }

      const programStartDate = new Date(planningData.startDate);
      if (isNaN(programStartDate.getTime())) {
        throw new Error("Invalid start date format");
      }

      // Remove existing program steps for this program
      await ProgramStep.deleteMany({ programId });

      const createdSteps = [];
      const stepsByPhase = {};

      // Create new program steps and group by phase
      for (const stepData of planningData.programSteps) {
        // Validate step data
        if (!stepData.stepId) {
          throw new Error("Step ID is required");
        }
        if (!stepData.startDate || !stepData.endDate) {
          throw new Error("Step start date and end date are required");
        }

        const stepStartDate = new Date(stepData.startDate);
        const stepEndDate = new Date(stepData.endDate);

        if (isNaN(stepStartDate.getTime()) || isNaN(stepEndDate.getTime())) {
          throw new Error("Invalid step date format");
        }

        if (stepEndDate <= stepStartDate) {
          throw new Error("Step end date must be after start date");
        }

        // Calculate duration in days
        const timeDiff = stepEndDate.getTime() - stepStartDate.getTime();
        const durationInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        const stepPayload = {
          step: stepData.stepId,
          programId: programId,
          statut: stepData.status || "pending",
          startDate: stepStartDate,
          endDate: stepEndDate,
          durationInDays: durationInDays,
        };

        const createdStep = await ProgramStep.create(stepPayload);
        createdSteps.push(createdStep);

        // Get step details to find its phase
        const Step = require("../models/Step");
        const stepDetails = await Step.findById(stepData.stepId);
        if (stepDetails && stepDetails.phaseId) {
          if (!stepsByPhase[stepDetails.phaseId]) {
            stepsByPhase[stepDetails.phaseId] = [];
          }
          stepsByPhase[stepDetails.phaseId].push({
            ...createdStep.toObject(),
            stepDetails: stepDetails,
          });
        }
      }

      // Calculate phases timing based on their steps
      const Phase = require("../models/Phase");
      const phasesWithTiming = [];

      for (const phaseId in stepsByPhase) {
        const phaseSteps = stepsByPhase[phaseId];

        // Sort steps by start date
        phaseSteps.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );

        // Calculate phase start and end dates
        const phaseStartDate = phaseSteps[0].startDate;
        const phaseEndDate = phaseSteps[phaseSteps.length - 1].endDate;
        const phaseDuration = Math.ceil(
          (new Date(phaseEndDate) - new Date(phaseStartDate)) /
            (1000 * 60 * 60 * 24)
        );

        // Get phase details
        const phase = await Phase.findById(phaseId);
        if (phase) {
          phasesWithTiming.push({
            _id: phase._id,
            name: phase.name,
            number: phase.number,
            startDate: phaseStartDate,
            endDate: phaseEndDate,
            durationInDays: phaseDuration,
            stepsCount: phaseSteps.length,
            steps: phaseSteps,
          });
        }
      }

      // Sort phases by number
      phasesWithTiming.sort((a, b) => a.number - b.number);

      // Calculate program end date based on the latest phase end date
      let programEndDate = programStartDate;
      if (phasesWithTiming.length > 0) {
        programEndDate = phasesWithTiming.reduce(
          (latest, phase) =>
            new Date(phase.endDate) > new Date(latest) ? phase.endDate : latest,
          programStartDate
        );
      } else {
        // Fallback: use the latest step end date
        programEndDate = createdSteps.reduce(
          (latest, step) => (step.endDate > latest ? step.endDate : latest),
          programStartDate
        );
      }

      // Validate that calculated program end date is not before start date
      if (new Date(programEndDate) < programStartDate) {
        throw new Error(
          `Calculated program end date (${programEndDate.toISOString()}) cannot be earlier than program start date (${programStartDate.toISOString()}). Please check your program steps dates - all step end dates must be after the program start date.`
        );
      }

      // Calculate total program duration
      const totalProgramDuration = Math.ceil(
        (new Date(programEndDate) - programStartDate) / (1000 * 60 * 60 * 24)
      );

      // Determine current phase and step (if any step is active)
      let currentPhase = null;
      let currentStep = null;
      const now = new Date();

      for (const phase of phasesWithTiming) {
        if (
          new Date(phase.startDate) <= now &&
          new Date(phase.endDate) >= now
        ) {
          currentPhase = phase;

          // Find current step within this phase
          for (const step of phase.steps) {
            if (
              new Date(step.startDate) <= now &&
              new Date(step.endDate) >= now
            ) {
              currentStep = step;
              break;
            }
          }
          break;
        }
      }

      // Update program with planning information
      const updateData = {
        startDate: programStartDate,
        endDate: programEndDate,
        programSteps: createdSteps.map((s) => s._id),
        status: "Open", // Program is now ready to be opened
      };

      const updatedProgram = await programRepository.update(
        programId,
        updateData
      );

      logger.info(
        `Successfully set planning for program ${programId} with ${phasesWithTiming.length} phases and ${createdSteps.length} steps`
      );

      return {
        programId: programId,
        programStartDate: programStartDate,
        programEndDate: programEndDate,
        totalProgramDuration: totalProgramDuration,
        programSteps: createdSteps,
        totalSteps: createdSteps.length,
        phases: phasesWithTiming,
        totalPhases: phasesWithTiming.length,
        currentPhase: currentPhase,
        currentStep: currentStep,
        program: updatedProgram,
      };
    } catch (error) {
      logger.error("Error setting program Step 5 planning:", error);
      throw error;
    }
  }

  /**
   * Get the current status/progress of program creation
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Program creation status
   */
  async getProgramCreationStatus(programId) {
    try {
      logger.info(`Getting creation status for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Check completion status of each step
      const completedSteps = [];
      const stepStatus = {
        step1: false, // General information
        step2: false, // Stakeholders
        step3: false, // Eligibility criteria
        step4: false, // Evaluation criteria
        step5: false, // Planning
      };

      // Step 1: Check if basic information is complete
      if (
        program.name &&
        program.description &&
        program.category &&
        program.aim
      ) {
        stepStatus.step1 = true;
        completedSteps.push(1);
      }

      // Step 2: Check if stakeholders are added
      if (program.program_In_Actors && program.program_In_Actors.length > 0) {
        stepStatus.step2 = true;
        completedSteps.push(2);
      }

      // Step 3: Check if eligibility criteria are set
      if (program.eligibility && program.eligibility.applicantType) {
        stepStatus.step3 = true;
        completedSteps.push(3);
      }

      // Step 4: Check if evaluation criteria are set
      if (
        program.criteriaAssessmentIds &&
        program.criteriaAssessmentIds.criteria &&
        program.criteriaAssessmentIds.criteria.length > 0
      ) {
        stepStatus.step4 = true;
        completedSteps.push(4);
      }

      // Step 5: Check if planning is complete
      if (
        program.programSteps &&
        program.programSteps.length > 0 &&
        program.startDate
      ) {
        stepStatus.step5 = true;
        completedSteps.push(5);
      }

      // Determine next step
      let nextStep = null;
      if (!stepStatus.step1) nextStep = 1;
      else if (!stepStatus.step2) nextStep = 2;
      else if (!stepStatus.step3) nextStep = 3;
      else if (!stepStatus.step4) nextStep = 4;
      else if (!stepStatus.step5) nextStep = 5;

      const isCompleted = completedSteps.length === 5;
      const completionPercentage = (completedSteps.length / 5) * 100;

      return {
        programId: programId,
        programName: program.name,
        isCompleted: isCompleted,
        completedSteps: completedSteps,
        nextStep: nextStep,
        totalSteps: 5,
        completionPercentage: completionPercentage,
        stepStatus: stepStatus,
        currentStatus: program.status,
        createdAt: program.createdAt,
        updatedAt: program.updatedAt,
      };
    } catch (error) {
      logger.error("Error getting program creation status:", error);
      throw error;
    }
  }

  // ===== UPDATE METHODS FOR EACH STEP =====

  /**
   * Update Step 1: General information
   * @param {string} programId - Program ID
   * @param {Object} programData - Updated program data
   * @returns {Promise<Object>} Updated program
   */
  async updateProgramStep1(programId, programData) {
    try {
      logger.info(`Updating program Step 1 for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate imprints if provided
      if (programData.imprints && programData.imprints.length > 0) {
        await this.validateImprints(programData.imprints);
      }

      // Validate currency if provided
      let validatedCurrency = null;
      if (programData.currency) {
        validatedCurrency = await this.validateCurrency(programData.currency);
      }

      // Update program data
      const updateData = {
        name: programData.name,
        acronym: programData.acronym,
        category: programData.category,
        aim: programData.aim,
        description: programData.description,
        generalObjective: programData.generalObjective,
        specificObjectives: programData.specificObjectives,
        totalAmountAllocated: programData.totalAmountAllocated,
        currency: programData.currency,
        participantCount: programData.participantCount,
        executionLocation: programData.executionLocation,
        logoProgram: programData.logoProgram,
        imprintIds: programData.imprints,
      };

      // Remove undefined values
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });

      const updatedProgram = await programRepository.update(
        programId,
        updateData
      );

      // Handle locations update if provided
      let updatedLocations = [];
      if (programData.locations && Array.isArray(programData.locations)) {
        // Remove existing locations for this program
        await ProgramLocation.deleteMany({ programId: programId });

        if (programData.locations.length > 0) {
          // Create new locations
          const locationIds = await this.createProgramLocations(
            programId,
            programData.locations
          );

          // Update program with new location references
          await programRepository.update(programId, {
            location: locationIds,
          });

          // Get created locations for response
          updatedLocations = await ProgramLocation.find({
            _id: { $in: locationIds },
          }).populate(["cityId", "countryId"]);

          logger.info(
            `Updated ${locationIds.length} locations for program: ${programId}`
          );
        } else {
          // Clear location references if empty array provided
          await programRepository.update(programId, {
            location: [],
          });
        }
      }

      logger.info(
        `Successfully updated program Step 1 for program ${programId}`
      );

      // Return enhanced response with currency and location details
      const response = {
        ...updatedProgram.toObject(),
        currencyDetails: validatedCurrency,
        locations: updatedLocations.length > 0 ? updatedLocations : undefined,
      };

      return response;
    } catch (error) {
      logger.error("Error updating program Step 1:", error);
      throw error;
    }
  }

  /**
   * Update Step 2: Stakeholders
   * @param {string} programId - Program ID
   * @param {Array} stakeholders - Updated stakeholders data
   * @param {Object} creatorUser - Creator user information
   * @returns {Promise<Object>} Updated stakeholders
   */
  async updateProgramStep2Stakeholders(programId, stakeholders, creatorUser) {
    try {
      logger.info(`Updating stakeholders for program Step 2: ${programId}`);

      // This is essentially the same as adding stakeholders (replace existing ones)
      return await this.addProgramStep2Stakeholders(
        programId,
        stakeholders,
        creatorUser
      );
    } catch (error) {
      logger.error("Error updating program Step 2 stakeholders:", error);
      throw error;
    }
  }

  /**
   * Update Step 3: Eligibility criteria
   * @param {string} programId - Program ID
   * @param {Object} eligibilityData - Updated eligibility data
   * @returns {Promise<Object>} Updated eligibility criteria
   */
  async updateProgramStep3Eligibility(programId, eligibilityData) {
    try {
      logger.info(
        `Updating eligibility criteria for program Step 3: ${programId}`
      );

      // This is essentially the same as setting eligibility (replace existing ones)
      return await this.setProgramStep3Eligibility(programId, eligibilityData);
    } catch (error) {
      logger.error("Error updating program Step 3 eligibility:", error);
      throw error;
    }
  }

  /**
   * Update Step 4: Evaluation criteria
   * @param {string} programId - Program ID
   * @param {Object} evaluationData - Updated evaluation data
   * @returns {Promise<Object>} Updated evaluation criteria
   */
  async updateProgramStep4Evaluation(programId, evaluationData) {
    try {
      logger.info(
        `Updating evaluation criteria for program Step 4: ${programId}`
      );

      // This is essentially the same as setting evaluation (replace existing ones)
      return await this.setProgramStep4Evaluation(programId, evaluationData);
    } catch (error) {
      logger.error("Error updating program Step 4 evaluation:", error);
      throw error;
    }
  }

  /**
   * Update Step 5: Planning and program steps
   * @param {string} programId - Program ID
   * @param {Object} planningData - Updated planning data
   * @returns {Promise<Object>} Updated planning and steps
   */
  async updateProgramStep5Planning(programId, planningData) {
    try {
      logger.info(`Updating planning for program Step 5: ${programId}`);

      // This is essentially the same as setting planning (replace existing ones)
      return await this.setProgramStep5Planning(programId, planningData);
    } catch (error) {
      logger.error("Error updating program Step 5 planning:", error);
      throw error;
    }
  }

  /**
   * Get current program status with phase and step information
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Current program status with phase/step details
   */
  async getProgramCurrentStatus(programId) {
    try {
      logger.info(`Getting current status for program: ${programId}`);

      // Verify that program exists
      const program = await programRepository.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Get all program steps with their step details
      const programSteps = await ProgramStep.find({ programId }).sort({
        startDate: 1,
      });

      if (programSteps.length === 0) {
        return {
          programId: programId,
          programName: program.name,
          currentPhase: null,
          currentStep: null,
          totalSteps: 0,
          completedSteps: 0,
          upcomingSteps: 0,
          programStatus: program.status,
        };
      }

      // Get step details and group by phase
      const Step = require("../models/Step");
      const Phase = require("../models/Phase");
      const stepsByPhase = {};

      for (const programStep of programSteps) {
        const stepDetails = await Step.findById(programStep.step);
        if (stepDetails && stepDetails.phaseId) {
          if (!stepsByPhase[stepDetails.phaseId]) {
            stepsByPhase[stepDetails.phaseId] = [];
          }
          stepsByPhase[stepDetails.phaseId].push({
            ...programStep.toObject(),
            stepDetails: stepDetails,
          });
        }
      }

      // Calculate phases with timing
      const phasesWithTiming = [];
      for (const phaseId in stepsByPhase) {
        const phaseSteps = stepsByPhase[phaseId];
        phaseSteps.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );

        const phase = await Phase.findById(phaseId);
        if (phase) {
          phasesWithTiming.push({
            _id: phase._id,
            name: phase.name,
            number: phase.number,
            startDate: phaseSteps[0].startDate,
            endDate: phaseSteps[phaseSteps.length - 1].endDate,
            steps: phaseSteps,
            stepsCount: phaseSteps.length,
          });
        }
      }

      // Sort phases by number
      phasesWithTiming.sort((a, b) => a.number - b.number);

      // Determine current phase and step
      const now = new Date();
      let currentPhase = null;
      let currentStep = null;
      let completedSteps = 0;
      let upcomingSteps = 0;

      for (const phase of phasesWithTiming) {
        let phaseHasCurrentStep = false;

        for (const step of phase.steps) {
          const stepStart = new Date(step.startDate);
          const stepEnd = new Date(step.endDate);

          if (stepEnd < now) {
            completedSteps++;
          } else if (stepStart <= now && stepEnd >= now) {
            currentPhase = phase;
            currentStep = step;
            phaseHasCurrentStep = true;
          } else if (stepStart > now) {
            upcomingSteps++;
          }
        }

        // If no current step in phase but phase timespan includes now
        if (
          !phaseHasCurrentStep &&
          new Date(phase.startDate) <= now &&
          new Date(phase.endDate) >= now
        ) {
          currentPhase = phase;
        }
      }

      // Calculate progress percentage
      const totalSteps = programSteps.length;
      const progressPercentage =
        totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

      return {
        programId: programId,
        programName: program.name,
        programStartDate: program.startDate,
        programEndDate: program.endDate,
        programStatus: program.status,
        currentPhase: currentPhase,
        currentStep: currentStep,
        phases: phasesWithTiming,
        totalPhases: phasesWithTiming.length,
        totalSteps: totalSteps,
        completedSteps: completedSteps,
        upcomingSteps: upcomingSteps,
        progressPercentage: Math.round(progressPercentage),
        isCompleted: completedSteps === totalSteps,
        isStarted: completedSteps > 0 || currentStep !== null,
      };
    } catch (error) {
      logger.error("Error getting program current status:", error);
      throw error;
    }
  }

  /**
   * Create a complete program in one request (all 5 steps)
   * @param {Object} programData - Complete program data
   * @param {string} logoProgram - Logo file path
   * @param {string} coordinatorSignature - Coordinator signature file path
   * @param {Object} user - Current user
   * @returns {Promise<Object>} Created program with all steps completed
   */
  async createCompleteProgram(
    programData,
    logoProgram,
    coordinatorSignature,
    user
  ) {
    try {
      logger.info("Creating complete program with all 5 steps");

      // Validate required data structure - Only steps 1 and 2 are mandatory
      if (!programData.step1 || !programData.step2) {
        throw new Error(
          "Steps 1 and 2 are required (step1: General Information, step2: Stakeholders)"
        );
      }

      let createdProgram;
      let step1Result, step2Result, step3Result, step4Result, step5Result;

      // STEP 1: Create program with general information
      logger.info("Executing Step 1: General Information");

      const step1Data = { ...programData.step1 };
      if (logoProgram) {
        step1Data.logoProgram = logoProgram;
        logger.info(`Using logo path: ${logoProgram}`);
      }
      if (coordinatorSignature) {
        step1Data.coordinatorSignature = coordinatorSignature;
        logger.info(
          `Using coordinator signature path: ${coordinatorSignature}`
        );
      }

      // Handle organizationId priority: step1.organizationId > root organizationId
      if (!step1Data.organizationId && programData.organizationId) {
        step1Data.organizationId = programData.organizationId;
        logger.info("Using organizationId from root level as fallback");
      } else if (step1Data.organizationId) {
        logger.info("Using organizationId from step1");
      }

      // Validate that organizationId is provided
      if (!step1Data.organizationId) {
        throw new Error(
          "organizationId is required - provide it either in step1.organizationId or root organizationId"
        );
      }

      // Get user organization for the creator (use id from Keycloak middleware)
      const userId = user._id || user.id;
      const userOrganization =
        await userOrganizationRepository.findByUserAndOrganization(
          userId,
          step1Data.organizationId
        );

      if (!userOrganization) {
        throw new Error(
          "User is not associated with the specified organization"
        );
      }

      // STEP 1: Create the program with general information
      logger.info(
        "Creating program with stakeholders to be linked after program creation"
      );
      step1Result = await this.createProgramStep1(step1Data, user);
      createdProgram = step1Result; // step1Result is the program object directly
      const programId = createdProgram._id.toString();

      logger.info(`Program created with ID: ${programId}`);

      // STEP 2: Create stakeholders (including the program creator)
      const stakeholdersData = programData.step2 || { stakeholders: [] };
      const stakeholdersList = Array.isArray(stakeholdersData.stakeholders)
        ? stakeholdersData.stakeholders
        : [];

      const stakeholderIds = [];
      const existingEmails = new Set();

      // Ensure we have the creator user details for deduplication
      const creatorUserId =
        userOrganization.user_id?._id || userOrganization.user_id || userId;
      const creatorUserDoc = creatorUserId
        ? await User.findById(creatorUserId).lean()
        : null;
      const creatorEmail = creatorUserDoc?.email
        ? creatorUserDoc.email.toLowerCase()
        : user.email?.toLowerCase();
      if (creatorEmail) {
        existingEmails.add(creatorEmail);
      }

      // Add the program creator as stakeholder (admin role)
      logger.info("Adding program creator as stakeholder with creator=true");
      const creatorStakeholder = await ProgIntActors.create({
        role: "admin",
        UserOrganisationId: userOrganization._id,
        ProgramId: programId,
        creator: true,
        status: "active",
        isActive: true,
        activationDate: new Date(),
        acceptedAt: new Date(),
      });
      stakeholderIds.push(creatorStakeholder._id);

      // Helper to normalise and guard against duplicates
      const normaliseEmail = (value) =>
        typeof value === "string" ? value.trim().toLowerCase() : "";

      // Initialize email tracking
      const keycloakService = require("./keycloakService");
      const emailService = require("./emailService");
      let emailsSentCount = 0;
      let emailsFailedCount = 0;

      // Get admin token for Keycloak operations
      const adminAccessToken = await keycloakService.getAdminAccessToken();

      // Process provided stakeholders
      for (const stakeholderData of stakeholdersList) {
        const stakeholderEmail = normaliseEmail(stakeholderData.email);

        if (!stakeholderEmail) {
          logger.warn("Skipping stakeholder without valid email address");
          continue;
        }

        if (existingEmails.has(stakeholderEmail)) {
          logger.warn(
            `Skipping stakeholder ${stakeholderEmail} because they are already associated with the program`
          );
          continue;
        }

        // Find or create the stakeholder user
        let stakeholderUser = await User.findOne({ email: stakeholderEmail });
        let isNewUser = false;
        let tempPassword = null;

        if (!stakeholderUser) {
          isNewUser = true;
          // Generate a secure temporary password (20 chars with uppercase, lowercase, numbers)
          tempPassword =
            Math.random().toString(36).slice(-10) +
            Math.random().toString(36).slice(-10).toUpperCase() +
            Math.random().toString(10).slice(-4);

          // Create user in Keycloak with permanent password
          try {
            await keycloakService.createUserInKeycloak(
              stakeholderEmail,
              tempPassword,
              adminAccessToken
            );

            // Find the created Keycloak user to get the keycloakId
            const keycloakUser = await keycloakService.findKeycloakUserByEmail(
              stakeholderEmail,
              adminAccessToken
            );

            stakeholderUser = new User({
              name: stakeholderData.name,
              email: stakeholderEmail,
              mobile_no: stakeholderData.phone || "",
              type: UserType.STAKEHOLDER,
              status: "Active",
              keycloakId: keycloakUser.id,
              emailVerified: true, // Auto-verify email for stakeholders
              isValided: true, // Mark as validated so they can login
            });
            await stakeholderUser.save();
            logger.info(
              `Created stakeholder user with Keycloak account: ${stakeholderEmail}`
            );
          } catch (keycloakError) {
            logger.error(
              `Failed to create Keycloak account for ${stakeholderEmail}:`,
              keycloakError
            );
            throw new Error(
              `Failed to create account for stakeholder ${stakeholderEmail}: ${keycloakError.message}`
            );
          }
        }

        // Find or create the user-organisation link
        let stakeholderUserOrg = await UserOrganisation.findOne({
          user_id: stakeholderUser._id,
          organisation_id: step1Data.organizationId,
        });

        if (!stakeholderUserOrg) {
          stakeholderUserOrg = new UserOrganisation({
            user_id: stakeholderUser._id,
            organisation_id: step1Data.organizationId,
            function: stakeholderData.company || "",
            role: stakeholderData.role,
            status: "active",
          });
          await stakeholderUserOrg.save();
          logger.info(
            `Linked stakeholder ${stakeholderEmail} to organization ${step1Data.organizationId}`
          );
        }

        const newStakeholder = new ProgIntActors({
          role: stakeholderData.role,
          UserOrganisationId: stakeholderUserOrg._id,
          ProgramId: programId,
          creator: false,
          status: "active",
          isActive: true,
          invitedAt: new Date(),
        });

        await newStakeholder.save();
        stakeholderIds.push(newStakeholder._id);
        existingEmails.add(stakeholderEmail);

        // Send invitation email to all stakeholders (new and existing users)
        try {
          // Get frontend URL from env (use first URL if multiple)
          const frontendUrls =
            process.env.FRONTEND_URLS || "http://localhost:4200";
          const frontendUrl = frontendUrls
            .split(",")[0]
            .trim()
            .replace(/'/g, "");

          const loginUrl = `${frontendUrl}/login`;
          const acceptInvitationUrl = `${frontendUrl}/accept-invitation?programId=${programId}&stakeholderId=${newStakeholder._id}`;

          await emailService.sendStakeholderInvitationEmail({
            to: stakeholderEmail,
            subject: `Invitation to join ${createdProgram.name} program`,
            userName: stakeholderData.name,
            programName: createdProgram.name,
            role: stakeholderData.role,
            subRole: stakeholderData.subRole || null,
            organizationName:
              userOrganization.organisation_id?.name || "Organization",
            invitationToken: newStakeholder._id.toString(),
            isNewUser: isNewUser,
            tempPassword: isNewUser ? tempPassword : null,
            loginUrl: loginUrl,
            acceptInvitationUrl: acceptInvitationUrl,
            language: stakeholderData.language || "fr",
          });

          emailsSentCount++;
          logger.info(
            `✓ Invitation email sent successfully to ${stakeholderEmail} (${
              isNewUser ? "new user" : "existing user"
            })`
          );
        } catch (emailError) {
          emailsFailedCount++;
          logger.error(
            `✗ Failed to send invitation email to ${stakeholderEmail}:`,
            emailError.message
          );
          // Don't throw error here - stakeholder was created successfully, email is just a notification
        }
      }

      // Update program with stakeholder references (best effort)
      try {
        await Program.findByIdAndUpdate(programId, {
          $set: { program_In_Actors: stakeholderIds },
        });
      } catch (programUpdateError) {
        logger.warn(
          `Unable to persist program_In_Actors for program ${programId}: ${programUpdateError.message}`
        );
      }

      const populatedStakeholders = await ProgIntActors.find({
        ProgramId: programId,
      })
        .populate({
          path: "UserOrganisationId",
          populate: [
            { path: "user_id", select: "name email mobile_no" },
            { path: "organisation_id", select: "name" },
          ],
        })
        .lean();

      // Log email summary for step 2
      if (emailsSentCount > 0 || emailsFailedCount > 0) {
        logger.info(
          `📧 Email Summary: ${emailsSentCount} invitation email(s) sent successfully, ${emailsFailedCount} failed`
        );
      } else {
        logger.info(
          `📧 No invitation emails sent (no additional stakeholders provided)`
        );
      }

      step2Result = {
        stakeholders: populatedStakeholders,
        totalStakeholders: populatedStakeholders.length,
        emailsSent: emailsSentCount,
        emailsFailed: emailsFailedCount,
      };

      // STEP 3: Set eligibility criteria (optional)
      if (programData.step3) {
        logger.info("Executing Step 3: Eligibility Criteria");
        step3Result = await this.setProgramStep3Eligibility(
          programId,
          programData.step3
        );
      } else {
        logger.info("Step 3 skipped - Eligibility criteria not provided");
        step3Result = null;
      }

      // STEP 4: Set evaluation criteria (optional)
      if (programData.step4) {
        logger.info("Executing Step 4: Evaluation Criteria");
        step4Result = await this.setProgramStep4Evaluation(
          programId,
          programData.step4
        );
      } else {
        logger.info("Step 4 skipped - Evaluation criteria not provided");
        step4Result = null;
      }

      // STEP 5: Set planning and program steps (optional)
      if (programData.step5) {
        logger.info("Executing Step 5: Planning");
        step5Result = await this.setProgramStep5Planning(
          programId,
          programData.step5
        );
      } else {
        logger.info("Step 5 skipped - Planning not provided");
        step5Result = null;
      }

      const completedSteps = ["step1", "step2"];
      if (step3Result) completedSteps.push("step3");
      if (step4Result) completedSteps.push("step4");
      if (step5Result) completedSteps.push("step5");

      // Auto-open program if start date is today or in the past
      if (step5Result && step5Result.programStartDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const startDate = new Date(step5Result.programStartDate);
        startDate.setHours(0, 0, 0, 0);

        if (startDate <= today) {
          await Program.findByIdAndUpdate(programId, {
            $set: { status: "Open" },
          });
          logger.info(
            `Program ${programId} status automatically set to "Open" (start date: ${step5Result.programStartDate})`
          );

          // Update the program object to reflect the new status
          if (step5Result.program) {
            step5Result.program.status = "Open";
          }
          if (step1Result) {
            step1Result.status = "Open";
          }
        } else {
          logger.info(
            `Program ${programId} status remains "Not open" (start date: ${step5Result.programStartDate} is in the future)`
          );
        }
      }

      logger.info(
        `Successfully created program ${programId} with steps: ${completedSteps.join(
          ", "
        )}`
      );

      const result = {
        programId: programId,
        program: step5Result?.program || step1Result, // Use the latest available program data
        step1: {
          generalInfo: step1Result.generalInfo,
          locations: step1Result.locations,
          currency: step1Result.currency,
        },
        step2: {
          stakeholders: step2Result.stakeholders,
          totalStakeholders: step2Result.totalStakeholders,
          emailsSent: step2Result.emailsSent,
          emailsFailed: step2Result.emailsFailed,
        },
        completedAt: new Date(),
        completedSteps: completedSteps,
        allStepsCompleted: completedSteps.length === 5,
      };

      // Add optional steps only if they were completed
      if (step3Result) {
        result.step3 = {
          eligibility: step3Result.eligibility,
          applicantType: step3Result.applicantType,
          totalCriteria: step3Result.totalCriteria,
        };
      }

      if (step4Result) {
        result.step4 = {
          evaluationCriteria: step4Result.criteria,
          totalCriteria: step4Result.totalCriteria,
        };
      }

      if (step5Result) {
        result.step5 = {
          programStartDate: step5Result.programStartDate,
          programEndDate: step5Result.programEndDate,
          totalProgramDuration: step5Result.totalProgramDuration,
          phases: step5Result.phases,
          totalPhases: step5Result.totalPhases,
          programSteps: step5Result.programSteps,
          totalSteps: step5Result.totalSteps,
          currentPhase: step5Result.currentPhase,
          currentStep: step5Result.currentStep,
        };
      }

      return result;
    } catch (error) {
      logger.error("Error creating complete program:", error);

      // If we have a program ID, we might want to clean up partial data
      // For now, we'll let the partial data remain for debugging

      throw error;
    }
  }

  /**
   * Set planning for a program (Step 5)
   * @param {string} programId - Program ID
   * @param {Object} planningData - Planning data with startDate and programSteps
   * @returns {Promise<Object>} Result with planning info
   */
  async setProgramStep5Planning(programId, planningData) {
    try {
      logger.info(`Setting planning for program: ${programId}`);

      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Validate planning data
      if (!planningData.startDate) {
        throw new Error("Start date is required for program planning");
      }

      if (
        !planningData.programSteps ||
        !Array.isArray(planningData.programSteps) ||
        planningData.programSteps.length === 0
      ) {
        throw new Error("At least one program step is required");
      }

      const programStartDate = new Date(planningData.startDate);
      if (isNaN(programStartDate.getTime())) {
        throw new Error("Invalid start date format");
      }

      // Remove existing program steps for this program
      await ProgramStep.deleteMany({ programId });

      const createdSteps = [];
      const stepsByPhase = {};

      // Create new program steps and group by phase
      for (const stepData of planningData.programSteps) {
        // Validate step data
        if (!stepData.stepId) {
          throw new Error("Step ID is required");
        }
        if (!stepData.startDate || !stepData.endDate) {
          throw new Error("Step start date and end date are required");
        }

        const stepStartDate = new Date(stepData.startDate);
        const stepEndDate = new Date(stepData.endDate);

        if (isNaN(stepStartDate.getTime()) || isNaN(stepEndDate.getTime())) {
          throw new Error("Invalid step date format");
        }

        if (stepEndDate <= stepStartDate) {
          throw new Error("Step end date must be after start date");
        }

        // Calculate duration in days
        const timeDiff = stepEndDate.getTime() - stepStartDate.getTime();
        const durationInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

        const stepPayload = {
          step: stepData.stepId,
          programId: programId,
          statut: stepData.status || "pending",
          startDate: stepStartDate,
          endDate: stepEndDate,
          durationInDays: durationInDays,
        };

        const createdStep = await ProgramStep.create(stepPayload);
        createdSteps.push(createdStep);

        // Get step details to find its phase
        const Step = require("../models/Step");
        const stepDetails = await Step.findById(stepData.stepId);
        if (stepDetails && stepDetails.phaseId) {
          if (!stepsByPhase[stepDetails.phaseId]) {
            stepsByPhase[stepDetails.phaseId] = [];
          }
          stepsByPhase[stepDetails.phaseId].push({
            ...createdStep.toObject(),
            stepDetails: stepDetails,
          });
        }
      }

      // Calculate phases timing based on their steps
      const Phase = require("../models/Phase");
      const phasesWithTiming = [];

      for (const phaseId in stepsByPhase) {
        const phaseSteps = stepsByPhase[phaseId];

        // Sort steps by start date
        phaseSteps.sort(
          (a, b) => new Date(a.startDate) - new Date(b.startDate)
        );

        // Calculate phase start and end dates
        const phaseStartDate = phaseSteps[0].startDate;
        const phaseEndDate = phaseSteps[phaseSteps.length - 1].endDate;
        const phaseDuration = Math.ceil(
          (new Date(phaseEndDate) - new Date(phaseStartDate)) /
            (1000 * 60 * 60 * 24)
        );

        // Get phase details
        const phase = await Phase.findById(phaseId);
        if (phase) {
          phasesWithTiming.push({
            _id: phase._id,
            name: phase.name,
            number: phase.number,
            startDate: phaseStartDate,
            endDate: phaseEndDate,
            durationInDays: phaseDuration,
            stepsCount: phaseSteps.length,
            steps: phaseSteps,
          });
        }
      }

      // Sort phases by number
      phasesWithTiming.sort((a, b) => a.number - b.number);

      // Calculate program end date (latest step end date)
      const allEndDates = createdSteps.map((s) => new Date(s.endDate));
      const programEndDate = new Date(Math.max(...allEndDates));

      // Calculate total program duration
      const totalDuration = Math.ceil(
        (programEndDate - programStartDate) / (1000 * 60 * 60 * 24)
      );

      // Update program with dates
      program.startDate = programStartDate;
      program.endDate = programEndDate;
      await program.save();

      logger.info(
        `Planning set for program ${programId}: ${createdSteps.length} steps created across ${phasesWithTiming.length} phases`
      );

      return {
        program,
        programStartDate: programStartDate,
        programEndDate: programEndDate,
        totalProgramDuration: totalDuration,
        phases: phasesWithTiming,
        totalPhases: phasesWithTiming.length,
        programSteps: createdSteps,
        totalSteps: createdSteps.length,
        currentPhase: null,
        currentStep: null,
      };
    } catch (error) {
      logger.error(`Error setting program planning: ${error.message}`);
      throw error;
    }
  }

  /**
   * Set evaluation criteria for a program (Step 4)
   * @param {string} programId - Program ID
   * @param {Object} evaluationData - Evaluation data with criteria
   * @returns {Promise<Object>} Result with evaluation criteria
   */
  async setProgramStep4Evaluation(programId, evaluationData) {
    try {
      logger.info(`Setting evaluation criteria for program: ${programId}`);

      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const { criteria } = evaluationData;

      // Initialize criteriaAssessmentIds if not exists
      program.criteriaAssessmentIds = program.criteriaAssessmentIds || {};
      program.criteriaAssessmentIds.criteria = [];

      // Create assessment criteria if provided
      const createdCriteria = [];
      if (criteria && Array.isArray(criteria) && criteria.length > 0) {
        for (const criterion of criteria) {
          const { title, optionId, description } = criterion;

          // Validate option exists
          if (optionId) {
            const option = await optionRepository.findById(optionId);
            if (!option) {
              logger.warn(`Option ${optionId} not found, skipping criterion`);
              continue;
            }
          }

          // Create assessment criterion
          const criteriaAssessment = new CriteriaAssessment({
            programId,
            title: title || description,
            optionId: optionId ? new mongoose.Types.ObjectId(optionId) : null,
            description: description || title,
            isActive: true,
          });

          await criteriaAssessment.save();
          createdCriteria.push(criteriaAssessment);

          // Add criterion ID to program
          program.criteriaAssessmentIds.criteria.push(criteriaAssessment._id);

          logger.info(
            `Created assessment criterion: ${criteriaAssessment._id}`
          );
        }
      }

      // Save program with updated assessment criteria
      await program.save();

      logger.info(
        `Evaluation criteria set for program ${programId}: ${createdCriteria.length} criteria created`
      );

      return {
        programId,
        totalCriteria: createdCriteria.length,
        criteria: createdCriteria,
      };
    } catch (error) {
      logger.error(`Error setting evaluation criteria: ${error.message}`);
      throw error;
    }
  }

  /**
   * Set eligibility criteria for a program (Step 3)
   * @param {string} programId - Program ID
   * @param {Object} eligibilityData - Eligibility data with applicantType and criteria
   * @returns {Promise<Object>} Result with eligibility info
   */
  async setProgramStep3Eligibility(programId, eligibilityData) {
    try {
      logger.info(`Setting eligibility criteria for program: ${programId}`);

      // Validate program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const { applicantType, criteria } = eligibilityData;

      // Update program with applicantType
      program.eligibility = program.eligibility || {};
      program.eligibility.applicantType = applicantType;
      program.eligibility.criteria = [];

      // Create criteria if provided
      const createdCriteria = [];
      const skippedCriteria = [];

      if (criteria && Array.isArray(criteria) && criteria.length > 0) {
        for (const criterion of criteria) {
          const {
            entity,
            standardFieldId,
            condition,
            optionId,
            value,
            description,
          } = criterion;

          // Validate standard field exists
          const standardField = await StandardField.findById(standardFieldId);
          if (!standardField) {
            const skipReason = `Standard field ${standardFieldId} not found`;
            logger.warn(`${skipReason}, skipping criterion`);
            skippedCriteria.push({
              ...criterion,
              reason: skipReason,
            });
            continue;
          }

          // Validate that entity matches the standardField's entity
          if (entity && !standardField.entity.includes(entity)) {
            const skipReason = `Entity mismatch: criterion has entity "${entity}" but StandardField "${
              standardField.name
            }" only supports [${standardField.entity.join(", ")}]`;
            logger.warn(`${skipReason}, skipping criterion`);
            skippedCriteria.push({
              ...criterion,
              reason: skipReason,
            });
            continue;
          }

          // Validate option if provided
          if (optionId) {
            const option = await optionRepository.findById(optionId);
            if (!option) {
              const skipReason = `Option ${optionId} not found`;
              logger.warn(`${skipReason}, skipping criterion`);
              skippedCriteria.push({
                ...criterion,
                reason: skipReason,
              });
              continue;
            }
          }

          // Map condition to validation rule type (handle both uppercase and lowercase)
          const conditionTypeMap = {
            // SELECT conditions
            select: "EQUALS",
            SELECT: "EQUALS",

            // EQUALS conditions
            in: "IN_LIST",
            IN: "IN_LIST",
            equals: "EQUALS",
            EQUALS: "EQUALS",

            // COMPARISON conditions
            less_than: "LESS_THAN",
            LESS_THAN: "LESS_THAN",
            greater_than: "GREATER_THAN",
            GREATER_THAN: "GREATER_THAN",
            between: "BETWEEN",
            BETWEEN: "BETWEEN",

            // LESS OR EQUAL conditions
            less_than_or_equal_to: "LESS_OR_EQUALS",
            LESS_THAN_OR_EQUAL_TO: "LESS_OR_EQUALS",
            LESS_OR_EQUAL: "LESS_OR_EQUALS",
            less_or_equal: "LESS_OR_EQUALS",

            // GREATER OR EQUAL conditions
            greater_than_or_equal_to: "GREATER_OR_EQUALS",
            GREATER_THAN_OR_EQUAL_TO: "GREATER_OR_EQUALS",
            GREATER_OR_EQUAL: "GREATER_OR_EQUALS",
            greater_or_equal: "GREATER_OR_EQUALS",

            // NOT IN conditions
            not_in: "NOT_IN_LIST",
            NOT_IN: "NOT_IN_LIST",
          };

          const validationRuleType = conditionTypeMap[condition] || "EQUALS";

          // Types that need array values
          const arrayValueTypes = ["IN_LIST", "NOT_IN_LIST", "BETWEEN"];

          // Prepare value based on validation type
          let ruleValue;
          let ruleValues = [];

          if (arrayValueTypes.includes(validationRuleType)) {
            // For array types, use values field
            ruleValues = Array.isArray(value) ? value : [value];
            ruleValue = undefined;
          } else {
            // For comparison types (EQUALS, LESS_THAN, etc.), use value field
            ruleValue = Array.isArray(value) ? value[0] : value;
            ruleValues = [];
          }

          // Create eligibility criterion
          const criteriaEligibility = new CriteriaEligibility({
            programId,
            entity,
            standardFieldId: new mongoose.Types.ObjectId(standardFieldId),
            optionId: optionId ? new mongoose.Types.ObjectId(optionId) : null,
            description:
              description || standardField.label || standardField.name,
            validationRules: [
              {
                type: validationRuleType,
                value: ruleValue,
                values: ruleValues,
              },
            ],
            isActive: true,
          });

          await criteriaEligibility.save();
          createdCriteria.push(criteriaEligibility);

          // Add criterion ID to program
          program.eligibility.criteria.push(criteriaEligibility._id);

          logger.info(
            `Created eligibility criterion: ${criteriaEligibility._id}`
          );
        }
      }

      // Save program with updated eligibility
      await program.save();

      logger.info(
        `Eligibility set for program ${programId}: ${createdCriteria.length} criteria created, ${skippedCriteria.length} skipped`
      );

      // Warn if all criteria were skipped
      if (criteria && criteria.length > 0 && createdCriteria.length === 0) {
        logger.warn(
          `⚠️  All ${criteria.length} eligibility criteria were skipped for program ${programId}. Check if standardFieldIds and optionIds exist in the database.`
        );
      }

      return {
        programId,
        eligibility: program.eligibility,
        applicantType,
        totalCriteria: createdCriteria.length,
        criteria: createdCriteria,
        skippedCriteria:
          skippedCriteria.length > 0 ? skippedCriteria : undefined,
        warning:
          skippedCriteria.length > 0
            ? `${skippedCriteria.length} criteria were skipped. Please check the logs for details.`
            : undefined,
      };
    } catch (error) {
      logger.error(`Error setting eligibility criteria: ${error.message}`);
      throw error;
    }
  }

  // ===== END NEW STEP-BY-STEP METHODS =====
}

module.exports = new ProgramSetupService();
