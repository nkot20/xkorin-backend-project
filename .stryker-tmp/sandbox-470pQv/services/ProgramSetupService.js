// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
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
    if (stryMutAct_9fa48("9748")) {
      {}
    } else {
      stryCov_9fa48("9748");
      if (stryMutAct_9fa48("9751") ? (!imprintIds || !Array.isArray(imprintIds)) && imprintIds.length === 0 : stryMutAct_9fa48("9750") ? false : stryMutAct_9fa48("9749") ? true : (stryCov_9fa48("9749", "9750", "9751"), (stryMutAct_9fa48("9753") ? !imprintIds && !Array.isArray(imprintIds) : stryMutAct_9fa48("9752") ? false : (stryCov_9fa48("9752", "9753"), (stryMutAct_9fa48("9754") ? imprintIds : (stryCov_9fa48("9754"), !imprintIds)) || (stryMutAct_9fa48("9755") ? Array.isArray(imprintIds) : (stryCov_9fa48("9755"), !Array.isArray(imprintIds))))) || (stryMutAct_9fa48("9757") ? imprintIds.length !== 0 : stryMutAct_9fa48("9756") ? false : (stryCov_9fa48("9756", "9757"), imprintIds.length === 0)))) {
        if (stryMutAct_9fa48("9758")) {
          {}
        } else {
          stryCov_9fa48("9758");
          return stryMutAct_9fa48("9759") ? false : (stryCov_9fa48("9759"), true); // No imprints to validate, return true
        }
      }
      logger.info(`Validating existence of ${imprintIds.length} imprints`);
      for (const imprintId of imprintIds) {
        if (stryMutAct_9fa48("9761")) {
          {}
        } else {
          stryCov_9fa48("9761");
          const imprint = await Imprint.findById(imprintId);
          if (stryMutAct_9fa48("9764") ? false : stryMutAct_9fa48("9763") ? true : stryMutAct_9fa48("9762") ? imprint : (stryCov_9fa48("9762", "9763", "9764"), !imprint)) {
            if (stryMutAct_9fa48("9765")) {
              {}
            } else {
              stryCov_9fa48("9765");
              logger.error(`Imprint with ID ${imprintId} not found`);
              throw new ImprintNotFoundError();
            }
          }
        }
      }
      return stryMutAct_9fa48("9767") ? false : (stryCov_9fa48("9767"), true);
    }
  }

  /**
   * Step 1: Creation of program general information
   * @param {Object} programData - General program data
   * @returns {Promise<Object>} Created program
   */
  async createGeneralInformation(programData) {
    if (stryMutAct_9fa48("9768")) {
      {}
    } else {
      stryCov_9fa48("9768");
      try {
        if (stryMutAct_9fa48("9769")) {
          {}
        } else {
          stryCov_9fa48("9769");
          logger.info("Creating program general information");

          // Verify institution
          const institution = await institutionService.getInstitutionById(programData.institutionId);
          if (stryMutAct_9fa48("9773") ? false : stryMutAct_9fa48("9772") ? true : stryMutAct_9fa48("9771") ? institution : (stryCov_9fa48("9771", "9772", "9773"), !institution)) {
            if (stryMutAct_9fa48("9774")) {
              {}
            } else {
              stryCov_9fa48("9774");
              throw new InstitutionNotFoundError();
            }
          }

          // Configure target institution if necessary
          if (stryMutAct_9fa48("9777") ? programData.targetInstitutionId !== "Nothing" : stryMutAct_9fa48("9776") ? false : stryMutAct_9fa48("9775") ? true : (stryCov_9fa48("9775", "9776", "9777"), programData.targetInstitutionId === "Nothing")) {
            if (stryMutAct_9fa48("9779")) {
              {}
            } else {
              stryCov_9fa48("9779");
              const defaultInstitution = await institutionService.getInstitutionByName("Xkorin");
              programData.targetInstitutionId = defaultInstitution._id;
            }
          }

          // Validate imprints before creating the program
          if (stryMutAct_9fa48("9782") ? false : stryMutAct_9fa48("9781") ? true : (stryCov_9fa48("9781", "9782"), programData.imprintIds)) {
            if (stryMutAct_9fa48("9783")) {
              {}
            } else {
              stryCov_9fa48("9783");
              await this.validateImprints(programData.imprintIds);
            }
          }

          // Create program
          const newProgram = await programRepository.save(programData);

          // Associate imprints
          if (stryMutAct_9fa48("9786") ? programData.imprintIds || programData.imprintIds.length > 0 : stryMutAct_9fa48("9785") ? false : stryMutAct_9fa48("9784") ? true : (stryCov_9fa48("9784", "9785", "9786"), programData.imprintIds && (stryMutAct_9fa48("9789") ? programData.imprintIds.length <= 0 : stryMutAct_9fa48("9788") ? programData.imprintIds.length >= 0 : stryMutAct_9fa48("9787") ? true : (stryCov_9fa48("9787", "9788", "9789"), programData.imprintIds.length > 0)))) {
            if (stryMutAct_9fa48("9790")) {
              {}
            } else {
              stryCov_9fa48("9790");
              await Promise.all(programData.imprintIds.map(async imprintId => {
                if (stryMutAct_9fa48("9791")) {
                  {}
                } else {
                  stryCov_9fa48("9791");
                  return await programImprintService.create(stryMutAct_9fa48("9792") ? {} : (stryCov_9fa48("9792"), {
                    imprintId,
                    programId: newProgram._id
                  }));
                }
              }));
            }
          }
          logger.info(`Program created successfully: ${newProgram._id}`);
          return newProgram;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9794")) {
          {}
        } else {
          stryCov_9fa48("9794");
          logger.error(`Error creating general information: ${error.message}`);

          // Rethrow specific errors
          if (stryMutAct_9fa48("9798") ? error instanceof InstitutionNotFoundError && error instanceof ImprintNotFoundError : stryMutAct_9fa48("9797") ? false : stryMutAct_9fa48("9796") ? true : (stryCov_9fa48("9796", "9797", "9798"), error instanceof InstitutionNotFoundError || error instanceof ImprintNotFoundError)) {
            if (stryMutAct_9fa48("9799")) {
              {}
            } else {
              stryCov_9fa48("9799");
              throw error;
            }
          }
          throw new ProgramCreationFailedError();
        }
      }
    }
  }

  /**
   * Step 2: Adding eligibility criteria to the program
   * @param {string} programId - Program ID
   * @param {Array} eligibilityCriteria - List of eligibility criteria
   * @returns {Promise<Array>} List of created criteria
   */
  async addEligibilityCriteria(programId, eligibilityCriteria) {
    if (stryMutAct_9fa48("9800")) {
      {}
    } else {
      stryCov_9fa48("9800");
      try {
        if (stryMutAct_9fa48("9801")) {
          {}
        } else {
          stryCov_9fa48("9801");
          logger.info(`Adding eligibility criteria for program: ${programId}`);

          // Verify that program exists
          const program = await programRepository.findById(programId);
          if (stryMutAct_9fa48("9805") ? false : stryMutAct_9fa48("9804") ? true : stryMutAct_9fa48("9803") ? program : (stryCov_9fa48("9803", "9804", "9805"), !program)) {
            if (stryMutAct_9fa48("9806")) {
              {}
            } else {
              stryCov_9fa48("9806");
              throw new ProgramNotFoundError();
            }
          }

          // Create each eligibility criterion
          const createdCriteria = await Promise.all(eligibilityCriteria.map(async criteria => {
            if (stryMutAct_9fa48("9807")) {
              {}
            } else {
              stryCov_9fa48("9807");
              // Verify that standard field exists
              const standardField = await standardFieldRepository.findById(criteria.standardFieldId);
              if (stryMutAct_9fa48("9810") ? false : stryMutAct_9fa48("9809") ? true : stryMutAct_9fa48("9808") ? standardField : (stryCov_9fa48("9808", "9809", "9810"), !standardField)) {
                if (stryMutAct_9fa48("9811")) {
                  {}
                } else {
                  stryCov_9fa48("9811");
                  throw new StandardFieldNotFoundError();
                }
              }

              // Verify that option exists (required for weighting)
              if (stryMutAct_9fa48("9814") ? false : stryMutAct_9fa48("9813") ? true : stryMutAct_9fa48("9812") ? criteria.optionId : (stryCov_9fa48("9812", "9813", "9814"), !criteria.optionId)) {
                if (stryMutAct_9fa48("9815")) {
                  {}
                } else {
                  stryCov_9fa48("9815");
                  throw new Error("optionId is required for eligibility criteria");
                }
              }
              const option = await optionRepository.findById(criteria.optionId);
              if (stryMutAct_9fa48("9819") ? false : stryMutAct_9fa48("9818") ? true : stryMutAct_9fa48("9817") ? option : (stryCov_9fa48("9817", "9818", "9819"), !option)) {
                if (stryMutAct_9fa48("9820")) {
                  {}
                } else {
                  stryCov_9fa48("9820");
                  throw new OptionNotFoundError();
                }
              }

              // Create eligibility criterion
              return await CriteriaEligibility.create(stryMutAct_9fa48("9821") ? {} : (stryCov_9fa48("9821"), {
                programId,
                standardFieldId: criteria.standardFieldId,
                optionId: criteria.optionId,
                name: stryMutAct_9fa48("9824") ? criteria.name && standardField.name : stryMutAct_9fa48("9823") ? false : stryMutAct_9fa48("9822") ? true : (stryCov_9fa48("9822", "9823", "9824"), criteria.name || standardField.name),
                description: criteria.description,
                validationRules: criteria.validationRules,
                isActive: stryMutAct_9fa48("9825") ? false : (stryCov_9fa48("9825"), true)
              }));
            }
          }));
          logger.info(`${createdCriteria.length} eligibility criteria added to program ${programId}`);
          return createdCriteria;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9827")) {
          {}
        } else {
          stryCov_9fa48("9827");
          logger.error(`Error adding eligibility criteria: ${error.message}`);
          if (stryMutAct_9fa48("9831") ? false : stryMutAct_9fa48("9830") ? true : stryMutAct_9fa48("9829") ? error instanceof ProgramNotFoundError || error instanceof StandardFieldNotFoundError || error instanceof OptionNotFoundError : (stryCov_9fa48("9829", "9830", "9831"), !(stryMutAct_9fa48("9834") ? (error instanceof ProgramNotFoundError || error instanceof StandardFieldNotFoundError) && error instanceof OptionNotFoundError : stryMutAct_9fa48("9833") ? false : stryMutAct_9fa48("9832") ? true : (stryCov_9fa48("9832", "9833", "9834"), (stryMutAct_9fa48("9836") ? error instanceof ProgramNotFoundError && error instanceof StandardFieldNotFoundError : stryMutAct_9fa48("9835") ? false : (stryCov_9fa48("9835", "9836"), error instanceof ProgramNotFoundError || error instanceof StandardFieldNotFoundError)) || error instanceof OptionNotFoundError)))) {
            if (stryMutAct_9fa48("9837")) {
              {}
            } else {
              stryCov_9fa48("9837");
              throw new ProgramEligibilityCriteriaError();
            }
          }
          throw error;
        }
      }
    }
  }

  /**
   * Step 3: Adding assessment criteria to the program
   * @param {string} programId - Program ID
   * @param {Array} assessmentCriteria - List of assessment criteria
   * @returns {Promise<Array>} List of created criteria
   */
  async addAssessmentCriteria(programId, assessmentCriteria) {
    if (stryMutAct_9fa48("9838")) {
      {}
    } else {
      stryCov_9fa48("9838");
      try {
        if (stryMutAct_9fa48("9839")) {
          {}
        } else {
          stryCov_9fa48("9839");
          logger.info(`Adding assessment criteria for program: ${programId}`);

          // Verify that program exists
          const program = await programRepository.findById(programId);
          if (stryMutAct_9fa48("9843") ? false : stryMutAct_9fa48("9842") ? true : stryMutAct_9fa48("9841") ? program : (stryCov_9fa48("9841", "9842", "9843"), !program)) {
            if (stryMutAct_9fa48("9844")) {
              {}
            } else {
              stryCov_9fa48("9844");
              throw new ProgramNotFoundError();
            }
          }

          // Create each assessment criterion
          const createdCriteria = await Promise.all(assessmentCriteria.map(async criteria => {
            if (stryMutAct_9fa48("9845")) {
              {}
            } else {
              stryCov_9fa48("9845");
              // Verify that option exists
              const option = await optionRepository.findById(criteria.optionId);
              if (stryMutAct_9fa48("9848") ? false : stryMutAct_9fa48("9847") ? true : stryMutAct_9fa48("9846") ? option : (stryCov_9fa48("9846", "9847", "9848"), !option)) {
                if (stryMutAct_9fa48("9849")) {
                  {}
                } else {
                  stryCov_9fa48("9849");
                  throw new OptionNotFoundError();
                }
              }

              // Create assessment criterion
              return await CriteriaAssessment.create(stryMutAct_9fa48("9850") ? {} : (stryCov_9fa48("9850"), {
                programId,
                optionId: criteria.optionId,
                description: criteria.description
              }));
            }
          }));
          logger.info(`${createdCriteria.length} assessment criteria added to program ${programId}`);
          return createdCriteria;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9852")) {
          {}
        } else {
          stryCov_9fa48("9852");
          logger.error(`Error adding assessment criteria: ${error.message}`);
          if (stryMutAct_9fa48("9856") ? false : stryMutAct_9fa48("9855") ? true : stryMutAct_9fa48("9854") ? error instanceof ProgramNotFoundError || error instanceof OptionNotFoundError : (stryCov_9fa48("9854", "9855", "9856"), !(stryMutAct_9fa48("9859") ? error instanceof ProgramNotFoundError && error instanceof OptionNotFoundError : stryMutAct_9fa48("9858") ? false : stryMutAct_9fa48("9857") ? true : (stryCov_9fa48("9857", "9858", "9859"), error instanceof ProgramNotFoundError || error instanceof OptionNotFoundError)))) {
            if (stryMutAct_9fa48("9860")) {
              {}
            } else {
              stryCov_9fa48("9860");
              throw new ProgramAssessmentCriteriaError();
            }
          }
          throw error;
        }
      }
    }
  }

  /**
   * Step 4: Setting up program phases and steps
   * @param {string} programId - Program ID
   * @param {Array} phases - List of phases with their steps and dates
   * @returns {Promise<Array>} List of created phases
   */
  async setupProgramPhases(programId, phases) {
    if (stryMutAct_9fa48("9861")) {
      {}
    } else {
      stryCov_9fa48("9861");
      try {
        if (stryMutAct_9fa48("9862")) {
          {}
        } else {
          stryCov_9fa48("9862");
          logger.info(`Setting up phases for program: ${programId}`);

          // Verify that program exists
          const program = await programRepository.findById(programId);
          if (stryMutAct_9fa48("9866") ? false : stryMutAct_9fa48("9865") ? true : stryMutAct_9fa48("9864") ? program : (stryCov_9fa48("9864", "9865", "9866"), !program)) {
            if (stryMutAct_9fa48("9867")) {
              {}
            } else {
              stryCov_9fa48("9867");
              throw new ProgramNotFoundError();
            }
          }

          // Create PhaseProgram associations
          const createdPhasePrograms = await Promise.all(phases.map(async phaseData => {
            if (stryMutAct_9fa48("9868")) {
              {}
            } else {
              stryCov_9fa48("9868");
              // Verify that phase ID is provided
              if (stryMutAct_9fa48("9871") ? false : stryMutAct_9fa48("9870") ? true : stryMutAct_9fa48("9869") ? phaseData.phaseId : (stryCov_9fa48("9869", "9870", "9871"), !phaseData.phaseId)) {
                if (stryMutAct_9fa48("9872")) {
                  {}
                } else {
                  stryCov_9fa48("9872");
                  throw new PhaseIdRequiredError();
                }
              }

              // Verify that phase exists
              const phase = await Phase.findById(phaseData.phaseId);
              if (stryMutAct_9fa48("9875") ? false : stryMutAct_9fa48("9874") ? true : stryMutAct_9fa48("9873") ? phase : (stryCov_9fa48("9873", "9874", "9875"), !phase)) {
                if (stryMutAct_9fa48("9876")) {
                  {}
                } else {
                  stryCov_9fa48("9876");
                  throw new ProgramPhasesSetupError();
                }
              }

              // Verify if this phase is already associated with the program
              const existingPhaseProgram = await PhaseProgram.findOne(stryMutAct_9fa48("9877") ? {} : (stryCov_9fa48("9877"), {
                phaseId: phase._id,
                programId
              }));
              if (stryMutAct_9fa48("9879") ? false : stryMutAct_9fa48("9878") ? true : (stryCov_9fa48("9878", "9879"), existingPhaseProgram)) {
                if (stryMutAct_9fa48("9880")) {
                  {}
                } else {
                  stryCov_9fa48("9880");
                  throw new PhaseAlreadyExistsError();
                }
              }

              // Prepare steps with their dates
              const steps = stryMutAct_9fa48("9881") ? ["Stryker was here"] : (stryCov_9fa48("9881"), []);
              if (stryMutAct_9fa48("9884") ? phaseData.steps || phaseData.steps.length > 0 : stryMutAct_9fa48("9883") ? false : stryMutAct_9fa48("9882") ? true : (stryCov_9fa48("9882", "9883", "9884"), phaseData.steps && (stryMutAct_9fa48("9887") ? phaseData.steps.length <= 0 : stryMutAct_9fa48("9886") ? phaseData.steps.length >= 0 : stryMutAct_9fa48("9885") ? true : (stryCov_9fa48("9885", "9886", "9887"), phaseData.steps.length > 0)))) {
                if (stryMutAct_9fa48("9888")) {
                  {}
                } else {
                  stryCov_9fa48("9888");
                  for (const stepData of phaseData.steps) {
                    if (stryMutAct_9fa48("9889")) {
                      {}
                    } else {
                      stryCov_9fa48("9889");
                      // Verify that step ID is provided
                      if (stryMutAct_9fa48("9892") ? false : stryMutAct_9fa48("9891") ? true : stryMutAct_9fa48("9890") ? stepData.stepId : (stryCov_9fa48("9890", "9891", "9892"), !stepData.stepId)) {
                        if (stryMutAct_9fa48("9893")) {
                          {}
                        } else {
                          stryCov_9fa48("9893");
                          throw new StepIdRequiredError();
                        }
                      }

                      // Verify that step exists
                      const step = await Step.findById(stepData.stepId);
                      if (stryMutAct_9fa48("9896") ? false : stryMutAct_9fa48("9895") ? true : stryMutAct_9fa48("9894") ? step : (stryCov_9fa48("9894", "9895", "9896"), !step)) {
                        if (stryMutAct_9fa48("9897")) {
                          {}
                        } else {
                          stryCov_9fa48("9897");
                          throw new ProgramPhasesSetupError();
                        }
                      }

                      // Verify that step belongs to this phase
                      if (stryMutAct_9fa48("9900") ? step.phaseId.toString() === phase._id.toString() : stryMutAct_9fa48("9899") ? false : stryMutAct_9fa48("9898") ? true : (stryCov_9fa48("9898", "9899", "9900"), step.phaseId.toString() !== phase._id.toString())) {
                        if (stryMutAct_9fa48("9901")) {
                          {}
                        } else {
                          stryCov_9fa48("9901");
                          throw new StepPhaseMismatchError();
                        }
                      }

                      // Add step with its dates
                      steps.push(stryMutAct_9fa48("9902") ? {} : (stryCov_9fa48("9902"), {
                        stepId: step._id,
                        startDate: stepData.startDate,
                        endDate: stepData.endDate
                      }));
                    }
                  }
                }
              }

              // Create PhaseProgram association
              return await PhaseProgram.create(stryMutAct_9fa48("9903") ? {} : (stryCov_9fa48("9903"), {
                phaseId: phase._id,
                programId,
                startDate: phaseData.startDate,
                endDate: phaseData.endDate,
                steps
              }));
            }
          }));
          logger.info(`${createdPhasePrograms.length} phases configured for program ${programId}`);
          return createdPhasePrograms;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9905")) {
          {}
        } else {
          stryCov_9fa48("9905");
          logger.error(`Error setting up program phases: ${error.message}`);
          if (stryMutAct_9fa48("9909") ? false : stryMutAct_9fa48("9908") ? true : stryMutAct_9fa48("9907") ? error instanceof ProgramNotFoundError || error instanceof PhaseIdRequiredError || error instanceof StepIdRequiredError || error instanceof StepPhaseMismatchError || error instanceof PhaseAlreadyExistsError : (stryCov_9fa48("9907", "9908", "9909"), !(stryMutAct_9fa48("9912") ? (error instanceof ProgramNotFoundError || error instanceof PhaseIdRequiredError || error instanceof StepIdRequiredError || error instanceof StepPhaseMismatchError) && error instanceof PhaseAlreadyExistsError : stryMutAct_9fa48("9911") ? false : stryMutAct_9fa48("9910") ? true : (stryCov_9fa48("9910", "9911", "9912"), (stryMutAct_9fa48("9914") ? (error instanceof ProgramNotFoundError || error instanceof PhaseIdRequiredError || error instanceof StepIdRequiredError) && error instanceof StepPhaseMismatchError : stryMutAct_9fa48("9913") ? false : (stryCov_9fa48("9913", "9914"), (stryMutAct_9fa48("9916") ? (error instanceof ProgramNotFoundError || error instanceof PhaseIdRequiredError) && error instanceof StepIdRequiredError : stryMutAct_9fa48("9915") ? false : (stryCov_9fa48("9915", "9916"), (stryMutAct_9fa48("9918") ? error instanceof ProgramNotFoundError && error instanceof PhaseIdRequiredError : stryMutAct_9fa48("9917") ? false : (stryCov_9fa48("9917", "9918"), error instanceof ProgramNotFoundError || error instanceof PhaseIdRequiredError)) || error instanceof StepIdRequiredError)) || error instanceof StepPhaseMismatchError)) || error instanceof PhaseAlreadyExistsError)))) {
            if (stryMutAct_9fa48("9919")) {
              {}
            } else {
              stryCov_9fa48("9919");
              throw new ProgramPhasesSetupError();
            }
          }
          throw error;
        }
      }
    }
  }

  /**
   * Complete setup of a program in a single operation
   * @param {Object} programSetupData - Complete program setup data
   * @returns {Promise<Object>} Setup result with program and created elements
   */
  async setupCompleteProgram(programSetupData) {
    if (stryMutAct_9fa48("9920")) {
      {}
    } else {
      stryCov_9fa48("9920");
      try {
        if (stryMutAct_9fa48("9921")) {
          {}
        } else {
          stryCov_9fa48("9921");
          logger.info("Setting up complete program");
          const result = {};

          // Step 1: Create general information
          if (stryMutAct_9fa48("9924") ? false : stryMutAct_9fa48("9923") ? true : (stryCov_9fa48("9923", "9924"), programSetupData.generalInfo)) {
            if (stryMutAct_9fa48("9925")) {
              {}
            } else {
              stryCov_9fa48("9925");
              // Validate imprints before creating the program
              if (stryMutAct_9fa48("9927") ? false : stryMutAct_9fa48("9926") ? true : (stryCov_9fa48("9926", "9927"), programSetupData.generalInfo.imprintIds)) {
                if (stryMutAct_9fa48("9928")) {
                  {}
                } else {
                  stryCov_9fa48("9928");
                  await this.validateImprints(programSetupData.generalInfo.imprintIds);
                }
              }
              const program = await this.createGeneralInformation(programSetupData.generalInfo);
              result.program = program;
              const programId = program._id;

              // Step 2: Add eligibility criteria if provided
              if (stryMutAct_9fa48("9931") ? programSetupData.eligibilityCriteria || programSetupData.eligibilityCriteria.length > 0 : stryMutAct_9fa48("9930") ? false : stryMutAct_9fa48("9929") ? true : (stryCov_9fa48("9929", "9930", "9931"), programSetupData.eligibilityCriteria && (stryMutAct_9fa48("9934") ? programSetupData.eligibilityCriteria.length <= 0 : stryMutAct_9fa48("9933") ? programSetupData.eligibilityCriteria.length >= 0 : stryMutAct_9fa48("9932") ? true : (stryCov_9fa48("9932", "9933", "9934"), programSetupData.eligibilityCriteria.length > 0)))) {
                if (stryMutAct_9fa48("9935")) {
                  {}
                } else {
                  stryCov_9fa48("9935");
                  result.eligibilityCriteria = await this.addEligibilityCriteria(programId, programSetupData.eligibilityCriteria);
                }
              }

              // Step 3: Add assessment criteria if provided
              if (stryMutAct_9fa48("9938") ? programSetupData.assessmentCriteria || programSetupData.assessmentCriteria.length > 0 : stryMutAct_9fa48("9937") ? false : stryMutAct_9fa48("9936") ? true : (stryCov_9fa48("9936", "9937", "9938"), programSetupData.assessmentCriteria && (stryMutAct_9fa48("9941") ? programSetupData.assessmentCriteria.length <= 0 : stryMutAct_9fa48("9940") ? programSetupData.assessmentCriteria.length >= 0 : stryMutAct_9fa48("9939") ? true : (stryCov_9fa48("9939", "9940", "9941"), programSetupData.assessmentCriteria.length > 0)))) {
                if (stryMutAct_9fa48("9942")) {
                  {}
                } else {
                  stryCov_9fa48("9942");
                  result.assessmentCriteria = await this.addAssessmentCriteria(programId, programSetupData.assessmentCriteria);
                }
              }

              // Step 4: Setup phases if provided
              if (stryMutAct_9fa48("9945") ? programSetupData.phases || programSetupData.phases.length > 0 : stryMutAct_9fa48("9944") ? false : stryMutAct_9fa48("9943") ? true : (stryCov_9fa48("9943", "9944", "9945"), programSetupData.phases && (stryMutAct_9fa48("9948") ? programSetupData.phases.length <= 0 : stryMutAct_9fa48("9947") ? programSetupData.phases.length >= 0 : stryMutAct_9fa48("9946") ? true : (stryCov_9fa48("9946", "9947", "9948"), programSetupData.phases.length > 0)))) {
                if (stryMutAct_9fa48("9949")) {
                  {}
                } else {
                  stryCov_9fa48("9949");
                  result.phases = await this.setupProgramPhases(programId, programSetupData.phases);
                }
              }
            }
          } else {
            if (stryMutAct_9fa48("9950")) {
              {}
            } else {
              stryCov_9fa48("9950");
              throw new Error("General information is required for program setup");
            }
          }
          logger.info("Complete program setup successful");
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9953")) {
          {}
        } else {
          stryCov_9fa48("9953");
          logger.error(`Error during complete program setup: ${error.message}`);

          // Rethrow specific errors
          if (stryMutAct_9fa48("9957") ? (error instanceof InstitutionNotFoundError || error instanceof ImprintNotFoundError || error instanceof ProgramNotFoundError || error instanceof StandardFieldNotFoundError) && error instanceof OptionNotFoundError : stryMutAct_9fa48("9956") ? false : stryMutAct_9fa48("9955") ? true : (stryCov_9fa48("9955", "9956", "9957"), (stryMutAct_9fa48("9959") ? (error instanceof InstitutionNotFoundError || error instanceof ImprintNotFoundError || error instanceof ProgramNotFoundError) && error instanceof StandardFieldNotFoundError : stryMutAct_9fa48("9958") ? false : (stryCov_9fa48("9958", "9959"), (stryMutAct_9fa48("9961") ? (error instanceof InstitutionNotFoundError || error instanceof ImprintNotFoundError) && error instanceof ProgramNotFoundError : stryMutAct_9fa48("9960") ? false : (stryCov_9fa48("9960", "9961"), (stryMutAct_9fa48("9963") ? error instanceof InstitutionNotFoundError && error instanceof ImprintNotFoundError : stryMutAct_9fa48("9962") ? false : (stryCov_9fa48("9962", "9963"), error instanceof InstitutionNotFoundError || error instanceof ImprintNotFoundError)) || error instanceof ProgramNotFoundError)) || error instanceof StandardFieldNotFoundError)) || error instanceof OptionNotFoundError)) {
            if (stryMutAct_9fa48("9964")) {
              {}
            } else {
              stryCov_9fa48("9964");
              throw error;
            }
          }
          throw error;
        }
      }
    }
  }
}
module.exports = new ProgramSetupService();