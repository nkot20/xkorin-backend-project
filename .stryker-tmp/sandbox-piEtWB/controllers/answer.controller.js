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
const AnswerService = require("../services/AnswerService");
class AnswersController {
  async Create(req, res) {
    if (stryMutAct_9fa48("123")) {
      {}
    } else {
      stryCov_9fa48("123");
      try {
        if (stryMutAct_9fa48("124")) {
          {}
        } else {
          stryCov_9fa48("124");
          const response = await AnswerService.create(req.body);
          res.status(201).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("125")) {
          {}
        } else {
          stryCov_9fa48("125");
          if (stryMutAct_9fa48("127") ? false : stryMutAct_9fa48("126") ? true : (stryCov_9fa48("126", "127"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("128")) {
              {}
            } else {
              stryCov_9fa48("128");
              return res.status(error.status).json(stryMutAct_9fa48("129") ? {} : (stryCov_9fa48("129"), {
                code: error.code,
                message: error.getMessage()
              }));
            }
          }
          return res.status(500).json(stryMutAct_9fa48("130") ? {} : (stryCov_9fa48("130"), {
            message: "An unexpected error occurred."
          }));
        }
      }
    }
  }
  async CreateSingleAnswer(req, res) {
    if (stryMutAct_9fa48("132")) {
      {}
    } else {
      stryCov_9fa48("132");
      try {
        if (stryMutAct_9fa48("133")) {
          {}
        } else {
          stryCov_9fa48("133");
          const isoCode = req.lang;
          const response = await AnswerService.createSingleAnswer(req.body, isoCode);
          res.status(201).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("134")) {
          {}
        } else {
          stryCov_9fa48("134");
          if (stryMutAct_9fa48("136") ? false : stryMutAct_9fa48("135") ? true : (stryCov_9fa48("135", "136"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("137")) {
              {}
            } else {
              stryCov_9fa48("137");
              return res.status(error.status).json(stryMutAct_9fa48("138") ? {} : (stryCov_9fa48("138"), {
                code: error.code,
                message: error.getMessage()
              }));
            }
          }
          return res.status(500).json(stryMutAct_9fa48("139") ? {} : (stryCov_9fa48("139"), {
            message: "An unexpected error occurred."
          }));
        }
      }
    }
  }
}
module.exports = new AnswersController();