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
const stepRepository = require("../repositories/StepRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const StepNotFoundError = require("../exceptions/step/StepNotFoundError");

/**
 * Service class for Step
 * Contains business logic for step operations
 */
class StepService {
  /**
   * Create a new step
   * @param {Object} stepData - Step data
   * @returns {Promise<Object>} Created step
   */
  async createStep(stepData) {
    if (stryMutAct_9fa48("10442")) {
      {}
    } else {
      stryCov_9fa48("10442");
      try {
        if (stryMutAct_9fa48("10443")) {
          {}
        } else {
          stryCov_9fa48("10443");
          // Validate phaseId is a valid MongoDB ID
          if (stryMutAct_9fa48("10446") ? !stepData.phaseId && !stepData.phaseId.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10445") ? false : stryMutAct_9fa48("10444") ? true : (stryCov_9fa48("10444", "10445", "10446"), (stryMutAct_9fa48("10447") ? stepData.phaseId : (stryCov_9fa48("10447"), !stepData.phaseId)) || (stryMutAct_9fa48("10448") ? stepData.phaseId.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10448"), !stepData.phaseId.match(stryMutAct_9fa48("10452") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10451") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10450") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10449") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10449", "10450", "10451", "10452"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10453")) {
              {}
            } else {
              stryCov_9fa48("10453");
              logger.error(`Invalid phaseId: ${stepData.phaseId}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("10456") ? {} : (stryCov_9fa48("10456"), {
                en: "Invalid phaseId format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }
          logger.info(`Creating new step for phase: ${stepData.phaseId}`);
          const step = await stepRepository.create(stepData);
          logger.info(`Step created successfully with ID: ${step._id}`);
          return step;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10461")) {
          {}
        } else {
          stryCov_9fa48("10461");
          logger.error(`Error creating step: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get step by ID
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Step data
   */
  async getStepById(id) {
    if (stryMutAct_9fa48("10463")) {
      {}
    } else {
      stryCov_9fa48("10463");
      try {
        if (stryMutAct_9fa48("10464")) {
          {}
        } else {
          stryCov_9fa48("10464");
          logger.info(`Getting step by ID: ${id}`);
          if (stryMutAct_9fa48("10468") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10467") ? false : stryMutAct_9fa48("10466") ? true : (stryCov_9fa48("10466", "10467", "10468"), (stryMutAct_9fa48("10469") ? id : (stryCov_9fa48("10469"), !id)) || (stryMutAct_9fa48("10470") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10470"), !id.match(stryMutAct_9fa48("10474") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10473") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10472") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10471") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10471", "10472", "10473", "10474"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10475")) {
              {}
            } else {
              stryCov_9fa48("10475");
              logger.error(`Invalid step ID: ${id}`);
              throw new CustomError("INVALID_STEP_ID", 400, stryMutAct_9fa48("10478") ? {} : (stryCov_9fa48("10478"), {
                en: "Invalid step ID format",
                fr: "Format d'identifiant d'étape invalide"
              }));
            }
          }
          const step = await stepRepository.findById(id);
          if (stryMutAct_9fa48("10483") ? false : stryMutAct_9fa48("10482") ? true : stryMutAct_9fa48("10481") ? step : (stryCov_9fa48("10481", "10482", "10483"), !step)) {
            if (stryMutAct_9fa48("10484")) {
              {}
            } else {
              stryCov_9fa48("10484");
              logger.warn(`Step not found with ID: ${id}`);
              throw new StepNotFoundError();
            }
          }
          return step;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10486")) {
          {}
        } else {
          stryCov_9fa48("10486");
          if (stryMutAct_9fa48("10488") ? false : stryMutAct_9fa48("10487") ? true : (stryCov_9fa48("10487", "10488"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10489")) {
              {}
            } else {
              stryCov_9fa48("10489");
              throw error;
            }
          }
          logger.error(`Error getting step by ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get steps by phase ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} List of steps
   */
  async getStepsByPhaseId(phaseId) {
    if (stryMutAct_9fa48("10491")) {
      {}
    } else {
      stryCov_9fa48("10491");
      try {
        if (stryMutAct_9fa48("10492")) {
          {}
        } else {
          stryCov_9fa48("10492");
          logger.info(`Getting steps for phase: ${phaseId}`);
          if (stryMutAct_9fa48("10496") ? !phaseId && !phaseId.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10495") ? false : stryMutAct_9fa48("10494") ? true : (stryCov_9fa48("10494", "10495", "10496"), (stryMutAct_9fa48("10497") ? phaseId : (stryCov_9fa48("10497"), !phaseId)) || (stryMutAct_9fa48("10498") ? phaseId.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10498"), !phaseId.match(stryMutAct_9fa48("10502") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10501") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10500") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10499") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10499", "10500", "10501", "10502"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10503")) {
              {}
            } else {
              stryCov_9fa48("10503");
              logger.error(`Invalid phase ID: ${phaseId}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("10506") ? {} : (stryCov_9fa48("10506"), {
                en: "Invalid phase ID format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }
          return await stepRepository.findByPhaseId(phaseId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10509")) {
          {}
        } else {
          stryCov_9fa48("10509");
          logger.error(`Error getting steps by phase ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all steps
   * @returns {Promise<Array>} List of steps
   */
  async getAllSteps() {
    if (stryMutAct_9fa48("10511")) {
      {}
    } else {
      stryCov_9fa48("10511");
      try {
        if (stryMutAct_9fa48("10512")) {
          {}
        } else {
          stryCov_9fa48("10512");
          logger.info("Getting all steps");
          return await stepRepository.findAll();
        }
      } catch (error) {
        if (stryMutAct_9fa48("10514")) {
          {}
        } else {
          stryCov_9fa48("10514");
          logger.error(`Error getting all steps: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a step
   * @param {string} id - Step ID
   * @param {Object} updateData - Updated step data
   * @returns {Promise<Object>} Updated step
   */
  async updateStep(id, updateData) {
    if (stryMutAct_9fa48("10516")) {
      {}
    } else {
      stryCov_9fa48("10516");
      try {
        if (stryMutAct_9fa48("10517")) {
          {}
        } else {
          stryCov_9fa48("10517");
          logger.info(`Updating step with ID: ${id}`);
          if (stryMutAct_9fa48("10521") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10520") ? false : stryMutAct_9fa48("10519") ? true : (stryCov_9fa48("10519", "10520", "10521"), (stryMutAct_9fa48("10522") ? id : (stryCov_9fa48("10522"), !id)) || (stryMutAct_9fa48("10523") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10523"), !id.match(stryMutAct_9fa48("10527") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10526") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10525") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10524") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10524", "10525", "10526", "10527"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10528")) {
              {}
            } else {
              stryCov_9fa48("10528");
              logger.error(`Invalid step ID: ${id}`);
              throw new CustomError("INVALID_STEP_ID", 400, stryMutAct_9fa48("10531") ? {} : (stryCov_9fa48("10531"), {
                en: "Invalid step ID format",
                fr: "Format d'identifiant d'étape invalide"
              }));
            }
          }

          // If phaseId is provided, validate it
          if (stryMutAct_9fa48("10536") ? updateData.phaseId || !updateData.phaseId.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10535") ? false : stryMutAct_9fa48("10534") ? true : (stryCov_9fa48("10534", "10535", "10536"), updateData.phaseId && (stryMutAct_9fa48("10537") ? updateData.phaseId.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10537"), !updateData.phaseId.match(stryMutAct_9fa48("10541") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10540") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10539") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10538") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10538", "10539", "10540", "10541"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10542")) {
              {}
            } else {
              stryCov_9fa48("10542");
              logger.error(`Invalid phaseId: ${updateData.phaseId}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("10545") ? {} : (stryCov_9fa48("10545"), {
                en: "Invalid phase ID format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }

          // Verify step exists
          const existing = await stepRepository.findById(id);
          if (stryMutAct_9fa48("10550") ? false : stryMutAct_9fa48("10549") ? true : stryMutAct_9fa48("10548") ? existing : (stryCov_9fa48("10548", "10549", "10550"), !existing)) {
            if (stryMutAct_9fa48("10551")) {
              {}
            } else {
              stryCov_9fa48("10551");
              logger.warn(`Step not found for update with ID: ${id}`);
              throw new StepNotFoundError();
            }
          }
          const updated = await stepRepository.update(id, updateData);
          logger.info(`Step updated successfully: ${updated._id}`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10554")) {
          {}
        } else {
          stryCov_9fa48("10554");
          if (stryMutAct_9fa48("10556") ? false : stryMutAct_9fa48("10555") ? true : (stryCov_9fa48("10555", "10556"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10557")) {
              {}
            } else {
              stryCov_9fa48("10557");
              throw error;
            }
          }
          logger.error(`Error updating step: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Delete a step
   * @param {string} id - Step ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteStep(id) {
    if (stryMutAct_9fa48("10559")) {
      {}
    } else {
      stryCov_9fa48("10559");
      try {
        if (stryMutAct_9fa48("10560")) {
          {}
        } else {
          stryCov_9fa48("10560");
          logger.info(`Deleting step with ID: ${id}`);
          if (stryMutAct_9fa48("10564") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("10563") ? false : stryMutAct_9fa48("10562") ? true : (stryCov_9fa48("10562", "10563", "10564"), (stryMutAct_9fa48("10565") ? id : (stryCov_9fa48("10565"), !id)) || (stryMutAct_9fa48("10566") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("10566"), !id.match(stryMutAct_9fa48("10570") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("10569") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("10568") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("10567") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("10567", "10568", "10569", "10570"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("10571")) {
              {}
            } else {
              stryCov_9fa48("10571");
              logger.error(`Invalid step ID: ${id}`);
              throw new CustomError("INVALID_STEP_ID", 400, stryMutAct_9fa48("10574") ? {} : (stryCov_9fa48("10574"), {
                en: "Invalid step ID format",
                fr: "Format d'identifiant d'étape invalide"
              }));
            }
          }

          // Verify step exists
          const existing = await stepRepository.findById(id);
          if (stryMutAct_9fa48("10579") ? false : stryMutAct_9fa48("10578") ? true : stryMutAct_9fa48("10577") ? existing : (stryCov_9fa48("10577", "10578", "10579"), !existing)) {
            if (stryMutAct_9fa48("10580")) {
              {}
            } else {
              stryCov_9fa48("10580");
              logger.warn(`Step not found for deletion with ID: ${id}`);
              throw new StepNotFoundError();
            }
          }
          await stepRepository.delete(id);
          logger.info(`Step deleted successfully: ${id}`);
          return stryMutAct_9fa48("10583") ? {} : (stryCov_9fa48("10583"), {
            success: stryMutAct_9fa48("10584") ? false : (stryCov_9fa48("10584"), true),
            message: "Step deleted successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("10586")) {
          {}
        } else {
          stryCov_9fa48("10586");
          if (stryMutAct_9fa48("10588") ? false : stryMutAct_9fa48("10587") ? true : (stryCov_9fa48("10587", "10588"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10589")) {
              {}
            } else {
              stryCov_9fa48("10589");
              throw error;
            }
          }
          logger.error(`Error deleting step: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new StepService();