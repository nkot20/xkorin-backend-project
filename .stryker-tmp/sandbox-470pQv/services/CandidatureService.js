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
const candidatureRepository = require("../repositories/CandidatureRepository");
const {
  UserNotFoundError
} = require("../exceptions");
const logger = require("../logger");
class CandidatureService {
  /**
   * Get all programs a user has applied to with their statuses
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} - Programs with application status
   */
  async getUserAppliedPrograms(usagerId) {
    if (stryMutAct_9fa48("5915")) {
      {}
    } else {
      stryCov_9fa48("5915");
      try {
        if (stryMutAct_9fa48("5916")) {
          {}
        } else {
          stryCov_9fa48("5916");
          // Check if user exists
          const usager = await candidatureRepository.findUsagerById(usagerId);
          if (stryMutAct_9fa48("5919") ? false : stryMutAct_9fa48("5918") ? true : stryMutAct_9fa48("5917") ? usager : (stryCov_9fa48("5917", "5918", "5919"), !usager)) {
            if (stryMutAct_9fa48("5920")) {
              {}
            } else {
              stryCov_9fa48("5920");
              throw new UserNotFoundError();
            }
          }

          // Get user information
          const user = await candidatureRepository.getUserFromUsager(usager);
          const userEmail = user ? user.email : null;
          const userTel = user ? user.mobile_no : usager.mobile_no;

          // Find all user projects
          const userProjects = await candidatureRepository.findProjectsByUsagerId(usagerId);
          const projectIds = userProjects.map(stryMutAct_9fa48("5921") ? () => undefined : (stryCov_9fa48("5921"), project => project._id));

          // Find all program-project relationships for user projects
          const programProjects = await candidatureRepository.findProgramProjectsByProjectIds(projectIds);

          // Gather information for each program
          const appliedPrograms = stryMutAct_9fa48("5922") ? await Promise.all(programProjects.map(async pp => {
            // Find associated project
            const project = userProjects.find(p => p._id.toString() === pp.projectId.toString());

            // Skip if project doesn't exist
            if (!project) {
              logger.warn(`Project not found for program-project relation: ${pp._id}`);
              return null;
            }

            // Find participant (if exists)
            const participantQuery = {
              programId: pp.programId._id
            };

            // Add email/tel conditions only if they exist
            if (userEmail) {
              participantQuery.email = userEmail;
            }
            if (userTel) {
              participantQuery.tel = userTel;
            }
            const participant = await candidatureRepository.findParticipant(participantQuery);

            // Get current phase status
            const currentPhase = pp.phases_status.find(phase => phase.status === "in_progress");
            const completedPhases = pp.phases_status.filter(phase => phase.status === "completed").length;
            const totalPhases = pp.phases_status.length;

            // Calculate progress
            const progress = totalPhases > 0 ? completedPhases / totalPhases * 100 : 0;
            return {
              programId: pp.programId._id,
              programName: pp.programId.name,
              programAcronym: pp.programId.acronym,
              programStatus: pp.programId.status,
              startDate: pp.programId.startDate,
              endDate: pp.programId.endDate,
              projectId: project._id,
              projectTitle: project.title,
              applicationStatus: participant ? participant.status : "unknown",
              progress: progress,
              currentPhase: currentPhase ? {
                phaseId: currentPhase.phaseId,
                status: currentPhase.status
              } : null,
              totalPhases: totalPhases,
              completedPhases: completedPhases,
              hasInitialIndex: pp.initialIndex !== null,
              hasAuditedIndex: pp.auditedIndex !== null,
              hasLastIndex: pp.lastIndex !== null
            };
          })) : (stryCov_9fa48("5922"), (await Promise.all(programProjects.map(async pp => {
            if (stryMutAct_9fa48("5923")) {
              {}
            } else {
              stryCov_9fa48("5923");
              // Find associated project
              const project = userProjects.find(stryMutAct_9fa48("5924") ? () => undefined : (stryCov_9fa48("5924"), p => stryMutAct_9fa48("5927") ? p._id.toString() !== pp.projectId.toString() : stryMutAct_9fa48("5926") ? false : stryMutAct_9fa48("5925") ? true : (stryCov_9fa48("5925", "5926", "5927"), p._id.toString() === pp.projectId.toString())));

              // Skip if project doesn't exist
              if (stryMutAct_9fa48("5930") ? false : stryMutAct_9fa48("5929") ? true : stryMutAct_9fa48("5928") ? project : (stryCov_9fa48("5928", "5929", "5930"), !project)) {
                if (stryMutAct_9fa48("5931")) {
                  {}
                } else {
                  stryCov_9fa48("5931");
                  logger.warn(`Project not found for program-project relation: ${pp._id}`);
                  return null;
                }
              }

              // Find participant (if exists)
              const participantQuery = stryMutAct_9fa48("5933") ? {} : (stryCov_9fa48("5933"), {
                programId: pp.programId._id
              });

              // Add email/tel conditions only if they exist
              if (stryMutAct_9fa48("5935") ? false : stryMutAct_9fa48("5934") ? true : (stryCov_9fa48("5934", "5935"), userEmail)) {
                if (stryMutAct_9fa48("5936")) {
                  {}
                } else {
                  stryCov_9fa48("5936");
                  participantQuery.email = userEmail;
                }
              }
              if (stryMutAct_9fa48("5938") ? false : stryMutAct_9fa48("5937") ? true : (stryCov_9fa48("5937", "5938"), userTel)) {
                if (stryMutAct_9fa48("5939")) {
                  {}
                } else {
                  stryCov_9fa48("5939");
                  participantQuery.tel = userTel;
                }
              }
              const participant = await candidatureRepository.findParticipant(participantQuery);

              // Get current phase status
              const currentPhase = pp.phases_status.find(stryMutAct_9fa48("5940") ? () => undefined : (stryCov_9fa48("5940"), phase => stryMutAct_9fa48("5943") ? phase.status !== "in_progress" : stryMutAct_9fa48("5942") ? false : stryMutAct_9fa48("5941") ? true : (stryCov_9fa48("5941", "5942", "5943"), phase.status === "in_progress")));
              const completedPhases = stryMutAct_9fa48("5945") ? pp.phases_status.length : (stryCov_9fa48("5945"), pp.phases_status.filter(stryMutAct_9fa48("5946") ? () => undefined : (stryCov_9fa48("5946"), phase => stryMutAct_9fa48("5949") ? phase.status !== "completed" : stryMutAct_9fa48("5948") ? false : stryMutAct_9fa48("5947") ? true : (stryCov_9fa48("5947", "5948", "5949"), phase.status === "completed"))).length);
              const totalPhases = pp.phases_status.length;

              // Calculate progress
              const progress = (stryMutAct_9fa48("5954") ? totalPhases <= 0 : stryMutAct_9fa48("5953") ? totalPhases >= 0 : stryMutAct_9fa48("5952") ? false : stryMutAct_9fa48("5951") ? true : (stryCov_9fa48("5951", "5952", "5953", "5954"), totalPhases > 0)) ? stryMutAct_9fa48("5955") ? completedPhases / totalPhases / 100 : (stryCov_9fa48("5955"), (stryMutAct_9fa48("5956") ? completedPhases * totalPhases : (stryCov_9fa48("5956"), completedPhases / totalPhases)) * 100) : 0;
              return stryMutAct_9fa48("5957") ? {} : (stryCov_9fa48("5957"), {
                programId: pp.programId._id,
                programName: pp.programId.name,
                programAcronym: pp.programId.acronym,
                programStatus: pp.programId.status,
                startDate: pp.programId.startDate,
                endDate: pp.programId.endDate,
                projectId: project._id,
                projectTitle: project.title,
                applicationStatus: participant ? participant.status : "unknown",
                progress: progress,
                currentPhase: currentPhase ? stryMutAct_9fa48("5959") ? {} : (stryCov_9fa48("5959"), {
                  phaseId: currentPhase.phaseId,
                  status: currentPhase.status
                }) : null,
                totalPhases: totalPhases,
                completedPhases: completedPhases,
                hasInitialIndex: stryMutAct_9fa48("5962") ? pp.initialIndex === null : stryMutAct_9fa48("5961") ? false : stryMutAct_9fa48("5960") ? true : (stryCov_9fa48("5960", "5961", "5962"), pp.initialIndex !== null),
                hasAuditedIndex: stryMutAct_9fa48("5965") ? pp.auditedIndex === null : stryMutAct_9fa48("5964") ? false : stryMutAct_9fa48("5963") ? true : (stryCov_9fa48("5963", "5964", "5965"), pp.auditedIndex !== null),
                hasLastIndex: stryMutAct_9fa48("5968") ? pp.lastIndex === null : stryMutAct_9fa48("5967") ? false : stryMutAct_9fa48("5966") ? true : (stryCov_9fa48("5966", "5967", "5968"), pp.lastIndex !== null)
              });
            }
          }))).filter(stryMutAct_9fa48("5969") ? () => undefined : (stryCov_9fa48("5969"), program => stryMutAct_9fa48("5972") ? program === null : stryMutAct_9fa48("5971") ? false : stryMutAct_9fa48("5970") ? true : (stryCov_9fa48("5970", "5971", "5972"), program !== null))));
          return stryMutAct_9fa48("5973") ? {} : (stryCov_9fa48("5973"), {
            count: appliedPrograms.length,
            data: appliedPrograms
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5974")) {
          {}
        } else {
          stryCov_9fa48("5974");
          logger.error(`Error in CandidatureService.getUserAppliedPrograms: ${error.message}`, stryMutAct_9fa48("5976") ? {} : (stryCov_9fa48("5976"), {
            error,
            usagerId
          }));
          throw error;
        }
      }
    }
  }
}
module.exports = new CandidatureService();