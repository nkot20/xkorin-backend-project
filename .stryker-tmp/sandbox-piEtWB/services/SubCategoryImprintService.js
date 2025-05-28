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
const SubCategoryImprintRepository = require("../repositories/SubCategoryImprintRepository");
class SubCategoryImprintService {
  async createSubCategoryImprint(imprintId, subcategoryId) {
    if (stryMutAct_9fa48("10591")) {
      {}
    } else {
      stryCov_9fa48("10591");
      try {
        if (stryMutAct_9fa48("10592")) {
          {}
        } else {
          stryCov_9fa48("10592");
          return await SubCategoryImprintRepository.createSubCategoryImprint(imprintId, subcategoryId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10593")) {
          {}
        } else {
          stryCov_9fa48("10593");
          console.error("Error creating subcategory imprint: ", error);
          throw error;
        }
      }
    }
  }
  async getImprintIdsBySubcategoryId(subcategoryId) {
    if (stryMutAct_9fa48("10595")) {
      {}
    } else {
      stryCov_9fa48("10595");
      try {
        if (stryMutAct_9fa48("10596")) {
          {}
        } else {
          stryCov_9fa48("10596");
          return await SubCategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10597")) {
          {}
        } else {
          stryCov_9fa48("10597");
          console.error("Error getting imprint IDs by subcategory ID: ", error);
          throw error;
        }
      }
    }
  }
}
module.exports = new SubCategoryImprintService();