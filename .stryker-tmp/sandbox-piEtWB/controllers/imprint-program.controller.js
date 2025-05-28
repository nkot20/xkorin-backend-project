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
const ProgramImprintInvalidDataError = require('../exceptions/ProgramImprintInvalidDataError');
const logger = require('../logger');
const programImprintService = require('../services/ProgramImprintService');
const ProgramImprintService = require('../services/ProgramImprintService');
class ImprintProgramController {
  /**
   * Create a new program imprint
   */
  async createProgramImprint(req, res) {
    if (stryMutAct_9fa48("830")) {
      {}
    } else {
      stryCov_9fa48("830");
      try {
        if (stryMutAct_9fa48("831")) {
          {}
        } else {
          stryCov_9fa48("831");
          const newProgramImprint = await ProgramImprintService.create(req.body);
          return res.status(201).json(newProgramImprint);
        }
      } catch (error) {
        if (stryMutAct_9fa48("832")) {
          {}
        } else {
          stryCov_9fa48("832");
          logger.error("Error creating program imprint:", error);
          if (stryMutAct_9fa48("835") ? false : stryMutAct_9fa48("834") ? true : (stryCov_9fa48("834", "835"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("836")) {
              {}
            } else {
              stryCov_9fa48("836");
              res.status(error.status).json(stryMutAct_9fa48("837") ? {} : (stryCov_9fa48("837"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("838")) {
              {}
            } else {
              stryCov_9fa48("838");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
  async createImprintsProgramMultiple(req, res) {
    if (stryMutAct_9fa48("839")) {
      {}
    } else {
      stryCov_9fa48("839");
      try {
        if (stryMutAct_9fa48("840")) {
          {}
        } else {
          stryCov_9fa48("840");
          const {
            programId,
            imprintIds
          } = req.body;
          if (stryMutAct_9fa48("843") ? (!programId || !Array.isArray(imprintIds)) && imprintIds.length === 0 : stryMutAct_9fa48("842") ? false : stryMutAct_9fa48("841") ? true : (stryCov_9fa48("841", "842", "843"), (stryMutAct_9fa48("845") ? !programId && !Array.isArray(imprintIds) : stryMutAct_9fa48("844") ? false : (stryCov_9fa48("844", "845"), (stryMutAct_9fa48("846") ? programId : (stryCov_9fa48("846"), !programId)) || (stryMutAct_9fa48("847") ? Array.isArray(imprintIds) : (stryCov_9fa48("847"), !Array.isArray(imprintIds))))) || (stryMutAct_9fa48("849") ? imprintIds.length !== 0 : stryMutAct_9fa48("848") ? false : (stryCov_9fa48("848", "849"), imprintIds.length === 0)))) {
            if (stryMutAct_9fa48("850")) {
              {}
            } else {
              stryCov_9fa48("850");
              throw new ProgramImprintInvalidDataError();
            }
          }
          const imprintsToCreate = imprintIds.map(stryMutAct_9fa48("851") ? () => undefined : (stryCov_9fa48("851"), imprintId => stryMutAct_9fa48("852") ? {} : (stryCov_9fa48("852"), {
            programId,
            imprintId
          })));
          const newProgramImprints = await ProgramImprintService.createMultiple(imprintsToCreate);
          return res.status(201).json(newProgramImprints);
        }
      } catch (error) {
        if (stryMutAct_9fa48("853")) {
          {}
        } else {
          stryCov_9fa48("853");
          logger.error("Error creating program imprint:", error);
          if (stryMutAct_9fa48("856") ? false : stryMutAct_9fa48("855") ? true : (stryCov_9fa48("855", "856"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("857")) {
              {}
            } else {
              stryCov_9fa48("857");
              return res.status(error.status).json(stryMutAct_9fa48("858") ? {} : (stryCov_9fa48("858"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get participants and their associated companies for a given program
   */
  async getParticipantsAndCompanies(req, res) {
    if (stryMutAct_9fa48("859")) {
      {}
    } else {
      stryCov_9fa48("859");
      try {
        if (stryMutAct_9fa48("860")) {
          {}
        } else {
          stryCov_9fa48("860");
          const {
            programId
          } = req.params;
          const options = stryMutAct_9fa48("861") ? {} : (stryCov_9fa48("861"), {
            search: stryMutAct_9fa48("864") ? req.query.search && '' : stryMutAct_9fa48("863") ? false : stryMutAct_9fa48("862") ? true : (stryCov_9fa48("862", "863", "864"), req.query.search || ''),
            page: stryMutAct_9fa48("868") ? parseInt(req.query.page, 10) && 1 : stryMutAct_9fa48("867") ? false : stryMutAct_9fa48("866") ? true : (stryCov_9fa48("866", "867", "868"), parseInt(req.query.page, 10) || 1),
            limit: stryMutAct_9fa48("871") ? parseInt(req.query.limit, 10) && 10 : stryMutAct_9fa48("870") ? false : stryMutAct_9fa48("869") ? true : (stryCov_9fa48("869", "870", "871"), parseInt(req.query.limit, 10) || 10)
          });
          const result = await ProgramImprintService.getParticipantsAndCompaniesByProgram(programId, options);
          return res.status(200).json(result);
        }
      } catch (error) {
        if (stryMutAct_9fa48("872")) {
          {}
        } else {
          stryCov_9fa48("872");
          logger.error("Error fetching participants and companies:", error);
          if (stryMutAct_9fa48("875") ? false : stryMutAct_9fa48("874") ? true : (stryCov_9fa48("874", "875"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("876")) {
              {}
            } else {
              stryCov_9fa48("876");
              res.status(error.status).json(stryMutAct_9fa48("877") ? {} : (stryCov_9fa48("877"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("878")) {
              {}
            } else {
              stryCov_9fa48("878");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
  async getProgramImprints(req, res) {
    if (stryMutAct_9fa48("879")) {
      {}
    } else {
      stryCov_9fa48("879");
      try {
        if (stryMutAct_9fa48("880")) {
          {}
        } else {
          stryCov_9fa48("880");
          const {
            programId
          } = req.params;
          const imprints = await programImprintService.getImprintsForProgram(programId);
          return res.status(200).json(imprints);
        }
      } catch (error) {
        if (stryMutAct_9fa48("881")) {
          {}
        } else {
          stryCov_9fa48("881");
          logger.error("Error fetching list Imprints For Program:", error);
          if (stryMutAct_9fa48("884") ? false : stryMutAct_9fa48("883") ? true : (stryCov_9fa48("883", "884"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("885")) {
              {}
            } else {
              stryCov_9fa48("885");
              res.status(error.status).json(stryMutAct_9fa48("886") ? {} : (stryCov_9fa48("886"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("887")) {
              {}
            } else {
              stryCov_9fa48("887");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
}
module.exports = new ImprintProgramController();