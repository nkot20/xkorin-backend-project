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
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const StepService = require("../services/StepService");
const logger = require("../logger");

/**
 * Controller for Step operations
 */
class StepController {
  /**
   * Create a new step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createStep(req, res) {
    if (stryMutAct_9fa48("3558")) {
      {}
    } else {
      stryCov_9fa48("3558");
      try {
        if (stryMutAct_9fa48("3559")) {
          {}
        } else {
          stryCov_9fa48("3559");
          const stepData = req.body;
          const step = await StepService.createStep(stepData);
          res.status(201).json(step);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3560")) {
          {}
        } else {
          stryCov_9fa48("3560");
          logger.error("Error in createStep controller:", error.message);
          if (stryMutAct_9fa48("3563") ? false : stryMutAct_9fa48("3562") ? true : (stryCov_9fa48("3562", "3563"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3564")) {
              {}
            } else {
              stryCov_9fa48("3564");
              res.status(error.status).json(stryMutAct_9fa48("3565") ? {} : (stryCov_9fa48("3565"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3566")) {
              {}
            } else {
              stryCov_9fa48("3566");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3567") ? {} : (stryCov_9fa48("3567"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get step by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStepById(req, res) {
    if (stryMutAct_9fa48("3568")) {
      {}
    } else {
      stryCov_9fa48("3568");
      try {
        if (stryMutAct_9fa48("3569")) {
          {}
        } else {
          stryCov_9fa48("3569");
          const {
            id
          } = req.params;
          const step = await StepService.getStepById(id);
          res.status(200).json(step);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3570")) {
          {}
        } else {
          stryCov_9fa48("3570");
          logger.error("Error in getStepById controller:", error.message);
          if (stryMutAct_9fa48("3573") ? false : stryMutAct_9fa48("3572") ? true : (stryCov_9fa48("3572", "3573"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3574")) {
              {}
            } else {
              stryCov_9fa48("3574");
              res.status(error.status).json(stryMutAct_9fa48("3575") ? {} : (stryCov_9fa48("3575"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3576")) {
              {}
            } else {
              stryCov_9fa48("3576");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3577") ? {} : (stryCov_9fa48("3577"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get steps by phase ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getStepsByPhaseId(req, res) {
    if (stryMutAct_9fa48("3578")) {
      {}
    } else {
      stryCov_9fa48("3578");
      try {
        if (stryMutAct_9fa48("3579")) {
          {}
        } else {
          stryCov_9fa48("3579");
          const {
            phaseId
          } = req.params;
          const steps = await StepService.getStepsByPhaseId(phaseId);
          res.status(200).json(steps);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3580")) {
          {}
        } else {
          stryCov_9fa48("3580");
          logger.error("Error in getStepsByPhaseId controller:", error.message);
          if (stryMutAct_9fa48("3583") ? false : stryMutAct_9fa48("3582") ? true : (stryCov_9fa48("3582", "3583"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3584")) {
              {}
            } else {
              stryCov_9fa48("3584");
              res.status(error.status).json(stryMutAct_9fa48("3585") ? {} : (stryCov_9fa48("3585"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3586")) {
              {}
            } else {
              stryCov_9fa48("3586");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3587") ? {} : (stryCov_9fa48("3587"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get all steps
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllSteps(req, res) {
    if (stryMutAct_9fa48("3588")) {
      {}
    } else {
      stryCov_9fa48("3588");
      try {
        if (stryMutAct_9fa48("3589")) {
          {}
        } else {
          stryCov_9fa48("3589");
          const steps = await StepService.getAllSteps();
          res.status(200).json(steps);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3590")) {
          {}
        } else {
          stryCov_9fa48("3590");
          logger.error("Error in getAllSteps controller:", error.message);
          if (stryMutAct_9fa48("3593") ? false : stryMutAct_9fa48("3592") ? true : (stryCov_9fa48("3592", "3593"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3594")) {
              {}
            } else {
              stryCov_9fa48("3594");
              res.status(error.status).json(stryMutAct_9fa48("3595") ? {} : (stryCov_9fa48("3595"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3596")) {
              {}
            } else {
              stryCov_9fa48("3596");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3597") ? {} : (stryCov_9fa48("3597"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateStep(req, res) {
    if (stryMutAct_9fa48("3598")) {
      {}
    } else {
      stryCov_9fa48("3598");
      try {
        if (stryMutAct_9fa48("3599")) {
          {}
        } else {
          stryCov_9fa48("3599");
          const {
            id
          } = req.params;
          const updateData = req.body;
          const step = await StepService.updateStep(id, updateData);
          res.status(200).json(step);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3600")) {
          {}
        } else {
          stryCov_9fa48("3600");
          logger.error("Error in updateStep controller:", error.message);
          if (stryMutAct_9fa48("3603") ? false : stryMutAct_9fa48("3602") ? true : (stryCov_9fa48("3602", "3603"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3604")) {
              {}
            } else {
              stryCov_9fa48("3604");
              res.status(error.status).json(stryMutAct_9fa48("3605") ? {} : (stryCov_9fa48("3605"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3606")) {
              {}
            } else {
              stryCov_9fa48("3606");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3607") ? {} : (stryCov_9fa48("3607"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Delete step
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteStep(req, res) {
    if (stryMutAct_9fa48("3608")) {
      {}
    } else {
      stryCov_9fa48("3608");
      try {
        if (stryMutAct_9fa48("3609")) {
          {}
        } else {
          stryCov_9fa48("3609");
          const {
            id
          } = req.params;
          await StepService.deleteStep(id);
          res.status(204).send();
        }
      } catch (error) {
        if (stryMutAct_9fa48("3610")) {
          {}
        } else {
          stryCov_9fa48("3610");
          logger.error("Error in deleteStep controller:", error.message);
          if (stryMutAct_9fa48("3613") ? false : stryMutAct_9fa48("3612") ? true : (stryCov_9fa48("3612", "3613"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3614")) {
              {}
            } else {
              stryCov_9fa48("3614");
              res.status(error.status).json(stryMutAct_9fa48("3615") ? {} : (stryCov_9fa48("3615"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3616")) {
              {}
            } else {
              stryCov_9fa48("3616");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3617") ? {} : (stryCov_9fa48("3617"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new StepController();