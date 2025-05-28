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
const programProjectRepository = require("../repositories/ProgramProjectRepository");
const logger = require("../logger");
const ProgramProjectNotFoundError = require("../exceptions/programProject/ProgramProjectNotFoundError");
const InvalidProgramIdError = require("../exceptions/programProject/InvalidProgramIdError");
const InvalidProjectIdError = require("../exceptions/programProject/InvalidProjectIdError");
const InvalidExamIdError = require("../exceptions/programProject/InvalidExamIdError");
const InvalidPhaseIdError = require("../exceptions/phase/InvalidPhaseIdError");
const InvalidStepIdError = require("../exceptions/step/InvalidStepIdError");
const InvalidScoreError = require("../exceptions/programProject/InvalidScoreError");
const InvalidIndexTypeError = require("../exceptions/programProject/InvalidIndexTypeError");
const CustomError = require("../exceptions/CustomError");
const ProjectService = require("./ProjectService");
const ProgramService = require("./ProgramService");
const ExamService = require("./ExamService");
const {
  Marginal_Category
} = require("../utils/enum");
const ExamRepository = require("../repositories/ExamRepository");
const ImprintService = require("./ImprintService");
const mongoose = require("mongoose");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");

// Cache pour les indices de confiance
const confidenceIndexCache = stryMutAct_9fa48("8645") ? {} : (stryCov_9fa48("8645"), {
  data: new Map(),
  expiration: new Map(),
  CACHE_DURATION: stryMutAct_9fa48("8646") ? 24 * 60 * 60 / 1000 : (stryCov_9fa48("8646"), (stryMutAct_9fa48("8647") ? 24 * 60 / 60 : (stryCov_9fa48("8647"), (stryMutAct_9fa48("8648") ? 24 / 60 : (stryCov_9fa48("8648"), 24 * 60)) * 60)) * 1000),
  // 24 heures en millisecondes

  // Ajouter une entrée au cache
  set(examId, data) {
    if (stryMutAct_9fa48("8649")) {
      {}
    } else {
      stryCov_9fa48("8649");
      this.data.set(examId, data);
      this.expiration.set(examId, stryMutAct_9fa48("8650") ? Date.now() - this.CACHE_DURATION : (stryCov_9fa48("8650"), Date.now() + this.CACHE_DURATION));
    }
  },
  // Récupérer une entrée du cache
  get(examId) {
    if (stryMutAct_9fa48("8651")) {
      {}
    } else {
      stryCov_9fa48("8651");
      // Vérifier si l'entrée existe et n'est pas expirée
      if (stryMutAct_9fa48("8654") ? this.data.has(examId) || Date.now() < this.expiration.get(examId) : stryMutAct_9fa48("8653") ? false : stryMutAct_9fa48("8652") ? true : (stryCov_9fa48("8652", "8653", "8654"), this.data.has(examId) && (stryMutAct_9fa48("8657") ? Date.now() >= this.expiration.get(examId) : stryMutAct_9fa48("8656") ? Date.now() <= this.expiration.get(examId) : stryMutAct_9fa48("8655") ? true : (stryCov_9fa48("8655", "8656", "8657"), Date.now() < this.expiration.get(examId))))) {
        if (stryMutAct_9fa48("8658")) {
          {}
        } else {
          stryCov_9fa48("8658");
          return this.data.get(examId);
        }
      }
      return null;
    }
  },
  // Vérifier si une entrée est dans le cache et valide
  has(examId) {
    if (stryMutAct_9fa48("8659")) {
      {}
    } else {
      stryCov_9fa48("8659");
      return stryMutAct_9fa48("8662") ? this.data.has(examId) || Date.now() < this.expiration.get(examId) : stryMutAct_9fa48("8661") ? false : stryMutAct_9fa48("8660") ? true : (stryCov_9fa48("8660", "8661", "8662"), this.data.has(examId) && (stryMutAct_9fa48("8665") ? Date.now() >= this.expiration.get(examId) : stryMutAct_9fa48("8664") ? Date.now() <= this.expiration.get(examId) : stryMutAct_9fa48("8663") ? true : (stryCov_9fa48("8663", "8664", "8665"), Date.now() < this.expiration.get(examId))));
    }
  },
  // Supprimer une entrée du cache
  delete(examId) {
    if (stryMutAct_9fa48("8666")) {
      {}
    } else {
      stryCov_9fa48("8666");
      this.data.delete(examId);
      this.expiration.delete(examId);
    }
  },
  // Nettoyer les entrées expirées
  cleanup() {
    if (stryMutAct_9fa48("8667")) {
      {}
    } else {
      stryCov_9fa48("8667");
      const now = Date.now();
      for (const [examId, expiry] of this.expiration.entries()) {
        if (stryMutAct_9fa48("8668")) {
          {}
        } else {
          stryCov_9fa48("8668");
          if (stryMutAct_9fa48("8672") ? now <= expiry : stryMutAct_9fa48("8671") ? now >= expiry : stryMutAct_9fa48("8670") ? false : stryMutAct_9fa48("8669") ? true : (stryCov_9fa48("8669", "8670", "8671", "8672"), now > expiry)) {
            if (stryMutAct_9fa48("8673")) {
              {}
            } else {
              stryCov_9fa48("8673");
              this.delete(examId);
            }
          }
        }
      }
    }
  }
});

// Nettoyer le cache toutes les heures
setInterval(() => {
  if (stryMutAct_9fa48("8674")) {
    {}
  } else {
    stryCov_9fa48("8674");
    confidenceIndexCache.cleanup();
  }
}, 3600000); // 1 heure en millisecondes

/**
 * Service class for ProgramProject
 * Contains business logic for program-project relationship operations
 */
