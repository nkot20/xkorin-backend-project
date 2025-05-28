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
const logger = require('../logger');
const subCategoryService = require('../services/SubCategoryService');
const SubcategoryNotFoundError = require('../exceptions/SubcategoryNotFoundError');
class SubCategoryController {
  async getSubCategoriesByCategory(req, res) {
    if (stryMutAct_9fa48("3618")) {
      {}
    } else {
      stryCov_9fa48("3618");
      const isoCode = req.lang;
      const {
        idCategory
      } = req.params;
      try {
        if (stryMutAct_9fa48("3619")) {
          {}
        } else {
          stryCov_9fa48("3619");
          const response = await subCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);
          if (stryMutAct_9fa48("3622") ? !response && response.length === 0 : stryMutAct_9fa48("3621") ? false : stryMutAct_9fa48("3620") ? true : (stryCov_9fa48("3620", "3621", "3622"), (stryMutAct_9fa48("3623") ? response : (stryCov_9fa48("3623"), !response)) || (stryMutAct_9fa48("3625") ? response.length !== 0 : stryMutAct_9fa48("3624") ? false : (stryCov_9fa48("3624", "3625"), response.length === 0)))) {
            if (stryMutAct_9fa48("3626")) {
              {}
            } else {
              stryCov_9fa48("3626");
              throw new SubcategoryNotFoundError();
            }
          }
          res.status(200).send(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3627")) {
          {}
        } else {
          stryCov_9fa48("3627");
          logger.error("Error when getting subcategories:", error.message, stryMutAct_9fa48("3629") ? {} : (stryCov_9fa48("3629"), {
            timestamp: new Date()
          }));
          if (stryMutAct_9fa48("3631") ? false : stryMutAct_9fa48("3630") ? true : (stryCov_9fa48("3630", "3631"), error instanceof SubcategoryNotFoundError)) {
            if (stryMutAct_9fa48("3632")) {
              {}
            } else {
              stryCov_9fa48("3632");
              res.status(error.status).json(stryMutAct_9fa48("3633") ? {} : (stryCov_9fa48("3633"), {
                code: error.code,
                message: stryMutAct_9fa48("3636") ? error.messages[isoCode] && error.messages.en : stryMutAct_9fa48("3635") ? false : stryMutAct_9fa48("3634") ? true : (stryCov_9fa48("3634", "3635", "3636"), error.messages[isoCode] || error.messages.en)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3637")) {
              {}
            } else {
              stryCov_9fa48("3637");
              res.status(500).json(stryMutAct_9fa48("3638") ? {} : (stryCov_9fa48("3638"), {
                message: stryMutAct_9fa48("3641") ? error.message && 'An internal error occurred while fetching subcategories.' : stryMutAct_9fa48("3640") ? false : stryMutAct_9fa48("3639") ? true : (stryCov_9fa48("3639", "3640", "3641"), error.message || 'An internal error occurred while fetching subcategories.')
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new SubCategoryController();