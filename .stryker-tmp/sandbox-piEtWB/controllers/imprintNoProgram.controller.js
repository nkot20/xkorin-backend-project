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
const CustomError = require('../exceptions/CustomError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const logger = require('../logger');
const ImprintNoProgramService = require('../services/ImprintNoProgramService');
class ImprintNoProgramController {
  /**
   * Create a new imprint without a program
   */
  async createImprintNoProgram(req, res) {
    if (stryMutAct_9fa48("1204")) {
      {}
    } else {
      stryCov_9fa48("1204");
      try {
        if (stryMutAct_9fa48("1205")) {
          {}
        } else {
          stryCov_9fa48("1205");
          const newImprintNoProgram = await ImprintNoProgramService.create(req.body);
          return res.status(201).json(newImprintNoProgram);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1206")) {
          {}
        } else {
          stryCov_9fa48("1206");
          logger.error("Error creating imprint without program:", error);
          if (stryMutAct_9fa48("1209") ? false : stryMutAct_9fa48("1208") ? true : (stryCov_9fa48("1208", "1209"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1210")) {
              {}
            } else {
              stryCov_9fa48("1210");
              res.status(error.status).json(stryMutAct_9fa48("1211") ? {} : (stryCov_9fa48("1211"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1212")) {
              {}
            } else {
              stryCov_9fa48("1212");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Get imprint without program by ID
   */
  async getImprintNoProgramById(req, res) {
    if (stryMutAct_9fa48("1213")) {
      {}
    } else {
      stryCov_9fa48("1213");
      try {
        if (stryMutAct_9fa48("1214")) {
          {}
        } else {
          stryCov_9fa48("1214");
          const imprintNoProgram = await ImprintNoProgramService.getById(req.params.id);
          return res.status(200).json(imprintNoProgram);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1215")) {
          {}
        } else {
          stryCov_9fa48("1215");
          logger.error("Error fetching imprint without program by ID:", error);
          if (stryMutAct_9fa48("1218") ? false : stryMutAct_9fa48("1217") ? true : (stryCov_9fa48("1217", "1218"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1219")) {
              {}
            } else {
              stryCov_9fa48("1219");
              res.status(error.status).json(stryMutAct_9fa48("1220") ? {} : (stryCov_9fa48("1220"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1221")) {
              {}
            } else {
              stryCov_9fa48("1221");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Get all imprints without program
   */
  async getAllImprintsNoProgram(req, res) {
    if (stryMutAct_9fa48("1222")) {
      {}
    } else {
      stryCov_9fa48("1222");
      try {
        if (stryMutAct_9fa48("1223")) {
          {}
        } else {
          stryCov_9fa48("1223");
          const imprintsNoProgram = await ImprintNoProgramService.getAll();
          return res.status(200).json(imprintsNoProgram);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1224")) {
          {}
        } else {
          stryCov_9fa48("1224");
          logger.error("Error fetching all imprints without program:", error);
          if (stryMutAct_9fa48("1227") ? false : stryMutAct_9fa48("1226") ? true : (stryCov_9fa48("1226", "1227"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1228")) {
              {}
            } else {
              stryCov_9fa48("1228");
              res.status(error.status).json(stryMutAct_9fa48("1229") ? {} : (stryCov_9fa48("1229"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1230")) {
              {}
            } else {
              stryCov_9fa48("1230");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
}
module.exports = new ImprintNoProgramController();