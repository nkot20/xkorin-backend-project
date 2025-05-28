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
const examRepository = require("../repositories/ExamRepository");
const mongoose = require("mongoose");
const companyRepository = require("../repositories/CompanyRepository");
const programService = require("../services/ProgramService");
const institutionService = require("../services/InstitutionService");
const UsagerRepository = require("../repositories/UsagerRepository");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const logger = require("../logger");
const ExamCreationFailedError = require("../exceptions/exam/ExamCreationFailedError");
const ExamNotFoundError = require("../exceptions/exam/ExamNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const CompanyNotFoundError = require("../exceptions/Company/CompanyNotFoundError");
const ExamProfileNotFoundError = require("../exceptions/exam/ExamProfileNotFoundError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const CiiCalculationError = require("../exceptions/imprints/CiiCalculationError");
const imprint = require("../models/Imprint");
const PrecomputedImprintRepository = require("../repositories/PrecomputedImprintRepository");
const {
  getCache,
  setCache
} = require("../common/cache");
const ImprintCalculationFailedError = require("../exceptions/imprints/ImprintCalculationFailedError");
const variable = require("../models/Variable");
const ExamRepository = require("../repositories/ExamRepository");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const {
  ExamStatus
} = require("../models/Exam");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const participantService = require("./ParticipantService");
const MaxEvaluationsReachedError = require("../exceptions/exam/MaxEvaluationsReachedError");
const CustomError = require("../exceptions/CustomError");
const imprintService = require("./ImprintService");
const programProjectService = require("./ProgramProjectService");
const ProjectService = require("./ProjectService");
const projectService = require("../services/ProjectService");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const Exam = require("../models/Exam");
class ExamService {
  async createExam(payload) {
    if (stryMutAct_9fa48("6219")) {
      {}
    } else {
      stryCov_9fa48("6219");
      try {
        if (stryMutAct_9fa48("6220")) {
          {}
        } else {
          stryCov_9fa48("6220");
          // Check if the user can take an exam for this project
          if (stryMutAct_9fa48("6223") ? payload.usagerId || payload.projectId : stryMutAct_9fa48("6222") ? false : stryMutAct_9fa48("6221") ? true : (stryCov_9fa48("6221", "6222", "6223"), payload.usagerId && payload.projectId)) {
            if (stryMutAct_9fa48("6224")) {
              {}
            } else {
              stryCov_9fa48("6224");
              try {
                if (stryMutAct_9fa48("6225")) {
                  {}
                } else {
                  stryCov_9fa48("6225");
                  // This method throws an exception if the user cannot take the exam
                  await participantService.canUserTakeExam(payload.usagerId, payload.projectId);

                  // If we reach this point, it means the user can take the exam
                  logger.info(`User ${payload.usagerId} can take exam for project ${payload.projectId}`);
                }
              } catch (verificationError) {
                if (stryMutAct_9fa48("6227")) {
                  {}
                } else {
                  stryCov_9fa48("6227");
                  // Let specific errors bubble up (they will be handled by the controller)
                  throw verificationError;
                }
              }
            }
          }
          if (stryMutAct_9fa48("6230") ? false : stryMutAct_9fa48("6229") ? true : stryMutAct_9fa48("6228") ? payload.status : (stryCov_9fa48("6228", "6229", "6230"), !payload.status)) {
            if (stryMutAct_9fa48("6231")) {
              {}
            } else {
              stryCov_9fa48("6231");
              payload.status = ExamStatus.TODO;
            }
          }
          const exam = await examRepository.create(payload);
          return exam;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6232")) {
          {}
        } else {
          stryCov_9fa48("6232");
          // If it's a custom error, propagate it
          if (stryMutAct_9fa48("6234") ? false : stryMutAct_9fa48("6233") ? true : (stryCov_9fa48("6233", "6234"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("6235")) {
              {}
            } else {
              stryCov_9fa48("6235");
              throw error;
            }
          }

          // Otherwise, throw a generic error
          logger.error(`Error creating exam: ${error.message}`);
          throw new ExamCreationFailedError();
        }
      }
    }
  }
  async getExamById(id) {
    if (stryMutAct_9fa48("6237")) {
      {}
    } else {
      stryCov_9fa48("6237");
      try {
        if (stryMutAct_9fa48("6238")) {
          {}
        } else {
          stryCov_9fa48("6238");
          const exam = await examRepository.findById(id);
          if (stryMutAct_9fa48("6241") ? false : stryMutAct_9fa48("6240") ? true : stryMutAct_9fa48("6239") ? exam : (stryCov_9fa48("6239", "6240", "6241"), !exam)) throw new ExamNotFoundError();
          const usager = await UsagerRepository.getUsagerById(exam.usagerId);
          if (stryMutAct_9fa48("6244") ? false : stryMutAct_9fa48("6243") ? true : stryMutAct_9fa48("6242") ? usager : (stryCov_9fa48("6242", "6243", "6244"), !usager)) throw new UsagerNotFoundError();
          const usagerCompany = await UsagerCompanyRepository.getByUsagerId(usager._id);
          const company = await companyRepository.getCompany(usagerCompany.company);
          if (stryMutAct_9fa48("6247") ? false : stryMutAct_9fa48("6246") ? true : stryMutAct_9fa48("6245") ? company : (stryCov_9fa48("6245", "6246", "6247"), !company)) throw new CompanyNotFoundError();
          return stryMutAct_9fa48("6248") ? {} : (stryCov_9fa48("6248"), {
            exam,
            usager,
            company
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6249")) {
          {}
        } else {
          stryCov_9fa48("6249");
          logger.error(`Error in getExamById: ${error.message}`);
          throw error; // Let the custom error bubble up
        }
      }
    }
  }
  async getUsagerProfileByExamId(examId) {
    if (stryMutAct_9fa48("6251")) {
      {}
    } else {
      stryCov_9fa48("6251");
      try {
        if (stryMutAct_9fa48("6252")) {
          {}
        } else {
          stryCov_9fa48("6252");
          const result = await examRepository.aggregateUsagerProfile(examId);

          // If no result, throw ExamProfileNotFoundError
          if (stryMutAct_9fa48("6255") ? !result && result.length === 0 : stryMutAct_9fa48("6254") ? false : stryMutAct_9fa48("6253") ? true : (stryCov_9fa48("6253", "6254", "6255"), (stryMutAct_9fa48("6256") ? result : (stryCov_9fa48("6256"), !result)) || (stryMutAct_9fa48("6258") ? result.length !== 0 : stryMutAct_9fa48("6257") ? false : (stryCov_9fa48("6257", "6258"), result.length === 0)))) {
            if (stryMutAct_9fa48("6259")) {
              {}
            } else {
              stryCov_9fa48("6259");
              throw new ExamProfileNotFoundError();
            }
          }
          return result[0].usagerProfile.profil_id;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6260")) {
          {}
        } else {
          stryCov_9fa48("6260");
          logger.error(`Error in getUsagerProfileByExamId: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getExamsByUsagerAndInstitution(usagerId, institutionId) {
    if (stryMutAct_9fa48("6262")) {
      {}
    } else {
      stryCov_9fa48("6262");
      try {
        if (stryMutAct_9fa48("6263")) {
          {}
        } else {
          stryCov_9fa48("6263");
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          const programIds = programs.map(stryMutAct_9fa48("6264") ? () => undefined : (stryCov_9fa48("6264"), program => program._id));
          return await examRepository.findByUsagerIdAndProgramIds(usagerId, programIds);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6265")) {
          {}
        } else {
          stryCov_9fa48("6265");
          logger.error(`Error in getExamsByUsagerAndInstitution: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getLatestExamByUsagerAndInstitution(usagerId, institutionId) {
    if (stryMutAct_9fa48("6267")) {
      {}
    } else {
      stryCov_9fa48("6267");
      try {
        if (stryMutAct_9fa48("6268")) {
          {}
        } else {
          stryCov_9fa48("6268");
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          const programIds = programs.map(stryMutAct_9fa48("6269") ? () => undefined : (stryCov_9fa48("6269"), program => program._id));
          return await examRepository.findOneByUsagerIdAndProgramIds(usagerId, programIds);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6270")) {
          {}
        } else {
          stryCov_9fa48("6270");
          logger.error(`Error in getLatestExamByUsagerAndInstitution: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getExamByInstitution(institutionId) {
    if (stryMutAct_9fa48("6272")) {
      {}
    } else {
      stryCov_9fa48("6272");
      try {
        if (stryMutAct_9fa48("6273")) {
          {}
        } else {
          stryCov_9fa48("6273");
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          const programIds = programs.map(stryMutAct_9fa48("6274") ? () => undefined : (stryCov_9fa48("6274"), program => program._id));
          return await examRepository.findAllProgramIds(programIds);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6275")) {
          {}
        } else {
          stryCov_9fa48("6275");
          logger.error(`Error in getExamByInstitution: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getLatestExam(usagerId) {
    if (stryMutAct_9fa48("6277")) {
      {}
    } else {
      stryCov_9fa48("6277");
      try {
        if (stryMutAct_9fa48("6278")) {
          {}
        } else {
          stryCov_9fa48("6278");
          return await examRepository.findLatestExam(usagerId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6279")) {
          {}
        } else {
          stryCov_9fa48("6279");
          logger.error(`Error in getLatestExam: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getAllExams() {
    if (stryMutAct_9fa48("6281")) {
      {}
    } else {
      stryCov_9fa48("6281");
      try {
        if (stryMutAct_9fa48("6282")) {
          {}
        } else {
          stryCov_9fa48("6282");
          return await examRepository.findAll();
        }
      } catch (error) {
        if (stryMutAct_9fa48("6283")) {
          {}
        } else {
          stryCov_9fa48("6283");
          logger.error(`Error in getAllExams: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getInstitutionByExamId(examId) {
    if (stryMutAct_9fa48("6285")) {
      {}
    } else {
      stryCov_9fa48("6285");
      try {
        if (stryMutAct_9fa48("6286")) {
          {}
        } else {
          stryCov_9fa48("6286");
          const result = await examRepository.aggregateInstitution(examId);
          if (stryMutAct_9fa48("6289") ? !result && result.length === 0 : stryMutAct_9fa48("6288") ? false : stryMutAct_9fa48("6287") ? true : (stryCov_9fa48("6287", "6288", "6289"), (stryMutAct_9fa48("6290") ? result : (stryCov_9fa48("6290"), !result)) || (stryMutAct_9fa48("6292") ? result.length !== 0 : stryMutAct_9fa48("6291") ? false : (stryCov_9fa48("6291", "6292"), result.length === 0)))) {
            if (stryMutAct_9fa48("6293")) {
              {}
            } else {
              stryCov_9fa48("6293");
              throw new InstitutionNotFoundError();
            }
          }
          return result[0].institution;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6294")) {
          {}
        } else {
          stryCov_9fa48("6294");
          logger.error(`Error in getInstitutionByExamId: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getExamByUsagerId(usagerId) {
    if (stryMutAct_9fa48("6296")) {
      {}
    } else {
      stryCov_9fa48("6296");
      try {
        if (stryMutAct_9fa48("6297")) {
          {}
        } else {
          stryCov_9fa48("6297");
          // Check if the usager exists
          const usager = await UsagerRepository.getUsagerById(usagerId);
          if (stryMutAct_9fa48("6300") ? false : stryMutAct_9fa48("6299") ? true : stryMutAct_9fa48("6298") ? usager : (stryCov_9fa48("6298", "6299", "6300"), !usager)) {
            if (stryMutAct_9fa48("6301")) {
              {}
            } else {
              stryCov_9fa48("6301");
              throw new UsagerNotFoundError();
            }
          }

          // Fetch exams by usager ID
          const exams = await examRepository.findByUsagerId(usagerId);

          // For each exam, fetch project details
          return await Promise.all(exams.map(async exam => {
            if (stryMutAct_9fa48("6302")) {
              {}
            } else {
              stryCov_9fa48("6302");
              const project = await projectService.getById(exam.projectId);
              if (stryMutAct_9fa48("6305") ? false : stryMutAct_9fa48("6304") ? true : stryMutAct_9fa48("6303") ? project : (stryCov_9fa48("6303", "6304", "6305"), !project)) throw new ProjectNotFoundError();
              return stryMutAct_9fa48("6306") ? {} : (stryCov_9fa48("6306"), {
                exam,
                project
              });
            }
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("6307")) {
          {}
        } else {
          stryCov_9fa48("6307");
          logger.error(`Error in getExamByUsagerId: ${error}`);
          throw error;
        }
      }
    }
  }
  async getExamCountByUsagerId(usagerId, status = "all") {
    if (stryMutAct_9fa48("6310")) {
      {}
    } else {
      stryCov_9fa48("6310");
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (stryMutAct_9fa48("6313") ? false : stryMutAct_9fa48("6312") ? true : stryMutAct_9fa48("6311") ? usager : (stryCov_9fa48("6311", "6312", "6313"), !usager)) {
        if (stryMutAct_9fa48("6314")) {
          {}
        } else {
          stryCov_9fa48("6314");
          throw new UsagerNotFoundError();
        }
      }
      let query = stryMutAct_9fa48("6315") ? {} : (stryCov_9fa48("6315"), {
        usagerId
      });
      switch (status) {
        case "inProgress":
          if (stryMutAct_9fa48("6316")) {} else {
            stryCov_9fa48("6316");
            query.audited = stryMutAct_9fa48("6318") ? true : (stryCov_9fa48("6318"), false);
            break;
          }
        case "notAudited":
          if (stryMutAct_9fa48("6319")) {} else {
            stryCov_9fa48("6319");
            query.audited = stryMutAct_9fa48("6321") ? true : (stryCov_9fa48("6321"), false);
            break;
          }
        case "audited":
          if (stryMutAct_9fa48("6322")) {} else {
            stryCov_9fa48("6322");
            query.audited = stryMutAct_9fa48("6324") ? false : (stryCov_9fa48("6324"), true);
            break;
          }
        case "all":
        default:
          if (stryMutAct_9fa48("6326")) {} else {
            stryCov_9fa48("6326");
            break;
          }
      }
      const count = await examRepository.count(query);
      return count;
    }
  }
  async getConfidenceIndexByUsagerAndProject(usagerId, projectId) {
    if (stryMutAct_9fa48("6327")) {
      {}
    } else {
      stryCov_9fa48("6327");
      try {
        if (stryMutAct_9fa48("6328")) {
          {}
        } else {
          stryCov_9fa48("6328");
          // 1. Get the exam associated with the user and project
          const exams = await Exam.find(stryMutAct_9fa48("6329") ? {} : (stryCov_9fa48("6329"), {
            usagerId,
            projectId
          }));
          if (stryMutAct_9fa48("6332") ? false : stryMutAct_9fa48("6331") ? true : stryMutAct_9fa48("6330") ? exams : (stryCov_9fa48("6330", "6331", "6332"), !exams)) {
            if (stryMutAct_9fa48("6333")) {
              {}
            } else {
              stryCov_9fa48("6333");
              throw new Error("Exam not found for the given usager and project");
            }
          }
          let totalCci = 0;
          for (const exam of exams) {
            if (stryMutAct_9fa48("6335")) {
              {}
            } else {
              stryCov_9fa48("6335");
              const result = await this.getConfidenceIndexNoCategory(exam._id);
              // result.confidenceIndex contient la somme de tous les imprintScores
              stryMutAct_9fa48("6336") ? totalCci -= result : (stryCov_9fa48("6336"), totalCci += result);
            }
          }
          const averageCci = stryMutAct_9fa48("6337") ? totalCci * exams.length : (stryCov_9fa48("6337"), totalCci / exams.length);
          return stryMutAct_9fa48("6338") ? {} : (stryCov_9fa48("6338"), {
            totalCci,
            averageCci,
            examsCount: exams.length
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6339")) {
          {}
        } else {
          stryCov_9fa48("6339");
          logger.error("Error in getConfidenceIndexByUsagerAndProject", error);
          throw new CiiCalculationError();
        }
      }
    }
  }
  async getAllUsersCCIForProject(projectId) {
    if (stryMutAct_9fa48("6341")) {
      {}
    } else {
      stryCov_9fa48("6341");
      try {
        if (stryMutAct_9fa48("6342")) {
          {}
        } else {
          stryCov_9fa48("6342");
          // get all the exams for the project
          const exams = await Exam.find(stryMutAct_9fa48("6343") ? {} : (stryCov_9fa48("6343"), {
            projectId
          }));
          if (stryMutAct_9fa48("6346") ? !exams && exams.length === 0 : stryMutAct_9fa48("6345") ? false : stryMutAct_9fa48("6344") ? true : (stryCov_9fa48("6344", "6345", "6346"), (stryMutAct_9fa48("6347") ? exams : (stryCov_9fa48("6347"), !exams)) || (stryMutAct_9fa48("6349") ? exams.length !== 0 : stryMutAct_9fa48("6348") ? false : (stryCov_9fa48("6348", "6349"), exams.length === 0)))) {
            if (stryMutAct_9fa48("6350")) {
              {}
            } else {
              stryCov_9fa48("6350");
              return 0; // no exam -> average CCI = 0
            }
          }

          // group the exams by usagerId
          const examsByUser = new Map();
          for (const exam of exams) {
            if (stryMutAct_9fa48("6351")) {
              {}
            } else {
              stryCov_9fa48("6351");
              const uid = String(exam.usagerId);
              if (stryMutAct_9fa48("6354") ? false : stryMutAct_9fa48("6353") ? true : stryMutAct_9fa48("6352") ? examsByUser.has(uid) : (stryCov_9fa48("6352", "6353", "6354"), !examsByUser.has(uid))) {
                if (stryMutAct_9fa48("6355")) {
                  {}
                } else {
                  stryCov_9fa48("6355");
                  examsByUser.set(uid, stryMutAct_9fa48("6356") ? ["Stryker was here"] : (stryCov_9fa48("6356"), []));
                }
              }
              examsByUser.get(uid).push(exam._id);
            }
          }

          // calculate the total CCI for each user
          let totalCciAllUsers = 0;
          let userCount = 0;
          for (const [uid, examIds] of examsByUser.entries()) {
            if (stryMutAct_9fa48("6357")) {
              {}
            } else {
              stryCov_9fa48("6357");
              let totalCciUser = 0;
              for (const examId of examIds) {
                if (stryMutAct_9fa48("6358")) {
                  {}
                } else {
                  stryCov_9fa48("6358");
                  const result = await this.getConfidenceIndexNoCategory(examId);
                  stryMutAct_9fa48("6359") ? totalCciUser -= result : (stryCov_9fa48("6359"), totalCciUser += result);
                }
              }
              stryMutAct_9fa48("6360") ? totalCciAllUsers -= totalCciUser : (stryCov_9fa48("6360"), totalCciAllUsers += totalCciUser);
              stryMutAct_9fa48("6361") ? userCount-- : (stryCov_9fa48("6361"), userCount++);
            }
          }

          // calculate the average CCI for all users
          const averageCciAllUsers = stryMutAct_9fa48("6362") ? totalCciAllUsers * userCount : (stryCov_9fa48("6362"), totalCciAllUsers / userCount);
          return averageCciAllUsers;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6363")) {
          {}
        } else {
          stryCov_9fa48("6363");
          logger.error("Error in getAllUsersCCIForProject", error);
          throw new CiiCalculationError();
        }
      }
    }
  }
  async getTotalEvaluations() {
    if (stryMutAct_9fa48("6365")) {
      {}
    } else {
      stryCov_9fa48("6365");
      try {
        if (stryMutAct_9fa48("6366")) {
          {}
        } else {
          stryCov_9fa48("6366");
          return await ExamRepository.getTotalExam();
        }
      } catch (error) {
        if (stryMutAct_9fa48("6367")) {
          {}
        } else {
          stryCov_9fa48("6367");
          logger.error("Error in ExamService.getTotalEvaluations:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAuditPercentage() {
    if (stryMutAct_9fa48("6369")) {
      {}
    } else {
      stryCov_9fa48("6369");
      try {
        if (stryMutAct_9fa48("6370")) {
          {}
        } else {
          stryCov_9fa48("6370");
          const {
            totalExams,
            auditedExams,
            nonAuditedExams
          } = await ExamRepository.getAuditStatistics();
          if (stryMutAct_9fa48("6373") ? totalExams !== 0 : stryMutAct_9fa48("6372") ? false : stryMutAct_9fa48("6371") ? true : (stryCov_9fa48("6371", "6372", "6373"), totalExams === 0)) {
            if (stryMutAct_9fa48("6374")) {
              {}
            } else {
              stryCov_9fa48("6374");
              return stryMutAct_9fa48("6375") ? {} : (stryCov_9fa48("6375"), {
                totalExams: 0,
                auditedPercentage: 0,
                nonAuditedPercentage: 0
              });
            }
          }
          const auditedPercentage = (stryMutAct_9fa48("6376") ? auditedExams / totalExams / 100 : (stryCov_9fa48("6376"), (stryMutAct_9fa48("6377") ? auditedExams * totalExams : (stryCov_9fa48("6377"), auditedExams / totalExams)) * 100)).toFixed(2);
          const nonAuditedPercentage = (stryMutAct_9fa48("6378") ? nonAuditedExams / totalExams / 100 : (stryCov_9fa48("6378"), (stryMutAct_9fa48("6379") ? nonAuditedExams * totalExams : (stryCov_9fa48("6379"), nonAuditedExams / totalExams)) * 100)).toFixed(2);
          return stryMutAct_9fa48("6380") ? {} : (stryCov_9fa48("6380"), {
            totalExams,
            auditedPercentage: parseFloat(auditedPercentage),
            nonAuditedPercentage: parseFloat(nonAuditedPercentage)
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6381")) {
          {}
        } else {
          stryCov_9fa48("6381");
          logger.error("Error in getAuditPercentage:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getUserMonthlyCCIForLast12Months(usagerId) {
    if (stryMutAct_9fa48("6383")) {
      {}
    } else {
      stryCov_9fa48("6383");
      try {
        if (stryMutAct_9fa48("6384")) {
          {}
        } else {
          stryCov_9fa48("6384");
          const today = new Date();
          const monthsData = stryMutAct_9fa48("6385") ? ["Stryker was here"] : (stryCov_9fa48("6385"), []);

          // For each month of the last 12 months
          for (let i = 0; stryMutAct_9fa48("6388") ? i >= 12 : stryMutAct_9fa48("6387") ? i <= 12 : stryMutAct_9fa48("6386") ? false : (stryCov_9fa48("6386", "6387", "6388"), i < 12); stryMutAct_9fa48("6389") ? i-- : (stryCov_9fa48("6389"), i++)) {
            if (stryMutAct_9fa48("6390")) {
              {}
            } else {
              stryCov_9fa48("6390");
              const startDate = new Date(today);
              stryMutAct_9fa48("6391") ? startDate.setFullYear(today.getMonth() - i) : (stryCov_9fa48("6391"), startDate.setMonth(stryMutAct_9fa48("6392") ? today.getMonth() + i : (stryCov_9fa48("6392"), today.getMonth() - i)));
              stryMutAct_9fa48("6393") ? startDate.setTime(1) : (stryCov_9fa48("6393"), startDate.setDate(1));
              stryMutAct_9fa48("6394") ? startDate.setMinutes(0, 0, 0, 0) : (stryCov_9fa48("6394"), startDate.setHours(0, 0, 0, 0));
              const endDate = new Date(startDate);
              stryMutAct_9fa48("6395") ? endDate.setFullYear(startDate.getMonth() + 1) : (stryCov_9fa48("6395"), endDate.setMonth(stryMutAct_9fa48("6396") ? startDate.getMonth() - 1 : (stryCov_9fa48("6396"), startDate.getMonth() + 1)));
              stryMutAct_9fa48("6397") ? endDate.setTime(0) : (stryCov_9fa48("6397"), endDate.setDate(0));
              stryMutAct_9fa48("6398") ? endDate.setMinutes(23, 59, 59, 999) : (stryCov_9fa48("6398"), endDate.setHours(23, 59, 59, 999));

              // Get exams for this user during this month
              const exams = await examRepository.getExamsForUserInPeriod(usagerId, startDate, endDate);

              // Calculate average CCI if exams exist
              let averageCCI = 0;
              if (stryMutAct_9fa48("6402") ? exams.length <= 0 : stryMutAct_9fa48("6401") ? exams.length >= 0 : stryMutAct_9fa48("6400") ? false : stryMutAct_9fa48("6399") ? true : (stryCov_9fa48("6399", "6400", "6401", "6402"), exams.length > 0)) {
                if (stryMutAct_9fa48("6403")) {
                  {}
                } else {
                  stryCov_9fa48("6403");
                  const totalCCI = exams.reduce((sum, exam) => {
                    if (stryMutAct_9fa48("6404")) {
                      {}
                    } else {
                      stryCov_9fa48("6404");
                      // Here we assume you have a CCI field in your exam model
                      return stryMutAct_9fa48("6405") ? sum - (exam.cci || 0) : (stryCov_9fa48("6405"), sum + (stryMutAct_9fa48("6408") ? exam.cci && 0 : stryMutAct_9fa48("6407") ? false : stryMutAct_9fa48("6406") ? true : (stryCov_9fa48("6406", "6407", "6408"), exam.cci || 0)));
                    }
                  }, 0);
                  averageCCI = stryMutAct_9fa48("6409") ? totalCCI * exams.length : (stryCov_9fa48("6409"), totalCCI / exams.length);
                }
              }

              // Format month name (e.g. "JAN", "FEB", etc.)
              const monthName = stryMutAct_9fa48("6410") ? startDate.toLocaleString("en-US", {
                month: "short"
              }).toLowerCase() : (stryCov_9fa48("6410"), startDate.toLocaleString("en-US", stryMutAct_9fa48("6412") ? {} : (stryCov_9fa48("6412"), {
                month: "short"
              })).toUpperCase());
              monthsData.unshift(stryMutAct_9fa48("6414") ? {} : (stryCov_9fa48("6414"), {
                month: monthName,
                value: Math.round(averageCCI)
              }));
            }
          }
          return monthsData;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6415")) {
          {}
        } else {
          stryCov_9fa48("6415");
          logger.error(`Error in getUserMonthlyCCIForLast12Months: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getGlobalMonthlyMinCCIForLast12Months() {
    if (stryMutAct_9fa48("6417")) {
      {}
    } else {
      stryCov_9fa48("6417");
      const dateFrom = this.getDate12MonthsAgo();
      const dateTo = new Date();

      // 1. Get all the exams for all users in the period
      const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
      if (stryMutAct_9fa48("6420") ? !exams && exams.length === 0 : stryMutAct_9fa48("6419") ? false : stryMutAct_9fa48("6418") ? true : (stryCov_9fa48("6418", "6419", "6420"), (stryMutAct_9fa48("6421") ? exams : (stryCov_9fa48("6421"), !exams)) || (stryMutAct_9fa48("6423") ? exams.length !== 0 : stryMutAct_9fa48("6422") ? false : (stryCov_9fa48("6422", "6423"), exams.length === 0)))) {
        if (stryMutAct_9fa48("6424")) {
          {}
        } else {
          stryCov_9fa48("6424");
          return stryMutAct_9fa48("6425") ? ["Stryker was here"] : (stryCov_9fa48("6425"), []); // No exam -> return an empty array
        }
      }

      // 2. Calculate the CCI of each exam in parallel, then group by month
      const cciPromises = exams.map(stryMutAct_9fa48("6426") ? () => undefined : (stryCov_9fa48("6426"), exam => this.getConfidenceIndexNoCategory(exam._id)));
      const cciResults = await Promise.all(cciPromises);

      // grouped = { "2024-03": [cci1, cci2, ...], "2024-04": [...], ... }
      const grouped = {};
      exams.forEach((exam, index) => {
        if (stryMutAct_9fa48("6427")) {
          {}
        } else {
          stryCov_9fa48("6427");
          const monthKey = this.getMonthKey(exam.createdAt);
          if (stryMutAct_9fa48("6430") ? false : stryMutAct_9fa48("6429") ? true : stryMutAct_9fa48("6428") ? grouped[monthKey] : (stryCov_9fa48("6428", "6429", "6430"), !grouped[monthKey])) {
            if (stryMutAct_9fa48("6431")) {
              {}
            } else {
              stryCov_9fa48("6431");
              grouped[monthKey] = stryMutAct_9fa48("6432") ? ["Stryker was here"] : (stryCov_9fa48("6432"), []);
            }
          }
          grouped[monthKey].push(cciResults[index]);
        }
      });

      // 3. For each month, find the min
      const result = Object.entries(grouped).map(([month, cciValues]) => {
        if (stryMutAct_9fa48("6433")) {
          {}
        } else {
          stryCov_9fa48("6433");
          const min = stryMutAct_9fa48("6434") ? Math.max(...cciValues) : (stryCov_9fa48("6434"), Math.min(...cciValues));
          return stryMutAct_9fa48("6435") ? {} : (stryCov_9fa48("6435"), {
            month,
            minCci: min,
            count: cciValues.length
          });
        }
      });

      // 4. Sort by chronological order
      stryMutAct_9fa48("6436") ? result : (stryCov_9fa48("6436"), result.sort(stryMutAct_9fa48("6437") ? () => undefined : (stryCov_9fa48("6437"), (a, b) => a.month.localeCompare(b.month))));
      return result;
    }
  }
  async getGlobalMonthlyMaxCCIForLast12Months() {
    if (stryMutAct_9fa48("6438")) {
      {}
    } else {
      stryCov_9fa48("6438");
      const dateFrom = this.getDate12MonthsAgo();
      const dateTo = new Date();

      // 1. Get all the exams for all users in the period
      const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
      if (stryMutAct_9fa48("6441") ? !exams && exams.length === 0 : stryMutAct_9fa48("6440") ? false : stryMutAct_9fa48("6439") ? true : (stryCov_9fa48("6439", "6440", "6441"), (stryMutAct_9fa48("6442") ? exams : (stryCov_9fa48("6442"), !exams)) || (stryMutAct_9fa48("6444") ? exams.length !== 0 : stryMutAct_9fa48("6443") ? false : (stryCov_9fa48("6443", "6444"), exams.length === 0)))) {
        if (stryMutAct_9fa48("6445")) {
          {}
        } else {
          stryCov_9fa48("6445");
          return stryMutAct_9fa48("6446") ? ["Stryker was here"] : (stryCov_9fa48("6446"), []); // No exam -> return an empty array
        }
      }

      // 2. Calculate the CCI for each exam and group by month
      const cciPromises = exams.map(stryMutAct_9fa48("6447") ? () => undefined : (stryCov_9fa48("6447"), exam => this.getConfidenceIndexNoCategory(exam._id)));
      const cciResults = await Promise.all(cciPromises);
      const grouped = {};
      exams.forEach((exam, index) => {
        if (stryMutAct_9fa48("6448")) {
          {}
        } else {
          stryCov_9fa48("6448");
          const monthKey = this.getMonthKey(exam.createdAt);
          if (stryMutAct_9fa48("6451") ? false : stryMutAct_9fa48("6450") ? true : stryMutAct_9fa48("6449") ? grouped[monthKey] : (stryCov_9fa48("6449", "6450", "6451"), !grouped[monthKey])) {
            if (stryMutAct_9fa48("6452")) {
              {}
            } else {
              stryCov_9fa48("6452");
              grouped[monthKey] = stryMutAct_9fa48("6453") ? ["Stryker was here"] : (stryCov_9fa48("6453"), []);
            }
          }
          grouped[monthKey].push(cciResults[index]);
        }
      });

      // 3. For each month, find the max
      const result = Object.entries(grouped).map(([month, cciValues]) => {
        if (stryMutAct_9fa48("6454")) {
          {}
        } else {
          stryCov_9fa48("6454");
          const max = stryMutAct_9fa48("6455") ? Math.min(...cciValues) : (stryCov_9fa48("6455"), Math.max(...cciValues));
          return stryMutAct_9fa48("6456") ? {} : (stryCov_9fa48("6456"), {
            month,
            maxCci: max,
            count: cciValues.length
          });
        }
      });

      // 4. Sort by chronological order
      stryMutAct_9fa48("6457") ? result : (stryCov_9fa48("6457"), result.sort(stryMutAct_9fa48("6458") ? () => undefined : (stryCov_9fa48("6458"), (a, b) => a.month.localeCompare(b.month))));
      return result;
    }
  }
  async getGlobalMonthlyAvgCCIForLast12Months() {
    if (stryMutAct_9fa48("6459")) {
      {}
    } else {
      stryCov_9fa48("6459");
      const dateFrom = this.getDate12MonthsAgo();
      const dateTo = new Date();

      // 1. Get all the exams (all users) in the period
      const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
      if (stryMutAct_9fa48("6462") ? !exams && exams.length === 0 : stryMutAct_9fa48("6461") ? false : stryMutAct_9fa48("6460") ? true : (stryCov_9fa48("6460", "6461", "6462"), (stryMutAct_9fa48("6463") ? exams : (stryCov_9fa48("6463"), !exams)) || (stryMutAct_9fa48("6465") ? exams.length !== 0 : stryMutAct_9fa48("6464") ? false : (stryCov_9fa48("6464", "6465"), exams.length === 0)))) {
        if (stryMutAct_9fa48("6466")) {
          {}
        } else {
          stryCov_9fa48("6466");
          return stryMutAct_9fa48("6467") ? ["Stryker was here"] : (stryCov_9fa48("6467"), []); // No exam -> return an empty array
        }
      }

      // 2. Calculate the CCI of each exam, group by month
      const cciPromises = exams.map(stryMutAct_9fa48("6468") ? () => undefined : (stryCov_9fa48("6468"), exam => this.getConfidenceIndexNoCategory(exam._id)));
      const cciResults = await Promise.all(cciPromises);

      // grouped = { "YYYY-MM": [cci1, cci2, ...] }
      const grouped = {};
      exams.forEach((exam, index) => {
        if (stryMutAct_9fa48("6469")) {
          {}
        } else {
          stryCov_9fa48("6469");
          const monthKey = this.getMonthKey(exam.createdAt);
          if (stryMutAct_9fa48("6472") ? false : stryMutAct_9fa48("6471") ? true : stryMutAct_9fa48("6470") ? grouped[monthKey] : (stryCov_9fa48("6470", "6471", "6472"), !grouped[monthKey])) {
            if (stryMutAct_9fa48("6473")) {
              {}
            } else {
              stryCov_9fa48("6473");
              grouped[monthKey] = stryMutAct_9fa48("6474") ? ["Stryker was here"] : (stryCov_9fa48("6474"), []);
            }
          }
          grouped[monthKey].push(cciResults[index]);
        }
      });

      // 3. For each month, calculate the average
      const result = Object.entries(grouped).map(([month, cciValues]) => {
        if (stryMutAct_9fa48("6475")) {
          {}
        } else {
          stryCov_9fa48("6475");
          const sum = cciValues.reduce(stryMutAct_9fa48("6476") ? () => undefined : (stryCov_9fa48("6476"), (acc, val) => stryMutAct_9fa48("6477") ? acc - val : (stryCov_9fa48("6477"), acc + val)), 0);
          const avg = stryMutAct_9fa48("6478") ? sum * cciValues.length : (stryCov_9fa48("6478"), sum / cciValues.length);
          return stryMutAct_9fa48("6479") ? {} : (stryCov_9fa48("6479"), {
            month,
            avgCci: avg,
            count: cciValues.length
          });
        }
      });

      // 4. Sort by chronological order
      stryMutAct_9fa48("6480") ? result : (stryCov_9fa48("6480"), result.sort(stryMutAct_9fa48("6481") ? () => undefined : (stryCov_9fa48("6481"), (a, b) => a.month.localeCompare(b.month))));
      return result;
    }
  }
  getMonthKey(date) {
    if (stryMutAct_9fa48("6482")) {
      {}
    } else {
      stryCov_9fa48("6482");
      // Return a string "YYYY-MM"
      const year = date.getFullYear();
      const month = (stryMutAct_9fa48("6483") ? date.getMonth() - 1 : (stryCov_9fa48("6483"), date.getMonth() + 1)).toString().padStart(2, "0");
      return `${year}-${month}`;
    }
  }
  getDate12MonthsAgo() {
    if (stryMutAct_9fa48("6486")) {
      {}
    } else {
      stryCov_9fa48("6486");
      const date = new Date();
      stryMutAct_9fa48("6487") ? date.setFullYear(date.getMonth() - 12) : (stryCov_9fa48("6487"), date.setMonth(stryMutAct_9fa48("6488") ? date.getMonth() + 12 : (stryCov_9fa48("6488"), date.getMonth() - 12)));
      // We want everything from this date until now
      return date;
    }
  }
  async getConfidenceIndexNoCategory(examId) {
    if (stryMutAct_9fa48("6489")) {
      {}
    } else {
      stryCov_9fa48("6489");
      try {
        if (stryMutAct_9fa48("6490")) {
          {}
        } else {
          stryCov_9fa48("6490");
          return new Promise(async (resolve, reject) => {
            if (stryMutAct_9fa48("6491")) {
              {}
            } else {
              stryCov_9fa48("6491");
              const cacheKey = `${examId}_cci`;

              // Check the cache
              const cachedData = await getCache(cacheKey);
              if (stryMutAct_9fa48("6494") ? false : stryMutAct_9fa48("6493") ? true : (stryCov_9fa48("6493", "6494"), cachedData)) {
                if (stryMutAct_9fa48("6495")) {
                  {}
                } else {
                  stryCov_9fa48("6495");
                  return resolve(cachedData);
                }
              } else {
                if (stryMutAct_9fa48("6496")) {
                  {}
                } else {
                  stryCov_9fa48("6496");
                  // If the data is not in the cache, calculate it
                  const imprints = await imprint.find();
                  let response = stryMutAct_9fa48("6497") ? ["Stryker was here"] : (stryCov_9fa48("6497"), []);
                  await Promise.all(imprints.map(async imprint => {
                    if (stryMutAct_9fa48("6498")) {
                      {}
                    } else {
                      stryCov_9fa48("6498");
                      this.calculateImprintValue(imprint.id, examId).then(value => {
                        if (stryMutAct_9fa48("6499")) {
                          {}
                        } else {
                          stryCov_9fa48("6499");
                          response.push(value);
                        }
                      });
                    }
                  }));
                  const cci = response.reduce(stryMutAct_9fa48("6500") ? () => undefined : (stryCov_9fa48("6500"), (sum, value) => stryMutAct_9fa48("6501") ? sum - value : (stryCov_9fa48("6501"), sum + value)), 0);
                  console.log("CCI ------------------------------------------------------------------", cci, examId);
                  resolve(cci);
                }
              }
            }
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6503")) {
          {}
        } else {
          stryCov_9fa48("6503");
          logger.error("Error in getConfidenceIndexNoCategory", error);
          throw error;
        }
      }
    }
  }
  async getConfidenceIndex(examId) {
    if (stryMutAct_9fa48("6505")) {
      {}
    } else {
      stryCov_9fa48("6505");
      try {
        if (stryMutAct_9fa48("6506")) {
          {}
        } else {
          stryCov_9fa48("6506");
          // Get all imprints
          const imprints = await Imprint.find();

          // Calculate each imprint's score concurrently
          const scores = await Promise.all(imprints.map(stryMutAct_9fa48("6507") ? () => undefined : (stryCov_9fa48("6507"), imprint => this.calculateImprintValue(imprint.id, examId))));

          // Sum them to get the Confidence Index (CCI)
          const cci = scores.reduce(stryMutAct_9fa48("6508") ? () => undefined : (stryCov_9fa48("6508"), (sum, val) => stryMutAct_9fa48("6509") ? sum - val : (stryCov_9fa48("6509"), sum + val)), 0);
          logger.info(`CCI: ${cci} for exam ${examId}`);

          // Build result with imprint scores + categories
          const imprintScores = imprints.reduce((acc, imprint, idx) => {
            if (stryMutAct_9fa48("6511")) {
              {}
            } else {
              stryCov_9fa48("6511");
              const score = scores[idx];
              // The fix: do NOT multiply by (1/7)*1216 again;
              // `score` is already the final rating from calculateImprintValue.
              const category = this.determineCategory(score);
              acc[imprint.id] = stryMutAct_9fa48("6512") ? {} : (stryCov_9fa48("6512"), {
                score,
                category
              });
              return acc;
            }
          }, {});
          const result = stryMutAct_9fa48("6513") ? {} : (stryCov_9fa48("6513"), {
            imprintScores,
            // Each imprint + category
            confidenceIndex: cci // Sum of all imprint scores
          });
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6514")) {
          {}
        } else {
          stryCov_9fa48("6514");
          logger.error(error);
          throw new CiiCalculationError();
        }
      }
    }
  }
  async getAuditPercentageByUser(usagerId) {
    if (stryMutAct_9fa48("6515")) {
      {}
    } else {
      stryCov_9fa48("6515");
      try {
        if (stryMutAct_9fa48("6516")) {
          {}
        } else {
          stryCov_9fa48("6516");
          const {
            totalExams,
            auditedExams,
            nonAuditedExams
          } = await ExamRepository.getAuditStatisticsByUser(usagerId);
          if (stryMutAct_9fa48("6519") ? totalExams !== 0 : stryMutAct_9fa48("6518") ? false : stryMutAct_9fa48("6517") ? true : (stryCov_9fa48("6517", "6518", "6519"), totalExams === 0)) {
            if (stryMutAct_9fa48("6520")) {
              {}
            } else {
              stryCov_9fa48("6520");
              return stryMutAct_9fa48("6521") ? {} : (stryCov_9fa48("6521"), {
                totalExams: 0,
                auditedPercentage: 0,
                nonAuditedPercentage: 0
              });
            }
          }
          const auditedPercentage = (stryMutAct_9fa48("6522") ? auditedExams / totalExams / 100 : (stryCov_9fa48("6522"), (stryMutAct_9fa48("6523") ? auditedExams * totalExams : (stryCov_9fa48("6523"), auditedExams / totalExams)) * 100)).toFixed(2);
          const nonAuditedPercentage = (stryMutAct_9fa48("6524") ? nonAuditedExams / totalExams / 100 : (stryCov_9fa48("6524"), (stryMutAct_9fa48("6525") ? nonAuditedExams * totalExams : (stryCov_9fa48("6525"), nonAuditedExams / totalExams)) * 100)).toFixed(2);
          return stryMutAct_9fa48("6526") ? {} : (stryCov_9fa48("6526"), {
            totalExams,
            auditedPercentage: parseFloat(auditedPercentage),
            nonAuditedPercentage: parseFloat(nonAuditedPercentage)
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6527")) {
          {}
        } else {
          stryCov_9fa48("6527");
          logger.error("Error in getAuditPercentageByUser:", error);
          throw error;
        }
      }
    }
  }
  async calculateImprintValue(imprintId, examId) {
    if (stryMutAct_9fa48("6529")) {
      {}
    } else {
      stryCov_9fa48("6529");
      // Cache key based on examId and imprintId
      const cacheKey = `${examId}_${imprintId}`;
      try {
        if (stryMutAct_9fa48("6531")) {
          {}
        } else {
          stryCov_9fa48("6531");
          // 1. Check the cache first
          const cachedData = await getCache(cacheKey);
          if (stryMutAct_9fa48("6533") ? false : stryMutAct_9fa48("6532") ? true : (stryCov_9fa48("6532", "6533"), cachedData)) {
            if (stryMutAct_9fa48("6534")) {
              {}
            } else {
              stryCov_9fa48("6534");
              return cachedData;
            }
          }

          // 2. Check if a precomputed result already exists in the database
          let precomputed = await PrecomputedImprintRepository.findByExamAndImprint(examId, imprintId);
          if (stryMutAct_9fa48("6536") ? false : stryMutAct_9fa48("6535") ? true : (stryCov_9fa48("6535", "6536"), precomputed)) {
            if (stryMutAct_9fa48("6537")) {
              {}
            } else {
              stryCov_9fa48("6537");
              // Update the cache with the precomputed score
              await setCache(cacheKey, precomputed.score);
              return precomputed.score;
            }
          }

          // 3. Perform a single MongoDB aggregation

          // Convert examId and imprintId to ObjectId if needed
          const examObjectId = (stryMutAct_9fa48("6540") ? typeof examId !== "string" : stryMutAct_9fa48("6539") ? false : stryMutAct_9fa48("6538") ? true : (stryCov_9fa48("6538", "6539", "6540"), typeof examId === "string")) ? mongoose.Types.ObjectId(examId) : examId;
          const imprintObjectId = (stryMutAct_9fa48("6544") ? typeof imprintId !== "string" : stryMutAct_9fa48("6543") ? false : stryMutAct_9fa48("6542") ? true : (stryCov_9fa48("6542", "6543", "6544"), typeof imprintId === "string")) ? mongoose.Types.ObjectId(imprintId) : imprintId;

          // Aggregate from the "Variable" collection (or the corresponding Mongoose model),
          // targeting only "leaf" variables (where children is absent or empty).
          const result = await variable.aggregate(stryMutAct_9fa48("6546") ? [] : (stryCov_9fa48("6546"), [// Match variables for the given imprint
          stryMutAct_9fa48("6547") ? {} : (stryCov_9fa48("6547"), {
            $match: stryMutAct_9fa48("6548") ? {} : (stryCov_9fa48("6548"), {
              imprintId: imprintObjectId
            })
          }), // Keep only leaf variables
          stryMutAct_9fa48("6549") ? {} : (stryCov_9fa48("6549"), {
            $match: stryMutAct_9fa48("6550") ? {} : (stryCov_9fa48("6550"), {
              $or: stryMutAct_9fa48("6551") ? [] : (stryCov_9fa48("6551"), [stryMutAct_9fa48("6552") ? {} : (stryCov_9fa48("6552"), {
                children: stryMutAct_9fa48("6553") ? {} : (stryCov_9fa48("6553"), {
                  $exists: stryMutAct_9fa48("6554") ? true : (stryCov_9fa48("6554"), false)
                })
              }), stryMutAct_9fa48("6555") ? {} : (stryCov_9fa48("6555"), {
                children: stryMutAct_9fa48("6556") ? {} : (stryCov_9fa48("6556"), {
                  $size: 0
                })
              })])
            })
          }), // Lookup questions for each variable
          stryMutAct_9fa48("6557") ? {} : (stryCov_9fa48("6557"), {
            $lookup: stryMutAct_9fa48("6558") ? {} : (stryCov_9fa48("6558"), {
              from: "questions",
              localField: "_id",
              foreignField: "variableId",
              as: "questions"
            })
          }), // Unwind the questions array
          stryMutAct_9fa48("6563") ? {} : (stryCov_9fa48("6563"), {
            $unwind: stryMutAct_9fa48("6564") ? {} : (stryCov_9fa48("6564"), {
              path: "$questions",
              preserveNullAndEmptyArrays: stryMutAct_9fa48("6566") ? false : (stryCov_9fa48("6566"), true)
            })
          }), // Lookup answers for each question, then look up their options
          stryMutAct_9fa48("6567") ? {} : (stryCov_9fa48("6567"), {
            $lookup: stryMutAct_9fa48("6568") ? {} : (stryCov_9fa48("6568"), {
              from: "answers",
              let: stryMutAct_9fa48("6570") ? {} : (stryCov_9fa48("6570"), {
                qId: "$questions._id"
              }),
              pipeline: stryMutAct_9fa48("6572") ? [] : (stryCov_9fa48("6572"), [stryMutAct_9fa48("6573") ? {} : (stryCov_9fa48("6573"), {
                $match: stryMutAct_9fa48("6574") ? {} : (stryCov_9fa48("6574"), {
                  $expr: stryMutAct_9fa48("6575") ? {} : (stryCov_9fa48("6575"), {
                    $and: stryMutAct_9fa48("6576") ? [] : (stryCov_9fa48("6576"), [stryMutAct_9fa48("6577") ? {} : (stryCov_9fa48("6577"), {
                      $eq: stryMutAct_9fa48("6578") ? [] : (stryCov_9fa48("6578"), ["$questionId", "$$qId"])
                    }), stryMutAct_9fa48("6581") ? {} : (stryCov_9fa48("6581"), {
                      $eq: stryMutAct_9fa48("6582") ? [] : (stryCov_9fa48("6582"), ["$examId", examObjectId])
                    })])
                  })
                })
              }), stryMutAct_9fa48("6584") ? {} : (stryCov_9fa48("6584"), {
                $lookup: stryMutAct_9fa48("6585") ? {} : (stryCov_9fa48("6585"), {
                  from: "options",
                  localField: "optionId",
                  foreignField: "_id",
                  as: "option"
                })
              }), stryMutAct_9fa48("6590") ? {} : (stryCov_9fa48("6590"), {
                $unwind: stryMutAct_9fa48("6591") ? {} : (stryCov_9fa48("6591"), {
                  path: "$option",
                  preserveNullAndEmptyArrays: stryMutAct_9fa48("6593") ? false : (stryCov_9fa48("6593"), true)
                })
              })]),
              as: "answers"
            })
          }), // Unwind the answers array to compute values at the variable level
          stryMutAct_9fa48("6595") ? {} : (stryCov_9fa48("6595"), {
            $unwind: stryMutAct_9fa48("6596") ? {} : (stryCov_9fa48("6596"), {
              path: "$answers",
              preserveNullAndEmptyArrays: stryMutAct_9fa48("6598") ? false : (stryCov_9fa48("6598"), true)
            })
          }), // Group by variable ID to aggregate weight and value
          stryMutAct_9fa48("6599") ? {} : (stryCov_9fa48("6599"), {
            $group: stryMutAct_9fa48("6600") ? {} : (stryCov_9fa48("6600"), {
              _id: "$_id",
              // _id here corresponds to the variable
              // Use $max if multiple questions with "weighting = true" exist,
              // so we don't overwrite it with the last value.
              // (Here we assume there is only one "weighted" question per variable, otherwise adapt logic)
              weight: stryMutAct_9fa48("6602") ? {} : (stryCov_9fa48("6602"), {
                $max: stryMutAct_9fa48("6603") ? {} : (stryCov_9fa48("6603"), {
                  $cond: stryMutAct_9fa48("6604") ? [] : (stryCov_9fa48("6604"), ["$questions.weighting", "$answers.option.value", 0])
                })
              }),
              // Same logic for the "non-weighted" value
              value: stryMutAct_9fa48("6607") ? {} : (stryCov_9fa48("6607"), {
                $max: stryMutAct_9fa48("6608") ? {} : (stryCov_9fa48("6608"), {
                  $cond: stryMutAct_9fa48("6609") ? [] : (stryCov_9fa48("6609"), [stryMutAct_9fa48("6610") ? {} : (stryCov_9fa48("6610"), {
                    $not: "$questions.weighting"
                  }), "$answers.option.value", 0])
                })
              })
            })
          }), // Second grouping to get the total sum of weights and collect all variables
          stryMutAct_9fa48("6613") ? {} : (stryCov_9fa48("6613"), {
            $group: stryMutAct_9fa48("6614") ? {} : (stryCov_9fa48("6614"), {
              _id: null,
              totalWeight: stryMutAct_9fa48("6615") ? {} : (stryCov_9fa48("6615"), {
                $sum: "$weight"
              }),
              variables: stryMutAct_9fa48("6617") ? {} : (stryCov_9fa48("6617"), {
                $push: stryMutAct_9fa48("6618") ? {} : (stryCov_9fa48("6618"), {
                  weight: "$weight",
                  value: "$value"
                })
              })
            })
          }), // Project only the required fields
          stryMutAct_9fa48("6621") ? {} : (stryCov_9fa48("6621"), {
            $project: stryMutAct_9fa48("6622") ? {} : (stryCov_9fa48("6622"), {
              _id: 0,
              totalWeight: 1,
              variables: 1
            })
          })]));
          let score = 0;
          if (stryMutAct_9fa48("6625") ? result || result.length > 0 : stryMutAct_9fa48("6624") ? false : stryMutAct_9fa48("6623") ? true : (stryCov_9fa48("6623", "6624", "6625"), result && (stryMutAct_9fa48("6628") ? result.length <= 0 : stryMutAct_9fa48("6627") ? result.length >= 0 : stryMutAct_9fa48("6626") ? true : (stryCov_9fa48("6626", "6627", "6628"), result.length > 0)))) {
            if (stryMutAct_9fa48("6629")) {
              {}
            } else {
              stryCov_9fa48("6629");
              const {
                totalWeight,
                variables
              } = result[0];

              // Compute the overall score: weighted sum, then normalization
              const weightedSum = variables.reduce((sum, v) => {
                if (stryMutAct_9fa48("6630")) {
                  {}
                } else {
                  stryCov_9fa48("6630");
                  // Avoid division by zero
                  if (stryMutAct_9fa48("6633") ? false : stryMutAct_9fa48("6632") ? true : stryMutAct_9fa48("6631") ? totalWeight : (stryCov_9fa48("6631", "6632", "6633"), !totalWeight)) return sum;
                  return stryMutAct_9fa48("6634") ? sum - v.weight / totalWeight * v.value : (stryCov_9fa48("6634"), sum + (stryMutAct_9fa48("6635") ? v.weight / totalWeight / v.value : (stryCov_9fa48("6635"), (stryMutAct_9fa48("6636") ? v.weight * totalWeight : (stryCov_9fa48("6636"), v.weight / totalWeight)) * v.value)));
                }
              }, 0);
              score = Math.ceil(stryMutAct_9fa48("6637") ? weightedSum / 7 / 1216 : (stryCov_9fa48("6637"), (stryMutAct_9fa48("6638") ? weightedSum * 7 : (stryCov_9fa48("6638"), weightedSum / 7)) * 1216));

              // Handle NaN score
              if (stryMutAct_9fa48("6640") ? false : stryMutAct_9fa48("6639") ? true : (stryCov_9fa48("6639", "6640"), isNaN(score))) {
                if (stryMutAct_9fa48("6641")) {
                  {}
                } else {
                  stryCov_9fa48("6641");
                  score = 0;
                }
              }
            }
          }
          await setCache(cacheKey, score);
          return score;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6642")) {
          {}
        } else {
          stryCov_9fa48("6642");
          logger.error("Error in calculateImprintValue", error);
          throw new ImprintCalculationFailedError();
        }
      }
    }
  }

  // Methods to update exam status
  async updateExamStatus(examId, newStatus) {
    if (stryMutAct_9fa48("6644")) {
      {}
    } else {
      stryCov_9fa48("6644");
      try {
        if (stryMutAct_9fa48("6645")) {
          {}
        } else {
          stryCov_9fa48("6645");
          const exam = await examRepository.findById(examId);
          if (stryMutAct_9fa48("6648") ? false : stryMutAct_9fa48("6647") ? true : stryMutAct_9fa48("6646") ? exam : (stryCov_9fa48("6646", "6647", "6648"), !exam)) throw new ExamNotFoundError();
          exam.status = newStatus;

          // Update audited field to maintain compatibility
          if (stryMutAct_9fa48("6651") ? newStatus !== ExamStatus.AUDITED : stryMutAct_9fa48("6650") ? false : stryMutAct_9fa48("6649") ? true : (stryCov_9fa48("6649", "6650", "6651"), newStatus === ExamStatus.AUDITED)) {
            if (stryMutAct_9fa48("6652")) {
              {}
            } else {
              stryCov_9fa48("6652");
              exam.audited = stryMutAct_9fa48("6653") ? false : (stryCov_9fa48("6653"), true);
            }
          } else {
            if (stryMutAct_9fa48("6654")) {
              {}
            } else {
              stryCov_9fa48("6654");
              exam.audited = stryMutAct_9fa48("6655") ? true : (stryCov_9fa48("6655"), false);
            }
          }
          await exam.save();
          return exam;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6656")) {
          {}
        } else {
          stryCov_9fa48("6656");
          logger.error(`Error updating exam status: ${error.message}`);
          throw error;
        }
      }
    }
  }

  // Specific methods for each status
  async markExamAsInProgress(examId) {
    if (stryMutAct_9fa48("6658")) {
      {}
    } else {
      stryCov_9fa48("6658");
      return this.updateExamStatus(examId, ExamStatus.IN_PROGRESS);
    }
  }
  async markExamAsCompleted(examId) {
    if (stryMutAct_9fa48("6659")) {
      {}
    } else {
      stryCov_9fa48("6659");
      return this.updateExamStatus(examId, ExamStatus.COMPLETED);
    }
  }
  async markExamAsAudited(examId) {
    if (stryMutAct_9fa48("6660")) {
      {}
    } else {
      stryCov_9fa48("6660");
      return this.updateExamStatus(examId, ExamStatus.AUDITED);
    }
  }

  // Method to check if an exam is complete
  async isExamComplete(examId) {
    if (stryMutAct_9fa48("6661")) {
      {}
    } else {
      stryCov_9fa48("6661");
      try {
        if (stryMutAct_9fa48("6662")) {
          {}
        } else {
          stryCov_9fa48("6662");
          const exam = await examRepository.findById(examId);
          if (stryMutAct_9fa48("6665") ? false : stryMutAct_9fa48("6664") ? true : stryMutAct_9fa48("6663") ? exam : (stryCov_9fa48("6663", "6664", "6665"), !exam)) throw new ExamNotFoundError();
          const isComplete = stryMutAct_9fa48("6668") ? exam.status === ExamStatus.COMPLETED && exam.status === ExamStatus.AUDITED : stryMutAct_9fa48("6667") ? false : stryMutAct_9fa48("6666") ? true : (stryCov_9fa48("6666", "6667", "6668"), (stryMutAct_9fa48("6670") ? exam.status !== ExamStatus.COMPLETED : stryMutAct_9fa48("6669") ? false : (stryCov_9fa48("6669", "6670"), exam.status === ExamStatus.COMPLETED)) || (stryMutAct_9fa48("6672") ? exam.status !== ExamStatus.AUDITED : stryMutAct_9fa48("6671") ? false : (stryCov_9fa48("6671", "6672"), exam.status === ExamStatus.AUDITED)));
          return isComplete;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6673")) {
          {}
        } else {
          stryCov_9fa48("6673");
          logger.error(`Error checking if exam is complete: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async checkExamCompletion(examId) {
    if (stryMutAct_9fa48("6675")) {
      {}
    } else {
      stryCov_9fa48("6675");
      try {
        if (stryMutAct_9fa48("6676")) {
          {}
        } else {
          stryCov_9fa48("6676");
          const imprintId = await this.getImprintIdForExam(examId);
          const variables = await Variable.find(stryMutAct_9fa48("6677") ? {} : (stryCov_9fa48("6677"), {
            imprintId,
            $or: stryMutAct_9fa48("6678") ? [] : (stryCov_9fa48("6678"), [stryMutAct_9fa48("6679") ? {} : (stryCov_9fa48("6679"), {
              children: stryMutAct_9fa48("6680") ? {} : (stryCov_9fa48("6680"), {
                $exists: stryMutAct_9fa48("6681") ? true : (stryCov_9fa48("6681"), false)
              })
            }), stryMutAct_9fa48("6682") ? {} : (stryCov_9fa48("6682"), {
              children: stryMutAct_9fa48("6683") ? {} : (stryCov_9fa48("6683"), {
                $size: 0
              })
            })])
          }));

          // 2. Get all questions for these variables
          const variableIds = variables.map(stryMutAct_9fa48("6684") ? () => undefined : (stryCov_9fa48("6684"), v => v._id));
          const questions = await Question.find(stryMutAct_9fa48("6685") ? {} : (stryCov_9fa48("6685"), {
            variableId: stryMutAct_9fa48("6686") ? {} : (stryCov_9fa48("6686"), {
              $in: variableIds
            })
          }));

          // 3. Get answers already provided
          const questionIds = questions.map(stryMutAct_9fa48("6687") ? () => undefined : (stryCov_9fa48("6687"), q => q._id));
          const answers = await Answer.find(stryMutAct_9fa48("6688") ? {} : (stryCov_9fa48("6688"), {
            examId,
            questionId: stryMutAct_9fa48("6689") ? {} : (stryCov_9fa48("6689"), {
              $in: questionIds
            })
          }));

          // 4. Check if all mandatory questions have answers
          const answeredQuestionIds = new Set(answers.map(stryMutAct_9fa48("6690") ? () => undefined : (stryCov_9fa48("6690"), a => a.questionId.toString())));
          const mandatoryQuestions = stryMutAct_9fa48("6691") ? questions : (stryCov_9fa48("6691"), questions.filter(stryMutAct_9fa48("6692") ? () => undefined : (stryCov_9fa48("6692"), q => q.weighting)));
          const allMandatoryQuestionsAnswered = stryMutAct_9fa48("6693") ? mandatoryQuestions.some(q => answeredQuestionIds.has(q._id.toString())) : (stryCov_9fa48("6693"), mandatoryQuestions.every(stryMutAct_9fa48("6694") ? () => undefined : (stryCov_9fa48("6694"), q => answeredQuestionIds.has(q._id.toString()))));

          // 5. If all mandatory questions are answered
          if (stryMutAct_9fa48("6696") ? false : stryMutAct_9fa48("6695") ? true : (stryCov_9fa48("6695", "6696"), allMandatoryQuestionsAnswered)) {
            if (stryMutAct_9fa48("6697")) {
              {}
            } else {
              stryCov_9fa48("6697");
              await this.markExamAsCompleted(examId);
              return stryMutAct_9fa48("6698") ? false : (stryCov_9fa48("6698"), true);
            }
          }
          console.log("⏳ The exam is not yet complete");
          return stryMutAct_9fa48("6700") ? true : (stryCov_9fa48("6700"), false);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6701")) {
          {}
        } else {
          stryCov_9fa48("6701");
          logger.error("Error in checkExam", error);
          throw new Error(error);
        }
      }
    }
  }
  async auditExam(examId) {
    if (stryMutAct_9fa48("6703")) {
      {}
    } else {
      stryCov_9fa48("6703");
      try {
        if (stryMutAct_9fa48("6704")) {
          {}
        } else {
          stryCov_9fa48("6704");
          await this.markExamAsAudited(examId);
          return stryMutAct_9fa48("6705") ? {} : (stryCov_9fa48("6705"), {
            success: stryMutAct_9fa48("6706") ? false : (stryCov_9fa48("6706"), true),
            message: "Exam Mark to Edited"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6708")) {
          {}
        } else {
          stryCov_9fa48("6708");
          logger.error("AuditedExam Error", error);
          throw error;
        }
      }
    }
  }
  async getExamsWithCategories(usagerId) {
    if (stryMutAct_9fa48("6710")) {
      {}
    } else {
      stryCov_9fa48("6710");
      try {
        if (stryMutAct_9fa48("6711")) {
          {}
        } else {
          stryCov_9fa48("6711");
          // Get all exams for the user
          const exams = await examRepository.findByUsagerId(usagerId);
          if (stryMutAct_9fa48("6714") ? !exams && exams.length === 0 : stryMutAct_9fa48("6713") ? false : stryMutAct_9fa48("6712") ? true : (stryCov_9fa48("6712", "6713", "6714"), (stryMutAct_9fa48("6715") ? exams : (stryCov_9fa48("6715"), !exams)) || (stryMutAct_9fa48("6717") ? exams.length !== 0 : stryMutAct_9fa48("6716") ? false : (stryCov_9fa48("6716", "6717"), exams.length === 0)))) {
            if (stryMutAct_9fa48("6718")) {
              {}
            } else {
              stryCov_9fa48("6718");
              return stryMutAct_9fa48("6719") ? ["Stryker was here"] : (stryCov_9fa48("6719"), []);
            }
          }

          // Filter exams without projectId
          const examsWithProject = stryMutAct_9fa48("6720") ? exams : (stryCov_9fa48("6720"), exams.filter(stryMutAct_9fa48("6721") ? () => undefined : (stryCov_9fa48("6721"), exam => exam.projectId)));
          if (stryMutAct_9fa48("6724") ? examsWithProject.length !== 0 : stryMutAct_9fa48("6723") ? false : stryMutAct_9fa48("6722") ? true : (stryCov_9fa48("6722", "6723", "6724"), examsWithProject.length === 0)) {
            if (stryMutAct_9fa48("6725")) {
              {}
            } else {
              stryCov_9fa48("6725");
              logger.warn(`No exams with projectId found for user ${usagerId}`);
              return stryMutAct_9fa48("6727") ? ["Stryker was here"] : (stryCov_9fa48("6727"), []);
            }
          }

          // For each exam, get project details and confidence index category
          const examsWithDetails = await Promise.all(examsWithProject.map(async exam => {
            if (stryMutAct_9fa48("6728")) {
              {}
            } else {
              stryCov_9fa48("6728");
              let project = null;
              try {
                if (stryMutAct_9fa48("6729")) {
                  {}
                } else {
                  stryCov_9fa48("6729");
                  // Get project details
                  project = await ProjectService.getProjectById(exam.projectId);
                  if (stryMutAct_9fa48("6732") ? false : stryMutAct_9fa48("6731") ? true : stryMutAct_9fa48("6730") ? project : (stryCov_9fa48("6730", "6731", "6732"), !project)) {
                    if (stryMutAct_9fa48("6733")) {
                      {}
                    } else {
                      stryCov_9fa48("6733");
                      logger.warn(`Project not found for exam ${exam._id}`);
                      return null;
                    }
                  }
                }
              } catch (error) {
                if (stryMutAct_9fa48("6735")) {
                  {}
                } else {
                  stryCov_9fa48("6735");
                  logger.warn(`Error fetching project for exam ${exam._id}: ${error.message}`);
                  return null;
                }
              }

              // Get confidence index and category
              let confidenceIndex = 0;
              let category = "Explorer"; // Default category

              try {
                if (stryMutAct_9fa48("6738")) {
                  {}
                } else {
                  stryCov_9fa48("6738");
                  const imprintScore = await this.getConfidenceIndex(exam._id);
                  if (stryMutAct_9fa48("6741") ? imprintScore || imprintScore.confidenceIndex : stryMutAct_9fa48("6740") ? false : stryMutAct_9fa48("6739") ? true : (stryCov_9fa48("6739", "6740", "6741"), imprintScore && imprintScore.confidenceIndex)) {
                    if (stryMutAct_9fa48("6742")) {
                      {}
                    } else {
                      stryCov_9fa48("6742");
                      confidenceIndex = imprintScore.confidenceIndex;

                      // Get the first category from imprints (if available)
                      const imprintKeys = Object.keys(imprintScore.imprintScores);
                      if (stryMutAct_9fa48("6746") ? imprintKeys.length <= 0 : stryMutAct_9fa48("6745") ? imprintKeys.length >= 0 : stryMutAct_9fa48("6744") ? false : stryMutAct_9fa48("6743") ? true : (stryCov_9fa48("6743", "6744", "6745", "6746"), imprintKeys.length > 0)) {
                        if (stryMutAct_9fa48("6747")) {
                          {}
                        } else {
                          stryCov_9fa48("6747");
                          category = imprintScore.imprintScores[imprintKeys[0]].category;
                        }
                      }
                    }
                  }
                }
              } catch (error) {
                if (stryMutAct_9fa48("6748")) {
                  {}
                } else {
                  stryCov_9fa48("6748");
                  logger.error(`Error getting confidence index for exam ${exam._id}:`, error);
                }
              }
              return stryMutAct_9fa48("6750") ? {} : (stryCov_9fa48("6750"), {
                exam,
                project,
                score: confidenceIndex,
                category
              });
            }
          }));

          // Filter out null results (projects not found)
          return stryMutAct_9fa48("6751") ? examsWithDetails : (stryCov_9fa48("6751"), examsWithDetails.filter(stryMutAct_9fa48("6752") ? () => undefined : (stryCov_9fa48("6752"), item => stryMutAct_9fa48("6755") ? item === null : stryMutAct_9fa48("6754") ? false : stryMutAct_9fa48("6753") ? true : (stryCov_9fa48("6753", "6754", "6755"), item !== null))));
        }
      } catch (error) {
        if (stryMutAct_9fa48("6756")) {
          {}
        } else {
          stryCov_9fa48("6756");
          logger.error(`Error in getExamsWithCategories: ${error.message}`);
          throw error;
        }
      }
    }
  }
  async getExamsProgramProjects(usagerId) {
    if (stryMutAct_9fa48("6758")) {
      {}
    } else {
      stryCov_9fa48("6758");
      try {
        if (stryMutAct_9fa48("6759")) {
          {}
        } else {
          stryCov_9fa48("6759");
          const exams = await examRepository.findByUsagerId(usagerId);
          return exams;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6760")) {
          {}
        } else {
          stryCov_9fa48("6760");
          logger.error(`Error in getExamsProgramProjects: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get comprehensive confidence indices for a program
   * @param {string} programId - ID of the program
   * @param {string} usagerId - Optional ID of the user
   * @returns {Object} User and global statistics for the program
   */
  async getProgramConfidenceIndices(programId, usagerId) {
    if (stryMutAct_9fa48("6762")) {
      {}
    } else {
      stryCov_9fa48("6762");
      try {
        if (stryMutAct_9fa48("6763")) {
          {}
        } else {
          stryCov_9fa48("6763");
          // Get all ProgramProjects for this program
          const allProgramProjects = await programProjectService.getProgramProjectsByProgramId(programId);
          if (stryMutAct_9fa48("6766") ? !allProgramProjects && allProgramProjects.length === 0 : stryMutAct_9fa48("6765") ? false : stryMutAct_9fa48("6764") ? true : (stryCov_9fa48("6764", "6765", "6766"), (stryMutAct_9fa48("6767") ? allProgramProjects : (stryCov_9fa48("6767"), !allProgramProjects)) || (stryMutAct_9fa48("6769") ? allProgramProjects.length !== 0 : stryMutAct_9fa48("6768") ? false : (stryCov_9fa48("6768", "6769"), allProgramProjects.length === 0)))) {
            if (stryMutAct_9fa48("6770")) {
              {}
            } else {
              stryCov_9fa48("6770");
              return stryMutAct_9fa48("6771") ? {} : (stryCov_9fa48("6771"), {
                user: null,
                global: stryMutAct_9fa48("6772") ? {} : (stryCov_9fa48("6772"), {
                  count: 0,
                  initialIndex: stryMutAct_9fa48("6773") ? {} : (stryCov_9fa48("6773"), {
                    average: 0
                  }),
                  auditedIndex: stryMutAct_9fa48("6774") ? {} : (stryCov_9fa48("6774"), {
                    average: 0
                  }),
                  lastIndex: stryMutAct_9fa48("6775") ? {} : (stryCov_9fa48("6775"), {
                    average: 0
                  }),
                  graduated: stryMutAct_9fa48("6776") ? {} : (stryCov_9fa48("6776"), {
                    average: 0
                  })
                })
              });
            }
          }

          // Prepare global results
          let globalInitialIndexSum = 0;
          let globalAuditedIndexSum = 0;
          let globalLastIndexSum = 0;
          let globalGraduatedSum = 0;
          let countInitial = 0;
          let countAudited = 0;
          let countLast = 0;
          let countGraduated = 0;

          // Look for user data if usagerId is provided
          let userData = null;

          // Loop through all program projects
          for (const pp of allProgramProjects) {
            if (stryMutAct_9fa48("6777")) {
              {}
            } else {
              stryCov_9fa48("6777");
              // Process initialIndex
              if (stryMutAct_9fa48("6780") ? pp.initialIndex || pp.initialIndex.score : stryMutAct_9fa48("6779") ? false : stryMutAct_9fa48("6778") ? true : (stryCov_9fa48("6778", "6779", "6780"), pp.initialIndex && pp.initialIndex.score)) {
                if (stryMutAct_9fa48("6781")) {
                  {}
                } else {
                  stryCov_9fa48("6781");
                  stryMutAct_9fa48("6782") ? globalInitialIndexSum -= pp.initialIndex.score : (stryCov_9fa48("6782"), globalInitialIndexSum += pp.initialIndex.score);
                  stryMutAct_9fa48("6783") ? countInitial-- : (stryCov_9fa48("6783"), countInitial++);
                }
              }

              // Process auditedIndex
              if (stryMutAct_9fa48("6786") ? pp.auditedIndex || pp.auditedIndex.score : stryMutAct_9fa48("6785") ? false : stryMutAct_9fa48("6784") ? true : (stryCov_9fa48("6784", "6785", "6786"), pp.auditedIndex && pp.auditedIndex.score)) {
                if (stryMutAct_9fa48("6787")) {
                  {}
                } else {
                  stryCov_9fa48("6787");
                  stryMutAct_9fa48("6788") ? globalAuditedIndexSum -= pp.auditedIndex.score : (stryCov_9fa48("6788"), globalAuditedIndexSum += pp.auditedIndex.score);
                  stryMutAct_9fa48("6789") ? countAudited-- : (stryCov_9fa48("6789"), countAudited++);
                }
              }

              // Process lastIndex
              if (stryMutAct_9fa48("6792") ? pp.lastIndex || pp.lastIndex.score : stryMutAct_9fa48("6791") ? false : stryMutAct_9fa48("6790") ? true : (stryCov_9fa48("6790", "6791", "6792"), pp.lastIndex && pp.lastIndex.score)) {
                if (stryMutAct_9fa48("6793")) {
                  {}
                } else {
                  stryCov_9fa48("6793");
                  stryMutAct_9fa48("6794") ? globalLastIndexSum -= pp.lastIndex.score : (stryCov_9fa48("6794"), globalLastIndexSum += pp.lastIndex.score);
                  stryMutAct_9fa48("6795") ? countLast-- : (stryCov_9fa48("6795"), countLast++);

                  // Calculate graduated (difference between lastIndex and initialIndex)
                  if (stryMutAct_9fa48("6798") ? pp.initialIndex || pp.initialIndex.score : stryMutAct_9fa48("6797") ? false : stryMutAct_9fa48("6796") ? true : (stryCov_9fa48("6796", "6797", "6798"), pp.initialIndex && pp.initialIndex.score)) {
                    if (stryMutAct_9fa48("6799")) {
                      {}
                    } else {
                      stryCov_9fa48("6799");
                      const graduated = stryMutAct_9fa48("6800") ? pp.lastIndex.score + pp.initialIndex.score : (stryCov_9fa48("6800"), pp.lastIndex.score - pp.initialIndex.score);
                      stryMutAct_9fa48("6801") ? globalGraduatedSum -= graduated : (stryCov_9fa48("6801"), globalGraduatedSum += graduated);
                      stryMutAct_9fa48("6802") ? countGraduated-- : (stryCov_9fa48("6802"), countGraduated++);
                    }
                  }
                }
              }

              // Check if this project belongs to the requested user
              if (stryMutAct_9fa48("6804") ? false : stryMutAct_9fa48("6803") ? true : (stryCov_9fa48("6803", "6804"), usagerId)) {
                if (stryMutAct_9fa48("6805")) {
                  {}
                } else {
                  stryCov_9fa48("6805");
                  const project = await projectService.getProjectById(pp.projectId);
                  if (stryMutAct_9fa48("6808") ? project && project.usagerId || project.usagerId.toString() === usagerId : stryMutAct_9fa48("6807") ? false : stryMutAct_9fa48("6806") ? true : (stryCov_9fa48("6806", "6807", "6808"), (stryMutAct_9fa48("6810") ? project || project.usagerId : stryMutAct_9fa48("6809") ? true : (stryCov_9fa48("6809", "6810"), project && project.usagerId)) && (stryMutAct_9fa48("6812") ? project.usagerId.toString() !== usagerId : stryMutAct_9fa48("6811") ? true : (stryCov_9fa48("6811", "6812"), project.usagerId.toString() === usagerId)))) {
                    if (stryMutAct_9fa48("6813")) {
                      {}
                    } else {
                      stryCov_9fa48("6813");
                      let graduated = 0;
                      if (stryMutAct_9fa48("6816") ? pp.lastIndex && pp.lastIndex.score && pp.initialIndex || pp.initialIndex.score : stryMutAct_9fa48("6815") ? false : stryMutAct_9fa48("6814") ? true : (stryCov_9fa48("6814", "6815", "6816"), (stryMutAct_9fa48("6818") ? pp.lastIndex && pp.lastIndex.score || pp.initialIndex : stryMutAct_9fa48("6817") ? true : (stryCov_9fa48("6817", "6818"), (stryMutAct_9fa48("6820") ? pp.lastIndex || pp.lastIndex.score : stryMutAct_9fa48("6819") ? true : (stryCov_9fa48("6819", "6820"), pp.lastIndex && pp.lastIndex.score)) && pp.initialIndex)) && pp.initialIndex.score)) {
                        if (stryMutAct_9fa48("6821")) {
                          {}
                        } else {
                          stryCov_9fa48("6821");
                          graduated = stryMutAct_9fa48("6822") ? pp.lastIndex.score + pp.initialIndex.score : (stryCov_9fa48("6822"), pp.lastIndex.score - pp.initialIndex.score);
                        }
                      }
                      userData = stryMutAct_9fa48("6823") ? {} : (stryCov_9fa48("6823"), {
                        initialIndex: pp.initialIndex ? pp.initialIndex.score : 0,
                        auditedIndex: pp.auditedIndex ? pp.auditedIndex.score : 0,
                        lastIndex: pp.lastIndex ? pp.lastIndex.score : 0,
                        graduated: graduated
                      });
                    }
                  }
                }
              }
            }
          }

          // Calculate averages
          const globalInitialAvg = (stryMutAct_9fa48("6827") ? countInitial <= 0 : stryMutAct_9fa48("6826") ? countInitial >= 0 : stryMutAct_9fa48("6825") ? false : stryMutAct_9fa48("6824") ? true : (stryCov_9fa48("6824", "6825", "6826", "6827"), countInitial > 0)) ? Math.round(stryMutAct_9fa48("6828") ? globalInitialIndexSum * countInitial : (stryCov_9fa48("6828"), globalInitialIndexSum / countInitial)) : 0;
          const globalAuditedAvg = (stryMutAct_9fa48("6832") ? countAudited <= 0 : stryMutAct_9fa48("6831") ? countAudited >= 0 : stryMutAct_9fa48("6830") ? false : stryMutAct_9fa48("6829") ? true : (stryCov_9fa48("6829", "6830", "6831", "6832"), countAudited > 0)) ? Math.round(stryMutAct_9fa48("6833") ? globalAuditedIndexSum * countAudited : (stryCov_9fa48("6833"), globalAuditedIndexSum / countAudited)) : 0;
          const globalLastAvg = (stryMutAct_9fa48("6837") ? countLast <= 0 : stryMutAct_9fa48("6836") ? countLast >= 0 : stryMutAct_9fa48("6835") ? false : stryMutAct_9fa48("6834") ? true : (stryCov_9fa48("6834", "6835", "6836", "6837"), countLast > 0)) ? Math.round(stryMutAct_9fa48("6838") ? globalLastIndexSum * countLast : (stryCov_9fa48("6838"), globalLastIndexSum / countLast)) : 0;
          const globalGraduatedAvg = (stryMutAct_9fa48("6842") ? countGraduated <= 0 : stryMutAct_9fa48("6841") ? countGraduated >= 0 : stryMutAct_9fa48("6840") ? false : stryMutAct_9fa48("6839") ? true : (stryCov_9fa48("6839", "6840", "6841", "6842"), countGraduated > 0)) ? Math.round(stryMutAct_9fa48("6843") ? globalGraduatedSum * countGraduated : (stryCov_9fa48("6843"), globalGraduatedSum / countGraduated)) : 0;

          // Build and return results
          return stryMutAct_9fa48("6844") ? {} : (stryCov_9fa48("6844"), {
            user: userData,
            global: stryMutAct_9fa48("6845") ? {} : (stryCov_9fa48("6845"), {
              count: allProgramProjects.length,
              initialIndex: stryMutAct_9fa48("6846") ? {} : (stryCov_9fa48("6846"), {
                average: globalInitialAvg,
                count: countInitial
              }),
              auditedIndex: stryMutAct_9fa48("6847") ? {} : (stryCov_9fa48("6847"), {
                average: globalAuditedAvg,
                count: countAudited
              }),
              lastIndex: stryMutAct_9fa48("6848") ? {} : (stryCov_9fa48("6848"), {
                average: globalLastAvg,
                count: countLast
              }),
              graduated: stryMutAct_9fa48("6849") ? {} : (stryCov_9fa48("6849"), {
                average: globalGraduatedAvg,
                count: countGraduated
              })
            })
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6850")) {
          {}
        } else {
          stryCov_9fa48("6850");
          logger.error(`Error in getProgramConfidenceIndices: ${error.message}`);
          if (stryMutAct_9fa48("6853") ? false : stryMutAct_9fa48("6852") ? true : (stryCov_9fa48("6852", "6853"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("6854")) {
              {}
            } else {
              stryCov_9fa48("6854");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get comprehensive confidence indices for a specific program and project
   * @param {string} programId - ID of the program
   * @param {string} projectId - ID of the project
   * @param {string} usagerId - Optional ID of the user
   * @returns {Object} User and project statistics
   */
  async getProgramProjectConfidenceIndices(programId, projectId, usagerId) {
    if (stryMutAct_9fa48("6855")) {
      {}
    } else {
      stryCov_9fa48("6855");
      try {
        if (stryMutAct_9fa48("6856")) {
          {}
        } else {
          stryCov_9fa48("6856");
          // Get the specific program-project relationship
          const programProject = await programProjectService.getProgramProjectByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("6859") ? false : stryMutAct_9fa48("6858") ? true : stryMutAct_9fa48("6857") ? programProject : (stryCov_9fa48("6857", "6858", "6859"), !programProject)) {
            if (stryMutAct_9fa48("6860")) {
              {}
            } else {
              stryCov_9fa48("6860");
              throw new Error("Program-project relationship not found");
            }
          }

          // Get all ProgramProject for this program (for global statistics)
          const allProgramProjects = await programProjectService.getProgramProjectsByProgramId(programId);

          // Prepare global results
          let globalInitialIndexSum = 0;
          let globalAuditedIndexSum = 0;
          let globalLastIndexSum = 0;
          let globalGraduatedSum = 0;
          let countInitial = 0;
          let countAudited = 0;
          let countLast = 0;
          let countGraduated = 0;

          // Loop through all projects in the program for global statistics
          for (const pp of allProgramProjects) {
            if (stryMutAct_9fa48("6862")) {
              {}
            } else {
              stryCov_9fa48("6862");
              // Process initialIndex
              if (stryMutAct_9fa48("6865") ? pp.initialIndex || pp.initialIndex.score : stryMutAct_9fa48("6864") ? false : stryMutAct_9fa48("6863") ? true : (stryCov_9fa48("6863", "6864", "6865"), pp.initialIndex && pp.initialIndex.score)) {
                if (stryMutAct_9fa48("6866")) {
                  {}
                } else {
                  stryCov_9fa48("6866");
                  stryMutAct_9fa48("6867") ? globalInitialIndexSum -= pp.initialIndex.score : (stryCov_9fa48("6867"), globalInitialIndexSum += pp.initialIndex.score);
                  stryMutAct_9fa48("6868") ? countInitial-- : (stryCov_9fa48("6868"), countInitial++);
                }
              }

              // Process auditedIndex
              if (stryMutAct_9fa48("6871") ? pp.auditedIndex || pp.auditedIndex.score : stryMutAct_9fa48("6870") ? false : stryMutAct_9fa48("6869") ? true : (stryCov_9fa48("6869", "6870", "6871"), pp.auditedIndex && pp.auditedIndex.score)) {
                if (stryMutAct_9fa48("6872")) {
                  {}
                } else {
                  stryCov_9fa48("6872");
                  stryMutAct_9fa48("6873") ? globalAuditedIndexSum -= pp.auditedIndex.score : (stryCov_9fa48("6873"), globalAuditedIndexSum += pp.auditedIndex.score);
                  stryMutAct_9fa48("6874") ? countAudited-- : (stryCov_9fa48("6874"), countAudited++);
                }
              }

              // Process lastIndex
              if (stryMutAct_9fa48("6877") ? pp.lastIndex || pp.lastIndex.score : stryMutAct_9fa48("6876") ? false : stryMutAct_9fa48("6875") ? true : (stryCov_9fa48("6875", "6876", "6877"), pp.lastIndex && pp.lastIndex.score)) {
                if (stryMutAct_9fa48("6878")) {
                  {}
                } else {
                  stryCov_9fa48("6878");
                  stryMutAct_9fa48("6879") ? globalLastIndexSum -= pp.lastIndex.score : (stryCov_9fa48("6879"), globalLastIndexSum += pp.lastIndex.score);
                  stryMutAct_9fa48("6880") ? countLast-- : (stryCov_9fa48("6880"), countLast++);

                  // Calculate graduated (difference between lastIndex and initialIndex)
                  if (stryMutAct_9fa48("6883") ? pp.initialIndex || pp.initialIndex.score : stryMutAct_9fa48("6882") ? false : stryMutAct_9fa48("6881") ? true : (stryCov_9fa48("6881", "6882", "6883"), pp.initialIndex && pp.initialIndex.score)) {
                    if (stryMutAct_9fa48("6884")) {
                      {}
                    } else {
                      stryCov_9fa48("6884");
                      const graduated = stryMutAct_9fa48("6885") ? pp.lastIndex.score + pp.initialIndex.score : (stryCov_9fa48("6885"), pp.lastIndex.score - pp.initialIndex.score);
                      stryMutAct_9fa48("6886") ? globalGraduatedSum -= graduated : (stryCov_9fa48("6886"), globalGraduatedSum += graduated);
                      stryMutAct_9fa48("6887") ? countGraduated-- : (stryCov_9fa48("6887"), countGraduated++);
                    }
                  }
                }
              }
            }
          }

          // Calculate global averages
          const globalInitialAvg = (stryMutAct_9fa48("6891") ? countInitial <= 0 : stryMutAct_9fa48("6890") ? countInitial >= 0 : stryMutAct_9fa48("6889") ? false : stryMutAct_9fa48("6888") ? true : (stryCov_9fa48("6888", "6889", "6890", "6891"), countInitial > 0)) ? Math.round(stryMutAct_9fa48("6892") ? globalInitialIndexSum * countInitial : (stryCov_9fa48("6892"), globalInitialIndexSum / countInitial)) : 0;
          const globalAuditedAvg = (stryMutAct_9fa48("6896") ? countAudited <= 0 : stryMutAct_9fa48("6895") ? countAudited >= 0 : stryMutAct_9fa48("6894") ? false : stryMutAct_9fa48("6893") ? true : (stryCov_9fa48("6893", "6894", "6895", "6896"), countAudited > 0)) ? Math.round(stryMutAct_9fa48("6897") ? globalAuditedIndexSum * countAudited : (stryCov_9fa48("6897"), globalAuditedIndexSum / countAudited)) : 0;
          const globalLastAvg = (stryMutAct_9fa48("6901") ? countLast <= 0 : stryMutAct_9fa48("6900") ? countLast >= 0 : stryMutAct_9fa48("6899") ? false : stryMutAct_9fa48("6898") ? true : (stryCov_9fa48("6898", "6899", "6900", "6901"), countLast > 0)) ? Math.round(stryMutAct_9fa48("6902") ? globalLastIndexSum * countLast : (stryCov_9fa48("6902"), globalLastIndexSum / countLast)) : 0;
          const globalGraduatedAvg = (stryMutAct_9fa48("6906") ? countGraduated <= 0 : stryMutAct_9fa48("6905") ? countGraduated >= 0 : stryMutAct_9fa48("6904") ? false : stryMutAct_9fa48("6903") ? true : (stryCov_9fa48("6903", "6904", "6905", "6906"), countGraduated > 0)) ? Math.round(stryMutAct_9fa48("6907") ? globalGraduatedSum * countGraduated : (stryCov_9fa48("6907"), globalGraduatedSum / countGraduated)) : 0;

          // Prepare specific project data
          let projectData = stryMutAct_9fa48("6908") ? {} : (stryCov_9fa48("6908"), {
            initialIndex: programProject.initialIndex ? programProject.initialIndex.score : 0,
            auditedIndex: programProject.auditedIndex ? programProject.auditedIndex.score : 0,
            lastIndex: programProject.lastIndex ? programProject.lastIndex.score : 0,
            graduated: 0
          });

          // Calculate graduated for the project (difference between lastIndex and initialIndex)
          if (stryMutAct_9fa48("6911") ? programProject.initialIndex && programProject.initialIndex.score && programProject.lastIndex || programProject.lastIndex.score : stryMutAct_9fa48("6910") ? false : stryMutAct_9fa48("6909") ? true : (stryCov_9fa48("6909", "6910", "6911"), (stryMutAct_9fa48("6913") ? programProject.initialIndex && programProject.initialIndex.score || programProject.lastIndex : stryMutAct_9fa48("6912") ? true : (stryCov_9fa48("6912", "6913"), (stryMutAct_9fa48("6915") ? programProject.initialIndex || programProject.initialIndex.score : stryMutAct_9fa48("6914") ? true : (stryCov_9fa48("6914", "6915"), programProject.initialIndex && programProject.initialIndex.score)) && programProject.lastIndex)) && programProject.lastIndex.score)) {
            if (stryMutAct_9fa48("6916")) {
              {}
            } else {
              stryCov_9fa48("6916");
              projectData.graduated = stryMutAct_9fa48("6917") ? programProject.lastIndex.score + programProject.initialIndex.score : (stryCov_9fa48("6917"), programProject.lastIndex.score - programProject.initialIndex.score);
            }
          }

          // Prepare the result
          const result = stryMutAct_9fa48("6918") ? {} : (stryCov_9fa48("6918"), {
            project: projectData,
            global: stryMutAct_9fa48("6919") ? {} : (stryCov_9fa48("6919"), {
              initialIndex: globalInitialAvg,
              auditedIndex: globalAuditedAvg,
              lastIndex: globalLastAvg,
              graduated: globalGraduatedAvg
            })
          });

          // Add user data only if usagerId is provided and the user is the project owner
          if (stryMutAct_9fa48("6921") ? false : stryMutAct_9fa48("6920") ? true : (stryCov_9fa48("6920", "6921"), usagerId)) {
            if (stryMutAct_9fa48("6922")) {
              {}
            } else {
              stryCov_9fa48("6922");
              const project = await projectService.getProjectById(projectId);
              if (stryMutAct_9fa48("6925") ? project && project.usagerId || project.usagerId.toString() === usagerId : stryMutAct_9fa48("6924") ? false : stryMutAct_9fa48("6923") ? true : (stryCov_9fa48("6923", "6924", "6925"), (stryMutAct_9fa48("6927") ? project || project.usagerId : stryMutAct_9fa48("6926") ? true : (stryCov_9fa48("6926", "6927"), project && project.usagerId)) && (stryMutAct_9fa48("6929") ? project.usagerId.toString() !== usagerId : stryMutAct_9fa48("6928") ? true : (stryCov_9fa48("6928", "6929"), project.usagerId.toString() === usagerId)))) {
                if (stryMutAct_9fa48("6930")) {
                  {}
                } else {
                  stryCov_9fa48("6930");
                  result.user = projectData;
                }
              }
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6931")) {
          {}
        } else {
          stryCov_9fa48("6931");
          logger.error(`Error in getProgramProjectConfidenceIndices: ${error.message}`);
          if (stryMutAct_9fa48("6934") ? false : stryMutAct_9fa48("6933") ? true : (stryCov_9fa48("6933", "6934"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("6935")) {
              {}
            } else {
              stryCov_9fa48("6935");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAuditPercentageByUsager(usagerId) {
    if (stryMutAct_9fa48("6936")) {
      {}
    } else {
      stryCov_9fa48("6936");
      try {
        if (stryMutAct_9fa48("6937")) {
          {}
        } else {
          stryCov_9fa48("6937");
          return await examRepository.getAuditPercentageByUsager(usagerId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("6938")) {
          {}
        } else {
          stryCov_9fa48("6938");
          logger.error(`Error in getAuditPercentageByUsager: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get project statistics for a specific user and global statistics
   * @param {string} usagerId - ID of the user to get statistics for
   * @returns {Object} Object containing user and global project statistics
   */
  async getProjectStatistics(usagerId) {
    if (stryMutAct_9fa48("6940")) {
      {}
    } else {
      stryCov_9fa48("6940");
      try {
        if (stryMutAct_9fa48("6941")) {
          {}
        } else {
          stryCov_9fa48("6941");
          // Get user project statistics
          const userStats = await examRepository.getProjectStatisticsByUsagerId(usagerId);

          // Get global project statistics
          const globalStats = await examRepository.getGlobalProjectStatistics();
          return stryMutAct_9fa48("6942") ? {} : (stryCov_9fa48("6942"), {
            user: userStats,
            global: globalStats
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6943")) {
          {}
        } else {
          stryCov_9fa48("6943");
          logger.error(`Error in getProjectStatistics: ${error.message}`);
          if (stryMutAct_9fa48("6946") ? false : stryMutAct_9fa48("6945") ? true : (stryCov_9fa48("6945", "6946"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("6947")) {
              {}
            } else {
              stryCov_9fa48("6947");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get evolution of confidence index for a specific program and project
   * If programId and projectId are not provided, returns global evolution
   * Includes min, max, avg and user-specific values
   * @param {string} programId - Optional ID of the program
   * @param {string} projectId - Optional ID of the project
   * @param {string} usagerId - Optional ID of the user
   * @returns {Object} Monthly data with min, max, avg and user values
   */
  async getConfidenceIndexEvolution(programId, projectId, usagerId) {
    if (stryMutAct_9fa48("6948")) {
      {}
    } else {
      stryCov_9fa48("6948");
      try {
        if (stryMutAct_9fa48("6949")) {
          {}
        } else {
          stryCov_9fa48("6949");
          // Generate data for the last 12 months
          const today = new Date();
          const monthsData = stryMutAct_9fa48("6950") ? ["Stryker was here"] : (stryCov_9fa48("6950"), []);
          const dateFrom = this.getDate12MonthsAgo();

          // If programId and projectId are provided, use the existing logic
          if (stryMutAct_9fa48("6953") ? programId || projectId : stryMutAct_9fa48("6952") ? false : stryMutAct_9fa48("6951") ? true : (stryCov_9fa48("6951", "6952", "6953"), programId && projectId)) {
            if (stryMutAct_9fa48("6954")) {
              {}
            } else {
              stryCov_9fa48("6954");
              // First, verify that the program-project relationship exists
              const programProject = await programProjectService.getProgramProjectByProgramAndProject(programId, projectId);
              if (stryMutAct_9fa48("6957") ? false : stryMutAct_9fa48("6956") ? true : stryMutAct_9fa48("6955") ? programProject : (stryCov_9fa48("6955", "6956", "6957"), !programProject)) {
                if (stryMutAct_9fa48("6958")) {
                  {}
                } else {
                  stryCov_9fa48("6958");
                  throw new Error("Program-project relationship not found");
                }
              }

              // Get all ProgramProject for this program
              const allProgramProjects = await programProjectService.getProgramProjectsByProgramId(programId);

              // For each month of the last 12 months
              for (let i = 0; stryMutAct_9fa48("6962") ? i >= 12 : stryMutAct_9fa48("6961") ? i <= 12 : stryMutAct_9fa48("6960") ? false : (stryCov_9fa48("6960", "6961", "6962"), i < 12); stryMutAct_9fa48("6963") ? i-- : (stryCov_9fa48("6963"), i++)) {
                if (stryMutAct_9fa48("6964")) {
                  {}
                } else {
                  stryCov_9fa48("6964");
                  const startDate = new Date(today);
                  stryMutAct_9fa48("6965") ? startDate.setFullYear(today.getMonth() - i) : (stryCov_9fa48("6965"), startDate.setMonth(stryMutAct_9fa48("6966") ? today.getMonth() + i : (stryCov_9fa48("6966"), today.getMonth() - i)));
                  stryMutAct_9fa48("6967") ? startDate.setTime(1) : (stryCov_9fa48("6967"), startDate.setDate(1));
                  stryMutAct_9fa48("6968") ? startDate.setMinutes(0, 0, 0, 0) : (stryCov_9fa48("6968"), startDate.setHours(0, 0, 0, 0));
                  const endDate = new Date(startDate);
                  stryMutAct_9fa48("6969") ? endDate.setFullYear(startDate.getMonth() + 1) : (stryCov_9fa48("6969"), endDate.setMonth(stryMutAct_9fa48("6970") ? startDate.getMonth() - 1 : (stryCov_9fa48("6970"), startDate.getMonth() + 1)));
                  stryMutAct_9fa48("6971") ? endDate.setTime(0) : (stryCov_9fa48("6971"), endDate.setDate(0));
                  stryMutAct_9fa48("6972") ? endDate.setMinutes(23, 59, 59, 999) : (stryCov_9fa48("6972"), endDate.setHours(23, 59, 59, 999));

                  // Collect all scores for the month
                  const scoresForMonth = stryMutAct_9fa48("6973") ? ["Stryker was here"] : (stryCov_9fa48("6973"), []);

                  // Explore all programProjects to collect scores
                  for (const pp of allProgramProjects) {
                    if (stryMutAct_9fa48("6974")) {
                      {}
                    } else {
                      stryCov_9fa48("6974");
                      // Check if lastIndex exists and if the exam is in the period
                      if (stryMutAct_9fa48("6977") ? pp.lastIndex || pp.lastIndex.examId : stryMutAct_9fa48("6976") ? false : stryMutAct_9fa48("6975") ? true : (stryCov_9fa48("6975", "6976", "6977"), pp.lastIndex && pp.lastIndex.examId)) {
                        if (stryMutAct_9fa48("6978")) {
                          {}
                        } else {
                          stryCov_9fa48("6978");
                          // Get the exam to check the date
                          const exam = await examRepository.findById(pp.lastIndex.examId);
                          if (stryMutAct_9fa48("6981") ? exam && exam.createdAt >= startDate || exam.createdAt <= endDate : stryMutAct_9fa48("6980") ? false : stryMutAct_9fa48("6979") ? true : (stryCov_9fa48("6979", "6980", "6981"), (stryMutAct_9fa48("6983") ? exam || exam.createdAt >= startDate : stryMutAct_9fa48("6982") ? true : (stryCov_9fa48("6982", "6983"), exam && (stryMutAct_9fa48("6986") ? exam.createdAt < startDate : stryMutAct_9fa48("6985") ? exam.createdAt > startDate : stryMutAct_9fa48("6984") ? true : (stryCov_9fa48("6984", "6985", "6986"), exam.createdAt >= startDate)))) && (stryMutAct_9fa48("6989") ? exam.createdAt > endDate : stryMutAct_9fa48("6988") ? exam.createdAt < endDate : stryMutAct_9fa48("6987") ? true : (stryCov_9fa48("6987", "6988", "6989"), exam.createdAt <= endDate)))) {
                            if (stryMutAct_9fa48("6990")) {
                              {}
                            } else {
                              stryCov_9fa48("6990");
                              scoresForMonth.push(pp.lastIndex.score);
                            }
                          }
                        }
                      }
                    }
                  }

                  // Initialize default values
                  let min = 0;
                  let max = 0;
                  let avg = 0;
                  let user = 0;
                  if (stryMutAct_9fa48("6994") ? scoresForMonth.length <= 0 : stryMutAct_9fa48("6993") ? scoresForMonth.length >= 0 : stryMutAct_9fa48("6992") ? false : stryMutAct_9fa48("6991") ? true : (stryCov_9fa48("6991", "6992", "6993", "6994"), scoresForMonth.length > 0)) {
                    if (stryMutAct_9fa48("6995")) {
                      {}
                    } else {
                      stryCov_9fa48("6995");
                      // Calculate min, max, average
                      min = stryMutAct_9fa48("6996") ? Math.max(...scoresForMonth) : (stryCov_9fa48("6996"), Math.min(...scoresForMonth));
                      max = stryMutAct_9fa48("6997") ? Math.min(...scoresForMonth) : (stryCov_9fa48("6997"), Math.max(...scoresForMonth));
                      avg = Math.round(stryMutAct_9fa48("6998") ? scoresForMonth.reduce((sum, val) => sum + val, 0) * scoresForMonth.length : (stryCov_9fa48("6998"), scoresForMonth.reduce(stryMutAct_9fa48("6999") ? () => undefined : (stryCov_9fa48("6999"), (sum, val) => stryMutAct_9fa48("7000") ? sum - val : (stryCov_9fa48("7000"), sum + val)), 0) / scoresForMonth.length));
                    }
                  }

                  // Get the user's score if it exists for this month
                  if (stryMutAct_9fa48("7003") ? usagerId && programProject.lastIndex || programProject.lastIndex.score : stryMutAct_9fa48("7002") ? false : stryMutAct_9fa48("7001") ? true : (stryCov_9fa48("7001", "7002", "7003"), (stryMutAct_9fa48("7005") ? usagerId || programProject.lastIndex : stryMutAct_9fa48("7004") ? true : (stryCov_9fa48("7004", "7005"), usagerId && programProject.lastIndex)) && programProject.lastIndex.score)) {
                    if (stryMutAct_9fa48("7006")) {
                      {}
                    } else {
                      stryCov_9fa48("7006");
                      const userExam = await examRepository.findById(programProject.lastIndex.examId);
                      if (stryMutAct_9fa48("7009") ? userExam && userExam.createdAt >= startDate || userExam.createdAt <= endDate : stryMutAct_9fa48("7008") ? false : stryMutAct_9fa48("7007") ? true : (stryCov_9fa48("7007", "7008", "7009"), (stryMutAct_9fa48("7011") ? userExam || userExam.createdAt >= startDate : stryMutAct_9fa48("7010") ? true : (stryCov_9fa48("7010", "7011"), userExam && (stryMutAct_9fa48("7014") ? userExam.createdAt < startDate : stryMutAct_9fa48("7013") ? userExam.createdAt > startDate : stryMutAct_9fa48("7012") ? true : (stryCov_9fa48("7012", "7013", "7014"), userExam.createdAt >= startDate)))) && (stryMutAct_9fa48("7017") ? userExam.createdAt > endDate : stryMutAct_9fa48("7016") ? userExam.createdAt < endDate : stryMutAct_9fa48("7015") ? true : (stryCov_9fa48("7015", "7016", "7017"), userExam.createdAt <= endDate)))) {
                        if (stryMutAct_9fa48("7018")) {
                          {}
                        } else {
                          stryCov_9fa48("7018");
                          user = programProject.lastIndex.score;
                        }
                      }
                    }
                  }

                  // Format the month name (e.g. "JAN", "FEB", etc.)
                  const monthName = stryMutAct_9fa48("7019") ? startDate.toLocaleString("en-US", {
                    month: "short"
                  }).toLowerCase() : (stryCov_9fa48("7019"), startDate.toLocaleString("en-US", stryMutAct_9fa48("7021") ? {} : (stryCov_9fa48("7021"), {
                    month: "short"
                  })).toUpperCase());
                  monthsData.unshift(stryMutAct_9fa48("7023") ? {} : (stryCov_9fa48("7023"), {
                    month: monthName,
                    min,
                    max,
                    avg,
                    user
                  }));
                }
              }
              return stryMutAct_9fa48("7024") ? {} : (stryCov_9fa48("7024"), {
                monthly: monthsData,
                current: stryMutAct_9fa48("7025") ? {} : (stryCov_9fa48("7025"), {
                  initial: programProject.initialIndex ? programProject.initialIndex.score : 0,
                  audited: programProject.auditedIndex ? programProject.auditedIndex.score : 0,
                  last: programProject.lastIndex ? programProject.lastIndex.score : 0
                })
              });
            }
          } // If programId and projectId are not provided, display the global evolution of all exams
          else {
            if (stryMutAct_9fa48("7026")) {
              {}
            } else {
              stryCov_9fa48("7026");
              // Get all exams over the last 12 months
              const allExams = await examRepository.getAllExamsInPeriod(dateFrom, today);
              if (stryMutAct_9fa48("7029") ? !allExams && allExams.length === 0 : stryMutAct_9fa48("7028") ? false : stryMutAct_9fa48("7027") ? true : (stryCov_9fa48("7027", "7028", "7029"), (stryMutAct_9fa48("7030") ? allExams : (stryCov_9fa48("7030"), !allExams)) || (stryMutAct_9fa48("7032") ? allExams.length !== 0 : stryMutAct_9fa48("7031") ? false : (stryCov_9fa48("7031", "7032"), allExams.length === 0)))) {
                if (stryMutAct_9fa48("7033")) {
                  {}
                } else {
                  stryCov_9fa48("7033");
                  // Return empty data if no exam found
                  for (let i = 0; stryMutAct_9fa48("7036") ? i >= 12 : stryMutAct_9fa48("7035") ? i <= 12 : stryMutAct_9fa48("7034") ? false : (stryCov_9fa48("7034", "7035", "7036"), i < 12); stryMutAct_9fa48("7037") ? i-- : (stryCov_9fa48("7037"), i++)) {
                    if (stryMutAct_9fa48("7038")) {
                      {}
                    } else {
                      stryCov_9fa48("7038");
                      const startDate = new Date(today);
                      stryMutAct_9fa48("7039") ? startDate.setFullYear(today.getMonth() - i) : (stryCov_9fa48("7039"), startDate.setMonth(stryMutAct_9fa48("7040") ? today.getMonth() + i : (stryCov_9fa48("7040"), today.getMonth() - i)));
                      const monthName = stryMutAct_9fa48("7041") ? startDate.toLocaleString("en-US", {
                        month: "short"
                      }).toLowerCase() : (stryCov_9fa48("7041"), startDate.toLocaleString("en-US", stryMutAct_9fa48("7043") ? {} : (stryCov_9fa48("7043"), {
                        month: "short"
                      })).toUpperCase());
                      monthsData.unshift(stryMutAct_9fa48("7045") ? {} : (stryCov_9fa48("7045"), {
                        month: monthName,
                        min: 0,
                        max: 0,
                        avg: 0,
                        user: 0,
                        count: 0
                      }));
                    }
                  }
                  return stryMutAct_9fa48("7046") ? {} : (stryCov_9fa48("7046"), {
                    monthly: monthsData,
                    current: stryMutAct_9fa48("7047") ? {} : (stryCov_9fa48("7047"), {
                      initial: 0,
                      audited: 0,
                      last: 0
                    })
                  });
                }
              }

              // Calculate the confidence indices for all exams
              const cciPromises = allExams.map(stryMutAct_9fa48("7048") ? () => undefined : (stryCov_9fa48("7048"), exam => this.getConfidenceIndexNoCategory(exam._id)));
              const cciResults = await Promise.all(cciPromises);

              // Organize the results by month
              const grouped = {};
              allExams.forEach((exam, index) => {
                if (stryMutAct_9fa48("7049")) {
                  {}
                } else {
                  stryCov_9fa48("7049");
                  // Extract the month from the date
                  const date = new Date(exam.createdAt);
                  const monthName = stryMutAct_9fa48("7050") ? date.toLocaleString("en-US", {
                    month: "short"
                  }).toLowerCase() : (stryCov_9fa48("7050"), date.toLocaleString("en-US", stryMutAct_9fa48("7052") ? {} : (stryCov_9fa48("7052"), {
                    month: "short"
                  })).toUpperCase());
                  if (stryMutAct_9fa48("7056") ? false : stryMutAct_9fa48("7055") ? true : stryMutAct_9fa48("7054") ? grouped[monthName] : (stryCov_9fa48("7054", "7055", "7056"), !grouped[monthName])) {
                    if (stryMutAct_9fa48("7057")) {
                      {}
                    } else {
                      stryCov_9fa48("7057");
                      grouped[monthName] = stryMutAct_9fa48("7058") ? ["Stryker was here"] : (stryCov_9fa48("7058"), []);
                    }
                  }
                  grouped[monthName].push(stryMutAct_9fa48("7059") ? {} : (stryCov_9fa48("7059"), {
                    score: cciResults[index],
                    examId: exam._id,
                    usagerId: exam.usagerId
                  }));
                }
              });

              // For each month of the last 12 months
              for (let i = 0; stryMutAct_9fa48("7062") ? i >= 12 : stryMutAct_9fa48("7061") ? i <= 12 : stryMutAct_9fa48("7060") ? false : (stryCov_9fa48("7060", "7061", "7062"), i < 12); stryMutAct_9fa48("7063") ? i-- : (stryCov_9fa48("7063"), i++)) {
                if (stryMutAct_9fa48("7064")) {
                  {}
                } else {
                  stryCov_9fa48("7064");
                  const startDate = new Date(today);
                  stryMutAct_9fa48("7065") ? startDate.setFullYear(today.getMonth() - i) : (stryCov_9fa48("7065"), startDate.setMonth(stryMutAct_9fa48("7066") ? today.getMonth() + i : (stryCov_9fa48("7066"), today.getMonth() - i)));
                  const monthName = stryMutAct_9fa48("7067") ? startDate.toLocaleString("en-US", {
                    month: "short"
                  }).toLowerCase() : (stryCov_9fa48("7067"), startDate.toLocaleString("en-US", stryMutAct_9fa48("7069") ? {} : (stryCov_9fa48("7069"), {
                    month: "short"
                  })).toUpperCase());
                  const scoresThisMonth = stryMutAct_9fa48("7073") ? grouped[monthName] && [] : stryMutAct_9fa48("7072") ? false : stryMutAct_9fa48("7071") ? true : (stryCov_9fa48("7071", "7072", "7073"), grouped[monthName] || (stryMutAct_9fa48("7074") ? ["Stryker was here"] : (stryCov_9fa48("7074"), [])));

                  // Initialize default values
                  let min = 0;
                  let max = 0;
                  let avg = 0;
                  let user = 0;
                  let count = scoresThisMonth.length;
                  if (stryMutAct_9fa48("7078") ? count <= 0 : stryMutAct_9fa48("7077") ? count >= 0 : stryMutAct_9fa48("7076") ? false : stryMutAct_9fa48("7075") ? true : (stryCov_9fa48("7075", "7076", "7077", "7078"), count > 0)) {
                    if (stryMutAct_9fa48("7079")) {
                      {}
                    } else {
                      stryCov_9fa48("7079");
                      // Extract all scores for this month
                      const scores = scoresThisMonth.map(stryMutAct_9fa48("7080") ? () => undefined : (stryCov_9fa48("7080"), item => item.score));

                      // Calculate min, max, average
                      min = stryMutAct_9fa48("7081") ? Math.max(...scores) : (stryCov_9fa48("7081"), Math.min(...scores));
                      max = stryMutAct_9fa48("7082") ? Math.min(...scores) : (stryCov_9fa48("7082"), Math.max(...scores));
                      avg = Math.round(stryMutAct_9fa48("7083") ? scores.reduce((sum, val) => sum + val, 0) * count : (stryCov_9fa48("7083"), scores.reduce(stryMutAct_9fa48("7084") ? () => undefined : (stryCov_9fa48("7084"), (sum, val) => stryMutAct_9fa48("7085") ? sum - val : (stryCov_9fa48("7085"), sum + val)), 0) / count));

                      // If a usagerId is provided, find their score for this month
                      if (stryMutAct_9fa48("7087") ? false : stryMutAct_9fa48("7086") ? true : (stryCov_9fa48("7086", "7087"), usagerId)) {
                        if (stryMutAct_9fa48("7088")) {
                          {}
                        } else {
                          stryCov_9fa48("7088");
                          const userExam = scoresThisMonth.find(stryMutAct_9fa48("7089") ? () => undefined : (stryCov_9fa48("7089"), item => stryMutAct_9fa48("7092") ? item.usagerId || item.usagerId.toString() === usagerId.toString() : stryMutAct_9fa48("7091") ? false : stryMutAct_9fa48("7090") ? true : (stryCov_9fa48("7090", "7091", "7092"), item.usagerId && (stryMutAct_9fa48("7094") ? item.usagerId.toString() !== usagerId.toString() : stryMutAct_9fa48("7093") ? true : (stryCov_9fa48("7093", "7094"), item.usagerId.toString() === usagerId.toString())))));
                          if (stryMutAct_9fa48("7096") ? false : stryMutAct_9fa48("7095") ? true : (stryCov_9fa48("7095", "7096"), userExam)) {
                            if (stryMutAct_9fa48("7097")) {
                              {}
                            } else {
                              stryCov_9fa48("7097");
                              user = userExam.score;
                            }
                          }
                        }
                      }
                    }
                  }
                  monthsData.unshift(stryMutAct_9fa48("7098") ? {} : (stryCov_9fa48("7098"), {
                    month: monthName,
                    min,
                    max,
                    avg,
                    user,
                    count
                  }));
                }
              }

              // Calculate the current global values (averages)
              const allScores = stryMutAct_9fa48("7099") ? cciResults : (stryCov_9fa48("7099"), cciResults.filter(stryMutAct_9fa48("7100") ? () => undefined : (stryCov_9fa48("7100"), score => stryMutAct_9fa48("7104") ? score <= 0 : stryMutAct_9fa48("7103") ? score >= 0 : stryMutAct_9fa48("7102") ? false : stryMutAct_9fa48("7101") ? true : (stryCov_9fa48("7101", "7102", "7103", "7104"), score > 0))));
              const totalScore = allScores.reduce(stryMutAct_9fa48("7105") ? () => undefined : (stryCov_9fa48("7105"), (sum, val) => stryMutAct_9fa48("7106") ? sum - val : (stryCov_9fa48("7106"), sum + val)), 0);
              const avgScore = (stryMutAct_9fa48("7110") ? allScores.length <= 0 : stryMutAct_9fa48("7109") ? allScores.length >= 0 : stryMutAct_9fa48("7108") ? false : stryMutAct_9fa48("7107") ? true : (stryCov_9fa48("7107", "7108", "7109", "7110"), allScores.length > 0)) ? Math.round(stryMutAct_9fa48("7111") ? totalScore * allScores.length : (stryCov_9fa48("7111"), totalScore / allScores.length)) : 0;

              // User score if provided
              let userScore = 0;
              if (stryMutAct_9fa48("7113") ? false : stryMutAct_9fa48("7112") ? true : (stryCov_9fa48("7112", "7113"), usagerId)) {
                if (stryMutAct_9fa48("7114")) {
                  {}
                } else {
                  stryCov_9fa48("7114");
                  const userExams = stryMutAct_9fa48("7115") ? allExams : (stryCov_9fa48("7115"), allExams.filter(stryMutAct_9fa48("7116") ? () => undefined : (stryCov_9fa48("7116"), exam => stryMutAct_9fa48("7119") ? exam.usagerId || exam.usagerId.toString() === usagerId.toString() : stryMutAct_9fa48("7118") ? false : stryMutAct_9fa48("7117") ? true : (stryCov_9fa48("7117", "7118", "7119"), exam.usagerId && (stryMutAct_9fa48("7121") ? exam.usagerId.toString() !== usagerId.toString() : stryMutAct_9fa48("7120") ? true : (stryCov_9fa48("7120", "7121"), exam.usagerId.toString() === usagerId.toString()))))));
                  if (stryMutAct_9fa48("7125") ? userExams.length <= 0 : stryMutAct_9fa48("7124") ? userExams.length >= 0 : stryMutAct_9fa48("7123") ? false : stryMutAct_9fa48("7122") ? true : (stryCov_9fa48("7122", "7123", "7124", "7125"), userExams.length > 0)) {
                    if (stryMutAct_9fa48("7126")) {
                      {}
                    } else {
                      stryCov_9fa48("7126");
                      // Take the latest score
                      const latestExam = stryMutAct_9fa48("7127") ? userExams[0] : (stryCov_9fa48("7127"), userExams.sort(stryMutAct_9fa48("7128") ? () => undefined : (stryCov_9fa48("7128"), (a, b) => stryMutAct_9fa48("7129") ? new Date(b.createdAt) + new Date(a.createdAt) : (stryCov_9fa48("7129"), new Date(b.createdAt) - new Date(a.createdAt))))[0]);
                      const latestIndex = allExams.findIndex(stryMutAct_9fa48("7130") ? () => undefined : (stryCov_9fa48("7130"), exam => stryMutAct_9fa48("7133") ? exam._id.toString() !== latestExam._id.toString() : stryMutAct_9fa48("7132") ? false : stryMutAct_9fa48("7131") ? true : (stryCov_9fa48("7131", "7132", "7133"), exam._id.toString() === latestExam._id.toString())));
                      if (stryMutAct_9fa48("7136") ? latestIndex === -1 : stryMutAct_9fa48("7135") ? false : stryMutAct_9fa48("7134") ? true : (stryCov_9fa48("7134", "7135", "7136"), latestIndex !== (stryMutAct_9fa48("7137") ? +1 : (stryCov_9fa48("7137"), -1)))) {
                        if (stryMutAct_9fa48("7138")) {
                          {}
                        } else {
                          stryCov_9fa48("7138");
                          userScore = cciResults[latestIndex];
                        }
                      }
                    }
                  }
                }
              }
              return stryMutAct_9fa48("7139") ? {} : (stryCov_9fa48("7139"), {
                monthly: monthsData,
                current: stryMutAct_9fa48("7140") ? {} : (stryCov_9fa48("7140"), {
                  initial: 0,
                  // No concept of initial index in global
                  audited: 0,
                  // No concept of audited index in global
                  last: avgScore,
                  user: userScore
                }),
                totalExams: allExams.length
              });
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("7141")) {
          {}
        } else {
          stryCov_9fa48("7141");
          logger.error(`Error in getConfidenceIndexEvolution: ${error.message}`);
          if (stryMutAct_9fa48("7144") ? false : stryMutAct_9fa48("7143") ? true : (stryCov_9fa48("7143", "7144"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7145")) {
              {}
            } else {
              stryCov_9fa48("7145");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
}
module.exports = new ExamService();