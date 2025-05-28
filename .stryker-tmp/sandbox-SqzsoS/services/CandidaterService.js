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
const candidaterRepository = require("../repositories/CandidaterRepository");
const {
  ParticipantStatus
} = require("../utils/enum");
const {
  CandidaterMissingParametersError,
  CandidaterProgramClosedError,
  CandidaterUnauthorizedProjectError,
  CandidaterCriteriaNotMetError,
  CandidaterAlreadyAppliedError,
  CandidaterCreationFailedError
} = require("../exceptions/candidater");
const {
  UserNotFoundError
} = require("../exceptions/UserNotFoundError");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const logger = require("../logger");
class CandidaterService {
  /**
   * Apply to a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @param {string} projectId - Project ID
   * @param {Object} formData - Form data
   * @returns {Promise<Object>} - Application result
   */
  async applyToProgram(programId, usagerId, projectId, formData) {
    if (stryMutAct_9fa48("5622")) {
      {}
    } else {
      stryCov_9fa48("5622");
      try {
        if (stryMutAct_9fa48("5623")) {
          {}
        } else {
          stryCov_9fa48("5623");
          // Validate required parameters
          if (stryMutAct_9fa48("5626") ? (!programId || !usagerId) && !projectId : stryMutAct_9fa48("5625") ? false : stryMutAct_9fa48("5624") ? true : (stryCov_9fa48("5624", "5625", "5626"), (stryMutAct_9fa48("5628") ? !programId && !usagerId : stryMutAct_9fa48("5627") ? false : (stryCov_9fa48("5627", "5628"), (stryMutAct_9fa48("5629") ? programId : (stryCov_9fa48("5629"), !programId)) || (stryMutAct_9fa48("5630") ? usagerId : (stryCov_9fa48("5630"), !usagerId)))) || (stryMutAct_9fa48("5631") ? projectId : (stryCov_9fa48("5631"), !projectId)))) {
            if (stryMutAct_9fa48("5632")) {
              {}
            } else {
              stryCov_9fa48("5632");
              throw new CandidaterMissingParametersError();
            }
          }

          // 1. Check if program exists and is open
          const program = await candidaterRepository.findProgramById(programId);
          if (stryMutAct_9fa48("5635") ? false : stryMutAct_9fa48("5634") ? true : stryMutAct_9fa48("5633") ? program : (stryCov_9fa48("5633", "5634", "5635"), !program)) {
            if (stryMutAct_9fa48("5636")) {
              {}
            } else {
              stryCov_9fa48("5636");
              logger.info(`Program not found: ${programId}`);
              throw new ProgramNotFoundError();
            }
          }
          if (stryMutAct_9fa48("5640") ? program.status === "Open" : stryMutAct_9fa48("5639") ? false : stryMutAct_9fa48("5638") ? true : (stryCov_9fa48("5638", "5639", "5640"), program.status !== "Open")) {
            if (stryMutAct_9fa48("5642")) {
              {}
            } else {
              stryCov_9fa48("5642");
              logger.info(`Program is not open: ${programId}, status: ${program.status}`);
              throw new CandidaterProgramClosedError();
            }
          }

          // 2. Get user information
          const usager = await candidaterRepository.findUsagerById(usagerId);
          if (stryMutAct_9fa48("5646") ? false : stryMutAct_9fa48("5645") ? true : stryMutAct_9fa48("5644") ? usager : (stryCov_9fa48("5644", "5645", "5646"), !usager)) {
            if (stryMutAct_9fa48("5647")) {
              {}
            } else {
              stryCov_9fa48("5647");
              throw new UserNotFoundError();
            }
          }

          // Get associated user information
          const user = await candidaterRepository.findUserByIds(usager.user_id);
          const userEmail = user ? user.email : null;
          const userTel = user ? user.mobile_no : usager.mobile_no;

          // 3. Get project
          const project = await candidaterRepository.findProjectById(projectId);
          if (stryMutAct_9fa48("5650") ? false : stryMutAct_9fa48("5649") ? true : stryMutAct_9fa48("5648") ? project : (stryCov_9fa48("5648", "5649", "5650"), !project)) {
            if (stryMutAct_9fa48("5651")) {
              {}
            } else {
              stryCov_9fa48("5651");
              throw new ProjectNotFoundError();
            }
          }

          // 4. Verify project belongs to user
          if (stryMutAct_9fa48("5654") ? project.usagerId.toString() === usager._id.toString() : stryMutAct_9fa48("5653") ? false : stryMutAct_9fa48("5652") ? true : (stryCov_9fa48("5652", "5653", "5654"), project.usagerId.toString() !== usager._id.toString())) {
            if (stryMutAct_9fa48("5655")) {
              {}
            } else {
              stryCov_9fa48("5655");
              throw new CandidaterUnauthorizedProjectError();
            }
          }

          // 5. Get program eligibility criteria
          const eligibilityCriteria = await candidaterRepository.findEligibilityCriteria(programId);

          // 6. Check if all required criteria are met
          const validationErrors = this.validateEligibilityCriteria(eligibilityCriteria, formData, stryMutAct_9fa48("5658") ? user && {} : stryMutAct_9fa48("5657") ? false : stryMutAct_9fa48("5656") ? true : (stryCov_9fa48("5656", "5657", "5658"), user || {}), usager);
          if (stryMutAct_9fa48("5662") ? validationErrors.length <= 0 : stryMutAct_9fa48("5661") ? validationErrors.length >= 0 : stryMutAct_9fa48("5660") ? false : stryMutAct_9fa48("5659") ? true : (stryCov_9fa48("5659", "5660", "5661", "5662"), validationErrors.length > 0)) {
            if (stryMutAct_9fa48("5663")) {
              {}
            } else {
              stryCov_9fa48("5663");
              throw new CandidaterCriteriaNotMetError(validationErrors);
            }
          }

          // 7. Check if user has already applied to this program with this project
          // Build the query dynamically to avoid including conditions with null/undefined values
          const participantQuery = stryMutAct_9fa48("5664") ? {} : (stryCov_9fa48("5664"), {
            programId
          });
          const orConditions = stryMutAct_9fa48("5665") ? ["Stryker was here"] : (stryCov_9fa48("5665"), []);
          if (stryMutAct_9fa48("5667") ? false : stryMutAct_9fa48("5666") ? true : (stryCov_9fa48("5666", "5667"), userEmail)) {
            if (stryMutAct_9fa48("5668")) {
              {}
            } else {
              stryCov_9fa48("5668");
              orConditions.push(stryMutAct_9fa48("5669") ? {} : (stryCov_9fa48("5669"), {
                email: userEmail,
                programId
              }));
            }
          }
          if (stryMutAct_9fa48("5671") ? false : stryMutAct_9fa48("5670") ? true : (stryCov_9fa48("5670", "5671"), userTel)) {
            if (stryMutAct_9fa48("5672")) {
              {}
            } else {
              stryCov_9fa48("5672");
              orConditions.push(stryMutAct_9fa48("5673") ? {} : (stryCov_9fa48("5673"), {
                tel: userTel,
                programId
              }));
            }
          }

          // Only use $or if there are conditions to check
          let existingParticipant = null;
          if (stryMutAct_9fa48("5677") ? orConditions.length <= 0 : stryMutAct_9fa48("5676") ? orConditions.length >= 0 : stryMutAct_9fa48("5675") ? false : stryMutAct_9fa48("5674") ? true : (stryCov_9fa48("5674", "5675", "5676", "5677"), orConditions.length > 0)) {
            if (stryMutAct_9fa48("5678")) {
              {}
            } else {
              stryCov_9fa48("5678");
              existingParticipant = await candidaterRepository.findParticipant(stryMutAct_9fa48("5679") ? {} : (stryCov_9fa48("5679"), {
                $or: orConditions
              }));
            }
          }

          // Also check if there already exists a program-project link for this project
          const existingProgramProject = await candidaterRepository.findOne("ProgramProject", stryMutAct_9fa48("5681") ? {} : (stryCov_9fa48("5681"), {
            programId,
            projectId
          }));
          logger.info(`Query for participant: ${JSON.stringify(stryMutAct_9fa48("5683") ? {} : (stryCov_9fa48("5683"), {
            $or: orConditions
          }))}`);
          logger.info(`Participant found: ${existingParticipant ? "yes" : "no"}`);
          logger.info(`Query for programProject: ${JSON.stringify(stryMutAct_9fa48("5688") ? {} : (stryCov_9fa48("5688"), {
            programId,
            projectId
          }))}`);
          logger.info(`ProgramProject found: ${existingProgramProject ? "yes" : "no"}`);
          if (stryMutAct_9fa48("5694") ? existingParticipant && existingProgramProject : stryMutAct_9fa48("5693") ? false : stryMutAct_9fa48("5692") ? true : (stryCov_9fa48("5692", "5693", "5694"), existingParticipant || existingProgramProject)) {
            if (stryMutAct_9fa48("5695")) {
              {}
            } else {
              stryCov_9fa48("5695");
              logger.info(`User has already applied to program: ${programId}, user: ${usagerId}, project: ${projectId}`);
              throw new CandidaterAlreadyAppliedError();
            }
          }

          // 8. Get program phases
          const programPhases = await candidaterRepository.findProgramPhases(programId);

          // 9. Prepare phases_status data
          const phases_status = programPhases.map(phase => {
            if (stryMutAct_9fa48("5697")) {
              {}
            } else {
              stryCov_9fa48("5697");
              return stryMutAct_9fa48("5698") ? {} : (stryCov_9fa48("5698"), {
                phaseId: phase.phaseId._id,
                status: "failed",
                // Default value to be modified below
                steps: phase.steps.map(stryMutAct_9fa48("5700") ? () => undefined : (stryCov_9fa48("5700"), step => stryMutAct_9fa48("5701") ? {} : (stryCov_9fa48("5701"), {
                  stepId: step.stepId._id,
                  status: "failed" // Default value to be modified below
                })))
              });
            }
          });

          // Set only first phase and first step as "in_progress"
          if (stryMutAct_9fa48("5706") ? phases_status.length <= 0 : stryMutAct_9fa48("5705") ? phases_status.length >= 0 : stryMutAct_9fa48("5704") ? false : stryMutAct_9fa48("5703") ? true : (stryCov_9fa48("5703", "5704", "5705", "5706"), phases_status.length > 0)) {
            if (stryMutAct_9fa48("5707")) {
              {}
            } else {
              stryCov_9fa48("5707");
              // All phases are in "failed" state by default (as secure fallback)
              phases_status.forEach(phase => {
                if (stryMutAct_9fa48("5708")) {
                  {}
                } else {
                  stryCov_9fa48("5708");
                  phase.status = "failed";
                  phase.steps.forEach(step => {
                    if (stryMutAct_9fa48("5710")) {
                      {}
                    } else {
                      stryCov_9fa48("5710");
                      step.status = "failed";
                    }
                  });
                }
              });

              // Except first phase and its first step
              if (stryMutAct_9fa48("5713") ? false : stryMutAct_9fa48("5712") ? true : (stryCov_9fa48("5712", "5713"), phases_status[0])) {
                if (stryMutAct_9fa48("5714")) {
                  {}
                } else {
                  stryCov_9fa48("5714");
                  phases_status[0].status = "in_progress";
                  if (stryMutAct_9fa48("5718") ? phases_status[0].steps || phases_status[0].steps.length > 0 : stryMutAct_9fa48("5717") ? false : stryMutAct_9fa48("5716") ? true : (stryCov_9fa48("5716", "5717", "5718"), phases_status[0].steps && (stryMutAct_9fa48("5721") ? phases_status[0].steps.length <= 0 : stryMutAct_9fa48("5720") ? phases_status[0].steps.length >= 0 : stryMutAct_9fa48("5719") ? true : (stryCov_9fa48("5719", "5720", "5721"), phases_status[0].steps.length > 0)))) {
                    if (stryMutAct_9fa48("5722")) {
                      {}
                    } else {
                      stryCov_9fa48("5722");
                      phases_status[0].steps[0].status = "in_progress";
                    }
                  }
                }
              }
            }
          }

          // 10. Save participant with form data
          const participantData = stryMutAct_9fa48("5724") ? {} : (stryCov_9fa48("5724"), {
            email: userEmail,
            tel: userTel,
            programId,
            promoterName: usager.function,
            companyName: stryMutAct_9fa48("5727") ? (formData.company_name || formData["Company Name"]) && "" : stryMutAct_9fa48("5726") ? false : stryMutAct_9fa48("5725") ? true : (stryCov_9fa48("5725", "5726", "5727"), (stryMutAct_9fa48("5729") ? formData.company_name && formData["Company Name"] : stryMutAct_9fa48("5728") ? false : (stryCov_9fa48("5728", "5729"), formData.company_name || formData["Company Name"])) || ""),
            // If available in submitted data
            status: ParticipantStatus.REGISTERED,
            registeredAt: new Date(),
            // Save all form data
            formData: formData
          });
          const participant = await candidaterRepository.saveParticipant(participantData);

          // 11. Create program-project link with phases
          const programProjectData = stryMutAct_9fa48("5732") ? {} : (stryCov_9fa48("5732"), {
            programId,
            projectId,
            phases_status: phases_status
          });
          const programProject = await candidaterRepository.saveProgramProject(programProjectData);

          // 12. Update program with user
          await candidaterRepository.updateProgramAddUser(programId, usager._id);
          return stryMutAct_9fa48("5733") ? {} : (stryCov_9fa48("5733"), {
            participantId: participant._id,
            programProjectId: programProject._id,
            phases: phases_status
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5734")) {
          {}
        } else {
          stryCov_9fa48("5734");
          logger.error(`Error during application: ${error.message}`, stryMutAct_9fa48("5736") ? {} : (stryCov_9fa48("5736"), {
            error
          }));

          // Check for specific error types using instanceof
          if (stryMutAct_9fa48("5739") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError || error instanceof CandidaterUnauthorizedProjectError || error instanceof CandidaterCriteriaNotMetError || error instanceof CandidaterAlreadyAppliedError || error instanceof UserNotFoundError || error instanceof ProjectNotFoundError) && error instanceof ProgramNotFoundError : stryMutAct_9fa48("5738") ? false : stryMutAct_9fa48("5737") ? true : (stryCov_9fa48("5737", "5738", "5739"), (stryMutAct_9fa48("5741") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError || error instanceof CandidaterUnauthorizedProjectError || error instanceof CandidaterCriteriaNotMetError || error instanceof CandidaterAlreadyAppliedError || error instanceof UserNotFoundError) && error instanceof ProjectNotFoundError : stryMutAct_9fa48("5740") ? false : (stryCov_9fa48("5740", "5741"), (stryMutAct_9fa48("5743") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError || error instanceof CandidaterUnauthorizedProjectError || error instanceof CandidaterCriteriaNotMetError || error instanceof CandidaterAlreadyAppliedError) && error instanceof UserNotFoundError : stryMutAct_9fa48("5742") ? false : (stryCov_9fa48("5742", "5743"), (stryMutAct_9fa48("5745") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError || error instanceof CandidaterUnauthorizedProjectError || error instanceof CandidaterCriteriaNotMetError) && error instanceof CandidaterAlreadyAppliedError : stryMutAct_9fa48("5744") ? false : (stryCov_9fa48("5744", "5745"), (stryMutAct_9fa48("5747") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError || error instanceof CandidaterUnauthorizedProjectError) && error instanceof CandidaterCriteriaNotMetError : stryMutAct_9fa48("5746") ? false : (stryCov_9fa48("5746", "5747"), (stryMutAct_9fa48("5749") ? (error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError) && error instanceof CandidaterUnauthorizedProjectError : stryMutAct_9fa48("5748") ? false : (stryCov_9fa48("5748", "5749"), (stryMutAct_9fa48("5751") ? error instanceof CandidaterMissingParametersError && error instanceof CandidaterProgramClosedError : stryMutAct_9fa48("5750") ? false : (stryCov_9fa48("5750", "5751"), error instanceof CandidaterMissingParametersError || error instanceof CandidaterProgramClosedError)) || error instanceof CandidaterUnauthorizedProjectError)) || error instanceof CandidaterCriteriaNotMetError)) || error instanceof CandidaterAlreadyAppliedError)) || error instanceof UserNotFoundError)) || error instanceof ProjectNotFoundError)) || error instanceof ProgramNotFoundError)) {
            if (stryMutAct_9fa48("5752")) {
              {}
            } else {
              stryCov_9fa48("5752");
              throw error;
            }
          }

          // Otherwise, wrap it in a CandidaterCreationFailedError
          throw new CandidaterCreationFailedError(error);
        }
      }
    }
  }

  /**
   * Validate eligibility criteria
   * @param {Array} criteria - Eligibility criteria
   * @param {Object} formData - Submitted form data
   * @param {Object} user - User data
   * @param {Object} usager - Usager data
   * @returns {Array} - List of validation errors
   */
  validateEligibilityCriteria(criteria, formData, user, usager) {
    if (stryMutAct_9fa48("5753")) {
      {}
    } else {
      stryCov_9fa48("5753");
      const errors = stryMutAct_9fa48("5754") ? ["Stryker was here"] : (stryCov_9fa48("5754"), []);
      try {
        if (stryMutAct_9fa48("5755")) {
          {}
        } else {
          stryCov_9fa48("5755");
          // Combine user and usager for value lookup
          const userData = stryMutAct_9fa48("5756") ? {} : (stryCov_9fa48("5756"), {
            ...user,
            ...usager.toObject()
          });
          criteria.forEach(criterion => {
            if (stryMutAct_9fa48("5757")) {
              {}
            } else {
              stryCov_9fa48("5757");
              const standardField = criterion.standardFieldId;
              const fieldName = standardField.name;

              // Check if value is present in formData or userData
              let fieldValue = formData[fieldName];
              if (stryMutAct_9fa48("5760") ? fieldValue === undefined || userData[fieldName] !== undefined : stryMutAct_9fa48("5759") ? false : stryMutAct_9fa48("5758") ? true : (stryCov_9fa48("5758", "5759", "5760"), (stryMutAct_9fa48("5762") ? fieldValue !== undefined : stryMutAct_9fa48("5761") ? true : (stryCov_9fa48("5761", "5762"), fieldValue === undefined)) && (stryMutAct_9fa48("5764") ? userData[fieldName] === undefined : stryMutAct_9fa48("5763") ? true : (stryCov_9fa48("5763", "5764"), userData[fieldName] !== undefined)))) {
                if (stryMutAct_9fa48("5765")) {
                  {}
                } else {
                  stryCov_9fa48("5765");
                  // If value is not in formData but exists in userData, use it
                  fieldValue = userData[fieldName];
                  // Add this value to formData for uniform validation
                  formData[fieldName] = fieldValue;
                }
              }

              // Apply validation rules
              criterion.validationRules.forEach(rule => {
                if (stryMutAct_9fa48("5766")) {
                  {}
                } else {
                  stryCov_9fa48("5766");
                  const validationError = this.validateRule(rule, fieldValue, fieldName, standardField.type);
                  if (stryMutAct_9fa48("5768") ? false : stryMutAct_9fa48("5767") ? true : (stryCov_9fa48("5767", "5768"), validationError)) {
                    if (stryMutAct_9fa48("5769")) {
                      {}
                    } else {
                      stryCov_9fa48("5769");
                      errors.push(validationError);
                    }
                  }
                }
              });
            }
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5770")) {
          {}
        } else {
          stryCov_9fa48("5770");
          logger.error(`Error validating eligibility criteria: ${error.message}`, stryMutAct_9fa48("5772") ? {} : (stryCov_9fa48("5772"), {
            error
          }));
        }
      }
      return errors;
    }
  }

  /**
   * Validate a single rule
   * @param {Object} rule - Validation rule
   * @param {*} value - Value to validate
   * @param {string} fieldName - Field name
   * @param {string} fieldType - Field type
   * @returns {Object|null} - Validation error or null
   */
  validateRule(rule, value, fieldName, fieldType) {
    if (stryMutAct_9fa48("5773")) {
      {}
    } else {
      stryCov_9fa48("5773");
      const {
        type,
        errorMessage
      } = rule;

      // Handle required fields
      if (stryMutAct_9fa48("5776") ? type === "REQUIRED" || value === undefined || value === null || value === "" : stryMutAct_9fa48("5775") ? false : stryMutAct_9fa48("5774") ? true : (stryCov_9fa48("5774", "5775", "5776"), (stryMutAct_9fa48("5778") ? type !== "REQUIRED" : stryMutAct_9fa48("5777") ? true : (stryCov_9fa48("5777", "5778"), type === "REQUIRED")) && (stryMutAct_9fa48("5781") ? (value === undefined || value === null) && value === "" : stryMutAct_9fa48("5780") ? true : (stryCov_9fa48("5780", "5781"), (stryMutAct_9fa48("5783") ? value === undefined && value === null : stryMutAct_9fa48("5782") ? false : (stryCov_9fa48("5782", "5783"), (stryMutAct_9fa48("5785") ? value !== undefined : stryMutAct_9fa48("5784") ? false : (stryCov_9fa48("5784", "5785"), value === undefined)) || (stryMutAct_9fa48("5787") ? value !== null : stryMutAct_9fa48("5786") ? false : (stryCov_9fa48("5786", "5787"), value === null)))) || (stryMutAct_9fa48("5789") ? value !== "" : stryMutAct_9fa48("5788") ? false : (stryCov_9fa48("5788", "5789"), value === "")))))) {
        if (stryMutAct_9fa48("5791")) {
          {}
        } else {
          stryCov_9fa48("5791");
          return stryMutAct_9fa48("5792") ? {} : (stryCov_9fa48("5792"), {
            field: fieldName,
            type,
            message: stryMutAct_9fa48("5795") ? errorMessage && `${fieldName} is required` : stryMutAct_9fa48("5794") ? false : stryMutAct_9fa48("5793") ? true : (stryCov_9fa48("5793", "5794", "5795"), errorMessage || `${fieldName} is required`)
          });
        }
      }

      // Skip further validation if value is not provided and not required
      if (stryMutAct_9fa48("5799") ? (value === undefined || value === null) && value === "" : stryMutAct_9fa48("5798") ? false : stryMutAct_9fa48("5797") ? true : (stryCov_9fa48("5797", "5798", "5799"), (stryMutAct_9fa48("5801") ? value === undefined && value === null : stryMutAct_9fa48("5800") ? false : (stryCov_9fa48("5800", "5801"), (stryMutAct_9fa48("5803") ? value !== undefined : stryMutAct_9fa48("5802") ? false : (stryCov_9fa48("5802", "5803"), value === undefined)) || (stryMutAct_9fa48("5805") ? value !== null : stryMutAct_9fa48("5804") ? false : (stryCov_9fa48("5804", "5805"), value === null)))) || (stryMutAct_9fa48("5807") ? value !== "" : stryMutAct_9fa48("5806") ? false : (stryCov_9fa48("5806", "5807"), value === "")))) {
        if (stryMutAct_9fa48("5809")) {
          {}
        } else {
          stryCov_9fa48("5809");
          return null;
        }
      }

      // Handle other validation types
      switch (type) {
        case "MIN_VALUE":
          if (stryMutAct_9fa48("5810")) {} else {
            stryCov_9fa48("5810");
            if (stryMutAct_9fa48("5815") ? parseFloat(value) >= parseFloat(rule.value) : stryMutAct_9fa48("5814") ? parseFloat(value) <= parseFloat(rule.value) : stryMutAct_9fa48("5813") ? false : stryMutAct_9fa48("5812") ? true : (stryCov_9fa48("5812", "5813", "5814", "5815"), parseFloat(value) < parseFloat(rule.value))) {
              if (stryMutAct_9fa48("5816")) {
                {}
              } else {
                stryCov_9fa48("5816");
                return stryMutAct_9fa48("5817") ? {} : (stryCov_9fa48("5817"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5820") ? errorMessage && `${fieldName} must be at least ${rule.value}` : stryMutAct_9fa48("5819") ? false : stryMutAct_9fa48("5818") ? true : (stryCov_9fa48("5818", "5819", "5820"), errorMessage || `${fieldName} must be at least ${rule.value}`)
                });
              }
            }
            break;
          }
        case "MAX_VALUE":
          if (stryMutAct_9fa48("5822")) {} else {
            stryCov_9fa48("5822");
            if (stryMutAct_9fa48("5827") ? parseFloat(value) <= parseFloat(rule.value) : stryMutAct_9fa48("5826") ? parseFloat(value) >= parseFloat(rule.value) : stryMutAct_9fa48("5825") ? false : stryMutAct_9fa48("5824") ? true : (stryCov_9fa48("5824", "5825", "5826", "5827"), parseFloat(value) > parseFloat(rule.value))) {
              if (stryMutAct_9fa48("5828")) {
                {}
              } else {
                stryCov_9fa48("5828");
                return stryMutAct_9fa48("5829") ? {} : (stryCov_9fa48("5829"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5832") ? errorMessage && `${fieldName} must be at most ${rule.value}` : stryMutAct_9fa48("5831") ? false : stryMutAct_9fa48("5830") ? true : (stryCov_9fa48("5830", "5831", "5832"), errorMessage || `${fieldName} must be at most ${rule.value}`)
                });
              }
            }
            break;
          }
        case "MIN_LENGTH":
          if (stryMutAct_9fa48("5834")) {} else {
            stryCov_9fa48("5834");
            if (stryMutAct_9fa48("5839") ? String(value).length >= parseInt(rule.value) : stryMutAct_9fa48("5838") ? String(value).length <= parseInt(rule.value) : stryMutAct_9fa48("5837") ? false : stryMutAct_9fa48("5836") ? true : (stryCov_9fa48("5836", "5837", "5838", "5839"), String(value).length < parseInt(rule.value))) {
              if (stryMutAct_9fa48("5840")) {
                {}
              } else {
                stryCov_9fa48("5840");
                return stryMutAct_9fa48("5841") ? {} : (stryCov_9fa48("5841"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5844") ? errorMessage && `${fieldName} must be at least ${rule.value} characters` : stryMutAct_9fa48("5843") ? false : stryMutAct_9fa48("5842") ? true : (stryCov_9fa48("5842", "5843", "5844"), errorMessage || `${fieldName} must be at least ${rule.value} characters`)
                });
              }
            }
            break;
          }
        case "MAX_LENGTH":
          if (stryMutAct_9fa48("5846")) {} else {
            stryCov_9fa48("5846");
            if (stryMutAct_9fa48("5851") ? String(value).length <= parseInt(rule.value) : stryMutAct_9fa48("5850") ? String(value).length >= parseInt(rule.value) : stryMutAct_9fa48("5849") ? false : stryMutAct_9fa48("5848") ? true : (stryCov_9fa48("5848", "5849", "5850", "5851"), String(value).length > parseInt(rule.value))) {
              if (stryMutAct_9fa48("5852")) {
                {}
              } else {
                stryCov_9fa48("5852");
                return stryMutAct_9fa48("5853") ? {} : (stryCov_9fa48("5853"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5856") ? errorMessage && `${fieldName} must be at most ${rule.value} characters` : stryMutAct_9fa48("5855") ? false : stryMutAct_9fa48("5854") ? true : (stryCov_9fa48("5854", "5855", "5856"), errorMessage || `${fieldName} must be at most ${rule.value} characters`)
                });
              }
            }
            break;
          }
        case "REGEX":
          if (stryMutAct_9fa48("5858")) {} else {
            stryCov_9fa48("5858");
            if (stryMutAct_9fa48("5862") ? false : stryMutAct_9fa48("5861") ? true : stryMutAct_9fa48("5860") ? new RegExp(rule.value).test(String(value)) : (stryCov_9fa48("5860", "5861", "5862"), !new RegExp(rule.value).test(String(value)))) {
              if (stryMutAct_9fa48("5863")) {
                {}
              } else {
                stryCov_9fa48("5863");
                return stryMutAct_9fa48("5864") ? {} : (stryCov_9fa48("5864"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5867") ? errorMessage && `${fieldName} format is invalid` : stryMutAct_9fa48("5866") ? false : stryMutAct_9fa48("5865") ? true : (stryCov_9fa48("5865", "5866", "5867"), errorMessage || `${fieldName} format is invalid`)
                });
              }
            }
            break;
          }
        case "IN_LIST":
          if (stryMutAct_9fa48("5869")) {} else {
            stryCov_9fa48("5869");
            if (stryMutAct_9fa48("5873") ? false : stryMutAct_9fa48("5872") ? true : stryMutAct_9fa48("5871") ? rule.values.includes(value) : (stryCov_9fa48("5871", "5872", "5873"), !rule.values.includes(value))) {
              if (stryMutAct_9fa48("5874")) {
                {}
              } else {
                stryCov_9fa48("5874");
                return stryMutAct_9fa48("5875") ? {} : (stryCov_9fa48("5875"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5878") ? errorMessage && `${fieldName} must be one of: ${rule.values.join(", ")}` : stryMutAct_9fa48("5877") ? false : stryMutAct_9fa48("5876") ? true : (stryCov_9fa48("5876", "5877", "5878"), errorMessage || `${fieldName} must be one of: ${rule.values.join(", ")}`)
                });
              }
            }
            break;
          }
        case "NOT_IN_LIST":
          if (stryMutAct_9fa48("5881")) {} else {
            stryCov_9fa48("5881");
            if (stryMutAct_9fa48("5884") ? false : stryMutAct_9fa48("5883") ? true : (stryCov_9fa48("5883", "5884"), rule.values.includes(value))) {
              if (stryMutAct_9fa48("5885")) {
                {}
              } else {
                stryCov_9fa48("5885");
                return stryMutAct_9fa48("5886") ? {} : (stryCov_9fa48("5886"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5889") ? errorMessage && `${fieldName} must not be one of: ${rule.values.join(", ")}` : stryMutAct_9fa48("5888") ? false : stryMutAct_9fa48("5887") ? true : (stryCov_9fa48("5887", "5888", "5889"), errorMessage || `${fieldName} must not be one of: ${rule.values.join(", ")}`)
                });
              }
            }
            break;
          }
        case "EQUALS":
          if (stryMutAct_9fa48("5892")) {} else {
            stryCov_9fa48("5892");
            if (stryMutAct_9fa48("5896") ? value === rule.value : stryMutAct_9fa48("5895") ? false : stryMutAct_9fa48("5894") ? true : (stryCov_9fa48("5894", "5895", "5896"), value !== rule.value)) {
              if (stryMutAct_9fa48("5897")) {
                {}
              } else {
                stryCov_9fa48("5897");
                return stryMutAct_9fa48("5898") ? {} : (stryCov_9fa48("5898"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5901") ? errorMessage && `${fieldName} must be equal to ${rule.value}` : stryMutAct_9fa48("5900") ? false : stryMutAct_9fa48("5899") ? true : (stryCov_9fa48("5899", "5900", "5901"), errorMessage || `${fieldName} must be equal to ${rule.value}`)
                });
              }
            }
            break;
          }
        case "NOT_EQUALS":
          if (stryMutAct_9fa48("5903")) {} else {
            stryCov_9fa48("5903");
            if (stryMutAct_9fa48("5907") ? value !== rule.value : stryMutAct_9fa48("5906") ? false : stryMutAct_9fa48("5905") ? true : (stryCov_9fa48("5905", "5906", "5907"), value === rule.value)) {
              if (stryMutAct_9fa48("5908")) {
                {}
              } else {
                stryCov_9fa48("5908");
                return stryMutAct_9fa48("5909") ? {} : (stryCov_9fa48("5909"), {
                  field: fieldName,
                  type,
                  message: stryMutAct_9fa48("5912") ? errorMessage && `${fieldName} must not be equal to ${rule.value}` : stryMutAct_9fa48("5911") ? false : stryMutAct_9fa48("5910") ? true : (stryCov_9fa48("5910", "5911", "5912"), errorMessage || `${fieldName} must not be equal to ${rule.value}`)
                });
              }
            }
            break;
          }
        default:
          if (stryMutAct_9fa48("5914")) {} else {
            stryCov_9fa48("5914");
            // Unknown validation type, skip
            break;
          }
      }
      return null;
    }
  }
}
module.exports = new CandidaterService();