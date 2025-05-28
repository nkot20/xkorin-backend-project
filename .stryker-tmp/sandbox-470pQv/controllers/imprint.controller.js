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
const imprintService = require("../services/ImprintService");
const logger = require("../logger");
const ImprintRepository = require("../repositories/ImprintRepository");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const Imprint = require("../models/Imprint");
const Variable = require("../models/Variable");
const Question = require("../models/Question");
const Option = require("../models/Option");
const Answer = require("../models/Answer");
const Exam = require("../models/Exam");
const {
  ERROR_CATALOG
} = require("../utils/errorCatalog");
const handleErrorResponse = (res, error, lang = "fr") => {
  if (stryMutAct_9fa48("889")) {
    {}
  } else {
    stryCov_9fa48("889");
    const statusCode = stryMutAct_9fa48("892") ? error.statusCode && 500 : stryMutAct_9fa48("891") ? false : stryMutAct_9fa48("890") ? true : (stryCov_9fa48("890", "891", "892"), error.statusCode || 500);
    const message = stryMutAct_9fa48("895") ? error.message && (lang === "fr" ? "Une erreur est survenue" : "An error occurred") : stryMutAct_9fa48("894") ? false : stryMutAct_9fa48("893") ? true : (stryCov_9fa48("893", "894", "895"), error.message || ((stryMutAct_9fa48("898") ? lang !== "fr" : stryMutAct_9fa48("897") ? false : stryMutAct_9fa48("896") ? true : (stryCov_9fa48("896", "897", "898"), lang === "fr")) ? "Une erreur est survenue" : "An error occurred"));
    return res.status(statusCode).json(stryMutAct_9fa48("902") ? {} : (stryCov_9fa48("902"), {
      success: stryMutAct_9fa48("903") ? true : (stryCov_9fa48("903"), false),
      message
    }));
  }
};
class ImprintController {
  async getListImprint(req, res) {
    if (stryMutAct_9fa48("904")) {
      {}
    } else {
      stryCov_9fa48("904");
      try {
        if (stryMutAct_9fa48("905")) {
          {}
        } else {
          stryCov_9fa48("905");
          const imprints = await imprintService.getListImprint();
          if (stryMutAct_9fa48("908") ? !imprints && imprints.length === 0 : stryMutAct_9fa48("907") ? false : stryMutAct_9fa48("906") ? true : (stryCov_9fa48("906", "907", "908"), (stryMutAct_9fa48("909") ? imprints : (stryCov_9fa48("909"), !imprints)) || (stryMutAct_9fa48("911") ? imprints.length !== 0 : stryMutAct_9fa48("910") ? false : (stryCov_9fa48("910", "911"), imprints.length === 0)))) {
            if (stryMutAct_9fa48("912")) {
              {}
            } else {
              stryCov_9fa48("912");
              throw new ImprintNotFoundError(req.lang);
            }
          }
          return res.status(200).json(imprints);
        }
      } catch (error) {
        if (stryMutAct_9fa48("913")) {
          {}
        } else {
          stryCov_9fa48("913");
          if (stryMutAct_9fa48("915") ? false : stryMutAct_9fa48("914") ? true : (stryCov_9fa48("914", "915"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("916")) {
              {}
            } else {
              stryCov_9fa48("916");
              res.status(error.status).json(stryMutAct_9fa48("917") ? {} : (stryCov_9fa48("917"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("918")) {
              {}
            } else {
              stryCov_9fa48("918");
              res.status(500).json(stryMutAct_9fa48("919") ? {} : (stryCov_9fa48("919"), {
                message: stryMutAct_9fa48("922") ? error.message && "An unexpected error occurred." : stryMutAct_9fa48("921") ? false : stryMutAct_9fa48("920") ? true : (stryCov_9fa48("920", "921", "922"), error.message || "An unexpected error occurred.")
              }));
            }
          }
        }
      }
    }
  }
  async getVariableQuestions(req, res) {
    if (stryMutAct_9fa48("924")) {
      {}
    } else {
      stryCov_9fa48("924");
      const isoCode = req.lang;
      const {
        profilId,
        imprintId
      } = req.params;
      try {
        if (stryMutAct_9fa48("925")) {
          {}
        } else {
          stryCov_9fa48("925");
          const response = await imprintService.getVariablesForImprints(imprintId, isoCode, profilId);

          // Send the response to the client
          return res.status(200).send(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("926")) {
          {}
        } else {
          stryCov_9fa48("926");
          logger.error("Error when getting variable questions:", error, stryMutAct_9fa48("928") ? {} : (stryCov_9fa48("928"), {
            timestamp: new Date()
          }));
          if (stryMutAct_9fa48("930") ? false : stryMutAct_9fa48("929") ? true : (stryCov_9fa48("929", "930"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("931")) {
              {}
            } else {
              stryCov_9fa48("931");
              res.status(error.status).json(stryMutAct_9fa48("932") ? {} : (stryCov_9fa48("932"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("933")) {
              {}
            } else {
              stryCov_9fa48("933");
              res.status(500).json(stryMutAct_9fa48("934") ? {} : (stryCov_9fa48("934"), {
                message: stryMutAct_9fa48("937") ? error.message && "An error occurred while fetching the variable questions." : stryMutAct_9fa48("936") ? false : stryMutAct_9fa48("935") ? true : (stryCov_9fa48("935", "936", "937"), error.message || "An error occurred while fetching the variable questions.")
              }));
            }
          }
        }
      }
    }
  }
  async getRemainingVariables(req, res) {
    if (stryMutAct_9fa48("939")) {
      {}
    } else {
      stryCov_9fa48("939");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("940")) {
          {}
        } else {
          stryCov_9fa48("940");
          const {
            profilId,
            subcategoryId,
            examId
          } = req.params;
          const remainingVariables = await imprintService.getRemainingVariables(subcategoryId, isoCode, profilId, examId);
          return res.status(200).json(remainingVariables);
        }
      } catch (error) {
        if (stryMutAct_9fa48("941")) {
          {}
        } else {
          stryCov_9fa48("941");
          if (stryMutAct_9fa48("943") ? false : stryMutAct_9fa48("942") ? true : (stryCov_9fa48("942", "943"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("944")) {
              {}
            } else {
              stryCov_9fa48("944");
              res.status(error.status).json(stryMutAct_9fa48("945") ? {} : (stryCov_9fa48("945"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("946")) {
              {}
            } else {
              stryCov_9fa48("946");
              res.status(500).json(stryMutAct_9fa48("947") ? {} : (stryCov_9fa48("947"), {
                message: stryMutAct_9fa48("950") ? error.message && "An unexpected error occurred." : stryMutAct_9fa48("949") ? false : stryMutAct_9fa48("948") ? true : (stryCov_9fa48("948", "949", "950"), error.message || "An unexpected error occurred.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Controller method to handle the full evaluation continuation request
   *
   * @param {Request} req - Express request object
   * @param {Response} res - Express response object
   */
  async continueEvaluationFull(req, res) {
    if (stryMutAct_9fa48("952")) {
      {}
    } else {
      stryCov_9fa48("952");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("953")) {
          {}
        } else {
          stryCov_9fa48("953");
          const {
            imprintId,
            profilId,
            examId
          } = req.params;
          const evaluationData = await imprintService.continueEvaluationFull(imprintId, isoCode, profilId, examId);
          return res.status(200).json(evaluationData);
        }
      } catch (error) {
        if (stryMutAct_9fa48("954")) {
          {}
        } else {
          stryCov_9fa48("954");
          if (stryMutAct_9fa48("956") ? false : stryMutAct_9fa48("955") ? true : (stryCov_9fa48("955", "956"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("957")) {
              {}
            } else {
              stryCov_9fa48("957");
              res.status(error.status).json(stryMutAct_9fa48("958") ? {} : (stryCov_9fa48("958"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("959")) {
              {}
            } else {
              stryCov_9fa48("959");
              res.status(500).json(stryMutAct_9fa48("960") ? {} : (stryCov_9fa48("960"), {
                message: stryMutAct_9fa48("963") ? error.message && "Error: An unexpected error occurred while retrieving evaluation data." : stryMutAct_9fa48("962") ? false : stryMutAct_9fa48("961") ? true : (stryCov_9fa48("961", "962", "963"), error.message || "Error: An unexpected error occurred while retrieving evaluation data.")
              }));
            }
          }
        }
      }
    }
  }
  async checkExamComplete(req, res) {
    if (stryMutAct_9fa48("965")) {
      {}
    } else {
      stryCov_9fa48("965");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("966")) {
          {}
        } else {
          stryCov_9fa48("966");
          const {
            subcategoryId,
            examId
          } = req.params;
          const isComplete = await imprintService.isExamComplete(subcategoryId, examId, isoCode);
          return res.status(200).json(stryMutAct_9fa48("967") ? {} : (stryCov_9fa48("967"), {
            isComplete
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("968")) {
          {}
        } else {
          stryCov_9fa48("968");
          if (stryMutAct_9fa48("970") ? false : stryMutAct_9fa48("969") ? true : (stryCov_9fa48("969", "970"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("971")) {
              {}
            } else {
              stryCov_9fa48("971");
              res.status(error.status).json(stryMutAct_9fa48("972") ? {} : (stryCov_9fa48("972"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("973")) {
              {}
            } else {
              stryCov_9fa48("973");
              res.status(500).json(stryMutAct_9fa48("974") ? {} : (stryCov_9fa48("974"), {
                message: stryMutAct_9fa48("977") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("976") ? false : stryMutAct_9fa48("975") ? true : (stryCov_9fa48("975", "976", "977"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async calculateImprintScore(req, res, next) {
    if (stryMutAct_9fa48("979")) {
      {}
    } else {
      stryCov_9fa48("979");
      try {
        if (stryMutAct_9fa48("980")) {
          {}
        } else {
          stryCov_9fa48("980");
          const {
            imprintId,
            examId
          } = req.params;
          const score = await imprintService.calculateImprintScore(imprintId, examId);
          return res.status(200).json(stryMutAct_9fa48("981") ? {} : (stryCov_9fa48("981"), {
            score
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("982")) {
          {}
        } else {
          stryCov_9fa48("982");
          if (stryMutAct_9fa48("984") ? false : stryMutAct_9fa48("983") ? true : (stryCov_9fa48("983", "984"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("985")) {
              {}
            } else {
              stryCov_9fa48("985");
              res.status(error.status).json(stryMutAct_9fa48("986") ? {} : (stryCov_9fa48("986"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("987")) {
              {}
            } else {
              stryCov_9fa48("987");
              res.status(500).json(stryMutAct_9fa48("988") ? {} : (stryCov_9fa48("988"), {
                message: stryMutAct_9fa48("991") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("990") ? false : stryMutAct_9fa48("989") ? true : (stryCov_9fa48("989", "990", "991"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getDashboardData(req, res, next) {
    if (stryMutAct_9fa48("993")) {
      {}
    } else {
      stryCov_9fa48("993");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("994")) {
          {}
        } else {
          stryCov_9fa48("994");
          const {
            examId
          } = req.params;
          const dashboardData = await imprintService.buildDashboardData(examId, isoCode);
          return res.status(200).json(dashboardData);
        }
      } catch (error) {
        if (stryMutAct_9fa48("995")) {
          {}
        } else {
          stryCov_9fa48("995");
          if (stryMutAct_9fa48("997") ? false : stryMutAct_9fa48("996") ? true : (stryCov_9fa48("996", "997"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("998")) {
              {}
            } else {
              stryCov_9fa48("998");
              res.status(error.status).json(stryMutAct_9fa48("999") ? {} : (stryCov_9fa48("999"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1000")) {
              {}
            } else {
              stryCov_9fa48("1000");
              res.status(500).json(stryMutAct_9fa48("1001") ? {} : (stryCov_9fa48("1001"), {
                message: stryMutAct_9fa48("1004") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1003") ? false : stryMutAct_9fa48("1002") ? true : (stryCov_9fa48("1002", "1003", "1004"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getCertificateAndDashboard(req, res, next) {
    if (stryMutAct_9fa48("1006")) {
      {}
    } else {
      stryCov_9fa48("1006");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("1007")) {
          {}
        } else {
          stryCov_9fa48("1007");
          const {
            examId
          } = req.params;
          const files = await imprintService.getCertificateAndDashboard(examId, isoCode);
          return res.status(200).json(files);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1008")) {
          {}
        } else {
          stryCov_9fa48("1008");
          if (stryMutAct_9fa48("1010") ? false : stryMutAct_9fa48("1009") ? true : (stryCov_9fa48("1009", "1010"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1011")) {
              {}
            } else {
              stryCov_9fa48("1011");
              res.status(error.status).json(stryMutAct_9fa48("1012") ? {} : (stryCov_9fa48("1012"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1013")) {
              {}
            } else {
              stryCov_9fa48("1013");
              res.status(500).json(stryMutAct_9fa48("1014") ? {} : (stryCov_9fa48("1014"), {
                message: stryMutAct_9fa48("1017") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1016") ? false : stryMutAct_9fa48("1015") ? true : (stryCov_9fa48("1015", "1016", "1017"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getConfidenceIndex(req, res, next) {
    if (stryMutAct_9fa48("1019")) {
      {}
    } else {
      stryCov_9fa48("1019");
      try {
        if (stryMutAct_9fa48("1020")) {
          {}
        } else {
          stryCov_9fa48("1020");
          const {
            examId
          } = req.params;
          const score = await imprintService.getConfidenceIndex(examId);
          return res.status(200).json(stryMutAct_9fa48("1021") ? {} : (stryCov_9fa48("1021"), {
            score
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1022")) {
          {}
        } else {
          stryCov_9fa48("1022");
          if (stryMutAct_9fa48("1024") ? false : stryMutAct_9fa48("1023") ? true : (stryCov_9fa48("1023", "1024"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1025")) {
              {}
            } else {
              stryCov_9fa48("1025");
              res.status(error.status).json(stryMutAct_9fa48("1026") ? {} : (stryCov_9fa48("1026"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1027")) {
              {}
            } else {
              stryCov_9fa48("1027");
              res.status(500).json(stryMutAct_9fa48("1028") ? {} : (stryCov_9fa48("1028"), {
                message: stryMutAct_9fa48("1031") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1030") ? false : stryMutAct_9fa48("1029") ? true : (stryCov_9fa48("1029", "1030", "1031"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getImprintStatistics(req, res, next) {
    if (stryMutAct_9fa48("1033")) {
      {}
    } else {
      stryCov_9fa48("1033");
      try {
        if (stryMutAct_9fa48("1034")) {
          {}
        } else {
          stryCov_9fa48("1034");
          const statistics = await imprintService.getImprintStatistics();
          return res.status(200).json(statistics);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1035")) {
          {}
        } else {
          stryCov_9fa48("1035");
          if (stryMutAct_9fa48("1037") ? false : stryMutAct_9fa48("1036") ? true : (stryCov_9fa48("1036", "1037"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1038")) {
              {}
            } else {
              stryCov_9fa48("1038");
              res.status(error.status).json(stryMutAct_9fa48("1039") ? {} : (stryCov_9fa48("1039"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1040")) {
              {}
            } else {
              stryCov_9fa48("1040");
              res.status(500).json(stryMutAct_9fa48("1041") ? {} : (stryCov_9fa48("1041"), {
                message: stryMutAct_9fa48("1044") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1043") ? false : stryMutAct_9fa48("1042") ? true : (stryCov_9fa48("1042", "1043", "1044"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getImprintsValues(req, res, next) {
    if (stryMutAct_9fa48("1046")) {
      {}
    } else {
      stryCov_9fa48("1046");
      try {
        if (stryMutAct_9fa48("1047")) {
          {}
        } else {
          stryCov_9fa48("1047");
          const {
            examId
          } = req.params;
          const values = await imprintService.getImprintsValues(examId);
          return res.status(200).json(values);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1048")) {
          {}
        } else {
          stryCov_9fa48("1048");
          if (stryMutAct_9fa48("1050") ? false : stryMutAct_9fa48("1049") ? true : (stryCov_9fa48("1049", "1050"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1051")) {
              {}
            } else {
              stryCov_9fa48("1051");
              res.status(error.status).json(stryMutAct_9fa48("1052") ? {} : (stryCov_9fa48("1052"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1053")) {
              {}
            } else {
              stryCov_9fa48("1053");
              res.status(500).json(stryMutAct_9fa48("1054") ? {} : (stryCov_9fa48("1054"), {
                message: stryMutAct_9fa48("1057") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1056") ? false : stryMutAct_9fa48("1055") ? true : (stryCov_9fa48("1055", "1056", "1057"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  async getEvolutionForInstitution(req, res, next) {
    if (stryMutAct_9fa48("1059")) {
      {}
    } else {
      stryCov_9fa48("1059");
      try {
        if (stryMutAct_9fa48("1060")) {
          {}
        } else {
          stryCov_9fa48("1060");
          const {
            institutionId,
            usagerId
          } = req.params;
          const data = await imprintService.getEvolutionForInstitution(institutionId, usagerId);
          return res.status(200).json(data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1061")) {
          {}
        } else {
          stryCov_9fa48("1061");
          if (stryMutAct_9fa48("1063") ? false : stryMutAct_9fa48("1062") ? true : (stryCov_9fa48("1062", "1063"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1064")) {
              {}
            } else {
              stryCov_9fa48("1064");
              res.status(error.status).json(stryMutAct_9fa48("1065") ? {} : (stryCov_9fa48("1065"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1066")) {
              {}
            } else {
              stryCov_9fa48("1066");
              res.status(500).json(stryMutAct_9fa48("1067") ? {} : (stryCov_9fa48("1067"), {
                message: stryMutAct_9fa48("1070") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1069") ? false : stryMutAct_9fa48("1068") ? true : (stryCov_9fa48("1068", "1069", "1070"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }
  //newwwwww
  async getEvolutionForUsager(req, res, next) {
    if (stryMutAct_9fa48("1072")) {
      {}
    } else {
      stryCov_9fa48("1072");
      try {
        if (stryMutAct_9fa48("1073")) {
          {}
        } else {
          stryCov_9fa48("1073");
          const {
            usagerId
          } = req.params;
          const data = await imprintService.getEvolutionForUsager(usagerId, req.lang);
          return res.status(200).json(data);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1074")) {
          {}
        } else {
          stryCov_9fa48("1074");
          if (stryMutAct_9fa48("1076") ? false : stryMutAct_9fa48("1075") ? true : (stryCov_9fa48("1075", "1076"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1077")) {
              {}
            } else {
              stryCov_9fa48("1077");
              res.status(error.status).json(stryMutAct_9fa48("1078") ? {} : (stryCov_9fa48("1078"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1079")) {
              {}
            } else {
              stryCov_9fa48("1079");
              res.status(500).json(stryMutAct_9fa48("1080") ? {} : (stryCov_9fa48("1080"), {
                message: stryMutAct_9fa48("1083") ? error.message && "An error occurred while checking if the exam is complete." : stryMutAct_9fa48("1082") ? false : stryMutAct_9fa48("1081") ? true : (stryCov_9fa48("1081", "1082", "1083"), error.message || "An error occurred while checking if the exam is complete.")
              }));
            }
          }
        }
      }
    }
  }

  //newwwwww
  async getProgramPopulationAverage(req, res) {
    if (stryMutAct_9fa48("1085")) {
      {}
    } else {
      stryCov_9fa48("1085");
      try {
        if (stryMutAct_9fa48("1086")) {
          {}
        } else {
          stryCov_9fa48("1086");
          const {
            programId
          } = req.params;
          const isoCode = req.lang;
          const average = await imprintService.getProgramPopulationAverage(programId, isoCode);
          return res.status(200).json(stryMutAct_9fa48("1087") ? {} : (stryCov_9fa48("1087"), {
            average
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1088")) {
          {}
        } else {
          stryCov_9fa48("1088");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }
  //newwwwww
  async getProgramUserIndex(req, res) {
    if (stryMutAct_9fa48("1089")) {
      {}
    } else {
      stryCov_9fa48("1089");
      try {
        if (stryMutAct_9fa48("1090")) {
          {}
        } else {
          stryCov_9fa48("1090");
          const {
            programId,
            examId
          } = req.params;
          const index = await imprintService.getUserProgramIndex(examId, programId);
          return res.status(200).json(stryMutAct_9fa48("1091") ? {} : (stryCov_9fa48("1091"), {
            index
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1092")) {
          {}
        } else {
          stryCov_9fa48("1092");
          handleErrorResponse(res, error, req.lang);
        }
      }
    }
  }

  /**
   * Generate a certificate for a specific imprint
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintCertificate(req, res) {
    if (stryMutAct_9fa48("1093")) {
      {}
    } else {
      stryCov_9fa48("1093");
      const isoCode = stryMutAct_9fa48("1096") ? req.lang && "fr" : stryMutAct_9fa48("1095") ? false : stryMutAct_9fa48("1094") ? true : (stryCov_9fa48("1094", "1095", "1096"), req.lang || "fr");
      try {
        if (stryMutAct_9fa48("1098")) {
          {}
        } else {
          stryCov_9fa48("1098");
          const {
            examId,
            imprintId
          } = req.params;
          const certificatePath = await imprintService.generateImprintCertificate(examId, imprintId, isoCode);
          return res.status(200).json(stryMutAct_9fa48("1099") ? {} : (stryCov_9fa48("1099"), {
            success: stryMutAct_9fa48("1100") ? false : (stryCov_9fa48("1100"), true),
            certificatePath
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1101")) {
          {}
        } else {
          stryCov_9fa48("1101");
          if (stryMutAct_9fa48("1103") ? false : stryMutAct_9fa48("1102") ? true : (stryCov_9fa48("1102", "1103"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1104")) {
              {}
            } else {
              stryCov_9fa48("1104");
              return res.status(error.status).json(stryMutAct_9fa48("1105") ? {} : (stryCov_9fa48("1105"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1106")) {
              {}
            } else {
              stryCov_9fa48("1106");
              return res.status(500).json(stryMutAct_9fa48("1107") ? {} : (stryCov_9fa48("1107"), {
                success: stryMutAct_9fa48("1108") ? true : (stryCov_9fa48("1108"), false),
                message: stryMutAct_9fa48("1111") ? error.message && "An error occurred while generating the certificate." : stryMutAct_9fa48("1110") ? false : stryMutAct_9fa48("1109") ? true : (stryCov_9fa48("1109", "1110", "1111"), error.message || "An error occurred while generating the certificate.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Calculate the index for a specific program
   * @description Controller for calculating the index for a specific program
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async calculateProgramPopulationIndex(req, res) {
    if (stryMutAct_9fa48("1113")) {
      {}
    } else {
      stryCov_9fa48("1113");
      const isoCode = req.lang;
      try {
        if (stryMutAct_9fa48("1114")) {
          {}
        } else {
          stryCov_9fa48("1114");
          const {
            examId,
            programId
          } = req.params;
          const {
            forceInitialSave = stryMutAct_9fa48("1115") ? true : (stryCov_9fa48("1115"), false)
          } = req.body;
          const result = await imprintService.calculateProgramPopulationIndex(examId, stryMutAct_9fa48("1118") ? programId && null : stryMutAct_9fa48("1117") ? false : stryMutAct_9fa48("1116") ? true : (stryCov_9fa48("1116", "1117", "1118"), programId || null), isoCode, forceInitialSave);
          return res.status(200).json(result);
        }
      } catch (error) {
        if (stryMutAct_9fa48("1119")) {
          {}
        } else {
          stryCov_9fa48("1119");
          if (stryMutAct_9fa48("1121") ? false : stryMutAct_9fa48("1120") ? true : (stryCov_9fa48("1120", "1121"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1122")) {
              {}
            } else {
              stryCov_9fa48("1122");
              res.status(error.status).json(stryMutAct_9fa48("1123") ? {} : (stryCov_9fa48("1123"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1124")) {
              {}
            } else {
              stryCov_9fa48("1124");
              res.status(500).json(stryMutAct_9fa48("1125") ? {} : (stryCov_9fa48("1125"), {
                message: stryMutAct_9fa48("1128") ? error.message && "An error occurred while calculating the index for the program." : stryMutAct_9fa48("1127") ? false : stryMutAct_9fa48("1126") ? true : (stryCov_9fa48("1126", "1127", "1128"), error.message || "An error occurred while calculating the index for the program.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Calculate the index for the audited exams in a specific program
   * @description Controller for calculating the index for the audited exams in a specific program
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintCertificate(req, res) {
    if (stryMutAct_9fa48("1130")) {
      {}
    } else {
      stryCov_9fa48("1130");
      const isoCode = stryMutAct_9fa48("1133") ? req.lang && "fr" : stryMutAct_9fa48("1132") ? false : stryMutAct_9fa48("1131") ? true : (stryCov_9fa48("1131", "1132", "1133"), req.lang || "fr");
      try {
        if (stryMutAct_9fa48("1135")) {
          {}
        } else {
          stryCov_9fa48("1135");
          const {
            examId,
            imprintId
          } = req.params;
          const certificatePath = await imprintService.generateImprintCertificate(examId, imprintId, isoCode);
          return res.status(200).json(stryMutAct_9fa48("1136") ? {} : (stryCov_9fa48("1136"), {
            success: stryMutAct_9fa48("1137") ? false : (stryCov_9fa48("1137"), true),
            certificatePath
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1138")) {
          {}
        } else {
          stryCov_9fa48("1138");
          if (stryMutAct_9fa48("1140") ? false : stryMutAct_9fa48("1139") ? true : (stryCov_9fa48("1139", "1140"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1141")) {
              {}
            } else {
              stryCov_9fa48("1141");
              return res.status(error.status).json(stryMutAct_9fa48("1142") ? {} : (stryCov_9fa48("1142"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1143")) {
              {}
            } else {
              stryCov_9fa48("1143");
              return res.status(500).json(stryMutAct_9fa48("1144") ? {} : (stryCov_9fa48("1144"), {
                success: stryMutAct_9fa48("1145") ? true : (stryCov_9fa48("1145"), false),
                message: stryMutAct_9fa48("1148") ? error.message && "An error occurred while generating the certificate." : stryMutAct_9fa48("1147") ? false : stryMutAct_9fa48("1146") ? true : (stryCov_9fa48("1146", "1147", "1148"), error.message || "An error occurred while generating the certificate.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Generate a certificate for a specific imprint using the program data
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateImprintCertificateFromProgram(req, res) {
    if (stryMutAct_9fa48("1150")) {
      {}
    } else {
      stryCov_9fa48("1150");
      const isoCode = stryMutAct_9fa48("1153") ? req.lang && "fr" : stryMutAct_9fa48("1152") ? false : stryMutAct_9fa48("1151") ? true : (stryCov_9fa48("1151", "1152", "1153"), req.lang || "fr");
      try {
        if (stryMutAct_9fa48("1155")) {
          {}
        } else {
          stryCov_9fa48("1155");
          const {
            examId,
            imprintId
          } = req.params;
          const certificatePath = await imprintService.generateImprintCertificateFromProgram(examId, imprintId, isoCode);
          return res.status(200).json(stryMutAct_9fa48("1156") ? {} : (stryCov_9fa48("1156"), {
            success: stryMutAct_9fa48("1157") ? false : (stryCov_9fa48("1157"), true),
            certificatePath
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1158")) {
          {}
        } else {
          stryCov_9fa48("1158");
          if (stryMutAct_9fa48("1160") ? false : stryMutAct_9fa48("1159") ? true : (stryCov_9fa48("1159", "1160"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1161")) {
              {}
            } else {
              stryCov_9fa48("1161");
              return res.status(error.status).json(stryMutAct_9fa48("1162") ? {} : (stryCov_9fa48("1162"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1163")) {
              {}
            } else {
              stryCov_9fa48("1163");
              return res.status(500).json(stryMutAct_9fa48("1164") ? {} : (stryCov_9fa48("1164"), {
                success: stryMutAct_9fa48("1165") ? true : (stryCov_9fa48("1165"), false),
                message: stryMutAct_9fa48("1168") ? error.message && "An error occurred while generating the certificate." : stryMutAct_9fa48("1167") ? false : stryMutAct_9fa48("1166") ? true : (stryCov_9fa48("1166", "1167", "1168"), error.message || "An error occurred while generating the certificate.")
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Generate a confidence inclusive index certificate for an exam
   * @param {Request} req - Express request
   * @param {Response} res - Express response
   */
  async generateIndexCertificateFromProgram(req, res) {
    if (stryMutAct_9fa48("1170")) {
      {}
    } else {
      stryCov_9fa48("1170");
      const isoCode = stryMutAct_9fa48("1173") ? req.lang && "fr" : stryMutAct_9fa48("1172") ? false : stryMutAct_9fa48("1171") ? true : (stryCov_9fa48("1171", "1172", "1173"), req.lang || "fr");
      try {
        if (stryMutAct_9fa48("1175")) {
          {}
        } else {
          stryCov_9fa48("1175");
          const {
            examId
          } = req.params;
          const {
            programId
          } = req.body; // programId optional from the body

          const certificatePath = await imprintService.generateIndexCertificateFromProgram(examId, stryMutAct_9fa48("1178") ? programId && null : stryMutAct_9fa48("1177") ? false : stryMutAct_9fa48("1176") ? true : (stryCov_9fa48("1176", "1177", "1178"), programId || null), isoCode);
          return res.status(200).json(stryMutAct_9fa48("1179") ? {} : (stryCov_9fa48("1179"), {
            success: stryMutAct_9fa48("1180") ? false : (stryCov_9fa48("1180"), true),
            certificatePath,
            message: (stryMutAct_9fa48("1183") ? isoCode !== "fr" : stryMutAct_9fa48("1182") ? false : stryMutAct_9fa48("1181") ? true : (stryCov_9fa48("1181", "1182", "1183"), isoCode === "fr")) ? "Certificat d'indice généré avec succès" : "Index certificate generated successfully"
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("1187")) {
          {}
        } else {
          stryCov_9fa48("1187");
          if (stryMutAct_9fa48("1189") ? false : stryMutAct_9fa48("1188") ? true : (stryCov_9fa48("1188", "1189"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("1190")) {
              {}
            } else {
              stryCov_9fa48("1190");
              return res.status(error.status).json(stryMutAct_9fa48("1191") ? {} : (stryCov_9fa48("1191"), {
                code: error.code,
                message: error.getMessage(isoCode)
              }));
            }
          } else {
            if (stryMutAct_9fa48("1192")) {
              {}
            } else {
              stryCov_9fa48("1192");
              return res.status(500).json(stryMutAct_9fa48("1193") ? {} : (stryCov_9fa48("1193"), {
                success: stryMutAct_9fa48("1194") ? true : (stryCov_9fa48("1194"), false),
                message: stryMutAct_9fa48("1197") ? error.message && (isoCode === "fr" ? "Une erreur est survenue lors de la génération du certificat d'indice." : "An error occurred while generating the index certificate.") : stryMutAct_9fa48("1196") ? false : stryMutAct_9fa48("1195") ? true : (stryCov_9fa48("1195", "1196", "1197"), error.message || ((stryMutAct_9fa48("1200") ? isoCode !== "fr" : stryMutAct_9fa48("1199") ? false : stryMutAct_9fa48("1198") ? true : (stryCov_9fa48("1198", "1199", "1200"), isoCode === "fr")) ? "Une erreur est survenue lors de la génération du certificat d'indice." : "An error occurred while generating the index certificate."))
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new ImprintController();