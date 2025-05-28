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
const ProgramProjectService = require("../services/ProgramProjectService");
const logger = require("../logger");

/**
 * Controller for ProgramProject operations
 */
class ProgramProjectController {
  /**
   * Create a new program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createProgramProject(req, res) {
    if (stryMutAct_9fa48("2558")) {
      {}
    } else {
      stryCov_9fa48("2558");
      try {
        if (stryMutAct_9fa48("2559")) {
          {}
        } else {
          stryCov_9fa48("2559");
          const programProjectData = req.body;

          // Check if required data is present in the request body
          if (stryMutAct_9fa48("2562") ? false : stryMutAct_9fa48("2561") ? true : stryMutAct_9fa48("2560") ? programProjectData : (stryCov_9fa48("2560", "2561", "2562"), !programProjectData)) {
            if (stryMutAct_9fa48("2563")) {
              {}
            } else {
              stryCov_9fa48("2563");
              return res.status(400).json(stryMutAct_9fa48("2564") ? {} : (stryCov_9fa48("2564"), {
                success: stryMutAct_9fa48("2565") ? true : (stryCov_9fa48("2565"), false),
                code: "MISSING_REQUIRED_FIELDS",
                message: "Request body is required"
              }));
            }
          }

          // Extract data from request body
          const {
            programId,
            projectId,
            initialIndex,
            phases_status
          } = programProjectData;

          // Validate all required fields systematically
          // This comprehensive validation approach ensures proper error codes for all test cases
          const validationErrors = stryMutAct_9fa48("2568") ? ["Stryker was here"] : (stryCov_9fa48("2568"), []);
          if (stryMutAct_9fa48("2571") ? false : stryMutAct_9fa48("2570") ? true : stryMutAct_9fa48("2569") ? programId : (stryCov_9fa48("2569", "2570", "2571"), !programId)) {
            if (stryMutAct_9fa48("2572")) {
              {}
            } else {
              stryCov_9fa48("2572");
              validationErrors.push(stryMutAct_9fa48("2573") ? {} : (stryCov_9fa48("2573"), {
                field: "programId",
                code: "MISSING_PROGRAM_ID",
                message: "Program ID is required"
              }));
            }
          }
          if (stryMutAct_9fa48("2579") ? false : stryMutAct_9fa48("2578") ? true : stryMutAct_9fa48("2577") ? projectId : (stryCov_9fa48("2577", "2578", "2579"), !projectId)) {
            if (stryMutAct_9fa48("2580")) {
              {}
            } else {
              stryCov_9fa48("2580");
              validationErrors.push(stryMutAct_9fa48("2581") ? {} : (stryCov_9fa48("2581"), {
                field: "projectId",
                code: "MISSING_PROJECT_ID",
                message: "Project ID is required"
              }));
            }
          }
          if (stryMutAct_9fa48("2587") ? !initialIndex && !initialIndex.examId : stryMutAct_9fa48("2586") ? false : stryMutAct_9fa48("2585") ? true : (stryCov_9fa48("2585", "2586", "2587"), (stryMutAct_9fa48("2588") ? initialIndex : (stryCov_9fa48("2588"), !initialIndex)) || (stryMutAct_9fa48("2589") ? initialIndex.examId : (stryCov_9fa48("2589"), !initialIndex.examId)))) {
            if (stryMutAct_9fa48("2590")) {
              {}
            } else {
              stryCov_9fa48("2590");
              validationErrors.push(stryMutAct_9fa48("2591") ? {} : (stryCov_9fa48("2591"), {
                field: "initialIndex.examId",
                code: "MISSING_EXAM_ID",
                message: "Exam ID is required in initialIndex"
              }));
            }
          }
          if (stryMutAct_9fa48("2597") ? (!phases_status || !Array.isArray(phases_status)) && phases_status.length === 0 : stryMutAct_9fa48("2596") ? false : stryMutAct_9fa48("2595") ? true : (stryCov_9fa48("2595", "2596", "2597"), (stryMutAct_9fa48("2599") ? !phases_status && !Array.isArray(phases_status) : stryMutAct_9fa48("2598") ? false : (stryCov_9fa48("2598", "2599"), (stryMutAct_9fa48("2600") ? phases_status : (stryCov_9fa48("2600"), !phases_status)) || (stryMutAct_9fa48("2601") ? Array.isArray(phases_status) : (stryCov_9fa48("2601"), !Array.isArray(phases_status))))) || (stryMutAct_9fa48("2603") ? phases_status.length !== 0 : stryMutAct_9fa48("2602") ? false : (stryCov_9fa48("2602", "2603"), phases_status.length === 0)))) {
            if (stryMutAct_9fa48("2604")) {
              {}
            } else {
              stryCov_9fa48("2604");
              validationErrors.push(stryMutAct_9fa48("2605") ? {} : (stryCov_9fa48("2605"), {
                field: "phases_status",
                code: "MISSING_PHASES",
                message: "At least one phase is required"
              }));
            }
          } else if (stryMutAct_9fa48("2611") ? false : stryMutAct_9fa48("2610") ? true : stryMutAct_9fa48("2609") ? phases_status[0].phaseId : (stryCov_9fa48("2609", "2610", "2611"), !phases_status[0].phaseId)) {
            if (stryMutAct_9fa48("2612")) {
              {}
            } else {
              stryCov_9fa48("2612");
              validationErrors.push(stryMutAct_9fa48("2613") ? {} : (stryCov_9fa48("2613"), {
                field: "phases_status[0].phaseId",
                code: "MISSING_PHASE_ID",
                message: "Phase ID is required"
              }));
            }
          } else if (stryMutAct_9fa48("2619") ? (!phases_status[0].steps || !Array.isArray(phases_status[0].steps) || phases_status[0].steps.length === 0) && !phases_status[0].steps[0].stepId : stryMutAct_9fa48("2618") ? false : stryMutAct_9fa48("2617") ? true : (stryCov_9fa48("2617", "2618", "2619"), (stryMutAct_9fa48("2621") ? (!phases_status[0].steps || !Array.isArray(phases_status[0].steps)) && phases_status[0].steps.length === 0 : stryMutAct_9fa48("2620") ? false : (stryCov_9fa48("2620", "2621"), (stryMutAct_9fa48("2623") ? !phases_status[0].steps && !Array.isArray(phases_status[0].steps) : stryMutAct_9fa48("2622") ? false : (stryCov_9fa48("2622", "2623"), (stryMutAct_9fa48("2624") ? phases_status[0].steps : (stryCov_9fa48("2624"), !phases_status[0].steps)) || (stryMutAct_9fa48("2625") ? Array.isArray(phases_status[0].steps) : (stryCov_9fa48("2625"), !Array.isArray(phases_status[0].steps))))) || (stryMutAct_9fa48("2627") ? phases_status[0].steps.length !== 0 : stryMutAct_9fa48("2626") ? false : (stryCov_9fa48("2626", "2627"), phases_status[0].steps.length === 0)))) || (stryMutAct_9fa48("2628") ? phases_status[0].steps[0].stepId : (stryCov_9fa48("2628"), !phases_status[0].steps[0].stepId)))) {
            if (stryMutAct_9fa48("2629")) {
              {}
            } else {
              stryCov_9fa48("2629");
              validationErrors.push(stryMutAct_9fa48("2630") ? {} : (stryCov_9fa48("2630"), {
                field: "phases_status[0].steps[0].stepId",
                code: "MISSING_STEP_ID",
                message: "Step ID is required"
              }));
            }
          }

          // Return first validation error if any exist
          if (stryMutAct_9fa48("2637") ? validationErrors.length <= 0 : stryMutAct_9fa48("2636") ? validationErrors.length >= 0 : stryMutAct_9fa48("2635") ? false : stryMutAct_9fa48("2634") ? true : (stryCov_9fa48("2634", "2635", "2636", "2637"), validationErrors.length > 0)) {
            if (stryMutAct_9fa48("2638")) {
              {}
            } else {
              stryCov_9fa48("2638");
              const firstError = validationErrors[0];
              return res.status(400).json(stryMutAct_9fa48("2639") ? {} : (stryCov_9fa48("2639"), {
                success: stryMutAct_9fa48("2640") ? true : (stryCov_9fa48("2640"), false),
                code: firstError.code,
                message: firstError.message,
                field: firstError.field
              }));
            }
          }

          // If all validation passed, proceed to service call
          const programProject = await ProgramProjectService.createProgramProject(programProjectData);
          return res.status(201).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2641")) {
          {}
        } else {
          stryCov_9fa48("2641");
          logger.error("Error in createProgramProject controller:", error.message);
          if (stryMutAct_9fa48("2644") ? false : stryMutAct_9fa48("2643") ? true : (stryCov_9fa48("2643", "2644"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2645")) {
              {}
            } else {
              stryCov_9fa48("2645");
              return res.status(error.status).json(stryMutAct_9fa48("2646") ? {} : (stryCov_9fa48("2646"), {
                success: stryMutAct_9fa48("2647") ? true : (stryCov_9fa48("2647"), false),
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2648")) {
              {}
            } else {
              stryCov_9fa48("2648");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("2649") ? {} : (stryCov_9fa48("2649"), {
                success: stryMutAct_9fa48("2650") ? true : (stryCov_9fa48("2650"), false),
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get program-project relationship by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectById(req, res) {
    if (stryMutAct_9fa48("2651")) {
      {}
    } else {
      stryCov_9fa48("2651");
      try {
        if (stryMutAct_9fa48("2652")) {
          {}
        } else {
          stryCov_9fa48("2652");
          const {
            id
          } = req.params;
          const programProject = await ProgramProjectService.getProgramProjectById(id);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2653")) {
          {}
        } else {
          stryCov_9fa48("2653");
          logger.error("Error in getProgramProjectById controller:", error.message);
          if (stryMutAct_9fa48("2656") ? false : stryMutAct_9fa48("2655") ? true : (stryCov_9fa48("2655", "2656"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2657")) {
              {}
            } else {
              stryCov_9fa48("2657");
              res.status(error.status).json(stryMutAct_9fa48("2658") ? {} : (stryCov_9fa48("2658"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2659")) {
              {}
            } else {
              stryCov_9fa48("2659");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2660") ? {} : (stryCov_9fa48("2660"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get program-project by program and project IDs
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectByIds(req, res) {
    if (stryMutAct_9fa48("2661")) {
      {}
    } else {
      stryCov_9fa48("2661");
      try {
        if (stryMutAct_9fa48("2662")) {
          {}
        } else {
          stryCov_9fa48("2662");
          const {
            programId,
            projectId
          } = req.params;
          const programProject = await ProgramProjectService.getProgramProjectByProgramAndProject(programId, projectId);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2663")) {
          {}
        } else {
          stryCov_9fa48("2663");
          logger.error("Error in getProgramProjectByIds controller:", error.message);
          if (stryMutAct_9fa48("2666") ? false : stryMutAct_9fa48("2665") ? true : (stryCov_9fa48("2665", "2666"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2667")) {
              {}
            } else {
              stryCov_9fa48("2667");
              res.status(error.status).json(stryMutAct_9fa48("2668") ? {} : (stryCov_9fa48("2668"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2669")) {
              {}
            } else {
              stryCov_9fa48("2669");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2670") ? {} : (stryCov_9fa48("2670"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get all program-projects for a program
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectsByProgram(req, res) {
    if (stryMutAct_9fa48("2671")) {
      {}
    } else {
      stryCov_9fa48("2671");
      try {
        if (stryMutAct_9fa48("2672")) {
          {}
        } else {
          stryCov_9fa48("2672");
          const {
            programId
          } = req.params;
          const programProjects = await ProgramProjectService.getProgramProjectsByProgramId(programId);
          res.status(200).json(programProjects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2673")) {
          {}
        } else {
          stryCov_9fa48("2673");
          logger.error("Error in getProgramProjectsByProgram controller:", error.message);
          if (stryMutAct_9fa48("2676") ? false : stryMutAct_9fa48("2675") ? true : (stryCov_9fa48("2675", "2676"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2677")) {
              {}
            } else {
              stryCov_9fa48("2677");
              res.status(error.status).json(stryMutAct_9fa48("2678") ? {} : (stryCov_9fa48("2678"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2679")) {
              {}
            } else {
              stryCov_9fa48("2679");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2680") ? {} : (stryCov_9fa48("2680"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get all program-projects for a project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectsByProject(req, res) {
    if (stryMutAct_9fa48("2681")) {
      {}
    } else {
      stryCov_9fa48("2681");
      try {
        if (stryMutAct_9fa48("2682")) {
          {}
        } else {
          stryCov_9fa48("2682");
          const {
            projectId
          } = req.params;
          const programProjects = await ProgramProjectService.getProgramProjectsByProjectId(projectId);
          res.status(200).json(programProjects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2683")) {
          {}
        } else {
          stryCov_9fa48("2683");
          logger.error("Error in getProgramProjectsByProject controller:", error.message);
          if (stryMutAct_9fa48("2686") ? false : stryMutAct_9fa48("2685") ? true : (stryCov_9fa48("2685", "2686"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2687")) {
              {}
            } else {
              stryCov_9fa48("2687");
              res.status(error.status).json(stryMutAct_9fa48("2688") ? {} : (stryCov_9fa48("2688"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2689")) {
              {}
            } else {
              stryCov_9fa48("2689");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2690") ? {} : (stryCov_9fa48("2690"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProgramProject(req, res) {
    if (stryMutAct_9fa48("2691")) {
      {}
    } else {
      stryCov_9fa48("2691");
      try {
        if (stryMutAct_9fa48("2692")) {
          {}
        } else {
          stryCov_9fa48("2692");
          const {
            id
          } = req.params;
          const updateData = req.body;
          const programProject = await ProgramProjectService.updateProgramProject(id, updateData);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2693")) {
          {}
        } else {
          stryCov_9fa48("2693");
          logger.error("Error in updateProgramProject controller:", error.message);
          if (stryMutAct_9fa48("2696") ? false : stryMutAct_9fa48("2695") ? true : (stryCov_9fa48("2695", "2696"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2697")) {
              {}
            } else {
              stryCov_9fa48("2697");
              res.status(error.status).json(stryMutAct_9fa48("2698") ? {} : (stryCov_9fa48("2698"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2699")) {
              {}
            } else {
              stryCov_9fa48("2699");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2700") ? {} : (stryCov_9fa48("2700"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Delete program-project relationship
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteProgramProject(req, res) {
    if (stryMutAct_9fa48("2701")) {
      {}
    } else {
      stryCov_9fa48("2701");
      try {
        if (stryMutAct_9fa48("2702")) {
          {}
        } else {
          stryCov_9fa48("2702");
          const {
            id
          } = req.params;
          await ProgramProjectService.deleteProgramProject(id);
          res.status(204).send();
        }
      } catch (error) {
        if (stryMutAct_9fa48("2703")) {
          {}
        } else {
          stryCov_9fa48("2703");
          logger.error("Error in deleteProgramProject controller:", error.message);
          if (stryMutAct_9fa48("2706") ? false : stryMutAct_9fa48("2705") ? true : (stryCov_9fa48("2705", "2706"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2707")) {
              {}
            } else {
              stryCov_9fa48("2707");
              res.status(error.status).json(stryMutAct_9fa48("2708") ? {} : (stryCov_9fa48("2708"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2709")) {
              {}
            } else {
              stryCov_9fa48("2709");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2710") ? {} : (stryCov_9fa48("2710"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update phase status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updatePhaseStatus(req, res) {
    if (stryMutAct_9fa48("2711")) {
      {}
    } else {
      stryCov_9fa48("2711");
      try {
        if (stryMutAct_9fa48("2712")) {
          {}
        } else {
          stryCov_9fa48("2712");
          const {
            programId,
            projectId,
            phaseId
          } = req.params;
          const {
            status
          } = req.body;
          const programProject = await ProgramProjectService.updatePhaseStatus(programId, projectId, phaseId, status);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2713")) {
          {}
        } else {
          stryCov_9fa48("2713");
          logger.error("Error in updatePhaseStatus controller:", error.message);
          if (stryMutAct_9fa48("2716") ? false : stryMutAct_9fa48("2715") ? true : (stryCov_9fa48("2715", "2716"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2717")) {
              {}
            } else {
              stryCov_9fa48("2717");
              res.status(error.status).json(stryMutAct_9fa48("2718") ? {} : (stryCov_9fa48("2718"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2719")) {
              {}
            } else {
              stryCov_9fa48("2719");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2720") ? {} : (stryCov_9fa48("2720"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update step status
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateStepStatus(req, res) {
    if (stryMutAct_9fa48("2721")) {
      {}
    } else {
      stryCov_9fa48("2721");
      try {
        if (stryMutAct_9fa48("2722")) {
          {}
        } else {
          stryCov_9fa48("2722");
          const {
            programId,
            projectId,
            phaseId,
            stepId
          } = req.params;
          const {
            status
          } = req.body;
          const programProject = await ProgramProjectService.updateStepStatus(programId, projectId, phaseId, stepId, status);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2723")) {
          {}
        } else {
          stryCov_9fa48("2723");
          logger.error("Error in updateStepStatus controller:", error.message);
          if (stryMutAct_9fa48("2726") ? false : stryMutAct_9fa48("2725") ? true : (stryCov_9fa48("2725", "2726"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2727")) {
              {}
            } else {
              stryCov_9fa48("2727");
              res.status(error.status).json(stryMutAct_9fa48("2728") ? {} : (stryCov_9fa48("2728"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2729")) {
              {}
            } else {
              stryCov_9fa48("2729");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2730") ? {} : (stryCov_9fa48("2730"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Add phase to program-project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async addPhase(req, res) {
    if (stryMutAct_9fa48("2731")) {
      {}
    } else {
      stryCov_9fa48("2731");
      try {
        if (stryMutAct_9fa48("2732")) {
          {}
        } else {
          stryCov_9fa48("2732");
          const {
            programId,
            projectId
          } = req.params;
          const phaseData = req.body;
          const programProject = await ProgramProjectService.addPhase(programId, projectId, phaseData);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2733")) {
          {}
        } else {
          stryCov_9fa48("2733");
          logger.error("Error in addPhase controller:", error.message);
          if (stryMutAct_9fa48("2736") ? false : stryMutAct_9fa48("2735") ? true : (stryCov_9fa48("2735", "2736"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2737")) {
              {}
            } else {
              stryCov_9fa48("2737");
              res.status(error.status).json(stryMutAct_9fa48("2738") ? {} : (stryCov_9fa48("2738"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2739")) {
              {}
            } else {
              stryCov_9fa48("2739");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2740") ? {} : (stryCov_9fa48("2740"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update index score
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateIndex(req, res) {
    if (stryMutAct_9fa48("2741")) {
      {}
    } else {
      stryCov_9fa48("2741");
      try {
        if (stryMutAct_9fa48("2742")) {
          {}
        } else {
          stryCov_9fa48("2742");
          const {
            id
          } = req.params;
          const {
            indexType,
            examId,
            score
          } = req.body;
          const programProject = await ProgramProjectService.updateIndex(id, indexType, stryMutAct_9fa48("2743") ? {} : (stryCov_9fa48("2743"), {
            examId,
            score
          }));
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2744")) {
          {}
        } else {
          stryCov_9fa48("2744");
          logger.error("Error in updateIndex controller:", error.message);
          if (stryMutAct_9fa48("2747") ? false : stryMutAct_9fa48("2746") ? true : (stryCov_9fa48("2746", "2747"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2748")) {
              {}
            } else {
              stryCov_9fa48("2748");
              res.status(error.status).json(stryMutAct_9fa48("2749") ? {} : (stryCov_9fa48("2749"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2750")) {
              {}
            } else {
              stryCov_9fa48("2750");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2751") ? {} : (stryCov_9fa48("2751"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get program-project with detailed information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProgramProjectDetails(req, res) {
    if (stryMutAct_9fa48("2752")) {
      {}
    } else {
      stryCov_9fa48("2752");
      try {
        if (stryMutAct_9fa48("2753")) {
          {}
        } else {
          stryCov_9fa48("2753");
          const {
            id
          } = req.params;
          const {
            populate = "programId,projectId"
          } = req.query;

          // Convert populate string to array if needed
          const populateFields = (stryMutAct_9fa48("2757") ? typeof populate !== "string" : stryMutAct_9fa48("2756") ? false : stryMutAct_9fa48("2755") ? true : (stryCov_9fa48("2755", "2756", "2757"), typeof populate === "string")) ? populate.split(",") : populate;
          const programProject = await ProgramProjectService.getProgramProjectWithDetails(id, populateFields);
          res.status(200).json(programProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2760")) {
          {}
        } else {
          stryCov_9fa48("2760");
          logger.error("Error in getProgramProjectDetails controller:", error.message);
          if (stryMutAct_9fa48("2763") ? false : stryMutAct_9fa48("2762") ? true : (stryCov_9fa48("2762", "2763"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2764")) {
              {}
            } else {
              stryCov_9fa48("2764");
              res.status(error.status).json(stryMutAct_9fa48("2765") ? {} : (stryCov_9fa48("2765"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("2766")) {
              {}
            } else {
              stryCov_9fa48("2766");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("2767") ? {} : (stryCov_9fa48("2767"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get all projects for a user with their indices
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUserProjectsWithIndices(req, res) {
    if (stryMutAct_9fa48("2768")) {
      {}
    } else {
      stryCov_9fa48("2768");
      try {
        if (stryMutAct_9fa48("2769")) {
          {}
        } else {
          stryCov_9fa48("2769");
          const {
            usagerId
          } = req.params;
          if (stryMutAct_9fa48("2772") ? false : stryMutAct_9fa48("2771") ? true : stryMutAct_9fa48("2770") ? usagerId : (stryCov_9fa48("2770", "2771", "2772"), !usagerId)) {
            if (stryMutAct_9fa48("2773")) {
              {}
            } else {
              stryCov_9fa48("2773");
              return res.status(400).json(stryMutAct_9fa48("2774") ? {} : (stryCov_9fa48("2774"), {
                message: "User ID is required"
              }));
            }
          }
          const projectsWithIndices = await ProgramProjectService.getUserProjectsWithIndices(usagerId);
          return res.status(200).json(projectsWithIndices);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2776")) {
          {}
        } else {
          stryCov_9fa48("2776");
          if (stryMutAct_9fa48("2778") ? false : stryMutAct_9fa48("2777") ? true : (stryCov_9fa48("2777", "2778"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2779")) {
              {}
            } else {
              stryCov_9fa48("2779");
              return res.status(error.status).json(stryMutAct_9fa48("2780") ? {} : (stryCov_9fa48("2780"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          logger.error(`Error in getUserProjectsWithIndices: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("2782") ? {} : (stryCov_9fa48("2782"), {
            message: "Internal server error while retrieving user projects with indices"
          }));
        }
      }
    }
  }

  /**
   * Get all programs associated with a user's projects
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Array} Array of projects with their associated programs, or just programs if projectId is provided
   */
  async getUserProjectPrograms(req, res) {
    if (stryMutAct_9fa48("2784")) {
      {}
    } else {
      stryCov_9fa48("2784");
      try {
        if (stryMutAct_9fa48("2785")) {
          {}
        } else {
          stryCov_9fa48("2785");
          const {
            usagerId
          } = req.params;
          const {
            projectId
          } = req.query;
          if (stryMutAct_9fa48("2788") ? false : stryMutAct_9fa48("2787") ? true : stryMutAct_9fa48("2786") ? usagerId : (stryCov_9fa48("2786", "2787", "2788"), !usagerId)) {
            if (stryMutAct_9fa48("2789")) {
              {}
            } else {
              stryCov_9fa48("2789");
              return res.status(400).json(stryMutAct_9fa48("2790") ? {} : (stryCov_9fa48("2790"), {
                message: "User ID is required"
              }));
            }
          }
          const projectsWithPrograms = await ProgramProjectService.getUserProjectPrograms(usagerId, stryMutAct_9fa48("2794") ? projectId && null : stryMutAct_9fa48("2793") ? false : stryMutAct_9fa48("2792") ? true : (stryCov_9fa48("2792", "2793", "2794"), projectId || null));

          // If a projectId is provided, return only the list of programs
          if (stryMutAct_9fa48("2797") ? projectId || projectsWithPrograms.length > 0 : stryMutAct_9fa48("2796") ? false : stryMutAct_9fa48("2795") ? true : (stryCov_9fa48("2795", "2796", "2797"), projectId && (stryMutAct_9fa48("2800") ? projectsWithPrograms.length <= 0 : stryMutAct_9fa48("2799") ? projectsWithPrograms.length >= 0 : stryMutAct_9fa48("2798") ? true : (stryCov_9fa48("2798", "2799", "2800"), projectsWithPrograms.length > 0)))) {
            if (stryMutAct_9fa48("2801")) {
              {}
            } else {
              stryCov_9fa48("2801");
              return res.status(200).json(projectsWithPrograms[0].programs);
            }
          }
          return res.status(200).json(projectsWithPrograms);
        }
      } catch (error) {
        if (stryMutAct_9fa48("2802")) {
          {}
        } else {
          stryCov_9fa48("2802");
          if (stryMutAct_9fa48("2804") ? false : stryMutAct_9fa48("2803") ? true : (stryCov_9fa48("2803", "2804"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("2805")) {
              {}
            } else {
              stryCov_9fa48("2805");
              return res.status(error.status).json(stryMutAct_9fa48("2806") ? {} : (stryCov_9fa48("2806"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          logger.error(`Error in getUserProjectPrograms: ${error.message}`);
          return res.status(500).json(stryMutAct_9fa48("2808") ? {} : (stryCov_9fa48("2808"), {
            message: "Internal server error while retrieving user project programs"
          }));
        }
      }
    }
  }
}
module.exports = new ProgramProjectController();