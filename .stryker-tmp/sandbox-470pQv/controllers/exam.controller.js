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
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ImprintRepository = require("../repositories/ImprintRepository");
const ExamService = require("../services/ExamService");
const Usager = require("../models/Usager");
const Project = require("../models/Project");
const ProgramProject = require("../models/ProgramProject");
const Participant = require("../models/Participant");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const User = require("../models/User");
const Program = require("../models/Program");
class ExamController {
  async createExam(req, res) {
    if (stryMutAct_9fa48("575")) {
      {}
    } else {
      stryCov_9fa48("575");
      try {
        if (stryMutAct_9fa48("576")) {
          {}
        } else {
          stryCov_9fa48("576");
          const examData = stryMutAct_9fa48("577") ? {} : (stryCov_9fa48("577"), {
            usagerId: req.body.usagerId,
            aim: req.body.aim,
            amount: req.body.amount,
            projectId: req.body.projectId
          });
          const createdExam = await ExamService.createExam(examData);
          res.status(201).json(createdExam);
        }
      } catch (error) {
        if (stryMutAct_9fa48("578")) {
          {}
        } else {
          stryCov_9fa48("578");
          logger.error("Error in createExam controller:", error.message);
          if (stryMutAct_9fa48("581") ? false : stryMutAct_9fa48("580") ? true : (stryCov_9fa48("580", "581"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("582")) {
              {}
            } else {
              stryCov_9fa48("582");
              res.status(error.status).json(stryMutAct_9fa48("583") ? {} : (stryCov_9fa48("583"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("584")) {
              {}
            } else {
              stryCov_9fa48("584");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }

  /**
   * @route GET /:usagerId
   * @desc Get all exams for a specific person
   * @access Public
   * @param {string} personId - The ID of the person
   */

  async getExamsByUsagerId(req, res) {
    if (stryMutAct_9fa48("585")) {
      {}
    } else {
      stryCov_9fa48("585");
      try {
        if (stryMutAct_9fa48("586")) {
          {}
        } else {
          stryCov_9fa48("586");
          const usagerId = req.params.usagerId;
          const response = await ExamService.getExamByUsagerId(usagerId);
          res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("587")) {
          {}
        } else {
          stryCov_9fa48("587");
          logger.error("Error in getExamsByUsagerId controller:", error);
          if (stryMutAct_9fa48("590") ? false : stryMutAct_9fa48("589") ? true : (stryCov_9fa48("589", "590"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("591")) {
              {}
            } else {
              stryCov_9fa48("591");
              res.status(error.status).json(stryMutAct_9fa48("592") ? {} : (stryCov_9fa48("592"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("593")) {
              {}
            } else {
              stryCov_9fa48("593");
              throw new GeneralInternalServerError();
            }
          }
          res.status(400).json(stryMutAct_9fa48("594") ? {} : (stryCov_9fa48("594"), {
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * @route GET /details/:examId
   * @desc Get details of an exam by ID
   * @access Public
   * @param {string} examId - The ID of the exam
   */
  async getExamDetailsById(req, res) {
    if (stryMutAct_9fa48("595")) {
      {}
    } else {
      stryCov_9fa48("595");
      try {
        if (stryMutAct_9fa48("596")) {
          {}
        } else {
          stryCov_9fa48("596");
          const examId = req.params.examId;
          const examDetails = await ExamService.getExamById(examId);
          res.status(200).json(examDetails);
        }
      } catch (error) {
        if (stryMutAct_9fa48("597")) {
          {}
        } else {
          stryCov_9fa48("597");
          logger.error("Error in getExamDetailsById controller:", error.message);
          if (stryMutAct_9fa48("600") ? false : stryMutAct_9fa48("599") ? true : (stryCov_9fa48("599", "600"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("601")) {
              {}
            } else {
              stryCov_9fa48("601");
              res.status(error.status).json(stryMutAct_9fa48("602") ? {} : (stryCov_9fa48("602"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("603")) {
              {}
            } else {
              stryCov_9fa48("603");
              throw new GeneralInternalServerError();
            }
          }
          res.status(404).json(stryMutAct_9fa48("604") ? {} : (stryCov_9fa48("604"), {
            message: error.message
          }));
        }
      }
    }
  }

  /**
   * @route GET /all/exams
   * @desc Get all exams
   * @access Public
   */
  async getAllExams(req, res) {
    if (stryMutAct_9fa48("605")) {
      {}
    } else {
      stryCov_9fa48("605");
      try {
        if (stryMutAct_9fa48("606")) {
          {}
        } else {
          stryCov_9fa48("606");
          const allExams = await ExamService.getAllExams();
          res.status(200).json(allExams);
        }
      } catch (error) {
        if (stryMutAct_9fa48("607")) {
          {}
        } else {
          stryCov_9fa48("607");
          logger.error("Error in getAllExams controller:", error.message);
          if (stryMutAct_9fa48("610") ? false : stryMutAct_9fa48("609") ? true : (stryCov_9fa48("609", "610"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("611")) {
              {}
            } else {
              stryCov_9fa48("611");
              res.status(error.status).json(stryMutAct_9fa48("612") ? {} : (stryCov_9fa48("612"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("613")) {
              {}
            } else {
              stryCov_9fa48("613");
              throw new GeneralInternalServerError();
            }
          }
          res.status(500).json(stryMutAct_9fa48("614") ? {} : (stryCov_9fa48("614"), {
            message: "An error occurred while fetching all exams"
          }));
        }
      }
    }
  }

  /**
   * @route GET /all/:institutionId
   * @desc Get all exams related to an institution
   * @access Public
   */
  async getExamsByInstitution(req, res) {
    if (stryMutAct_9fa48("616")) {
      {}
    } else {
      stryCov_9fa48("616");
      try {
        if (stryMutAct_9fa48("617")) {
          {}
        } else {
          stryCov_9fa48("617");
          const institutionId = req.params.institutionId;
          const exams = await ExamService.getExamByInstitution(institutionId);
          res.status(200).json(exams);
        }
      } catch (error) {
        if (stryMutAct_9fa48("618")) {
          {}
        } else {
          stryCov_9fa48("618");
          logger.error("Error in getExamsByInstitution controller:", error.message);
          if (stryMutAct_9fa48("621") ? false : stryMutAct_9fa48("620") ? true : (stryCov_9fa48("620", "621"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("622")) {
              {}
            } else {
              stryCov_9fa48("622");
              res.status(error.status).json(stryMutAct_9fa48("623") ? {} : (stryCov_9fa48("623"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("624")) {
              {}
            } else {
              stryCov_9fa48("624");
              throw new GeneralInternalServerError();
            }
          }
          res.status(400).json(stryMutAct_9fa48("625") ? {} : (stryCov_9fa48("625"), {
            message: error.message
          }));
        }
      }
    }
  }
  //done
  async getExamCountByUsagerId(req, res) {
    if (stryMutAct_9fa48("626")) {
      {}
    } else {
      stryCov_9fa48("626");
      try {
        if (stryMutAct_9fa48("627")) {
          {}
        } else {
          stryCov_9fa48("627");
          const {
            usagerId
          } = req.params;
          const {
            status
          } = req.query; // 'inProgress', 'notAudited', 'audited', 'all'

          const count = await ExamService.getExamCountByUsagerId(usagerId, status);
          res.json(stryMutAct_9fa48("628") ? {} : (stryCov_9fa48("628"), {
            count
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("629")) {
          {}
        } else {
          stryCov_9fa48("629");
          if (stryMutAct_9fa48("631") ? false : stryMutAct_9fa48("630") ? true : (stryCov_9fa48("630", "631"), error instanceof UsagerNotFoundError)) {
            if (stryMutAct_9fa48("632")) {
              {}
            } else {
              stryCov_9fa48("632");
              res.status(404).json(stryMutAct_9fa48("633") ? {} : (stryCov_9fa48("633"), {
                message: error.message
              }));
            }
          } else {
            if (stryMutAct_9fa48("634")) {
              {}
            } else {
              stryCov_9fa48("634");
              res.status(500).json(stryMutAct_9fa48("635") ? {} : (stryCov_9fa48("635"), {
                message: error.message
              }));
            }
          }
        }
      }
    }
  }

  //done
  async getConfidenceIndexByUsagerAndProgram(req, res) {
    if (stryMutAct_9fa48("636")) {
      {}
    } else {
      stryCov_9fa48("636");
      try {
        if (stryMutAct_9fa48("637")) {
          {}
        } else {
          stryCov_9fa48("637");
          const {
            usagerId,
            programId
          } = req.params;
          const confidenceIndex = await ExamService.getConfidenceIndexByUsagerAndProgram(usagerId, programId);
          res.json(confidenceIndex);
        }
      } catch (error) {
        if (stryMutAct_9fa48("638")) {
          {}
        } else {
          stryCov_9fa48("638");
          res.status(500).json(stryMutAct_9fa48("639") ? {} : (stryCov_9fa48("639"), {
            message: error.message
          }));
        }
      }
    }
  }
  async getAllUsersCCIForProgram(req, res) {
    if (stryMutAct_9fa48("640")) {
      {}
    } else {
      stryCov_9fa48("640");
      try {
        if (stryMutAct_9fa48("641")) {
          {}
        } else {
          stryCov_9fa48("641");
          const {
            programId
          } = req.params;
          const results = await ExamService.getAllUsersCCIForProgram(programId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("642")) {
          {}
        } else {
          stryCov_9fa48("642");
          logger.error("Error in getAllUsersCCIForProgram controller:", error.message);
          if (stryMutAct_9fa48("645") ? false : stryMutAct_9fa48("644") ? true : (stryCov_9fa48("644", "645"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("646")) {
              {}
            } else {
              stryCov_9fa48("646");
              res.status(error.status).json(stryMutAct_9fa48("647") ? {} : (stryCov_9fa48("647"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("648")) {
              {}
            } else {
              stryCov_9fa48("648");
              res.status(500).json(stryMutAct_9fa48("649") ? {} : (stryCov_9fa48("649"), {
                message: "An error occurred while fetching CCI for all users in the program"
              }));
            }
          }
        }
      }
    }
  }
  async getAuditPercentage(req, res) {
    if (stryMutAct_9fa48("651")) {
      {}
    } else {
      stryCov_9fa48("651");
      try {
        if (stryMutAct_9fa48("652")) {
          {}
        } else {
          stryCov_9fa48("652");
          const results = await ExamService.getAuditPercentage();
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("653")) {
          {}
        } else {
          stryCov_9fa48("653");
          logger.error("Error in getAuditPercentage controller:", error.message);
          if (stryMutAct_9fa48("656") ? false : stryMutAct_9fa48("655") ? true : (stryCov_9fa48("655", "656"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("657")) {
              {}
            } else {
              stryCov_9fa48("657");
              res.status(error.status).json(stryMutAct_9fa48("658") ? {} : (stryCov_9fa48("658"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("659")) {
              {}
            } else {
              stryCov_9fa48("659");
              res.status(500).json(stryMutAct_9fa48("660") ? {} : (stryCov_9fa48("660"), {
                message: "An error occurred while fetching audit percentage"
              }));
            }
          }
        }
      }
    }
  }
  async getAuditPercentageByUsager(req, res) {
    if (stryMutAct_9fa48("662")) {
      {}
    } else {
      stryCov_9fa48("662");
      try {
        if (stryMutAct_9fa48("663")) {
          {}
        } else {
          stryCov_9fa48("663");
          const usagerId = req.params.usagerId;
          const results = await ExamService.getAuditPercentageByUsager(usagerId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("664")) {
          {}
        } else {
          stryCov_9fa48("664");
          logger.error("Error in getAuditPercentageByUsager controller:", error.message);
          if (stryMutAct_9fa48("667") ? false : stryMutAct_9fa48("666") ? true : (stryCov_9fa48("666", "667"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("668")) {
              {}
            } else {
              stryCov_9fa48("668");
              res.status(error.status).json(stryMutAct_9fa48("669") ? {} : (stryCov_9fa48("669"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("670")) {
              {}
            } else {
              stryCov_9fa48("670");
              res.status(500).json(stryMutAct_9fa48("671") ? {} : (stryCov_9fa48("671"), {
                message: "An error occurred while fetching audit percentage by usager"
              }));
            }
          }
        }
      }
    }
  }
  async getTotalExam(req, res) {
    if (stryMutAct_9fa48("673")) {
      {}
    } else {
      stryCov_9fa48("673");
      try {
        if (stryMutAct_9fa48("674")) {
          {}
        } else {
          stryCov_9fa48("674");
          const totalEvaluations = await ExamService.getTotalEvaluations();
          return res.status(200).json(stryMutAct_9fa48("675") ? {} : (stryCov_9fa48("675"), {
            totalEvaluations
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("676")) {
          {}
        } else {
          stryCov_9fa48("676");
          if (stryMutAct_9fa48("678") ? false : stryMutAct_9fa48("677") ? true : (stryCov_9fa48("677", "678"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("679")) {
              {}
            } else {
              stryCov_9fa48("679");
              res.status(error.status).json(stryMutAct_9fa48("680") ? {} : (stryCov_9fa48("680"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("681")) {
              {}
            } else {
              stryCov_9fa48("681");
              throw new GeneralInternalServerError();
            }
          }
          return res.status(500).json(stryMutAct_9fa48("682") ? {} : (stryCov_9fa48("682"), {
            message: "Error serveur",
            error: error
          }));
        }
      }
    }
  }
  async getGlobalMonthlyMinCCIForLast12Months(req, res) {
    if (stryMutAct_9fa48("684")) {
      {}
    } else {
      stryCov_9fa48("684");
      try {
        if (stryMutAct_9fa48("685")) {
          {}
        } else {
          stryCov_9fa48("685");
          const results = await ExamService.getGlobalMonthlyMinCCIForLast12Months();
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("686")) {
          {}
        } else {
          stryCov_9fa48("686");
          if (stryMutAct_9fa48("688") ? false : stryMutAct_9fa48("687") ? true : (stryCov_9fa48("687", "688"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("689")) {
              {}
            } else {
              stryCov_9fa48("689");
              res.status(error.status).json(stryMutAct_9fa48("690") ? {} : (stryCov_9fa48("690"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("691")) {
              {}
            } else {
              stryCov_9fa48("691");
              throw new GeneralInternalServerError();
            }
          }
          return res.status(500).json(stryMutAct_9fa48("692") ? {} : (stryCov_9fa48("692"), {
            message: "Error serveur",
            error: error
          }));
        }
      }
    }
  }
  async getGlobalMonthlyMaxCCIForLast12Months(req, res) {
    if (stryMutAct_9fa48("694")) {
      {}
    } else {
      stryCov_9fa48("694");
      try {
        if (stryMutAct_9fa48("695")) {
          {}
        } else {
          stryCov_9fa48("695");
          const results = await ExamService.getGlobalMonthlyMaxCCIForLast12Months();
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("696")) {
          {}
        } else {
          stryCov_9fa48("696");
          if (stryMutAct_9fa48("698") ? false : stryMutAct_9fa48("697") ? true : (stryCov_9fa48("697", "698"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("699")) {
              {}
            } else {
              stryCov_9fa48("699");
              res.status(error.status).json(stryMutAct_9fa48("700") ? {} : (stryCov_9fa48("700"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("701")) {
              {}
            } else {
              stryCov_9fa48("701");
              throw new GeneralInternalServerError();
            }
          }
          return res.status(500).json(stryMutAct_9fa48("702") ? {} : (stryCov_9fa48("702"), {
            message: "Error serveur",
            error: error
          }));
        }
      }
    }
  }
  async getGlobalMonthlyAvgCCIForLast12Months(req, res) {
    if (stryMutAct_9fa48("704")) {
      {}
    } else {
      stryCov_9fa48("704");
      try {
        if (stryMutAct_9fa48("705")) {
          {}
        } else {
          stryCov_9fa48("705");
          const results = await ExamService.getGlobalMonthlyAvgCCIForLast12Months();
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("706")) {
          {}
        } else {
          stryCov_9fa48("706");
          if (stryMutAct_9fa48("708") ? false : stryMutAct_9fa48("707") ? true : (stryCov_9fa48("707", "708"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("709")) {
              {}
            } else {
              stryCov_9fa48("709");
              res.status(error.status).json(stryMutAct_9fa48("710") ? {} : (stryCov_9fa48("710"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("711")) {
              {}
            } else {
              stryCov_9fa48("711");
              throw new GeneralInternalServerError();
            }
          }
          return res.status(500).json(stryMutAct_9fa48("712") ? {} : (stryCov_9fa48("712"), {
            message: "Error serveur",
            error: error
          }));
        }
      }
    }
  }
  async getUserMonthlyCCIForLast12Months(req, res) {
    if (stryMutAct_9fa48("714")) {
      {}
    } else {
      stryCov_9fa48("714");
      try {
        if (stryMutAct_9fa48("715")) {
          {}
        } else {
          stryCov_9fa48("715");
          const usagerId = req.params.usagerId;
          const results = await ExamService.getUserMonthlyCCIForLast12Months(usagerId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("716")) {
          {}
        } else {
          stryCov_9fa48("716");
          logger.error("Error in getUserMonthlyCCIForLast12Months controller:", error.message);
          if (stryMutAct_9fa48("719") ? false : stryMutAct_9fa48("718") ? true : (stryCov_9fa48("718", "719"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("720")) {
              {}
            } else {
              stryCov_9fa48("720");
              res.status(error.status).json(stryMutAct_9fa48("721") ? {} : (stryCov_9fa48("721"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("722")) {
              {}
            } else {
              stryCov_9fa48("722");
              res.status(500).json(stryMutAct_9fa48("723") ? {} : (stryCov_9fa48("723"), {
                message: "An error occurred while fetching user monthly CCI"
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get evolution of the confidence index (min, max, avg, user)
   * Works in two modes:
   * 1. With programId and projectId: for a specific program and project
   * 2. Without programId and projectId: global evolution across all exams
   * @param {Object} req - Express request object with usagerId and optional programId/projectId
   * @param {Object} res - Express response object
   * @returns {Object} Monthly data with min, max, avg and user-specific values
   */
  async getConfidenceIndexEvolution(req, res) {
    if (stryMutAct_9fa48("725")) {
      {}
    } else {
      stryCov_9fa48("725");
      try {
        if (stryMutAct_9fa48("726")) {
          {}
        } else {
          stryCov_9fa48("726");
          const {
            usagerId,
            programId,
            projectId
          } = req.params;
          if (stryMutAct_9fa48("729") ? false : stryMutAct_9fa48("728") ? true : stryMutAct_9fa48("727") ? usagerId : (stryCov_9fa48("727", "728", "729"), !usagerId)) {
            if (stryMutAct_9fa48("730")) {
              {}
            } else {
              stryCov_9fa48("730");
              return res.status(400).json(stryMutAct_9fa48("731") ? {} : (stryCov_9fa48("731"), {
                message: "usagerId is required"
              }));
            }
          }
          const results = await ExamService.getConfidenceIndexEvolution(stryMutAct_9fa48("735") ? programId && null : stryMutAct_9fa48("734") ? false : stryMutAct_9fa48("733") ? true : (stryCov_9fa48("733", "734", "735"), programId || null), stryMutAct_9fa48("738") ? projectId && null : stryMutAct_9fa48("737") ? false : stryMutAct_9fa48("736") ? true : (stryCov_9fa48("736", "737", "738"), projectId || null), usagerId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("739")) {
          {}
        } else {
          stryCov_9fa48("739");
          logger.error("Error in getConfidenceIndexEvolution controller:", error.message);
          if (stryMutAct_9fa48("742") ? false : stryMutAct_9fa48("741") ? true : (stryCov_9fa48("741", "742"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("743")) {
              {}
            } else {
              stryCov_9fa48("743");
              res.status(error.status).json(stryMutAct_9fa48("744") ? {} : (stryCov_9fa48("744"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("745")) {
              {}
            } else {
              stryCov_9fa48("745");
              res.status(500).json(stryMutAct_9fa48("746") ? {} : (stryCov_9fa48("746"), {
                message: "An error occurred while fetching confidence index evolution"
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get comprehensive confidence indices for a program
   * Includes individual user stats (if usagerId provided) and global stats for all users
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramConfidenceIndices(req, res) {
    if (stryMutAct_9fa48("748")) {
      {}
    } else {
      stryCov_9fa48("748");
      try {
        if (stryMutAct_9fa48("749")) {
          {}
        } else {
          stryCov_9fa48("749");
          const {
            programId,
            usagerId
          } = req.params;

          // Validate mandatory params
          if (stryMutAct_9fa48("752") ? false : stryMutAct_9fa48("751") ? true : stryMutAct_9fa48("750") ? programId : (stryCov_9fa48("750", "751", "752"), !programId)) {
            if (stryMutAct_9fa48("753")) {
              {}
            } else {
              stryCov_9fa48("753");
              return res.status(400).json(stryMutAct_9fa48("754") ? {} : (stryCov_9fa48("754"), {
                message: "programId is required"
              }));
            }
          }
          const results = await ExamService.getProgramConfidenceIndices(programId, usagerId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("756")) {
          {}
        } else {
          stryCov_9fa48("756");
          logger.error("Error in getProgramConfidenceIndices controller:", error.message);
          if (stryMutAct_9fa48("759") ? false : stryMutAct_9fa48("758") ? true : (stryCov_9fa48("758", "759"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("760")) {
              {}
            } else {
              stryCov_9fa48("760");
              res.status(error.status).json(stryMutAct_9fa48("761") ? {} : (stryCov_9fa48("761"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("762")) {
              {}
            } else {
              stryCov_9fa48("762");
              res.status(500).json(stryMutAct_9fa48("763") ? {} : (stryCov_9fa48("763"), {
                message: "An error occurred while fetching program confidence indices"
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get comprehensive confidence indices for a specific program and project
   * Includes individual user stats (if usagerId provided) and global stats
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectConfidenceIndices(req, res) {
    if (stryMutAct_9fa48("765")) {
      {}
    } else {
      stryCov_9fa48("765");
      try {
        if (stryMutAct_9fa48("766")) {
          {}
        } else {
          stryCov_9fa48("766");
          const {
            programId,
            projectId,
            usagerId
          } = req.params;

          // Validate mandatory params
          if (stryMutAct_9fa48("769") ? !programId && !projectId : stryMutAct_9fa48("768") ? false : stryMutAct_9fa48("767") ? true : (stryCov_9fa48("767", "768", "769"), (stryMutAct_9fa48("770") ? programId : (stryCov_9fa48("770"), !programId)) || (stryMutAct_9fa48("771") ? projectId : (stryCov_9fa48("771"), !projectId)))) {
            if (stryMutAct_9fa48("772")) {
              {}
            } else {
              stryCov_9fa48("772");
              return res.status(400).json(stryMutAct_9fa48("773") ? {} : (stryCov_9fa48("773"), {
                message: "programId and projectId are required"
              }));
            }
          }
          const results = await ExamService.getProgramProjectConfidenceIndices(programId, projectId, usagerId);
          res.status(200).json(results);
        }
      } catch (error) {
        if (stryMutAct_9fa48("775")) {
          {}
        } else {
          stryCov_9fa48("775");
          logger.error("Error in getProgramProjectConfidenceIndices controller:", error.message);
          if (stryMutAct_9fa48("778") ? false : stryMutAct_9fa48("777") ? true : (stryCov_9fa48("777", "778"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("779")) {
              {}
            } else {
              stryCov_9fa48("779");
              res.status(error.status).json(stryMutAct_9fa48("780") ? {} : (stryCov_9fa48("780"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("781")) {
              {}
            } else {
              stryCov_9fa48("781");
              res.status(500).json(stryMutAct_9fa48("782") ? {} : (stryCov_9fa48("782"), {
                message: "An error occurred while fetching program-project confidence indices"
              }));
            }
          }
        }
      }
    }
  }
  async getExamsWithCategories(req, res) {
    if (stryMutAct_9fa48("784")) {
      {}
    } else {
      stryCov_9fa48("784");
      try {
        if (stryMutAct_9fa48("785")) {
          {}
        } else {
          stryCov_9fa48("785");
          const {
            usagerId
          } = req.params;
          const examsWithCategories = await ExamService.getExamsWithCategories(usagerId);
          return res.status(200).json(examsWithCategories);
        }
      } catch (error) {
        if (stryMutAct_9fa48("786")) {
          {}
        } else {
          stryCov_9fa48("786");
          if (stryMutAct_9fa48("788") ? false : stryMutAct_9fa48("787") ? true : (stryCov_9fa48("787", "788"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("789")) {
              {}
            } else {
              stryCov_9fa48("789");
              return res.status(error.status).json(stryMutAct_9fa48("790") ? {} : (stryCov_9fa48("790"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          logger.error(`Error in getExamsWithCategories: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("792") ? {} : (stryCov_9fa48("792"), {
            message: "Internal server error while retrieving exams with categories"
          }));
        }
      }
    }
  }
  async getExamsProgramProjects(req, res) {
    if (stryMutAct_9fa48("794")) {
      {}
    } else {
      stryCov_9fa48("794");
      try {
        if (stryMutAct_9fa48("795")) {
          {}
        } else {
          stryCov_9fa48("795");
          const {
            usagerId
          } = req.params;
          const examsProgramProjects = await ExamService.getExamsProgramProjects(usagerId);
          return res.status(200).json(examsProgramProjects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("796")) {
          {}
        } else {
          stryCov_9fa48("796");
          if (stryMutAct_9fa48("798") ? false : stryMutAct_9fa48("797") ? true : (stryCov_9fa48("797", "798"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("799")) {
              {}
            } else {
              stryCov_9fa48("799");
              return res.status(error.status).json(stryMutAct_9fa48("800") ? {} : (stryCov_9fa48("800"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          logger.error(`Error in getExamsProgramProjects: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("802") ? {} : (stryCov_9fa48("802"), {
            message: "Internal server error while retrieving exams program projects"
          }));
        }
      }
    }
  }

  /**
   * Get project statistics for a specific user and global statistics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} User and global project statistics
   */
  async getProjectStatistics(req, res) {
    if (stryMutAct_9fa48("804")) {
      {}
    } else {
      stryCov_9fa48("804");
      try {
        if (stryMutAct_9fa48("805")) {
          {}
        } else {
          stryCov_9fa48("805");
          const usagerId = req.params.usagerId;
          const statistics = await ExamService.getProjectStatistics(usagerId);
          res.status(200).json(statistics);
        }
      } catch (error) {
        if (stryMutAct_9fa48("806")) {
          {}
        } else {
          stryCov_9fa48("806");
          logger.error("Error in getProjectStatistics controller:", error.message);
          if (stryMutAct_9fa48("809") ? false : stryMutAct_9fa48("808") ? true : (stryCov_9fa48("808", "809"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("810")) {
              {}
            } else {
              stryCov_9fa48("810");
              res.status(error.status).json(stryMutAct_9fa48("811") ? {} : (stryCov_9fa48("811"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("812")) {
              {}
            } else {
              stryCov_9fa48("812");
              res.status(500).json(stryMutAct_9fa48("813") ? {} : (stryCov_9fa48("813"), {
                message: "An error occurred while fetching project statistics"
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get programs that user has applied to with their statuses
   *
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} List of programs the user has applied to with statuses
   */
  async getUserAppliedPrograms(req, res) {
    if (stryMutAct_9fa48("815")) {
      {}
    } else {
      stryCov_9fa48("815");
      try {
        if (stryMutAct_9fa48("816")) {
          {}
        } else {
          stryCov_9fa48("816");
          const {
            usagerId
          } = req.params;
          const candidatureService = require("../services/CandidatureService");
          const result = await candidatureService.getUserAppliedPrograms(usagerId);
          return res.status(200).json(stryMutAct_9fa48("817") ? {} : (stryCov_9fa48("817"), {
            success: stryMutAct_9fa48("818") ? false : (stryCov_9fa48("818"), true),
            count: result.count,
            data: result.data
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("819")) {
          {}
        } else {
          stryCov_9fa48("819");
          logger.error(`Error fetching user applied programs: ${error.message}`, stryMutAct_9fa48("821") ? {} : (stryCov_9fa48("821"), {
            error
          }));
          if (stryMutAct_9fa48("823") ? false : stryMutAct_9fa48("822") ? true : (stryCov_9fa48("822", "823"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("824")) {
              {}
            } else {
              stryCov_9fa48("824");
              return res.status(error.status).json(stryMutAct_9fa48("825") ? {} : (stryCov_9fa48("825"), {
                success: stryMutAct_9fa48("826") ? true : (stryCov_9fa48("826"), false),
                code: error.code,
                message: error.getMessage()
              }));
            }
          }
          return res.status(500).json(stryMutAct_9fa48("827") ? {} : (stryCov_9fa48("827"), {
            success: stryMutAct_9fa48("828") ? true : (stryCov_9fa48("828"), false),
            message: "Failed to fetch user applied programs",
            error: error.message
          }));
        }
      }
    }
  }
}
module.exports = new ExamController();