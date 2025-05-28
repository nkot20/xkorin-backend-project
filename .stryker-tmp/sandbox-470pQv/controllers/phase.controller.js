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
const PhaseService = require("../services/PhaseService");
const logger = require("../logger");

/**
 * Controller for Phase operations
 */
class PhaseController {
  /**
   * Create a new phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createPhase(req, res) {
    if (stryMutAct_9fa48("1800")) {
      {}
    } else {
      stryCov_9fa48("1800");
      try {
        if (stryMutAct_9fa48("1801")) {
          {}
        } else {
          stryCov_9fa48("1801");
          const phaseData = req.body;
          const phase = await PhaseService.createPhase(phaseData);
          res.status(201).json(phase);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1802")) {
          {}
        } else {
          stryCov_9fa48("1802");
          logger.error("Error in createPhase controller:", error.message);
          if (stryMutAct_9fa48("1805") ? false : stryMutAct_9fa48("1804") ? true : (stryCov_9fa48("1804", "1805"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1806")) {
              {}
            } else {
              stryCov_9fa48("1806");
              res.status(error.status).json(stryMutAct_9fa48("1807") ? {} : (stryCov_9fa48("1807"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1808")) {
              {}
            } else {
              stryCov_9fa48("1808");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1809") ? {} : (stryCov_9fa48("1809"), {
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
   * Get phase by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPhaseById(req, res) {
    if (stryMutAct_9fa48("1810")) {
      {}
    } else {
      stryCov_9fa48("1810");
      try {
        if (stryMutAct_9fa48("1811")) {
          {}
        } else {
          stryCov_9fa48("1811");
          const {
            id
          } = req.params;
          const phase = await PhaseService.getPhaseById(id);
          res.status(200).json(phase);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1812")) {
          {}
        } else {
          stryCov_9fa48("1812");
          logger.error("Error in getPhaseById controller:", error.message);
          if (stryMutAct_9fa48("1815") ? false : stryMutAct_9fa48("1814") ? true : (stryCov_9fa48("1814", "1815"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1816")) {
              {}
            } else {
              stryCov_9fa48("1816");
              res.status(error.status).json(stryMutAct_9fa48("1817") ? {} : (stryCov_9fa48("1817"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1818")) {
              {}
            } else {
              stryCov_9fa48("1818");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1819") ? {} : (stryCov_9fa48("1819"), {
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
   * Get all phases
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllPhases(req, res) {
    if (stryMutAct_9fa48("1820")) {
      {}
    } else {
      stryCov_9fa48("1820");
      try {
        if (stryMutAct_9fa48("1821")) {
          {}
        } else {
          stryCov_9fa48("1821");
          const phases = await PhaseService.getAllPhases();
          res.status(200).json(phases);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1822")) {
          {}
        } else {
          stryCov_9fa48("1822");
          logger.error("Error in getAllPhases controller:", error.message);
          if (stryMutAct_9fa48("1825") ? false : stryMutAct_9fa48("1824") ? true : (stryCov_9fa48("1824", "1825"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1826")) {
              {}
            } else {
              stryCov_9fa48("1826");
              res.status(error.status).json(stryMutAct_9fa48("1827") ? {} : (stryCov_9fa48("1827"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1828")) {
              {}
            } else {
              stryCov_9fa48("1828");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1829") ? {} : (stryCov_9fa48("1829"), {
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
   * Update phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updatePhase(req, res) {
    if (stryMutAct_9fa48("1830")) {
      {}
    } else {
      stryCov_9fa48("1830");
      try {
        if (stryMutAct_9fa48("1831")) {
          {}
        } else {
          stryCov_9fa48("1831");
          const {
            id
          } = req.params;
          const updateData = req.body;
          const phase = await PhaseService.updatePhase(id, updateData);
          res.status(200).json(phase);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1832")) {
          {}
        } else {
          stryCov_9fa48("1832");
          logger.error("Error in updatePhase controller:", error.message);
          if (stryMutAct_9fa48("1835") ? false : stryMutAct_9fa48("1834") ? true : (stryCov_9fa48("1834", "1835"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1836")) {
              {}
            } else {
              stryCov_9fa48("1836");
              res.status(error.status).json(stryMutAct_9fa48("1837") ? {} : (stryCov_9fa48("1837"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1838")) {
              {}
            } else {
              stryCov_9fa48("1838");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1839") ? {} : (stryCov_9fa48("1839"), {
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
   * Delete phase
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deletePhase(req, res) {
    if (stryMutAct_9fa48("1840")) {
      {}
    } else {
      stryCov_9fa48("1840");
      try {
        if (stryMutAct_9fa48("1841")) {
          {}
        } else {
          stryCov_9fa48("1841");
          const {
            id
          } = req.params;
          await PhaseService.deletePhase(id);
          res.status(204).send();
        }
      } catch (error) {
        if (stryMutAct_9fa48("1842")) {
          {}
        } else {
          stryCov_9fa48("1842");
          logger.error("Error in deletePhase controller:", error.message);
          if (stryMutAct_9fa48("1845") ? false : stryMutAct_9fa48("1844") ? true : (stryCov_9fa48("1844", "1845"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1846")) {
              {}
            } else {
              stryCov_9fa48("1846");
              res.status(error.status).json(stryMutAct_9fa48("1847") ? {} : (stryCov_9fa48("1847"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1848")) {
              {}
            } else {
              stryCov_9fa48("1848");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1849") ? {} : (stryCov_9fa48("1849"), {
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
   * Get all phases with their steps
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getPhasesWithSteps(req, res) {
    if (stryMutAct_9fa48("1850")) {
      {}
    } else {
      stryCov_9fa48("1850");
      try {
        if (stryMutAct_9fa48("1851")) {
          {}
        } else {
          stryCov_9fa48("1851");
          const phasesWithSteps = await PhaseService.getPhasesWithSteps();
          res.status(200).json(phasesWithSteps);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1852")) {
          {}
        } else {
          stryCov_9fa48("1852");
          logger.error("Error in getPhasesWithSteps controller:", error.message);
          if (stryMutAct_9fa48("1855") ? false : stryMutAct_9fa48("1854") ? true : (stryCov_9fa48("1854", "1855"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1856")) {
              {}
            } else {
              stryCov_9fa48("1856");
              res.status(error.status).json(stryMutAct_9fa48("1857") ? {} : (stryCov_9fa48("1857"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1858")) {
              {}
            } else {
              stryCov_9fa48("1858");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1859") ? {} : (stryCov_9fa48("1859"), {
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
module.exports = new PhaseController();