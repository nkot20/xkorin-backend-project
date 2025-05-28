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
const profilService = require('../services/ProfilService');
const ProfilNotFoundError = require('../exceptions/ProfileNotFoundError');
class ProfilController {
  /**
   * Get all profils based on the language.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAllProfils(req, res, next) {
    if (stryMutAct_9fa48("1860")) {
      {}
    } else {
      stryCov_9fa48("1860");
      const isoCode = req.lang;

      // Fetch profils based on the language
      const profils = await profilService.getAllProfilsByLanguage(isoCode);

      // If no profils are found, throw a ProfilNotFoundError
      if (stryMutAct_9fa48("1863") ? !profils && profils.length === 0 : stryMutAct_9fa48("1862") ? false : stryMutAct_9fa48("1861") ? true : (stryCov_9fa48("1861", "1862", "1863"), (stryMutAct_9fa48("1864") ? profils : (stryCov_9fa48("1864"), !profils)) || (stryMutAct_9fa48("1866") ? profils.length !== 0 : stryMutAct_9fa48("1865") ? false : (stryCov_9fa48("1865", "1866"), profils.length === 0)))) {
        if (stryMutAct_9fa48("1867")) {
          {}
        } else {
          stryCov_9fa48("1867");
          throw new ProfilNotFoundError();
        }
      }

      // Send the profils as a JSON response
      res.status(200).json(profils);
    }
  }
}
module.exports = new ProfilController();