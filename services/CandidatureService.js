const candidatureRepository = require("../repositories/CandidatureRepository");
const { UserNotFoundError } = require("../exceptions");
const logger = require("../logger");

class CandidatureService {
  /**
   * Get all programs a user has applied to with their statuses
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} - Programs with application status
   */
  async getUserAppliedPrograms(usagerId) {
    try {
      // Check if user exists
      const usager = await candidatureRepository.findUsagerById(usagerId);
      if (!usager) {
        throw new UserNotFoundError();
      }

      // Get user information
      const user = await candidatureRepository.getUserFromUsager(usager);
      const userEmail = user ? user.email : null;
      const userTel = user ? user.mobile_no : usager.mobile_no;

      // Find all user projects
      const userProjects = await candidatureRepository.findProjectsByUsagerId(
        usagerId
      );
      const projectIds = userProjects.map((project) => project._id);

      // Find all program-project relationships for user projects
      const programProjects =
        await candidatureRepository.findProgramProjectsByProjectIds(projectIds);

      // Gather information for each program
      const appliedPrograms = (
        await Promise.all(
          programProjects.map(async (pp) => {
            // Find associated project
            const project = userProjects.find(
              (p) => p._id.toString() === pp.projectId.toString()
            );

            // Skip if project doesn't exist
            if (!project) {
              logger.warn(
                `Project not found for program-project relation: ${pp._id}`
              );
              return null;
            }

            // Find participant (if exists)
            const participantQuery = {
              programId: pp.programId._id,
            };

            // Add email/tel conditions only if they exist
            if (userEmail) {
              participantQuery.email = userEmail;
            }

            if (userTel) {
              participantQuery.tel = userTel;
            }

            const participant = await candidatureRepository.findParticipant(
              participantQuery
            );

            // Get current phase status
            const currentPhase = pp.phases_status.find(
              (phase) => phase.status === "in progress"
            );
            const completedPhases = pp.phases_status.filter(
              (phase) => phase.status === "completed"
            ).length;
            const totalPhases = pp.phases_status.length;

            // Calculate progress
            const progress =
              totalPhases > 0 ? (completedPhases / totalPhases) * 100 : 0;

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
              currentPhase: currentPhase
                ? {
                    phaseId: currentPhase.phaseId,
                    status: currentPhase.status,
                  }
                : null,
              totalPhases: totalPhases,
              completedPhases: completedPhases,
              hasInitialIndex: pp.initialIndex !== null,
              hasAuditedIndex: pp.auditedIndex !== null,
              hasLastIndex: pp.lastIndex !== null,
            };
          })
        )
      ).filter((program) => program !== null);

      return {
        count: appliedPrograms.length,
        data: appliedPrograms,
      };
    } catch (error) {
      logger.error(
        `Error in CandidatureService.getUserAppliedPrograms: ${error.message}`,
        {
          error,
          usagerId,
        }
      );
      throw error;
    }
  }
}

module.exports = new CandidatureService();
