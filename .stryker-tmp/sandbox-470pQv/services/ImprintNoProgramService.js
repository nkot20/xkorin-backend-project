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
const imprintNoProgramRepository = require('../repositories/ImprintNoProgramRepository');
const ImprintNoProgramCreationFailedError = require('../exceptions/ImprintNoProgramCreationFailedError');
const ImprintNoProgramInvalidDataError = require('../exceptions/ImprintNoProgramInvalidDataError');
class ImprintNoProgramService {
  async create(payload) {
    if (stryMutAct_9fa48("7179")) {
      {}
    } else {
      stryCov_9fa48("7179");
      try {
        if (stryMutAct_9fa48("7180")) {
          {}
        } else {
          stryCov_9fa48("7180");
          if (stryMutAct_9fa48("7183") ? !payload && typeof payload !== 'object' : stryMutAct_9fa48("7182") ? false : stryMutAct_9fa48("7181") ? true : (stryCov_9fa48("7181", "7182", "7183"), (stryMutAct_9fa48("7184") ? payload : (stryCov_9fa48("7184"), !payload)) || (stryMutAct_9fa48("7186") ? typeof payload === 'object' : stryMutAct_9fa48("7185") ? false : (stryCov_9fa48("7185", "7186"), typeof payload !== 'object')))) {
            if (stryMutAct_9fa48("7188")) {
              {}
            } else {
              stryCov_9fa48("7188");
              throw new ImprintNoProgramInvalidDataError();
            }
          }
          return await imprintNoProgramRepository.create(payload);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7189")) {
          {}
        } else {
          stryCov_9fa48("7189");
          if (stryMutAct_9fa48("7191") ? false : stryMutAct_9fa48("7190") ? true : (stryCov_9fa48("7190", "7191"), error instanceof ImprintNoProgramInvalidDataError)) {
            if (stryMutAct_9fa48("7192")) {
              {}
            } else {
              stryCov_9fa48("7192");
              throw error; // Re-throw known errors
            }
          }
          throw new ImprintNoProgramCreationFailedError();
        }
      }
    }
  }
  async getById(id) {
    if (stryMutAct_9fa48("7193")) {
      {}
    } else {
      stryCov_9fa48("7193");
      try {
        if (stryMutAct_9fa48("7194")) {
          {}
        } else {
          stryCov_9fa48("7194");
          const imprintNoProgram = await imprintNoProgramRepository.findById(id);
          if (stryMutAct_9fa48("7197") ? false : stryMutAct_9fa48("7196") ? true : stryMutAct_9fa48("7195") ? imprintNoProgram : (stryCov_9fa48("7195", "7196", "7197"), !imprintNoProgram)) {
            if (stryMutAct_9fa48("7198")) {
              {}
            } else {
              stryCov_9fa48("7198");
              throw new ImprintNoProgramInvalidDataError();
            }
          }
          return imprintNoProgram;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7199")) {
          {}
        } else {
          stryCov_9fa48("7199");
          throw error;
        }
      }
    }
  }
  async getAll() {
    if (stryMutAct_9fa48("7200")) {
      {}
    } else {
      stryCov_9fa48("7200");
      try {
        if (stryMutAct_9fa48("7201")) {
          {}
        } else {
          stryCov_9fa48("7201");
          return await imprintNoProgramRepository.findAll();
        }
      } catch (error) {
        if (stryMutAct_9fa48("7202")) {
          {}
        } else {
          stryCov_9fa48("7202");
          throw error;
        }
      }
    }
  }
}
module.exports = new ImprintNoProgramService();