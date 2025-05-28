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
const phaseRepository = require("../repositories/PhaseRepository");
const stepRepository = require("../repositories/StepRepository");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const PhaseNotFoundError = require("../exceptions/phase/PhaseNotFoundError");

/**
 * Service class for Phase
 * Contains business logic for phase operations
 */
class PhaseService {
  /**
   * Create a new phase
   * @param {Object} phaseData - Phase data
   * @returns {Promise<Object>} Created phase
   */
  async createPhase(phaseData) {
    if (stryMutAct_9fa48("8426")) {
      {}
    } else {
      stryCov_9fa48("8426");
      try {
        if (stryMutAct_9fa48("8427")) {
          {}
        } else {
          stryCov_9fa48("8427");
          logger.info(`Creating new phase with name: ${phaseData.name}`);
          const phase = await phaseRepository.create(phaseData);
          logger.info(`Phase created successfully with ID: ${phase._id}`);
          return phase;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8430")) {
          {}
        } else {
          stryCov_9fa48("8430");
          logger.error(`Error creating phase: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get phase by ID
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Phase data
   */
  async getPhaseById(id) {
    if (stryMutAct_9fa48("8432")) {
      {}
    } else {
      stryCov_9fa48("8432");
      try {
        if (stryMutAct_9fa48("8433")) {
          {}
        } else {
          stryCov_9fa48("8433");
          logger.info(`Getting phase by ID: ${id}`);
          if (stryMutAct_9fa48("8437") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("8436") ? false : stryMutAct_9fa48("8435") ? true : (stryCov_9fa48("8435", "8436", "8437"), (stryMutAct_9fa48("8438") ? id : (stryCov_9fa48("8438"), !id)) || (stryMutAct_9fa48("8439") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("8439"), !id.match(stryMutAct_9fa48("8443") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("8442") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("8441") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("8440") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("8440", "8441", "8442", "8443"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("8444")) {
              {}
            } else {
              stryCov_9fa48("8444");
              logger.error(`Invalid phase ID: ${id}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("8447") ? {} : (stryCov_9fa48("8447"), {
                en: "Invalid phase ID format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }
          const phase = await phaseRepository.findById(id);
          if (stryMutAct_9fa48("8452") ? false : stryMutAct_9fa48("8451") ? true : stryMutAct_9fa48("8450") ? phase : (stryCov_9fa48("8450", "8451", "8452"), !phase)) {
            if (stryMutAct_9fa48("8453")) {
              {}
            } else {
              stryCov_9fa48("8453");
              logger.warn(`Phase not found with ID: ${id}`);
              throw new PhaseNotFoundError();
            }
          }
          return phase;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8455")) {
          {}
        } else {
          stryCov_9fa48("8455");
          if (stryMutAct_9fa48("8457") ? false : stryMutAct_9fa48("8456") ? true : (stryCov_9fa48("8456", "8457"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8458")) {
              {}
            } else {
              stryCov_9fa48("8458");
              throw error;
            }
          }
          logger.error(`Error getting phase by ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all phases
   * @returns {Promise<Array>} List of phases
   */
  async getAllPhases() {
    if (stryMutAct_9fa48("8460")) {
      {}
    } else {
      stryCov_9fa48("8460");
      try {
        if (stryMutAct_9fa48("8461")) {
          {}
        } else {
          stryCov_9fa48("8461");
          logger.info("Getting all phases");
          return await phaseRepository.findAll();
        }
      } catch (error) {
        if (stryMutAct_9fa48("8463")) {
          {}
        } else {
          stryCov_9fa48("8463");
          logger.error(`Error getting all phases: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a phase
   * @param {string} id - Phase ID
   * @param {Object} updateData - Updated phase data
   * @returns {Promise<Object>} Updated phase
   */
  async updatePhase(id, updateData) {
    if (stryMutAct_9fa48("8465")) {
      {}
    } else {
      stryCov_9fa48("8465");
      try {
        if (stryMutAct_9fa48("8466")) {
          {}
        } else {
          stryCov_9fa48("8466");
          logger.info(`Updating phase with ID: ${id}`);
          if (stryMutAct_9fa48("8470") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("8469") ? false : stryMutAct_9fa48("8468") ? true : (stryCov_9fa48("8468", "8469", "8470"), (stryMutAct_9fa48("8471") ? id : (stryCov_9fa48("8471"), !id)) || (stryMutAct_9fa48("8472") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("8472"), !id.match(stryMutAct_9fa48("8476") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("8475") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("8474") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("8473") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("8473", "8474", "8475", "8476"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("8477")) {
              {}
            } else {
              stryCov_9fa48("8477");
              logger.error(`Invalid phase ID: ${id}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("8480") ? {} : (stryCov_9fa48("8480"), {
                en: "Invalid phase ID format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }

          // Verify phase exists
          const existing = await phaseRepository.findById(id);
          if (stryMutAct_9fa48("8485") ? false : stryMutAct_9fa48("8484") ? true : stryMutAct_9fa48("8483") ? existing : (stryCov_9fa48("8483", "8484", "8485"), !existing)) {
            if (stryMutAct_9fa48("8486")) {
              {}
            } else {
              stryCov_9fa48("8486");
              logger.warn(`Phase not found for update with ID: ${id}`);
              throw new PhaseNotFoundError();
            }
          }
          const updated = await phaseRepository.update(id, updateData);
          logger.info(`Phase updated successfully: ${updated._id}`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8489")) {
          {}
        } else {
          stryCov_9fa48("8489");
          if (stryMutAct_9fa48("8491") ? false : stryMutAct_9fa48("8490") ? true : (stryCov_9fa48("8490", "8491"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8492")) {
              {}
            } else {
              stryCov_9fa48("8492");
              throw error;
            }
          }
          logger.error(`Error updating phase: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Delete a phase
   * @param {string} id - Phase ID
   * @returns {Promise<Object>} Deletion result
   */
  async deletePhase(id) {
    if (stryMutAct_9fa48("8494")) {
      {}
    } else {
      stryCov_9fa48("8494");
      try {
        if (stryMutAct_9fa48("8495")) {
          {}
        } else {
          stryCov_9fa48("8495");
          logger.info(`Deleting phase with ID: ${id}`);
          if (stryMutAct_9fa48("8499") ? !id && !id.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("8498") ? false : stryMutAct_9fa48("8497") ? true : (stryCov_9fa48("8497", "8498", "8499"), (stryMutAct_9fa48("8500") ? id : (stryCov_9fa48("8500"), !id)) || (stryMutAct_9fa48("8501") ? id.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("8501"), !id.match(stryMutAct_9fa48("8505") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("8504") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("8503") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("8502") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("8502", "8503", "8504", "8505"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("8506")) {
              {}
            } else {
              stryCov_9fa48("8506");
              logger.error(`Invalid phase ID: ${id}`);
              throw new CustomError("INVALID_PHASE_ID", 400, stryMutAct_9fa48("8509") ? {} : (stryCov_9fa48("8509"), {
                en: "Invalid phase ID format",
                fr: "Format d'identifiant de phase invalide"
              }));
            }
          }

          // Verify phase exists
          const existing = await phaseRepository.findById(id);
          if (stryMutAct_9fa48("8514") ? false : stryMutAct_9fa48("8513") ? true : stryMutAct_9fa48("8512") ? existing : (stryCov_9fa48("8512", "8513", "8514"), !existing)) {
            if (stryMutAct_9fa48("8515")) {
              {}
            } else {
              stryCov_9fa48("8515");
              logger.warn(`Phase not found for deletion with ID: ${id}`);
              throw new PhaseNotFoundError();
            }
          }
          await phaseRepository.delete(id);
          logger.info(`Phase deleted successfully: ${id}`);
          return stryMutAct_9fa48("8518") ? {} : (stryCov_9fa48("8518"), {
            success: stryMutAct_9fa48("8519") ? false : (stryCov_9fa48("8519"), true),
            message: "Phase deleted successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8521")) {
          {}
        } else {
          stryCov_9fa48("8521");
          if (stryMutAct_9fa48("8523") ? false : stryMutAct_9fa48("8522") ? true : (stryCov_9fa48("8522", "8523"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8524")) {
              {}
            } else {
              stryCov_9fa48("8524");
              throw error;
            }
          }
          logger.error(`Error deleting phase: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all phases with their associated steps
   * @returns {Promise<Array>} List of phases with steps
   */
  async getPhasesWithSteps() {
    if (stryMutAct_9fa48("8526")) {
      {}
    } else {
      stryCov_9fa48("8526");
      try {
        if (stryMutAct_9fa48("8527")) {
          {}
        } else {
          stryCov_9fa48("8527");
          logger.info("Getting all phases with their steps");

          // Get all phases
          const phases = await phaseRepository.findAll();

          // For each phase, get its steps
          const phasesWithSteps = await Promise.all(phases.map(async phase => {
            if (stryMutAct_9fa48("8529")) {
              {}
            } else {
              stryCov_9fa48("8529");
              const steps = await stepRepository.findByPhaseId(phase._id);
              return stryMutAct_9fa48("8530") ? {} : (stryCov_9fa48("8530"), {
                ...phase.toObject(),
                steps: steps
              });
            }
          }));
          return phasesWithSteps;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8531")) {
          {}
        } else {
          stryCov_9fa48("8531");
          logger.error(`Error getting phases with steps: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new PhaseService();