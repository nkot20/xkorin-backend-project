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
const ResourceService = require("../services/ResourceService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");

/**
 * Controller for resource-related operations
 */
class ResourceController {
  /**
   * Get the ratio between allocated amount and estimated needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllocatedToEstimatedRatio(req, res) {
    if (stryMutAct_9fa48("3272")) {
      {}
    } else {
      stryCov_9fa48("3272");
      try {
        if (stryMutAct_9fa48("3273")) {
          {}
        } else {
          stryCov_9fa48("3273");
          const {
            programProjectId
          } = req.params;
          logger.info(`Retrieving allocated/estimated ratio for programProject: ${programProjectId}`);
          const ratio = await ResourceService.getAllocatedToEstimatedRatio(programProjectId);
          return res.status(200).json(stryMutAct_9fa48("3275") ? {} : (stryCov_9fa48("3275"), {
            success: stryMutAct_9fa48("3276") ? false : (stryCov_9fa48("3276"), true),
            data: ratio,
            message: "Allocated/estimated ratio retrieved successfully"
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3278")) {
          {}
        } else {
          stryCov_9fa48("3278");
          logger.error(`Error in getAllocatedToEstimatedRatio: ${error.stack}`);
          if (stryMutAct_9fa48("3281") ? false : stryMutAct_9fa48("3280") ? true : (stryCov_9fa48("3280", "3281"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3282")) {
              {}
            } else {
              stryCov_9fa48("3282");
              return res.status(error.status).json(stryMutAct_9fa48("3283") ? {} : (stryCov_9fa48("3283"), {
                success: stryMutAct_9fa48("3284") ? true : (stryCov_9fa48("3284"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("3287") ? req.lang && "fr" : stryMutAct_9fa48("3286") ? false : stryMutAct_9fa48("3285") ? true : (stryCov_9fa48("3285", "3286", "3287"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("3289")) {
              {}
            } else {
              stryCov_9fa48("3289");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("3290") ? {} : (stryCov_9fa48("3290"), {
                success: stryMutAct_9fa48("3291") ? true : (stryCov_9fa48("3291"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("3294") ? req.lang && "fr" : stryMutAct_9fa48("3293") ? false : stryMutAct_9fa48("3292") ? true : (stryCov_9fa48("3292", "3293", "3294"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get the ratio between allocated amount and audited resources
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllocatedToAuditedRatio(req, res) {
    if (stryMutAct_9fa48("3296")) {
      {}
    } else {
      stryCov_9fa48("3296");
      try {
        if (stryMutAct_9fa48("3297")) {
          {}
        } else {
          stryCov_9fa48("3297");
          const {
            programProjectId
          } = req.params;
          logger.info(`Retrieving allocated/audited ratio for programProject: ${programProjectId}`);
          const ratio = await ResourceService.getAllocatedToAuditedRatio(programProjectId);
          return res.status(200).json(stryMutAct_9fa48("3299") ? {} : (stryCov_9fa48("3299"), {
            success: stryMutAct_9fa48("3300") ? false : (stryCov_9fa48("3300"), true),
            data: ratio,
            message: "Allocated/audited ratio retrieved successfully"
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3302")) {
          {}
        } else {
          stryCov_9fa48("3302");
          logger.error(`Error in getAllocatedToAuditedRatio: ${error.stack}`);
          if (stryMutAct_9fa48("3305") ? false : stryMutAct_9fa48("3304") ? true : (stryCov_9fa48("3304", "3305"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3306")) {
              {}
            } else {
              stryCov_9fa48("3306");
              return res.status(error.status).json(stryMutAct_9fa48("3307") ? {} : (stryCov_9fa48("3307"), {
                success: stryMutAct_9fa48("3308") ? true : (stryCov_9fa48("3308"), false),
                code: error.code,
                message: error.getMessage(stryMutAct_9fa48("3311") ? req.lang && "fr" : stryMutAct_9fa48("3310") ? false : stryMutAct_9fa48("3309") ? true : (stryCov_9fa48("3309", "3310", "3311"), req.lang || "fr"))
              }));
            }
          } else {
            if (stryMutAct_9fa48("3313")) {
              {}
            } else {
              stryCov_9fa48("3313");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("3314") ? {} : (stryCov_9fa48("3314"), {
                success: stryMutAct_9fa48("3315") ? true : (stryCov_9fa48("3315"), false),
                code: internalError.code,
                message: internalError.getMessage(stryMutAct_9fa48("3318") ? req.lang && "fr" : stryMutAct_9fa48("3317") ? false : stryMutAct_9fa48("3316") ? true : (stryCov_9fa48("3316", "3317", "3318"), req.lang || "fr"))
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Submit resource needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async submitResourceNeeds(req, res) {
    if (stryMutAct_9fa48("3320")) {
      {}
    } else {
      stryCov_9fa48("3320");
      try {
        if (stryMutAct_9fa48("3321")) {
          {}
        } else {
          stryCov_9fa48("3321");
          const payload = req.body;

          // Validation of required data
          if (stryMutAct_9fa48("3324") ? (!payload.programProjectId || !payload.variableId) && !payload.resourceType : stryMutAct_9fa48("3323") ? false : stryMutAct_9fa48("3322") ? true : (stryCov_9fa48("3322", "3323", "3324"), (stryMutAct_9fa48("3326") ? !payload.programProjectId && !payload.variableId : stryMutAct_9fa48("3325") ? false : (stryCov_9fa48("3325", "3326"), (stryMutAct_9fa48("3327") ? payload.programProjectId : (stryCov_9fa48("3327"), !payload.programProjectId)) || (stryMutAct_9fa48("3328") ? payload.variableId : (stryCov_9fa48("3328"), !payload.variableId)))) || (stryMutAct_9fa48("3329") ? payload.resourceType : (stryCov_9fa48("3329"), !payload.resourceType)))) {
            if (stryMutAct_9fa48("3330")) {
              {}
            } else {
              stryCov_9fa48("3330");
              return res.status(400).json(stryMutAct_9fa48("3331") ? {} : (stryCov_9fa48("3331"), {
                success: stryMutAct_9fa48("3332") ? true : (stryCov_9fa48("3332"), false),
                message: "The programProjectId, variableId and resourceType fields are required"
              }));
            }
          }
          const result = await ResourceService.submitResourceNeeds(payload);
          return res.status(201).json(stryMutAct_9fa48("3334") ? {} : (stryCov_9fa48("3334"), {
            success: stryMutAct_9fa48("3335") ? false : (stryCov_9fa48("3335"), true),
            message: "Resource needs submitted successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3337")) {
          {}
        } else {
          stryCov_9fa48("3337");
          logger.error(`Error in submitResourceNeeds: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3339") ? {} : (stryCov_9fa48("3339"), {
            success: stryMutAct_9fa48("3340") ? true : (stryCov_9fa48("3340"), false),
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * Get resource needs for a program project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourceNeeds(req, res) {
    if (stryMutAct_9fa48("3341")) {
      {}
    } else {
      stryCov_9fa48("3341");
      try {
        if (stryMutAct_9fa48("3342")) {
          {}
        } else {
          stryCov_9fa48("3342");
          const {
            programProjectId
          } = req.params;
          if (stryMutAct_9fa48("3345") ? false : stryMutAct_9fa48("3344") ? true : stryMutAct_9fa48("3343") ? programProjectId : (stryCov_9fa48("3343", "3344", "3345"), !programProjectId)) {
            if (stryMutAct_9fa48("3346")) {
              {}
            } else {
              stryCov_9fa48("3346");
              return res.status(400).json(stryMutAct_9fa48("3347") ? {} : (stryCov_9fa48("3347"), {
                success: stryMutAct_9fa48("3348") ? true : (stryCov_9fa48("3348"), false),
                message: "programProjectId is required"
              }));
            }
          }
          const result = await ResourceService.getResourceNeeds(programProjectId);
          return res.status(200).json(stryMutAct_9fa48("3350") ? {} : (stryCov_9fa48("3350"), {
            success: stryMutAct_9fa48("3351") ? false : (stryCov_9fa48("3351"), true),
            message: "Resource needs retrieved successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3353")) {
          {}
        } else {
          stryCov_9fa48("3353");
          logger.error(`Error in getResourceNeeds: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3355") ? {} : (stryCov_9fa48("3355"), {
            success: stryMutAct_9fa48("3356") ? true : (stryCov_9fa48("3356"), false),
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * Get resource needs by variable
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getResourceNeedsByVariable(req, res) {
    if (stryMutAct_9fa48("3357")) {
      {}
    } else {
      stryCov_9fa48("3357");
      try {
        if (stryMutAct_9fa48("3358")) {
          {}
        } else {
          stryCov_9fa48("3358");
          const {
            programProjectId,
            variableId
          } = req.params;
          if (stryMutAct_9fa48("3361") ? !programProjectId && !variableId : stryMutAct_9fa48("3360") ? false : stryMutAct_9fa48("3359") ? true : (stryCov_9fa48("3359", "3360", "3361"), (stryMutAct_9fa48("3362") ? programProjectId : (stryCov_9fa48("3362"), !programProjectId)) || (stryMutAct_9fa48("3363") ? variableId : (stryCov_9fa48("3363"), !variableId)))) {
            if (stryMutAct_9fa48("3364")) {
              {}
            } else {
              stryCov_9fa48("3364");
              return res.status(400).json(stryMutAct_9fa48("3365") ? {} : (stryCov_9fa48("3365"), {
                success: stryMutAct_9fa48("3366") ? true : (stryCov_9fa48("3366"), false),
                message: "programProjectId and variableId are required"
              }));
            }
          }
          const result = await ResourceService.getResourceNeedsByVariable(programProjectId, variableId);
          if (stryMutAct_9fa48("3370") ? false : stryMutAct_9fa48("3369") ? true : stryMutAct_9fa48("3368") ? result : (stryCov_9fa48("3368", "3369", "3370"), !result)) {
            if (stryMutAct_9fa48("3371")) {
              {}
            } else {
              stryCov_9fa48("3371");
              return res.status(404).json(stryMutAct_9fa48("3372") ? {} : (stryCov_9fa48("3372"), {
                success: stryMutAct_9fa48("3373") ? true : (stryCov_9fa48("3373"), false),
                message: "Resource needs not found for this variable"
              }));
            }
          }
          return res.status(200).json(stryMutAct_9fa48("3375") ? {} : (stryCov_9fa48("3375"), {
            success: stryMutAct_9fa48("3376") ? false : (stryCov_9fa48("3376"), true),
            message: "Resource needs retrieved successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3378")) {
          {}
        } else {
          stryCov_9fa48("3378");
          logger.error(`Error in getResourceNeedsByVariable: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3380") ? {} : (stryCov_9fa48("3380"), {
            success: stryMutAct_9fa48("3381") ? true : (stryCov_9fa48("3381"), false),
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * Update resource needs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateResourceNeeds(req, res) {
    if (stryMutAct_9fa48("3382")) {
      {}
    } else {
      stryCov_9fa48("3382");
      try {
        if (stryMutAct_9fa48("3383")) {
          {}
        } else {
          stryCov_9fa48("3383");
          const {
            programProjectId,
            variableId
          } = req.params;
          const payload = stryMutAct_9fa48("3384") ? {} : (stryCov_9fa48("3384"), {
            ...req.body,
            programProjectId,
            variableId
          });
          const result = await ResourceService.submitResourceNeeds(payload);
          return res.status(200).json(stryMutAct_9fa48("3385") ? {} : (stryCov_9fa48("3385"), {
            success: stryMutAct_9fa48("3386") ? false : (stryCov_9fa48("3386"), true),
            message: "Resource needs updated successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3388")) {
          {}
        } else {
          stryCov_9fa48("3388");
          logger.error(`Error in updateResourceNeeds: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3390") ? {} : (stryCov_9fa48("3390"), {
            success: stryMutAct_9fa48("3391") ? true : (stryCov_9fa48("3391"), false),
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * Delete resource needs by variable
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteResourceNeedsByVariable(req, res) {
    if (stryMutAct_9fa48("3392")) {
      {}
    } else {
      stryCov_9fa48("3392");
      try {
        if (stryMutAct_9fa48("3393")) {
          {}
        } else {
          stryCov_9fa48("3393");
          const {
            programProjectId,
            variableId
          } = req.params;
          if (stryMutAct_9fa48("3396") ? !programProjectId && !variableId : stryMutAct_9fa48("3395") ? false : stryMutAct_9fa48("3394") ? true : (stryCov_9fa48("3394", "3395", "3396"), (stryMutAct_9fa48("3397") ? programProjectId : (stryCov_9fa48("3397"), !programProjectId)) || (stryMutAct_9fa48("3398") ? variableId : (stryCov_9fa48("3398"), !variableId)))) {
            if (stryMutAct_9fa48("3399")) {
              {}
            } else {
              stryCov_9fa48("3399");
              return res.status(400).json(stryMutAct_9fa48("3400") ? {} : (stryCov_9fa48("3400"), {
                success: stryMutAct_9fa48("3401") ? true : (stryCov_9fa48("3401"), false),
                message: "programProjectId and variableId are required"
              }));
            }
          }
          const result = await ResourceService.deleteResourceNeedsByVariable(programProjectId, variableId);
          return res.status(200).json(stryMutAct_9fa48("3403") ? {} : (stryCov_9fa48("3403"), {
            success: stryMutAct_9fa48("3404") ? false : (stryCov_9fa48("3404"), true),
            message: "Resource needs deleted successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3406")) {
          {}
        } else {
          stryCov_9fa48("3406");
          logger.error(`Error in deleteResourceNeedsByVariable: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("3408") ? {} : (stryCov_9fa48("3408"), {
            success: stryMutAct_9fa48("3409") ? true : (stryCov_9fa48("3409"), false),
            message: error.message
          }));
        }
      }
    }
  }
}
module.exports = new ResourceController();