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
const needRangeService = require("../services/NeedRangeService");
const logger = require("../logger");

/**
 * Controller for NeedRange operations
 */
class NeedRangeController {
  /**
   * Create a new need range
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createNeedRange(req, res) {
    if (stryMutAct_9fa48("1300")) {
      {}
    } else {
      stryCov_9fa48("1300");
      try {
        if (stryMutAct_9fa48("1301")) {
          {}
        } else {
          stryCov_9fa48("1301");
          const needRangeData = req.body;
          const needRange = await needRangeService.createNeedRange(needRangeData);
          res.status(201).json(needRange);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1302")) {
          {}
        } else {
          stryCov_9fa48("1302");
          logger.error("Error in createNeedRange controller:", error.message);
          if (stryMutAct_9fa48("1305") ? false : stryMutAct_9fa48("1304") ? true : (stryCov_9fa48("1304", "1305"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1306")) {
              {}
            } else {
              stryCov_9fa48("1306");
              res.status(error.status).json(stryMutAct_9fa48("1307") ? {} : (stryCov_9fa48("1307"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1308")) {
              {}
            } else {
              stryCov_9fa48("1308");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1309") ? {} : (stryCov_9fa48("1309"), {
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
   * Get need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getNeedRangeById(req, res) {
    if (stryMutAct_9fa48("1310")) {
      {}
    } else {
      stryCov_9fa48("1310");
      try {
        if (stryMutAct_9fa48("1311")) {
          {}
        } else {
          stryCov_9fa48("1311");
          const {
            id
          } = req.params;
          const needRange = await needRangeService.getNeedRangeById(id);
          res.status(200).json(needRange);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1312")) {
          {}
        } else {
          stryCov_9fa48("1312");
          logger.error("Error in getNeedRangeById controller:", error.message);
          if (stryMutAct_9fa48("1315") ? false : stryMutAct_9fa48("1314") ? true : (stryCov_9fa48("1314", "1315"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1316")) {
              {}
            } else {
              stryCov_9fa48("1316");
              res.status(error.status).json(stryMutAct_9fa48("1317") ? {} : (stryCov_9fa48("1317"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1318")) {
              {}
            } else {
              stryCov_9fa48("1318");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1319") ? {} : (stryCov_9fa48("1319"), {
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
   * Get all need ranges
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllNeedRanges(req, res) {
    if (stryMutAct_9fa48("1320")) {
      {}
    } else {
      stryCov_9fa48("1320");
      try {
        if (stryMutAct_9fa48("1321")) {
          {}
        } else {
          stryCov_9fa48("1321");
          const needRanges = await needRangeService.getAllNeedRanges(req.query);
          res.status(200).json(needRanges);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1322")) {
          {}
        } else {
          stryCov_9fa48("1322");
          logger.error("Error in getAllNeedRanges controller:", error.message);
          if (stryMutAct_9fa48("1325") ? false : stryMutAct_9fa48("1324") ? true : (stryCov_9fa48("1324", "1325"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1326")) {
              {}
            } else {
              stryCov_9fa48("1326");
              res.status(error.status).json(stryMutAct_9fa48("1327") ? {} : (stryCov_9fa48("1327"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1328")) {
              {}
            } else {
              stryCov_9fa48("1328");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1329") ? {} : (stryCov_9fa48("1329"), {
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
   * Update need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateNeedRange(req, res) {
    if (stryMutAct_9fa48("1330")) {
      {}
    } else {
      stryCov_9fa48("1330");
      try {
        if (stryMutAct_9fa48("1331")) {
          {}
        } else {
          stryCov_9fa48("1331");
          const {
            id
          } = req.params;
          const needRangeData = req.body;
          const updatedNeedRange = await needRangeService.updateNeedRange(id, needRangeData);
          res.status(200).json(updatedNeedRange);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1332")) {
          {}
        } else {
          stryCov_9fa48("1332");
          logger.error("Error in updateNeedRange controller:", error.message);
          if (stryMutAct_9fa48("1335") ? false : stryMutAct_9fa48("1334") ? true : (stryCov_9fa48("1334", "1335"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1336")) {
              {}
            } else {
              stryCov_9fa48("1336");
              res.status(error.status).json(stryMutAct_9fa48("1337") ? {} : (stryCov_9fa48("1337"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1338")) {
              {}
            } else {
              stryCov_9fa48("1338");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1339") ? {} : (stryCov_9fa48("1339"), {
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
   * Delete need range by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteNeedRange(req, res) {
    if (stryMutAct_9fa48("1340")) {
      {}
    } else {
      stryCov_9fa48("1340");
      try {
        if (stryMutAct_9fa48("1341")) {
          {}
        } else {
          stryCov_9fa48("1341");
          const {
            id
          } = req.params;
          const deletedNeedRange = await needRangeService.deleteNeedRange(id);
          res.status(200).json(deletedNeedRange);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1342")) {
          {}
        } else {
          stryCov_9fa48("1342");
          logger.error("Error in deleteNeedRange controller:", error.message);
          if (stryMutAct_9fa48("1345") ? false : stryMutAct_9fa48("1344") ? true : (stryCov_9fa48("1344", "1345"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1346")) {
              {}
            } else {
              stryCov_9fa48("1346");
              res.status(error.status).json(stryMutAct_9fa48("1347") ? {} : (stryCov_9fa48("1347"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1348")) {
              {}
            } else {
              stryCov_9fa48("1348");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("1349") ? {} : (stryCov_9fa48("1349"), {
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
module.exports = new NeedRangeController();