class ProgramProjectService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    if (stryMutAct_9fa48("8675")) {
      {}
    } else {
      stryCov_9fa48("8675");
      return mongoose.Types.ObjectId.isValid(id);
    }
  }

  /**
   * Create a new program-project relationship
   * @param {Object} programProjectData - ProgramProject data
   * @returns {Promise<Object>} Created ProgramProject
   */
  async createProgramProject(programProjectData) {
    if (stryMutAct_9fa48("8676")) {
      {}
    } else {
      stryCov_9fa48("8676");
      try {
        if (stryMutAct_9fa48("8677")) {
          {}
        } else {
          stryCov_9fa48("8677");
          const {
            programId,
            projectId
          } = programProjectData;

          // Check if required fields are present
          if (stryMutAct_9fa48("8680") ? false : stryMutAct_9fa48("8679") ? true : stryMutAct_9fa48("8678") ? programId : (stryCov_9fa48("8678", "8679", "8680"), !programId)) {
            if (stryMutAct_9fa48("8681")) {
              {}
            } else {
              stryCov_9fa48("8681");
              logger.error("Missing required field: programId");
              throw new InvalidProgramIdError();
            }
          }
          if (stryMutAct_9fa48("8685") ? false : stryMutAct_9fa48("8684") ? true : stryMutAct_9fa48("8683") ? projectId : (stryCov_9fa48("8683", "8684", "8685"), !projectId)) {
            if (stryMutAct_9fa48("8686")) {
              {}
            } else {
              stryCov_9fa48("8686");
              logger.error("Missing required field: projectId");
              throw new InvalidProjectIdError();
            }
          }
          if (stryMutAct_9fa48("8690") ? !programProjectData.initialIndex && !programProjectData.initialIndex.examId : stryMutAct_9fa48("8689") ? false : stryMutAct_9fa48("8688") ? true : (stryCov_9fa48("8688", "8689", "8690"), (stryMutAct_9fa48("8691") ? programProjectData.initialIndex : (stryCov_9fa48("8691"), !programProjectData.initialIndex)) || (stryMutAct_9fa48("8692") ? programProjectData.initialIndex.examId : (stryCov_9fa48("8692"), !programProjectData.initialIndex.examId)))) {
            if (stryMutAct_9fa48("8693")) {
              {}
            } else {
              stryCov_9fa48("8693");
              logger.error("Missing required field: initialIndex.examId");
              throw new InvalidExamIdError();
            }
          }

          // Make sure phases_status is present and contains at least one phase
          if (stryMutAct_9fa48("8697") ? (!programProjectData.phases_status || !Array.isArray(programProjectData.phases_status)) && programProjectData.phases_status.length === 0 : stryMutAct_9fa48("8696") ? false : stryMutAct_9fa48("8695") ? true : (stryCov_9fa48("8695", "8696", "8697"), (stryMutAct_9fa48("8699") ? !programProjectData.phases_status && !Array.isArray(programProjectData.phases_status) : stryMutAct_9fa48("8698") ? false : (stryCov_9fa48("8698", "8699"), (stryMutAct_9fa48("8700") ? programProjectData.phases_status : (stryCov_9fa48("8700"), !programProjectData.phases_status)) || (stryMutAct_9fa48("8701") ? Array.isArray(programProjectData.phases_status) : (stryCov_9fa48("8701"), !Array.isArray(programProjectData.phases_status))))) || (stryMutAct_9fa48("8703") ? programProjectData.phases_status.length !== 0 : stryMutAct_9fa48("8702") ? false : (stryCov_9fa48("8702", "8703"), programProjectData.phases_status.length === 0)))) {
            if (stryMutAct_9fa48("8704")) {
              {}
            } else {
              stryCov_9fa48("8704");
              logger.error("Missing required field: phases_status");
              throw new InvalidPhaseIdError();
            }
          }

          // Validate the first phase has a phaseId
          if (stryMutAct_9fa48("8708") ? false : stryMutAct_9fa48("8707") ? true : stryMutAct_9fa48("8706") ? programProjectData.phases_status[0].phaseId : (stryCov_9fa48("8706", "8707", "8708"), !programProjectData.phases_status[0].phaseId)) {
            if (stryMutAct_9fa48("8709")) {
              {}
            } else {
              stryCov_9fa48("8709");
              logger.error("Missing required field: phases_status[0].phaseId");
              throw new InvalidPhaseIdError();
            }
          }

          // Validate the first phase has steps and the first step has a stepId
          if (stryMutAct_9fa48("8713") ? (!programProjectData.phases_status[0].steps || !Array.isArray(programProjectData.phases_status[0].steps) || programProjectData.phases_status[0].steps.length === 0) && !programProjectData.phases_status[0].steps[0].stepId : stryMutAct_9fa48("8712") ? false : stryMutAct_9fa48("8711") ? true : (stryCov_9fa48("8711", "8712", "8713"), (stryMutAct_9fa48("8715") ? (!programProjectData.phases_status[0].steps || !Array.isArray(programProjectData.phases_status[0].steps)) && programProjectData.phases_status[0].steps.length === 0 : stryMutAct_9fa48("8714") ? false : (stryCov_9fa48("8714", "8715"), (stryMutAct_9fa48("8717") ? !programProjectData.phases_status[0].steps && !Array.isArray(programProjectData.phases_status[0].steps) : stryMutAct_9fa48("8716") ? false : (stryCov_9fa48("8716", "8717"), (stryMutAct_9fa48("8718") ? programProjectData.phases_status[0].steps : (stryCov_9fa48("8718"), !programProjectData.phases_status[0].steps)) || (stryMutAct_9fa48("8719") ? Array.isArray(programProjectData.phases_status[0].steps) : (stryCov_9fa48("8719"), !Array.isArray(programProjectData.phases_status[0].steps))))) || (stryMutAct_9fa48("8721") ? programProjectData.phases_status[0].steps.length !== 0 : stryMutAct_9fa48("8720") ? false : (stryCov_9fa48("8720", "8721"), programProjectData.phases_status[0].steps.length === 0)))) || (stryMutAct_9fa48("8722") ? programProjectData.phases_status[0].steps[0].stepId : (stryCov_9fa48("8722"), !programProjectData.phases_status[0].steps[0].stepId)))) {
            if (stryMutAct_9fa48("8723")) {
              {}
            } else {
              stryCov_9fa48("8723");
              logger.error("Missing required field: steps or stepId");
              throw new CustomError("MISSING_STEP_ID", 400, stryMutAct_9fa48("8726") ? {} : (stryCov_9fa48("8726"), {
                en: "Step ID is required",
                fr: "L'ID de l'étape est requis"
              }));
            }
          }

          // Validate programId format and existence
          if (stryMutAct_9fa48("8731") ? false : stryMutAct_9fa48("8730") ? true : stryMutAct_9fa48("8729") ? this.isValidObjectId(programId) : (stryCov_9fa48("8729", "8730", "8731"), !this.isValidObjectId(programId))) {
            if (stryMutAct_9fa48("8732")) {
              {}
            } else {
              stryCov_9fa48("8732");
              logger.error(`Invalid programId format: ${programId}`);
              throw new ProgramNotFoundError();
            }
          }

          // Verify program exists
          try {
            if (stryMutAct_9fa48("8734")) {
              {}
            } else {
              stryCov_9fa48("8734");
              await ProgramService.getProgramById(programId);
            }
          } catch (error) {
            if (stryMutAct_9fa48("8735")) {
              {}
            } else {
              stryCov_9fa48("8735");
              logger.error(`Program not found: ${programId}`);
              throw new ProgramNotFoundError();
            }
          }

          // Validate projectId format and existence
          if (stryMutAct_9fa48("8739") ? false : stryMutAct_9fa48("8738") ? true : stryMutAct_9fa48("8737") ? this.isValidObjectId(projectId) : (stryCov_9fa48("8737", "8738", "8739"), !this.isValidObjectId(projectId))) {
            if (stryMutAct_9fa48("8740")) {
              {}
            } else {
              stryCov_9fa48("8740");
              logger.error(`Invalid projectId format: ${projectId}`);
              throw new ProjectNotFoundError();
            }
          }

          // Verify project exists
          try {
            if (stryMutAct_9fa48("8742")) {
              {}
            } else {
              stryCov_9fa48("8742");
              await ProjectService.getProjectById(projectId);
            }
          } catch (error) {
            if (stryMutAct_9fa48("8743")) {
              {}
            } else {
              stryCov_9fa48("8743");
              logger.error(`Project not found: ${projectId}`);
              throw new ProjectNotFoundError();
            }
          }

          // Validate exam ID format and existence
          const examId = programProjectData.initialIndex.examId;
          if (stryMutAct_9fa48("8747") ? false : stryMutAct_9fa48("8746") ? true : stryMutAct_9fa48("8745") ? this.isValidObjectId(examId) : (stryCov_9fa48("8745", "8746", "8747"), !this.isValidObjectId(examId))) {
            if (stryMutAct_9fa48("8748")) {
              {}
            } else {
              stryCov_9fa48("8748");
              logger.error(`Invalid examId format: ${examId}`);
              throw new InvalidExamIdError();
            }
          }

          // Verify exam exists
          try {
            if (stryMutAct_9fa48("8750")) {
              {}
            } else {
              stryCov_9fa48("8750");
              await ExamService.getExamById(examId);
            }
          } catch (error) {
            if (stryMutAct_9fa48("8751")) {
              {}
            } else {
              stryCov_9fa48("8751");
              logger.error(`Exam not found: ${examId}`);
              throw new InvalidExamIdError();
            }
          }

          // Validate phase and step IDs
          for (const phase of programProjectData.phases_status) {
            if (stryMutAct_9fa48("8753")) {
              {}
            } else {
              stryCov_9fa48("8753");
              if (stryMutAct_9fa48("8756") ? false : stryMutAct_9fa48("8755") ? true : stryMutAct_9fa48("8754") ? this.isValidObjectId(phase.phaseId) : (stryCov_9fa48("8754", "8755", "8756"), !this.isValidObjectId(phase.phaseId))) {
                if (stryMutAct_9fa48("8757")) {
                  {}
                } else {
                  stryCov_9fa48("8757");
                  logger.error(`Invalid phaseId format: ${phase.phaseId}`);
                  throw new InvalidPhaseIdError();
                }
              }

              // Validate step IDs
              if (stryMutAct_9fa48("8761") ? phase.steps || Array.isArray(phase.steps) : stryMutAct_9fa48("8760") ? false : stryMutAct_9fa48("8759") ? true : (stryCov_9fa48("8759", "8760", "8761"), phase.steps && Array.isArray(phase.steps))) {
                if (stryMutAct_9fa48("8762")) {
                  {}
                } else {
                  stryCov_9fa48("8762");
                  for (const step of phase.steps) {
                    if (stryMutAct_9fa48("8763")) {
                      {}
                    } else {
                      stryCov_9fa48("8763");
                      if (stryMutAct_9fa48("8766") ? false : stryMutAct_9fa48("8765") ? true : stryMutAct_9fa48("8764") ? this.isValidObjectId(step.stepId) : (stryCov_9fa48("8764", "8765", "8766"), !this.isValidObjectId(step.stepId))) {
                        if (stryMutAct_9fa48("8767")) {
                          {}
                        } else {
                          stryCov_9fa48("8767");
                          logger.error(`Invalid stepId format: ${step.stepId}`);
                          throw new InvalidStepIdError();
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          logger.info(`Creating new program-project relationship: Program ${programId}, Project ${projectId}`);

          // Check if relationship already exists
          const existing = await programProjectRepository.findByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("8771") ? false : stryMutAct_9fa48("8770") ? true : (stryCov_9fa48("8770", "8771"), existing)) {
            if (stryMutAct_9fa48("8772")) {
              {}
            } else {
              stryCov_9fa48("8772");
              logger.warn(`Program-project relationship already exists for Program ${programId} and Project ${projectId}`);
              return existing;
            }
          }
          const programProject = await programProjectRepository.create(programProjectData);
          logger.info(`Program-project relationship created successfully with ID: ${programProject._id}`);
          return programProject;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8775")) {
          {}
        } else {
          stryCov_9fa48("8775");
          if (stryMutAct_9fa48("8777") ? false : stryMutAct_9fa48("8776") ? true : (stryCov_9fa48("8776", "8777"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8778")) {
              {}
            } else {
              stryCov_9fa48("8778");
              throw error;
            }
          }
          logger.error(`Error creating program-project relationship: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get program-project relationship by ID
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectById(id) {
    if (stryMutAct_9fa48("8780")) {
      {}
    } else {
      stryCov_9fa48("8780");
      try {
        if (stryMutAct_9fa48("8781")) {
          {}
        } else {
          stryCov_9fa48("8781");
          logger.info(`Getting program-project relationship by ID: ${id}`);
          const programProject = await programProjectRepository.findById(id);
          if (stryMutAct_9fa48("8785") ? false : stryMutAct_9fa48("8784") ? true : stryMutAct_9fa48("8783") ? programProject : (stryCov_9fa48("8783", "8784", "8785"), !programProject)) {
            if (stryMutAct_9fa48("8786")) {
              {}
            } else {
              stryCov_9fa48("8786");
              logger.warn(`Program-project relationship not found with ID: ${id}`);
              throw new ProgramProjectNotFoundError();
            }
          }
          return programProject;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8788")) {
          {}
        } else {
          stryCov_9fa48("8788");
          if (stryMutAct_9fa48("8790") ? false : stryMutAct_9fa48("8789") ? true : (stryCov_9fa48("8789", "8790"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8791")) {
              {}
            } else {
              stryCov_9fa48("8791");
              throw error;
            }
          }
          logger.error(`Error getting program-project relationship by ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get program-project relationship by program and project IDs
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} ProgramProject data
   */
  async getProgramProjectByProgramAndProject(programId, projectId) {
    if (stryMutAct_9fa48("8793")) {
      {}
    } else {
      stryCov_9fa48("8793");
      try {
        if (stryMutAct_9fa48("8794")) {
          {}
        } else {
          stryCov_9fa48("8794");
          logger.info(`Getting program-project relationship for Program ${programId} and Project ${projectId}`);
          const programProject = await programProjectRepository.findByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("8798") ? false : stryMutAct_9fa48("8797") ? true : stryMutAct_9fa48("8796") ? programProject : (stryCov_9fa48("8796", "8797", "8798"), !programProject)) {
            if (stryMutAct_9fa48("8799")) {
              {}
            } else {
              stryCov_9fa48("8799");
              logger.warn(`Program-project relationship not found for Program ${programId} and Project ${projectId}`);
              throw new ProgramProjectNotFoundError();
            }
          }
          return programProject;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8801")) {
          {}
        } else {
          stryCov_9fa48("8801");
          if (stryMutAct_9fa48("8803") ? false : stryMutAct_9fa48("8802") ? true : (stryCov_9fa48("8802", "8803"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8804")) {
              {}
            } else {
              stryCov_9fa48("8804");
              throw error;
            }
          }
          logger.error(`Error getting program-project relationship by program and project: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all program-project relationships for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProgramId(programId) {
    if (stryMutAct_9fa48("8806")) {
      {}
    } else {
      stryCov_9fa48("8806");
      try {
        if (stryMutAct_9fa48("8807")) {
          {}
        } else {
          stryCov_9fa48("8807");
          logger.info(`Getting program-project relationships for Program ${programId}`);
          const programProjects = await programProjectRepository.findByProgramId(programId);
          return programProjects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8809")) {
          {}
        } else {
          stryCov_9fa48("8809");
          logger.error(`Error getting program-project relationships by program ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all program-project relationships for a project
   * @param {string} projectId - Project ID
   * @returns {Promise<Array>} List of ProgramProjects
   */
  async getProgramProjectsByProjectId(projectId) {
    if (stryMutAct_9fa48("8811")) {
      {}
    } else {
      stryCov_9fa48("8811");
      try {
        if (stryMutAct_9fa48("8812")) {
          {}
        } else {
          stryCov_9fa48("8812");
          logger.info(`Getting program-project relationships for Project ${projectId}`);
          const programProjects = await programProjectRepository.findByProjectId(projectId);
          return programProjects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8814")) {
          {}
        } else {
          stryCov_9fa48("8814");
          logger.error(`Error getting program-project relationships by project ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {Object} updateData - Updated ProgramProject data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateProgramProject(id, updateData) {
    if (stryMutAct_9fa48("8816")) {
      {}
    } else {
      stryCov_9fa48("8816");
      try {
        if (stryMutAct_9fa48("8817")) {
          {}
        } else {
          stryCov_9fa48("8817");
          logger.info(`Updating program-project relationship with ID: ${id}`);

          // Verify relationship exists
          const existing = await programProjectRepository.findById(id);
          if (stryMutAct_9fa48("8821") ? false : stryMutAct_9fa48("8820") ? true : stryMutAct_9fa48("8819") ? existing : (stryCov_9fa48("8819", "8820", "8821"), !existing)) {
            if (stryMutAct_9fa48("8822")) {
              {}
            } else {
              stryCov_9fa48("8822");
              logger.warn(`Program-project relationship not found for update with ID: ${id}`);
              throw new ProgramProjectNotFoundError();
            }
          }
          const updated = await programProjectRepository.update(id, updateData);
          logger.info(`Program-project relationship updated successfully: ${updated._id}`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8825")) {
          {}
        } else {
          stryCov_9fa48("8825");
          if (stryMutAct_9fa48("8827") ? false : stryMutAct_9fa48("8826") ? true : (stryCov_9fa48("8826", "8827"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8828")) {
              {}
            } else {
              stryCov_9fa48("8828");
              throw error;
            }
          }
          logger.error(`Error updating program-project relationship: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Delete a program-project relationship
   * @param {string} id - ProgramProject ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProgramProject(id) {
    if (stryMutAct_9fa48("8830")) {
      {}
    } else {
      stryCov_9fa48("8830");
      try {
        if (stryMutAct_9fa48("8831")) {
          {}
        } else {
          stryCov_9fa48("8831");
          logger.info(`Deleting program-project relationship with ID: ${id}`);

          // Verify relationship exists
          const existing = await programProjectRepository.findById(id);
          if (stryMutAct_9fa48("8835") ? false : stryMutAct_9fa48("8834") ? true : stryMutAct_9fa48("8833") ? existing : (stryCov_9fa48("8833", "8834", "8835"), !existing)) {
            if (stryMutAct_9fa48("8836")) {
              {}
            } else {
              stryCov_9fa48("8836");
              logger.warn(`Program-project relationship not found for deletion with ID: ${id}`);
              throw new ProgramProjectNotFoundError();
            }
          }
          await programProjectRepository.delete(id);
          logger.info(`Program-project relationship deleted successfully: ${id}`);
          return stryMutAct_9fa48("8839") ? {} : (stryCov_9fa48("8839"), {
            success: stryMutAct_9fa48("8840") ? false : (stryCov_9fa48("8840"), true),
            message: "Program-project relationship deleted successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8842")) {
          {}
        } else {
          stryCov_9fa48("8842");
          if (stryMutAct_9fa48("8844") ? false : stryMutAct_9fa48("8843") ? true : (stryCov_9fa48("8843", "8844"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8845")) {
              {}
            } else {
              stryCov_9fa48("8845");
              throw error;
            }
          }
          logger.error(`Error deleting program-project relationship: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a phase status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updatePhaseStatus(programId, projectId, phaseId, status) {
    if (stryMutAct_9fa48("8847")) {
      {}
    } else {
      stryCov_9fa48("8847");
      try {
        if (stryMutAct_9fa48("8848")) {
          {}
        } else {
          stryCov_9fa48("8848");
          logger.info(`Updating phase status for Program ${programId}, Project ${projectId}, Phase ${phaseId} to ${status}`);

          // Verify relationship exists
          const existing = await programProjectRepository.findByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("8852") ? false : stryMutAct_9fa48("8851") ? true : stryMutAct_9fa48("8850") ? existing : (stryCov_9fa48("8850", "8851", "8852"), !existing)) {
            if (stryMutAct_9fa48("8853")) {
              {}
            } else {
              stryCov_9fa48("8853");
              logger.warn(`Program-project relationship not found for phase status update`);
              throw new ProgramProjectNotFoundError();
            }
          }
          const updated = await programProjectRepository.updatePhaseStatus(programId, projectId, phaseId, status);
          logger.info(`Phase status updated successfully`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8856")) {
          {}
        } else {
          stryCov_9fa48("8856");
          if (stryMutAct_9fa48("8858") ? false : stryMutAct_9fa48("8857") ? true : (stryCov_9fa48("8857", "8858"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8859")) {
              {}
            } else {
              stryCov_9fa48("8859");
              throw error;
            }
          }
          logger.error(`Error updating phase status: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a step status
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {string} phaseId - Phase ID
   * @param {string} stepId - Step ID
   * @param {string} status - New status
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateStepStatus(programId, projectId, phaseId, stepId, status) {
    if (stryMutAct_9fa48("8861")) {
      {}
    } else {
      stryCov_9fa48("8861");
      try {
        if (stryMutAct_9fa48("8862")) {
          {}
        } else {
          stryCov_9fa48("8862");
          logger.info(`Updating step status for Program ${programId}, Project ${projectId}, Phase ${phaseId}, Step ${stepId} to ${status}`);

          // Verify relationship exists
          const existing = await programProjectRepository.findByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("8866") ? false : stryMutAct_9fa48("8865") ? true : stryMutAct_9fa48("8864") ? existing : (stryCov_9fa48("8864", "8865", "8866"), !existing)) {
            if (stryMutAct_9fa48("8867")) {
              {}
            } else {
              stryCov_9fa48("8867");
              logger.warn(`Program-project relationship not found for step status update`);
              throw new ProgramProjectNotFoundError();
            }
          }
          const updated = await programProjectRepository.updateStepStatus(programId, projectId, phaseId, stepId, status);
          logger.info(`Step status updated successfully`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8870")) {
          {}
        } else {
          stryCov_9fa48("8870");
          if (stryMutAct_9fa48("8872") ? false : stryMutAct_9fa48("8871") ? true : (stryCov_9fa48("8871", "8872"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8873")) {
              {}
            } else {
              stryCov_9fa48("8873");
              throw error;
            }
          }
          logger.error(`Error updating step status: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Add a phase to a program-project relationship
   * @param {string} programId - Program ID
   * @param {string} projectId - Project ID
   * @param {Object} phaseData - Phase data
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async addPhase(programId, projectId, phaseData) {
    if (stryMutAct_9fa48("8875")) {
      {}
    } else {
      stryCov_9fa48("8875");
      try {
        if (stryMutAct_9fa48("8876")) {
          {}
        } else {
          stryCov_9fa48("8876");
          logger.info(`Adding phase to Program ${programId}, Project ${projectId}`);

          // Verify relationship exists
          const existing = await programProjectRepository.findByProgramAndProject(programId, projectId);
          if (stryMutAct_9fa48("8880") ? false : stryMutAct_9fa48("8879") ? true : stryMutAct_9fa48("8878") ? existing : (stryCov_9fa48("8878", "8879", "8880"), !existing)) {
            if (stryMutAct_9fa48("8881")) {
              {}
            } else {
              stryCov_9fa48("8881");
              logger.warn(`Program-project relationship not found for adding phase`);
              throw new ProgramProjectNotFoundError();
            }
          }
          const updated = await programProjectRepository.addPhaseStatus(programId, projectId, phaseData);
          logger.info(`Phase added successfully`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8884")) {
          {}
        } else {
          stryCov_9fa48("8884");
          if (stryMutAct_9fa48("8886") ? false : stryMutAct_9fa48("8885") ? true : (stryCov_9fa48("8885", "8886"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8887")) {
              {}
            } else {
              stryCov_9fa48("8887");
              throw error;
            }
          }
          logger.error(`Error adding phase: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update index for a program-project relationship
   * @param {string} id - ProgramProject ID
   * @param {string} indexType - Type of index to update
   * @param {string} examId - Exam ID
   * @param {number} score - Score value
   * @returns {Promise<Object>} Updated ProgramProject
   */
  async updateIndex(id, indexType, examId, score) {
    if (stryMutAct_9fa48("8889")) {
      {}
    } else {
      stryCov_9fa48("8889");
      try {
        if (stryMutAct_9fa48("8890")) {
          {}
        } else {
          stryCov_9fa48("8890");
          logger.info(`Updating ${indexType} index for program-project ${id} with exam ${examId} and score ${score}`);

          // Validate input parameters
          if (stryMutAct_9fa48("8894") ? !indexType && !["initialIndex", "finalIndex"].includes(indexType) : stryMutAct_9fa48("8893") ? false : stryMutAct_9fa48("8892") ? true : (stryCov_9fa48("8892", "8893", "8894"), (stryMutAct_9fa48("8895") ? indexType : (stryCov_9fa48("8895"), !indexType)) || (stryMutAct_9fa48("8896") ? ["initialIndex", "finalIndex"].includes(indexType) : (stryCov_9fa48("8896"), !(stryMutAct_9fa48("8897") ? [] : (stryCov_9fa48("8897"), ["initialIndex", "finalIndex"])).includes(indexType))))) {
            if (stryMutAct_9fa48("8900")) {
              {}
            } else {
              stryCov_9fa48("8900");
              logger.error(`Invalid index type: ${indexType}`);
              throw new InvalidIndexTypeError();
            }
          }
          if (stryMutAct_9fa48("8904") ? !examId && !examId.match(/^[0-9a-fA-F]{24}$/) : stryMutAct_9fa48("8903") ? false : stryMutAct_9fa48("8902") ? true : (stryCov_9fa48("8902", "8903", "8904"), (stryMutAct_9fa48("8905") ? examId : (stryCov_9fa48("8905"), !examId)) || (stryMutAct_9fa48("8906") ? examId.match(/^[0-9a-fA-F]{24}$/) : (stryCov_9fa48("8906"), !examId.match(stryMutAct_9fa48("8910") ? /^[^0-9a-fA-F]{24}$/ : stryMutAct_9fa48("8909") ? /^[0-9a-fA-F]$/ : stryMutAct_9fa48("8908") ? /^[0-9a-fA-F]{24}/ : stryMutAct_9fa48("8907") ? /[0-9a-fA-F]{24}$/ : (stryCov_9fa48("8907", "8908", "8909", "8910"), /^[0-9a-fA-F]{24}$/)))))) {
            if (stryMutAct_9fa48("8911")) {
              {}
            } else {
              stryCov_9fa48("8911");
              logger.error(`Invalid examId: ${examId}`);
              throw new InvalidExamIdError();
            }
          }
          if (stryMutAct_9fa48("8915") ? (typeof score !== "number" || score < 0) && score > 100 : stryMutAct_9fa48("8914") ? false : stryMutAct_9fa48("8913") ? true : (stryCov_9fa48("8913", "8914", "8915"), (stryMutAct_9fa48("8917") ? typeof score !== "number" && score < 0 : stryMutAct_9fa48("8916") ? false : (stryCov_9fa48("8916", "8917"), (stryMutAct_9fa48("8919") ? typeof score === "number" : stryMutAct_9fa48("8918") ? false : (stryCov_9fa48("8918", "8919"), typeof score !== "number")) || (stryMutAct_9fa48("8923") ? score >= 0 : stryMutAct_9fa48("8922") ? score <= 0 : stryMutAct_9fa48("8921") ? false : (stryCov_9fa48("8921", "8922", "8923"), score < 0)))) || (stryMutAct_9fa48("8926") ? score <= 100 : stryMutAct_9fa48("8925") ? score >= 100 : stryMutAct_9fa48("8924") ? false : (stryCov_9fa48("8924", "8925", "8926"), score > 100)))) {
            if (stryMutAct_9fa48("8927")) {
              {}
            } else {
              stryCov_9fa48("8927");
              logger.error(`Invalid score: ${score}`);
              throw new InvalidScoreError();
            }
          }

          // Verify relationship exists
          const existing = await programProjectRepository.findById(id);
          if (stryMutAct_9fa48("8931") ? false : stryMutAct_9fa48("8930") ? true : stryMutAct_9fa48("8929") ? existing : (stryCov_9fa48("8929", "8930", "8931"), !existing)) {
            if (stryMutAct_9fa48("8932")) {
              {}
            } else {
              stryCov_9fa48("8932");
              logger.warn(`Program-project relationship not found for update with ID: ${id}`);
              throw new ProgramProjectNotFoundError();
            }
          }
          const indexData = stryMutAct_9fa48("8934") ? {} : (stryCov_9fa48("8934"), {
            examId,
            score
          });
          const updated = await programProjectRepository.updateIndex(id, indexType, indexData);
          logger.info(`Program-project ${indexType} index updated successfully: ${updated._id}`);
          return updated;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8936")) {
          {}
        } else {
          stryCov_9fa48("8936");
          if (stryMutAct_9fa48("8938") ? false : stryMutAct_9fa48("8937") ? true : (stryCov_9fa48("8937", "8938"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8939")) {
              {}
            } else {
              stryCov_9fa48("8939");
              throw error;
            }
          }
          logger.error(`Error updating program-project index: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Determine the category based on the score
   * @param {number} score - The score to evaluate
   * @returns {string} The corresponding category
   */
  determineCategory(score) {
    if (stryMutAct_9fa48("8941")) {
      {}
    } else {
      stryCov_9fa48("8941");
      let left = 0;
      let right = stryMutAct_9fa48("8942") ? Marginal_Category.length + 1 : (stryCov_9fa48("8942"), Marginal_Category.length - 1);

      // Binary search to find the appropriate category
      while (stryMutAct_9fa48("8945") ? left > right : stryMutAct_9fa48("8944") ? left < right : stryMutAct_9fa48("8943") ? false : (stryCov_9fa48("8943", "8944", "8945"), left <= right)) {
        if (stryMutAct_9fa48("8946")) {
          {}
        } else {
          stryCov_9fa48("8946");
          const mid = Math.floor(stryMutAct_9fa48("8947") ? (left + right) * 2 : (stryCov_9fa48("8947"), (stryMutAct_9fa48("8948") ? left - right : (stryCov_9fa48("8948"), left + right)) / 2));
          if (stryMutAct_9fa48("8952") ? score >= Marginal_Category[mid].threshold : stryMutAct_9fa48("8951") ? score <= Marginal_Category[mid].threshold : stryMutAct_9fa48("8950") ? false : stryMutAct_9fa48("8949") ? true : (stryCov_9fa48("8949", "8950", "8951", "8952"), score < Marginal_Category[mid].threshold)) {
            if (stryMutAct_9fa48("8953")) {
              {}
            } else {
              stryCov_9fa48("8953");
              right = stryMutAct_9fa48("8954") ? mid + 1 : (stryCov_9fa48("8954"), mid - 1); // search in the left half
            }
          } else {
            if (stryMutAct_9fa48("8955")) {
              {}
            } else {
              stryCov_9fa48("8955");
              left = stryMutAct_9fa48("8956") ? mid - 1 : (stryCov_9fa48("8956"), mid + 1); // search in the right half
            }
          }
        }
      }

      // if the score is less than the first threshold, return the first category
      if (stryMutAct_9fa48("8960") ? right >= 0 : stryMutAct_9fa48("8959") ? right <= 0 : stryMutAct_9fa48("8958") ? false : stryMutAct_9fa48("8957") ? true : (stryCov_9fa48("8957", "8958", "8959", "8960"), right < 0)) {
        if (stryMutAct_9fa48("8961")) {
          {}
        } else {
          stryCov_9fa48("8961");
          return Marginal_Category[0].name;
        }
      }

      // return the corresponding category
      return Marginal_Category[right].name;
    }
  }

  /**
   * Récupère l'indice de confiance pour un examen avec gestion de cache
   * @param {string} examId - ID de l'examen
   * @returns {Promise<Object>} - Indice de confiance et catégorie
   */
  async getConfidenceIndexWithCache(examId) {
    if (stryMutAct_9fa48("8962")) {
      {}
    } else {
      stryCov_9fa48("8962");
      // Check if the index is in the cache
      const cachedIndex = confidenceIndexCache.get(examId);
      if (stryMutAct_9fa48("8964") ? false : stryMutAct_9fa48("8963") ? true : (stryCov_9fa48("8963", "8964"), cachedIndex)) {
        if (stryMutAct_9fa48("8965")) {
          {}
        } else {
          stryCov_9fa48("8965");
          logger.debug(`Confidence index for exam ${examId} retrieved from cache`);
          return cachedIndex;
        }
      }
      try {
        if (stryMutAct_9fa48("8967")) {
          {}
        } else {
          stryCov_9fa48("8967");
          // Retrieve the index from the service
          const imprintScore = await ImprintService.getConfidenceIndex(examId);
          let result = stryMutAct_9fa48("8968") ? {} : (stryCov_9fa48("8968"), {
            confidenceIndex: 0,
            category: "Explorer"
          });
          if (stryMutAct_9fa48("8972") ? imprintScore || imprintScore.confidenceIndex : stryMutAct_9fa48("8971") ? false : stryMutAct_9fa48("8970") ? true : (stryCov_9fa48("8970", "8971", "8972"), imprintScore && imprintScore.confidenceIndex)) {
            if (stryMutAct_9fa48("8973")) {
              {}
            } else {
              stryCov_9fa48("8973");
              result.confidenceIndex = imprintScore.confidenceIndex;

              // Retrieve the first category of the imprints (if available)
              const imprintKeys = Object.keys(stryMutAct_9fa48("8976") ? imprintScore.imprintScores && {} : stryMutAct_9fa48("8975") ? false : stryMutAct_9fa48("8974") ? true : (stryCov_9fa48("8974", "8975", "8976"), imprintScore.imprintScores || {}));
              if (stryMutAct_9fa48("8980") ? imprintKeys.length <= 0 : stryMutAct_9fa48("8979") ? imprintKeys.length >= 0 : stryMutAct_9fa48("8978") ? false : stryMutAct_9fa48("8977") ? true : (stryCov_9fa48("8977", "8978", "8979", "8980"), imprintKeys.length > 0)) {
                if (stryMutAct_9fa48("8981")) {
                  {}
                } else {
                  stryCov_9fa48("8981");
                  result.category = imprintScore.imprintScores[imprintKeys[0]].category;
                }
              }
            }
          }

          // Cache the result
          confidenceIndexCache.set(examId, result);
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8982")) {
          {}
        } else {
          stryCov_9fa48("8982");
          logger.error(`Error getting confidence index for exam ${examId}:`, error);
          return stryMutAct_9fa48("8984") ? {} : (stryCov_9fa48("8984"), {
            confidenceIndex: 0,
            category: "Explorer"
          });
        }
      }
    }
  }

  /**
   * Gets all projects for a user with their confidence indices
   *
   * @param {string} usagerId - The ID of the user
   * @returns {Promise<Array>} Array of projects with their indices
   */
  async getUserProjectsWithIndices(usagerId) {
    if (stryMutAct_9fa48("8986")) {
      {}
    } else {
      stryCov_9fa48("8986");
      try {
        if (stryMutAct_9fa48("8987")) {
          {}
        } else {
          stryCov_9fa48("8987");
          // Get all exams for the user
          const exams = await ExamRepository.findByUsagerId(usagerId);
          if (stryMutAct_9fa48("8990") ? !exams && exams.length === 0 : stryMutAct_9fa48("8989") ? false : stryMutAct_9fa48("8988") ? true : (stryCov_9fa48("8988", "8989", "8990"), (stryMutAct_9fa48("8991") ? exams : (stryCov_9fa48("8991"), !exams)) || (stryMutAct_9fa48("8993") ? exams.length !== 0 : stryMutAct_9fa48("8992") ? false : (stryCov_9fa48("8992", "8993"), exams.length === 0)))) {
            if (stryMutAct_9fa48("8994")) {
              {}
            } else {
              stryCov_9fa48("8994");
              return stryMutAct_9fa48("8995") ? ["Stryker was here"] : (stryCov_9fa48("8995"), []);
            }
          }

          // Filter exams without projectId
          const examsWithProject = stryMutAct_9fa48("8996") ? exams : (stryCov_9fa48("8996"), exams.filter(stryMutAct_9fa48("8997") ? () => undefined : (stryCov_9fa48("8997"), exam => exam.projectId)));
          if (stryMutAct_9fa48("9000") ? examsWithProject.length !== 0 : stryMutAct_9fa48("8999") ? false : stryMutAct_9fa48("8998") ? true : (stryCov_9fa48("8998", "8999", "9000"), examsWithProject.length === 0)) {
            if (stryMutAct_9fa48("9001")) {
              {}
            } else {
              stryCov_9fa48("9001");
              logger.warn(`No exams with projectId found for user ${usagerId}`);
              return stryMutAct_9fa48("9003") ? ["Stryker was here"] : (stryCov_9fa48("9003"), []);
            }
          }

          // Retrieve all projects in a single query
          const projectIds = stryMutAct_9fa48("9004") ? [] : (stryCov_9fa48("9004"), [...new Set(examsWithProject.map(stryMutAct_9fa48("9005") ? () => undefined : (stryCov_9fa48("9005"), exam => exam.projectId.toString())))]);
          const projects = await Promise.all(projectIds.map(stryMutAct_9fa48("9006") ? () => undefined : (stryCov_9fa48("9006"), id => ProjectService.getProjectById(id))));

          // Create a map of projects for quick access
          const projectsMap = {};
          projects.forEach(project => {
            if (stryMutAct_9fa48("9007")) {
              {}
            } else {
              stryCov_9fa48("9007");
              if (stryMutAct_9fa48("9009") ? false : stryMutAct_9fa48("9008") ? true : (stryCov_9fa48("9008", "9009"), project)) {
                if (stryMutAct_9fa48("9010")) {
                  {}
                } else {
                  stryCov_9fa48("9010");
                  projectsMap[project._id.toString()] = project;
                }
              }
            }
          });

          // Process each exam
          const examsWithDetails = await Promise.all(examsWithProject.map(async exam => {
            if (stryMutAct_9fa48("9011")) {
              {}
            } else {
              stryCov_9fa48("9011");
              const examId = exam._id.toString();
              const projectId = exam.projectId.toString();
              const project = projectsMap[projectId];
              if (stryMutAct_9fa48("9014") ? false : stryMutAct_9fa48("9013") ? true : stryMutAct_9fa48("9012") ? project : (stryCov_9fa48("9012", "9013", "9014"), !project)) {
                if (stryMutAct_9fa48("9015")) {
                  {}
                } else {
                  stryCov_9fa48("9015");
                  logger.warn(`Project not found for exam ${examId}`);
                  return null;
                }
              }
              const score = stryMutAct_9fa48("9019") ? exam.score && 0 : stryMutAct_9fa48("9018") ? false : stryMutAct_9fa48("9017") ? true : (stryCov_9fa48("9017", "9018", "9019"), exam.score || 0);
              const category = this.determineCategory(score);
              return stryMutAct_9fa48("9020") ? {} : (stryCov_9fa48("9020"), {
                _id: project._id,
                date: exam.createdAt,
                title: project.title,
                description: project.description,
                score: score,
                category,
                status: exam.status,
                exam: stryMutAct_9fa48("9021") ? {} : (stryCov_9fa48("9021"), {
                  _id: exam._id,
                  createdAt: exam.createdAt,
                  updatedAt: exam.updatedAt,
                  status: exam.status,
                  completionRate: stryMutAct_9fa48("9024") ? exam.completionRate && 0 : stryMutAct_9fa48("9023") ? false : stryMutAct_9fa48("9022") ? true : (stryCov_9fa48("9022", "9023", "9024"), exam.completionRate || 0),
                  lastQuestionAnswered: exam.lastQuestionAnswered,
                  totalQuestions: exam.totalQuestions,
                  type: stryMutAct_9fa48("9027") ? exam.type && "standard" : stryMutAct_9fa48("9026") ? false : stryMutAct_9fa48("9025") ? true : (stryCov_9fa48("9025", "9026", "9027"), exam.type || "standard"),
                  programId: exam.programId,
                  projectId: exam.projectId,
                  usagerId: exam.usagerId,
                  audited: exam.audited
                })
              });
            }
          }));

          // Filter out null results (projects not found)
          return stryMutAct_9fa48("9029") ? examsWithDetails : (stryCov_9fa48("9029"), examsWithDetails.filter(stryMutAct_9fa48("9030") ? () => undefined : (stryCov_9fa48("9030"), item => stryMutAct_9fa48("9033") ? item === null : stryMutAct_9fa48("9032") ? false : stryMutAct_9fa48("9031") ? true : (stryCov_9fa48("9031", "9032", "9033"), item !== null))));
        }
      } catch (error) {
        if (stryMutAct_9fa48("9034")) {
          {}
        } else {
          stryCov_9fa48("9034");
          logger.error(`Error in getUserProjectsWithIndices: ${error.message}`);
          return stryMutAct_9fa48("9036") ? ["Stryker was here"] : (stryCov_9fa48("9036"), []);
        }
      }
    }
  }

  /**
   * Gets all programs associated with a user's projects
   *
   * @param {string} usagerId - The ID of the user
   * @param {string} projectId - Optional project ID to filter results
   * @returns {Promise<Array>} Array of programs with their associated project details
   */
  async getUserProjectPrograms(usagerId, projectId = null) {
    if (stryMutAct_9fa48("9037")) {
      {}
    } else {
      stryCov_9fa48("9037");
      try {
        if (stryMutAct_9fa48("9038")) {
          {}
        } else {
          stryCov_9fa48("9038");
          // Validate usagerId format
          if (stryMutAct_9fa48("9041") ? !usagerId && !this.isValidObjectId(usagerId) : stryMutAct_9fa48("9040") ? false : stryMutAct_9fa48("9039") ? true : (stryCov_9fa48("9039", "9040", "9041"), (stryMutAct_9fa48("9042") ? usagerId : (stryCov_9fa48("9042"), !usagerId)) || (stryMutAct_9fa48("9043") ? this.isValidObjectId(usagerId) : (stryCov_9fa48("9043"), !this.isValidObjectId(usagerId))))) {
            if (stryMutAct_9fa48("9044")) {
              {}
            } else {
              stryCov_9fa48("9044");
              logger.warn(`Invalid usager ID format: ${usagerId}`);
              throw new UsagerNotFoundError();
            }
          }

          // If projectId is provided, validate the format
          if (stryMutAct_9fa48("9048") ? projectId || !this.isValidObjectId(projectId) : stryMutAct_9fa48("9047") ? false : stryMutAct_9fa48("9046") ? true : (stryCov_9fa48("9046", "9047", "9048"), projectId && (stryMutAct_9fa48("9049") ? this.isValidObjectId(projectId) : (stryCov_9fa48("9049"), !this.isValidObjectId(projectId))))) {
            if (stryMutAct_9fa48("9050")) {
              {}
            } else {
              stryCov_9fa48("9050");
              logger.warn(`Invalid project ID format: ${projectId}`);
              throw new ProjectNotFoundError();
            }
          }

          // Get projects for the user (ProjectService already checks usager existence)
          let projects = await ProjectService.getProjectsByUsagerId(usagerId);
          if (stryMutAct_9fa48("9054") ? !projects && projects.length === 0 : stryMutAct_9fa48("9053") ? false : stryMutAct_9fa48("9052") ? true : (stryCov_9fa48("9052", "9053", "9054"), (stryMutAct_9fa48("9055") ? projects : (stryCov_9fa48("9055"), !projects)) || (stryMutAct_9fa48("9057") ? projects.length !== 0 : stryMutAct_9fa48("9056") ? false : (stryCov_9fa48("9056", "9057"), projects.length === 0)))) {
            if (stryMutAct_9fa48("9058")) {
              {}
            } else {
              stryCov_9fa48("9058");
              logger.info(`No projects found for user ${usagerId}`);
              return stryMutAct_9fa48("9060") ? ["Stryker was here"] : (stryCov_9fa48("9060"), []);
            }
          }

          // If projectId is provided, filter to only that project
          if (stryMutAct_9fa48("9062") ? false : stryMutAct_9fa48("9061") ? true : (stryCov_9fa48("9061", "9062"), projectId)) {
            if (stryMutAct_9fa48("9063")) {
              {}
            } else {
              stryCov_9fa48("9063");
              projects = stryMutAct_9fa48("9064") ? projects : (stryCov_9fa48("9064"), projects.filter(stryMutAct_9fa48("9065") ? () => undefined : (stryCov_9fa48("9065"), project => stryMutAct_9fa48("9068") ? project._id.toString() !== projectId : stryMutAct_9fa48("9067") ? false : stryMutAct_9fa48("9066") ? true : (stryCov_9fa48("9066", "9067", "9068"), project._id.toString() === projectId))));
              if (stryMutAct_9fa48("9071") ? projects.length !== 0 : stryMutAct_9fa48("9070") ? false : stryMutAct_9fa48("9069") ? true : (stryCov_9fa48("9069", "9070", "9071"), projects.length === 0)) {
                if (stryMutAct_9fa48("9072")) {
                  {}
                } else {
                  stryCov_9fa48("9072");
                  logger.info(`Project ${projectId} not found for user ${usagerId}`);
                  throw new ProjectNotFoundError();
                }
              }
            }
          }

          // Structure to store results grouped by project
          const projectResults = {};

          // Process each project
          for (const project of projects) {
            if (stryMutAct_9fa48("9074")) {
              {}
            } else {
              stryCov_9fa48("9074");
              const projectId = project._id.toString();

              // Get all program-projects for this project
              const programProjects = await programProjectRepository.findByProjectId(projectId);
              if (stryMutAct_9fa48("9077") ? programProjects.length !== 0 : stryMutAct_9fa48("9076") ? false : stryMutAct_9fa48("9075") ? true : (stryCov_9fa48("9075", "9076", "9077"), programProjects.length === 0)) {
                if (stryMutAct_9fa48("9078")) {
                  {}
                } else {
                  stryCov_9fa48("9078");
                  // No programs associated with this project
                  projectResults[projectId] = stryMutAct_9fa48("9079") ? {} : (stryCov_9fa48("9079"), {
                    project: stryMutAct_9fa48("9080") ? {} : (stryCov_9fa48("9080"), {
                      _id: project._id,
                      title: project.title,
                      description: project.description
                    }),
                    programs: stryMutAct_9fa48("9081") ? ["Stryker was here"] : (stryCov_9fa48("9081"), [])
                  });
                  continue;
                }
              }

              // Get programs associated with this project
              const programsForProject = stryMutAct_9fa48("9082") ? ["Stryker was here"] : (stryCov_9fa48("9082"), []);
              for (const pp of programProjects) {
                if (stryMutAct_9fa48("9083")) {
                  {}
                } else {
                  stryCov_9fa48("9083");
                  try {
                    if (stryMutAct_9fa48("9084")) {
                      {}
                    } else {
                      stryCov_9fa48("9084");
                      const program = await ProgramService.getById(pp.programId);
                      if (stryMutAct_9fa48("9087") ? false : stryMutAct_9fa48("9086") ? true : stryMutAct_9fa48("9085") ? program : (stryCov_9fa48("9085", "9086", "9087"), !program)) {
                        if (stryMutAct_9fa48("9088")) {
                          {}
                        } else {
                          stryCov_9fa48("9088");
                          logger.warn(`Program not found for ID ${pp.programId}`);
                          continue;
                        }
                      }
                      programsForProject.push(stryMutAct_9fa48("9090") ? {} : (stryCov_9fa48("9090"), {
                        program: stryMutAct_9fa48("9091") ? {} : (stryCov_9fa48("9091"), {
                          _id: program._id,
                          name: program.name,
                          acronym: stryMutAct_9fa48("9094") ? program.acronym && "" : stryMutAct_9fa48("9093") ? false : stryMutAct_9fa48("9092") ? true : (stryCov_9fa48("9092", "9093", "9094"), program.acronym || ""),
                          aim: program.aim,
                          description: stryMutAct_9fa48("9098") ? program.description && "" : stryMutAct_9fa48("9097") ? false : stryMutAct_9fa48("9096") ? true : (stryCov_9fa48("9096", "9097", "9098"), program.description || ""),
                          status: program.status,
                          amount: program.amount,
                          endDate: program.endDate,
                          logoProgram: stryMutAct_9fa48("9102") ? program.logoProgram && "" : stryMutAct_9fa48("9101") ? false : stryMutAct_9fa48("9100") ? true : (stryCov_9fa48("9100", "9101", "9102"), program.logoProgram || ""),
                          specificObjectives: stryMutAct_9fa48("9106") ? program.specificObjectives && "" : stryMutAct_9fa48("9105") ? false : stryMutAct_9fa48("9104") ? true : (stryCov_9fa48("9104", "9105", "9106"), program.specificObjectives || ""),
                          projectManagerName: stryMutAct_9fa48("9110") ? program.projectManagerName && "" : stryMutAct_9fa48("9109") ? false : stryMutAct_9fa48("9108") ? true : (stryCov_9fa48("9108", "9109", "9110"), program.projectManagerName || ""),
                          coordinatorName: stryMutAct_9fa48("9114") ? program.coordinatorName && "" : stryMutAct_9fa48("9113") ? false : stryMutAct_9fa48("9112") ? true : (stryCov_9fa48("9112", "9113", "9114"), program.coordinatorName || ""),
                          generalObjectives: stryMutAct_9fa48("9118") ? program.generalObjectives && "" : stryMutAct_9fa48("9117") ? false : stryMutAct_9fa48("9116") ? true : (stryCov_9fa48("9116", "9117", "9118"), program.generalObjectives || ""),
                          numberOfParticipants: program.numberOfParticipants,
                          institutionId: program.institutionId,
                          targetInstitutionId: program.targetInstitutionId,
                          evaluationCount: stryMutAct_9fa48("9122") ? program.evaluationCount && 0 : stryMutAct_9fa48("9121") ? false : stryMutAct_9fa48("9120") ? true : (stryCov_9fa48("9120", "9121", "9122"), program.evaluationCount || 0)
                        }),
                        programProject: stryMutAct_9fa48("9123") ? {} : (stryCov_9fa48("9123"), {
                          initIndex: stryMutAct_9fa48("9126") ? pp.initialIndex?.score && null : stryMutAct_9fa48("9125") ? false : stryMutAct_9fa48("9124") ? true : (stryCov_9fa48("9124", "9125", "9126"), (stryMutAct_9fa48("9127") ? pp.initialIndex.score : (stryCov_9fa48("9127"), pp.initialIndex?.score)) || null),
                          firstAuditedIndex: stryMutAct_9fa48("9130") ? pp.auditedIndex?.score && null : stryMutAct_9fa48("9129") ? false : stryMutAct_9fa48("9128") ? true : (stryCov_9fa48("9128", "9129", "9130"), (stryMutAct_9fa48("9131") ? pp.auditedIndex.score : (stryCov_9fa48("9131"), pp.auditedIndex?.score)) || null),
                          lastAuditedIndex: stryMutAct_9fa48("9134") ? pp.lastIndex?.score && null : stryMutAct_9fa48("9133") ? false : stryMutAct_9fa48("9132") ? true : (stryCov_9fa48("9132", "9133", "9134"), (stryMutAct_9fa48("9135") ? pp.lastIndex.score : (stryCov_9fa48("9135"), pp.lastIndex?.score)) || null),
                          lastModificationDate: pp.updatedAt,
                          phases_status: stryMutAct_9fa48("9138") ? pp.phases_status && [] : stryMutAct_9fa48("9137") ? false : stryMutAct_9fa48("9136") ? true : (stryCov_9fa48("9136", "9137", "9138"), pp.phases_status || (stryMutAct_9fa48("9139") ? ["Stryker was here"] : (stryCov_9fa48("9139"), []))),
                          audits: stryMutAct_9fa48("9142") ? pp.audits && [] : stryMutAct_9fa48("9141") ? false : stryMutAct_9fa48("9140") ? true : (stryCov_9fa48("9140", "9141", "9142"), pp.audits || (stryMutAct_9fa48("9143") ? ["Stryker was here"] : (stryCov_9fa48("9143"), []))),
                          createdAt: pp.createdAt,
                          updatedAt: pp.updatedAt
                        })
                      }));
                    }
                  } catch (error) {
                    if (stryMutAct_9fa48("9144")) {
                      {}
                    } else {
                      stryCov_9fa48("9144");
                      logger.error(`Error fetching program ${pp.programId}: ${error.message}`);
                      continue;
                    }
                  }
                }
              }

              // Add project with its programs to results
              projectResults[projectId] = stryMutAct_9fa48("9146") ? {} : (stryCov_9fa48("9146"), {
                project: stryMutAct_9fa48("9147") ? {} : (stryCov_9fa48("9147"), {
                  _id: project._id,
                  title: project.title,
                  description: project.description
                }),
                programs: programsForProject
              });
            }
          }

          // Convert to array
          return Object.values(projectResults);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9148")) {
          {}
        } else {
          stryCov_9fa48("9148");
          logger.error(`Error in getUserProjectPrograms: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new ProgramProjectService();