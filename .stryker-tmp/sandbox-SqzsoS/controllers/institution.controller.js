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
const InstitutionService = require('../services/InstitutionService');
class InstitutionController {
  async getAllActiveInstitutions(req, res, next) {
    if (stryMutAct_9fa48("1231")) {
      {}
    } else {
      stryCov_9fa48("1231");
      try {
        if (stryMutAct_9fa48("1232")) {
          {}
        } else {
          stryCov_9fa48("1232");
          logger.info('getAllActiveInstitutions called');
          const status = "Active";
          const response = await InstitutionService.getAllInstitutionsByStatuts(status);
          res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1235")) {
          {}
        } else {
          stryCov_9fa48("1235");
          logger.error(`Error in getAllActiveInstitutions: ${error.message}`);
          if (stryMutAct_9fa48("1238") ? false : stryMutAct_9fa48("1237") ? true : (stryCov_9fa48("1237", "1238"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1239")) {
              {}
            } else {
              stryCov_9fa48("1239");
              res.status(error.status).json(stryMutAct_9fa48("1240") ? {} : (stryCov_9fa48("1240"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1241")) {
              {}
            } else {
              stryCov_9fa48("1241");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Create a new institution.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async createInstitution(req, res, next) {
    if (stryMutAct_9fa48("1242")) {
      {}
    } else {
      stryCov_9fa48("1242");
      try {
        if (stryMutAct_9fa48("1243")) {
          {}
        } else {
          stryCov_9fa48("1243");
          const payload = req.body;
          const response = await InstitutionService.createInstitution(payload);
          res.status(201).json(stryMutAct_9fa48("1244") ? {} : (stryCov_9fa48("1244"), {
            message: 'Institution saved successfully',
            response
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1246")) {
          {}
        } else {
          stryCov_9fa48("1246");
          logger.error(`Error in createInstitution: ${error.message}`);
          if (stryMutAct_9fa48("1249") ? false : stryMutAct_9fa48("1248") ? true : (stryCov_9fa48("1248", "1249"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1250")) {
              {}
            } else {
              stryCov_9fa48("1250");
              res.status(error.status).json(stryMutAct_9fa48("1251") ? {} : (stryCov_9fa48("1251"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1252")) {
              {}
            } else {
              stryCov_9fa48("1252");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Get all institutions.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAllInstitutions(req, res, next) {
    if (stryMutAct_9fa48("1253")) {
      {}
    } else {
      stryCov_9fa48("1253");
      try {
        if (stryMutAct_9fa48("1254")) {
          {}
        } else {
          stryCov_9fa48("1254");
          const status = stryMutAct_9fa48("1257") ? req.query.status && "Active" : stryMutAct_9fa48("1256") ? false : stryMutAct_9fa48("1255") ? true : (stryCov_9fa48("1255", "1256", "1257"), req.query.status || "Active"); // Par défaut "Active" si non spécifié
          const institutions = await InstitutionService.getAllInstitutionsByStatus(status);
          res.status(200).json(institutions);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1259")) {
          {}
        } else {
          stryCov_9fa48("1259");
          logger.error(`Error in getAllInstitutions: ${error.message}`);
          if (stryMutAct_9fa48("1262") ? false : stryMutAct_9fa48("1261") ? true : (stryCov_9fa48("1261", "1262"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1263")) {
              {}
            } else {
              stryCov_9fa48("1263");
              res.status(error.status).json(stryMutAct_9fa48("1264") ? {} : (stryCov_9fa48("1264"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1265")) {
              {}
            } else {
              stryCov_9fa48("1265");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Get a single institution by ID.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getInstitutionById(req, res, next) {
    if (stryMutAct_9fa48("1266")) {
      {}
    } else {
      stryCov_9fa48("1266");
      try {
        if (stryMutAct_9fa48("1267")) {
          {}
        } else {
          stryCov_9fa48("1267");
          const id = req.params.id;
          const institution = await InstitutionService.getInstitutionById(id);
          if (stryMutAct_9fa48("1270") ? false : stryMutAct_9fa48("1269") ? true : stryMutAct_9fa48("1268") ? institution : (stryCov_9fa48("1268", "1269", "1270"), !institution)) {
            if (stryMutAct_9fa48("1271")) {
              {}
            } else {
              stryCov_9fa48("1271");
              throw new InstitutionNotFoundError(`Institution with ID ${id} not found`);
            }
          }
          res.status(200).json(institution);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1273")) {
          {}
        } else {
          stryCov_9fa48("1273");
          logger.error(`Error in getInstitutionById: ${error.message}`);
          if (stryMutAct_9fa48("1276") ? false : stryMutAct_9fa48("1275") ? true : (stryCov_9fa48("1275", "1276"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1277")) {
              {}
            } else {
              stryCov_9fa48("1277");
              res.status(error.status).json(stryMutAct_9fa48("1278") ? {} : (stryCov_9fa48("1278"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1279")) {
              {}
            } else {
              stryCov_9fa48("1279");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Get institutions by type.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getInstitutionsByType(req, res, next) {
    if (stryMutAct_9fa48("1280")) {
      {}
    } else {
      stryCov_9fa48("1280");
      try {
        if (stryMutAct_9fa48("1281")) {
          {}
        } else {
          stryCov_9fa48("1281");
          const type = req.params.type;
          const institutions = await InstitutionService.getInstitutionsByType(type);
          res.status(200).json(institutions);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1282")) {
          {}
        } else {
          stryCov_9fa48("1282");
          logger.error(`Error in getInstitutionsByType: ${error.message}`);
          if (stryMutAct_9fa48("1285") ? false : stryMutAct_9fa48("1284") ? true : (stryCov_9fa48("1284", "1285"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1286")) {
              {}
            } else {
              stryCov_9fa48("1286");
              res.status(error.status).json(stryMutAct_9fa48("1287") ? {} : (stryCov_9fa48("1287"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1288")) {
              {}
            } else {
              stryCov_9fa48("1288");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * Update institution after first login.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async updateAfterFirstLogin(req, res, next) {
    if (stryMutAct_9fa48("1289")) {
      {}
    } else {
      stryCov_9fa48("1289");
      try {
        if (stryMutAct_9fa48("1290")) {
          {}
        } else {
          stryCov_9fa48("1290");
          const {
            institutionId,
            userId
          } = req.params;
          const payload = req.body;
          const updatedInstitution = await InstitutionService.updateAfterFirstInscription(userId, institutionId, payload);
          res.status(200).json(stryMutAct_9fa48("1291") ? {} : (stryCov_9fa48("1291"), {
            message: 'Institution updated successfully',
            updatedInstitution
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1293")) {
          {}
        } else {
          stryCov_9fa48("1293");
          logger.error(`Error in updateAfterFirstLogin: ${error.message}`);
          if (stryMutAct_9fa48("1296") ? false : stryMutAct_9fa48("1295") ? true : (stryCov_9fa48("1295", "1296"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1297")) {
              {}
            } else {
              stryCov_9fa48("1297");
              res.status(error.status).json(stryMutAct_9fa48("1298") ? {} : (stryCov_9fa48("1298"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1299")) {
              {}
            } else {
              stryCov_9fa48("1299");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
}
module.exports = new InstitutionController();