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
const UsagerCreationFailedError = require("../exceptions/usager/UsagerCreationFailedError");
const UsagerInvalidDataError = require("../exceptions/usager/UsagerInvalidDataError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
class UsagerService {
  async createUsager(usagerData) {
    if (stryMutAct_9fa48("10661")) {
      {}
    } else {
      stryCov_9fa48("10661");
      try {
        if (stryMutAct_9fa48("10662")) {
          {}
        } else {
          stryCov_9fa48("10662");
          // Validate usagerData
          if (stryMutAct_9fa48("10665") ? !usagerData.user_id && usagerData.user_id.length === 0 : stryMutAct_9fa48("10664") ? false : stryMutAct_9fa48("10663") ? true : (stryCov_9fa48("10663", "10664", "10665"), (stryMutAct_9fa48("10666") ? usagerData.user_id : (stryCov_9fa48("10666"), !usagerData.user_id)) || (stryMutAct_9fa48("10668") ? usagerData.user_id.length !== 0 : stryMutAct_9fa48("10667") ? false : (stryCov_9fa48("10667", "10668"), usagerData.user_id.length === 0)))) {
            if (stryMutAct_9fa48("10669")) {
              {}
            } else {
              stryCov_9fa48("10669");
              throw new UsagerInvalidDataError();
            }
          }

          // Verify that all referenced users exist
          for (const userId of usagerData.user_id) {
            if (stryMutAct_9fa48("10670")) {
              {}
            } else {
              stryCov_9fa48("10670");
              const user = await userRepository.findById(userId);
              if (stryMutAct_9fa48("10673") ? false : stryMutAct_9fa48("10672") ? true : stryMutAct_9fa48("10671") ? user : (stryCov_9fa48("10671", "10672", "10673"), !user)) {
                if (stryMutAct_9fa48("10674")) {
                  {}
                } else {
                  stryCov_9fa48("10674");
                  throw new UserNotFoundError();
                }
              }
            }
          }

          // Create the Usager
          const newUsager = await usagerRepository.create(usagerData);
          return newUsager;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10675")) {
          {}
        } else {
          stryCov_9fa48("10675");
          logger.error(`Error in createUsager: ${error.message}`, stryMutAct_9fa48("10677") ? {} : (stryCov_9fa48("10677"), {
            stack: error.stack
          }));
          if (stryMutAct_9fa48("10680") ? error instanceof UsagerInvalidDataError && error instanceof UserNotFoundError : stryMutAct_9fa48("10679") ? false : stryMutAct_9fa48("10678") ? true : (stryCov_9fa48("10678", "10679", "10680"), error instanceof UsagerInvalidDataError || error instanceof UserNotFoundError)) {
            if (stryMutAct_9fa48("10681")) {
              {}
            } else {
              stryCov_9fa48("10681");
              throw error; // These are expected errors, rethrow them
            }
          }

          // For any other errors, throw a generic creation failed error
          throw new UsagerCreationFailedError();
        }
      }
    }
  }
}
module.exports = new UsagerService();