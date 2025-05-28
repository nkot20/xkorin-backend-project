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
const candidaterService = require("../services/CandidaterService");
const {
  CandidaterSuccessResponse
} = require("../exceptions/candidater");
const logger = require("../logger");
const {
  ERROR_CATALOG
} = require("../utils/errorCatalog");

/**
 * Apply to a program
 *
 * This controller allows a user to apply to a program by delegating to the candidater service
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 * @returns {Object} - Response with application status
 */
const candidaterController = async (req, res) => {
  if (stryMutAct_9fa48("414")) {
    {}
  } else {
    stryCov_9fa48("414");
    try {
      if (stryMutAct_9fa48("415")) {
        {}
      } else {
        stryCov_9fa48("415");
        const {
          programId,
          usagerId
        } = req.params;
        const {
          projectId,
          formData
        } = req.body;

        // Call the service to handle the application
        const result = await candidaterService.applyToProgram(programId, usagerId, projectId, formData);

        // Return success response
        const successResponse = new CandidaterSuccessResponse(result);
        return res.status(successResponse.status).json(stryMutAct_9fa48("416") ? {} : (stryCov_9fa48("416"), {
          success: successResponse.success,
          code: successResponse.code,
          message: successResponse.getMessage(),
          data: successResponse.data
        }));
      }
    } catch (error) {
      if (stryMutAct_9fa48("417")) {
        {}
      } else {
        stryCov_9fa48("417");
        logger.error(`Error in candidaterController: ${error.message}`, stryMutAct_9fa48("419") ? {} : (stryCov_9fa48("419"), {
          error
        }));
        if (stryMutAct_9fa48("421") ? false : stryMutAct_9fa48("420") ? true : (stryCov_9fa48("420", "421"), error.code)) {
          if (stryMutAct_9fa48("422")) {
            {}
          } else {
            stryCov_9fa48("422");
            return res.status(error.status).json(stryMutAct_9fa48("423") ? {} : (stryCov_9fa48("423"), {
              success: stryMutAct_9fa48("424") ? true : (stryCov_9fa48("424"), false),
              code: error.code,
              message: error.getMessage(),
              errors: error.validationErrors ? error.validationErrors : undefined
            }));
          }
        }

        // Handle unexpected errors
        return res.status(500).json(stryMutAct_9fa48("425") ? {} : (stryCov_9fa48("425"), {
          success: stryMutAct_9fa48("426") ? true : (stryCov_9fa48("426"), false),
          code: ERROR_CATALOG.CANDIDATER_CREATION_FAILED.code,
          message: "Une erreur s'est produite lors du traitement de la candidature",
          error: error.message
        }));
      }
    }
  }
};
module.exports = candidaterController;