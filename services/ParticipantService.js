const Participant = require("../models/Participant");
const Program = require("../models/Program");
const PhaseProgram = require("../models/PhaseProgram");
const { v4: uuidv4 } = require("uuid");
const logger = require("../logger");
const emailService = require("./emailService");
const { ParticipantStatus } = require("../utils/enum");
const mongoose = require("mongoose");
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError,
} = require("../exceptions/index");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const CustomError = require("../exceptions/CustomError");
const Exam = require("../models/Exam");
const Usager = require("../models/Usager");
const User = require("../models/User");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const MissingRequiredFieldError = require("../exceptions/participant/MissingRequiredFieldError");
const ProgramStep = require("../models/ProgramStep");
const ProgramProjectStep = require("../models/ProgramProjectStep");
const UserOrganisation = require("../models/UserOrganisation");
const Organization = require("../models/Organization");
const Resources = require("../models/Resources");
const ImprintService = require("./ImprintService");

// Importation of the new error classes
const InvalidIdError = require("../exceptions/participant/InvalidIdError");
const ProgramServiceUnavailableError = require("../exceptions/participant/ProgramServiceUnavailableError");
const ParticipantsFetchError = require("../exceptions/participant/ParticipantsFetchError");
const ParticipantEvolutionFetchFailedError = require("../exceptions/participant/ParticipantEvolutionFetchFailedError");
const ParticipantEvolutionCalculationError = require("../exceptions/participant/ParticipantEvolutionCalculationError");
const ParticipantEvolutionDataCorruptedError = require("../exceptions/participant/ParticipantEvolutionDataCorruptedError");
const ParticipantStatusProcessingError = require("../exceptions/participant/ParticipantStatusProcessingError");

const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const UserNotAffiliatedError = require("../exceptions/exam/UserNotAffiliatedError");
const MaxEvaluationsReachedError = require("../exceptions/exam/MaxEvaluationsReachedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const ProgramProject = require("../models/ProgramProject");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ParticipantRepository = require("../repositories/ParticipantRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const Institution = require("../models/Institution");
const participantRepository = require("../repositories/ParticipantRepository");
const Project = require("../models/Project");
const programService = require("../services/ProgramService");

// Fonction helper pour valider les ObjectId
const isValidObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

class ParticipantService {
  /**
   * Creates a new participant
   * @param {Object} participantData - Participant data
   * @param {string} baseUrl - Application base URL for registration link
   * @returns {Promise<Object>} Created participant
   * @throws {ParticipantCreationFailedError} If creation fails
   * @throws {ParticipantAlreadyExistsError} If participant already exists for this program
   */
  async createParticipant(participantData) {
    try {
      // Check if program exists
      const program = await Program.findById(participantData.programId);
      if (!program) {
        throw new Error("Program not found");
      }

      // Check if participant with this email already exists for the program
      const existingParticipant = await Participant.findOne({
        email: participantData.email,
        programId: participantData.programId,
      });

      if (existingParticipant) {
        throw new ParticipantAlreadyExistsError();
      }

      // Create participant
      const participant = new Participant({
        ...participantData,
        code: uuidv4().substring(0, 8).toUpperCase(),
        status: ParticipantStatus.PENDING,
        promoterName: participantData.promoterName || null,
        companyName: participantData.companyName || null,
      });

      await participant.save();
      logger.info(`Participant created with ID: ${participant._id}`);

      try {
        // Build registration URL
        const signupUrl = `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${participant.code}`;

        // Send invitation email
        await emailService.sendMailForInvitation({
          email: participant.email,
          programName: program.name,
          signupUrl,
          code: participant.code,
        });

        // Update participant status after email sent
        await this.updateParticipantStatus(
          participant._id,
          ParticipantStatus.INVITED
        );

        logger.info(`Invitation email sent to participant ${participant._id}`);
      } catch (emailError) {
        logger.error(`Failed to send invitation email: ${emailError.message}`);
        // Don't fail creation if email fails
        // Email can be sent later with sendInvitationEmail
      }

      return participant;
    } catch (error) {
      logger.error(`Failed to create participant: ${error.message}`);
      if (error instanceof ParticipantAlreadyExistsError) {
        throw error;
      }
      throw new ParticipantCreationFailedError();
    }
  }

  /**
   * retrieve participants by program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} list of participants
   */
  async getParticipantsByProgram(programId) {
    try {
      const participants = await Participant.find({ programId }).sort({
        createdAt: -1,
      });
      return participants;
    } catch (error) {
      logger.error(`Failed to get participants by program: ${error}`);
      throw error;
    }
  }

  /**
   * Get participants for a program with optional filters by phase and step
   * Adds stage insights (candidature → eligibility, pre-selection → exam/index, selection → resources)
   * @param {Object} filters - Filter parameters
   * @param {string} filters.programId - Program ID
   * @param {string} [filters.phaseId] - Optional: Filter by phase ID
   * @param {string} [filters.stepId] - Optional: Filter by step ID
   * @param {string} [filters.status] - Optional: Filter by participant status
   * @param {number} [filters.page] - Page number for pagination
   * @param {number} [filters.limit] - Items per page
   * @returns {Promise<Object>} Participants with pagination data
   */
  async getParticipantsByProgramWithFilters(filters) {
    try {
      const {
        programId,
        phaseId,
        stepId,
        status,
        page = 1,
        limit = 20,
      } = filters;

      if (!isValidObjectId(programId)) {
        throw new InvalidIdError();
      }

      if (phaseId && !isValidObjectId(phaseId)) {
        throw new InvalidIdError();
      }

      if (stepId && !isValidObjectId(stepId)) {
        throw new InvalidIdError();
      }

      const programObjectId = new mongoose.Types.ObjectId(programId);
      const phaseIdStr = phaseId ? phaseId.toString() : null;
      const stepIdStr = stepId ? stepId.toString() : null;

      const program = await Program.findById(programObjectId).lean();
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const participantQuery = {
        programId: programObjectId,
        ...(status && { status }),
      };

      const participantsRaw = await Participant.find(participantQuery)
        .sort({ registeredAt: -1, createdAt: -1 })
        .lean();

      if (participantsRaw.length === 0) {
        return {
          participants: [],
          totalCount: 0,
          totalPages: 0,
          currentPage: 0,
        };
      }

      const participantEmails = participantsRaw
        .map((participant) => participant.email)
        .filter(Boolean);

      const users =
        participantEmails.length > 0
          ? await User.find({ email: { $in: participantEmails } })
              .select(
                "_id name email role type status alreadyLogin isValided avatar keycloakId mobile_no country_code"
              )
              .lean()
          : [];

      const userMap = new Map(users.map((user) => [user.email, user]));
      const userIds = users.map((user) => user._id);

      const usagers =
        userIds.length > 0
          ? await Usager.find({ user_id: { $in: userIds } })
              .select(
                "_id user_id gender mobile_no matrimonial_status level_of_education function profil_id"
              )
              .lean()
          : [];

      const usagersByUserId = new Map();
      const usagerIds = [];
      for (const usager of usagers) {
        usagerIds.push(usager._id);
        if (Array.isArray(usager.user_id)) {
          for (const uid of usager.user_id) {
            const key = uid.toString();
            if (!usagersByUserId.has(key)) {
              usagersByUserId.set(key, []);
            }
            usagersByUserId.get(key).push(usager);
          }
        }
      }

      const projects =
        usagerIds.length > 0
          ? await Project.find({ usagerId: { $in: usagerIds } })
              .select(
                "_id usagerId title activitySector description location marketAvailability financingNeeds createdAt updatedAt"
              )
              .lean()
          : [];

      const projectsByUsagerId = new Map();
      const projectIds = [];
      for (const project of projects) {
        projectIds.push(project._id);
        if (!project.usagerId) {
          continue;
        }
        const key = project.usagerId.toString();
        if (!projectsByUsagerId.has(key)) {
          projectsByUsagerId.set(key, []);
        }
        projectsByUsagerId.get(key).push(project);
      }

      const programProjects =
        projectIds.length > 0
          ? await ProgramProject.find({
              programId: programObjectId,
              projectId: { $in: projectIds },
            })
              .select(
                "_id programId projectId phases_status initialIndex lastIndex auditedIndex formData createdAt updatedAt"
              )
              .lean()
          : [];

      const programProjectByProjectId = new Map();
      const programProjectIds = [];
      for (const programProject of programProjects) {
        programProjectByProjectId.set(
          programProject.projectId.toString(),
          programProject
        );
        programProjectIds.push(programProject._id);
      }

      const resources =
        programProjectIds.length > 0
          ? await Resources.find({
              programProjectId: { $in: programProjectIds },
            })
              .select("-__v")
              .lean()
          : [];
      const resourcesMap = new Map(
        resources.map((resource) => [
          resource.programProjectId.toString(),
          resource,
        ])
      );

      const userOrganisations =
        userIds.length > 0
          ? await UserOrganisation.find({ user_id: { $in: userIds } })
              .select(
                "_id organisation_id user_id function role status createdAt updatedAt"
              )
              .lean()
          : [];

      const userOrganisationsByUserId = new Map();
      const organisationIds = new Set();
      for (const userOrganisation of userOrganisations) {
        const key = userOrganisation.user_id.toString();
        if (!userOrganisationsByUserId.has(key)) {
          userOrganisationsByUserId.set(key, []);
        }
        userOrganisationsByUserId.get(key).push(userOrganisation);
        if (userOrganisation.organisation_id) {
          organisationIds.add(userOrganisation.organisation_id.toString());
        }
      }

      const organisations =
        organisationIds.size > 0
          ? await Organization.find({
              _id: { $in: Array.from(organisationIds) },
            })
              .select(
                "_id legalName commercialName address email phone status"
              )
              .lean()
          : [];
      const organisationMap = new Map(
        organisations.map((organisation) => [
          organisation._id.toString(),
          organisation,
        ])
      );

      const programProjectSteps =
        programProjectIds.length > 0
          ? await ProgramProjectStep.find({
              programProjectId: { $in: programProjectIds },
            })
              .select(
                "_id programProjectId stepId status metadata completedAt rejectedAt updatedAt createdAt"
              )
              .lean()
          : [];
      const programProjectStepsMap = new Map();
      for (const stepDoc of programProjectSteps) {
        const key = stepDoc.programProjectId.toString();
        if (!programProjectStepsMap.has(key)) {
          programProjectStepsMap.set(key, []);
        }
        programProjectStepsMap.get(key).push(stepDoc);
      }

      const exams =
        projectIds.length > 0
          ? await Exam.find({ projectId: { $in: projectIds } })
              .select(
                "_id projectId programId usagerId status score audited createdAt updatedAt"
              )
              .sort({ createdAt: -1 })
              .lean()
          : [];
      const examsByProjectId = new Map();
      for (const exam of exams) {
        const key = exam.projectId?.toString();
        if (!key) {
          continue;
        }
        if (!examsByProjectId.has(key)) {
          examsByProjectId.set(key, exam);
        }
      }

      const programStepsRaw = await ProgramStep.find({ programId: programObjectId })
        .populate({
          path: "step",
          populate: { path: "phaseId", model: "Phase" },
        })
        .sort({ startDate: 1 })
        .lean();

      const stepDescriptors = programStepsRaw.map((programStep) => {
        const step = programStep.step || {};
        const phase = step.phaseId || {};
        return {
          programStepId: programStep._id,
          stepId: step._id,
          stepName: step.name,
          stepDescription: step.description,
          stepNumber: step.number,
          phaseId: phase._id,
          phaseName: phase.name,
          phaseNumber: phase.number,
          phaseDescription: phase.description,
          startDate: programStep.startDate,
          endDate: programStep.endDate,
          statut: programStep.statut,
          durationInDays: programStep.durationInDays,
        };
      });

      const normalizeLabel = (value) =>
        (value || "")
          .toString()
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .toLowerCase();

      const stagePatterns = {
        candidature: [/candid/, /application/, /apply/],
        preSelection: [
          /pre[-\s]?selection/,
          /pre[-\s]?select/,
          /preselected/,
          /preselection/,
        ],
        selection: [/^selection$/, /final selection/, /selected$/, /selection finale/],
      };

      const pickStageStep = (stageKey, usedStepIds) => {
        const patterns = stagePatterns[stageKey] || [];
        const matched = stepDescriptors.find((descriptor) => {
          if (!descriptor.stepId) return false;
          if (usedStepIds.has(descriptor.stepId.toString())) return false;
          const label = normalizeLabel(descriptor.stepName);
          return patterns.some((pattern) => pattern.test(label));
        });
        if (matched) {
          usedStepIds.add(matched.stepId.toString());
          return matched;
        }

        const sorted = stepDescriptors
          .filter(
            (descriptor) =>
              descriptor.stepId &&
              !usedStepIds.has(descriptor.stepId.toString())
          )
          .sort((a, b) => {
            const aNum =
              typeof a.stepNumber === "number" ? a.stepNumber : Number.MAX_SAFE_INTEGER;
            const bNum =
              typeof b.stepNumber === "number" ? b.stepNumber : Number.MAX_SAFE_INTEGER;
            if (aNum === bNum) {
              return new Date(a.startDate || 0) - new Date(b.startDate || 0);
            }
            return aNum - bNum;
          });

        const fallback = sorted[0] || null;
        if (fallback) {
          usedStepIds.add(fallback.stepId.toString());
        }
        return fallback;
      };

      const usedStageStepIds = new Set();
      const stageStepMapping = {
        candidature: pickStageStep("candidature", usedStageStepIds),
        preSelection: pickStageStep("preSelection", usedStageStepIds),
        selection: pickStageStep("selection", usedStageStepIds),
      };

      const getPhaseStatus = (programProjectDoc, targetPhaseId) => {
        if (!programProjectDoc || !targetPhaseId) {
          return null;
        }
        const phaseEntry = (programProjectDoc.phases_status || []).find(
          (phase) =>
            phase.phaseId &&
            phase.phaseId.toString() === targetPhaseId.toString()
        );
        if (!phaseEntry) {
          return null;
        }
        return {
          status: phaseEntry.status || null,
          steps: phaseEntry.steps || [],
        };
      };

      const getStepStatus = (programProjectId, targetStepId) => {
        if (!programProjectId || !targetStepId) {
          return null;
        }
        const steps = programProjectStepsMap.get(programProjectId.toString());
        if (!steps) {
          return null;
        }
        const stepEntry = steps.find(
          (step) =>
            step.stepId &&
            step.stepId.toString() === targetStepId.toString()
        );
        if (!stepEntry) {
          return null;
        }
        return {
          status: stepEntry.status || null,
          metadata: stepEntry.metadata || null,
          completedAt: stepEntry.completedAt || null,
          rejectedAt: stepEntry.rejectedAt || null,
          updatedAt: stepEntry.updatedAt || null,
        };
      };

      const buildPhaseInfo = (descriptor, phaseStatusInfo) => {
        if (!descriptor?.phaseId) {
          return null;
        }
        return {
          _id: descriptor.phaseId,
          name: descriptor.phaseName || null,
          number: descriptor.phaseNumber || null,
          description: descriptor.phaseDescription || null,
          status: phaseStatusInfo?.status || null,
        };
      };

      const ImprintRepository = require("../repositories/ImprintRepository");
      const determineGlobalIndexCategory = (score, lang = "fr") => {
        if (typeof score !== "number") {
          return { name: "", description: "" };
        }
        return ImprintRepository.determineGlobalIndexCategory(score, lang);
      };

      const indexCache = new Map();
      const enrichedParticipants = [];

      for (const participant of participantsRaw) {
        const { __v, debug: _deprecatedDebug, ...participantBase } = participant;

        const user = participant.email ? userMap.get(participant.email) || null : null;
        const userIdKey = user?._id ? user._id.toString() : null;

        const relatedUserOrganisations =
          userIdKey && userOrganisationsByUserId.has(userIdKey)
            ? userOrganisationsByUserId.get(userIdKey)
            : [];

        const organisationsForParticipant = relatedUserOrganisations
          .map((userOrganisation) =>
            organisationMap.get(userOrganisation.organisation_id?.toString())
          )
          .filter(Boolean);

        const usagersForUser =
          userIdKey && usagersByUserId.has(userIdKey)
            ? usagersByUserId.get(userIdKey)
            : [];

        let linkedProject = null;
        let linkedProgramProject = null;
        let linkedUsager = null;

        for (const usager of usagersForUser) {
          const candidateProjects =
            projectsByUsagerId.get(usager._id.toString()) || [];
          for (const project of candidateProjects) {
            const candidateProgramProject = programProjectByProjectId.get(
              project._id.toString()
            );
            if (candidateProgramProject) {
              linkedProject = project;
              linkedProgramProject = candidateProgramProject;
              linkedUsager = usager;
              break;
            }
          }
          if (linkedProgramProject) {
            break;
          }
        }

        if (!linkedProgramProject && programProjects.length === 1) {
          linkedProgramProject = programProjects[0];
          if (!linkedProject) {
            linkedProject = projects.find(
              (projectDoc) =>
                projectDoc._id.toString() ===
                linkedProgramProject.projectId.toString()
            );
          }
        }

        const programProjectIdStr = linkedProgramProject?._id
          ? linkedProgramProject._id.toString()
          : null;

        const candidatureStep = stageStepMapping.candidature;
        const preSelectionStep = stageStepMapping.preSelection;
        const selectionStep = stageStepMapping.selection;

        const candidatureStatus = candidatureStep
          ? getStepStatus(programProjectIdStr, candidatureStep.stepId)
          : null;
        const preSelectionStatus = preSelectionStep
          ? getStepStatus(programProjectIdStr, preSelectionStep.stepId)
          : null;
        const selectionStatus = selectionStep
          ? getStepStatus(programProjectIdStr, selectionStep.stepId)
          : null;

        const candidaturePhaseStatus = candidatureStep
          ? getPhaseStatus(linkedProgramProject, candidatureStep.phaseId)
          : null;
        const preSelectionPhaseStatus = preSelectionStep
          ? getPhaseStatus(linkedProgramProject, preSelectionStep.phaseId)
          : null;
        const selectionPhaseStatus = selectionStep
          ? getPhaseStatus(linkedProgramProject, selectionStep.phaseId)
          : null;

        let examInfo = null;
        let populationIndex = null;
        let indexCategory = null;

        if (linkedProject && preSelectionStep) {
          const exam = examsByProjectId.get(linkedProject._id.toString());
          if (exam) {
            examInfo = exam;
            const examIdStr = exam._id.toString();

            if (!indexCache.has(examIdStr)) {
              try {
                const indexComputation =
                  await ImprintService.calculateProgramPopulationIndex(
                    exam._id,
                    programObjectId
                  );
                indexCache.set(examIdStr, { ok: true, data: indexComputation });
              } catch (calculationError) {
                logger.warn(
                  `Unable to calculate program population index for exam ${examIdStr}: ${calculationError.message}`
                );
                indexCache.set(examIdStr, {
                  ok: false,
                  error: calculationError,
                });
              }
            }

            const cachedIndex = indexCache.get(examIdStr);
            if (cachedIndex.ok && cachedIndex.data) {
              populationIndex = {
                examId: exam._id,
                globalIndex: cachedIndex.data.globalIndex,
                category: cachedIndex.data.category,
                imprintIndexes: cachedIndex.data.imprintIndexes,
              };
              indexCategory = cachedIndex.data.category;
            }
          }
        }

        const initialIndex = linkedProgramProject?.initialIndex || null;
        if (!populationIndex && initialIndex && typeof initialIndex.score === "number") {
          const derivedCategory = determineGlobalIndexCategory(initialIndex.score);
          populationIndex = {
            examId: initialIndex.examId || null,
            globalIndex: initialIndex.score,
            category: derivedCategory,
          };
          indexCategory = derivedCategory;
        }

        const resourcesForProject = programProjectIdStr
          ? resourcesMap.get(programProjectIdStr) || null
          : null;

        const sanitizedUser = user
          ? {
              _id: user._id,
              name: user.name,
              email: user.email,
              role: user.role,
              type: user.type,
              status: user.status,
              alreadyLogin: user.alreadyLogin,
              isValided: user.isValided,
              avatar: user.avatar,
              keycloakId: user.keycloakId,
              mobile_no: user.mobile_no,
              country_code: user.country_code,
            }
          : null;

        const sanitizedUsager = linkedUsager
          ? {
              _id: linkedUsager._id,
              gender: linkedUsager.gender,
              mobile_no: linkedUsager.mobile_no,
              matrimonial_status: linkedUsager.matrimonial_status,
              level_of_education: linkedUsager.level_of_education,
              function: linkedUsager.function,
              profil_id: linkedUsager.profil_id,
              user_id: linkedUsager.user_id,
            }
          : null;

        const sanitizedProject = linkedProject
          ? {
              _id: linkedProject._id,
              usagerId: linkedProject.usagerId,
              title: linkedProject.title,
              activitySector: linkedProject.activitySector,
              description: linkedProject.description,
              location: linkedProject.location,
              marketAvailability: linkedProject.marketAvailability,
              financingNeeds: linkedProject.financingNeeds,
              createdAt: linkedProject.createdAt,
              updatedAt: linkedProject.updatedAt,
            }
          : null;

        const sanitizedUserOrganisations = relatedUserOrganisations.map(
          (userOrganisation) => ({
            _id: userOrganisation._id,
            organisation_id: userOrganisation.organisation_id,
            user_id: userOrganisation.user_id,
            function: userOrganisation.function,
            role: userOrganisation.role,
            status: userOrganisation.status,
            createdAt: userOrganisation.createdAt,
            updatedAt: userOrganisation.updatedAt,
          })
        );

        const candidatureStage = candidatureStep
          ? {
              step: candidatureStep,
              phase: buildPhaseInfo(candidatureStep, candidaturePhaseStatus),
              status: candidatureStatus,
              eligibilityPercentage: participant.eligibilityPercentage || 0,
              registeredAt: participant.registeredAt || null,
            }
          : null;

        const preSelectionStage = preSelectionStep
          ? {
              step: preSelectionStep,
              phase: buildPhaseInfo(preSelectionStep, preSelectionPhaseStatus),
              status: preSelectionStatus,
              exam: examInfo,
              initialIndex,
              lastIndex: linkedProgramProject?.lastIndex || null,
              auditedIndex: linkedProgramProject?.auditedIndex || null,
              populationIndex,
              category:
                indexCategory ||
                populationIndex?.category ||
                null,
            }
          : null;

        const selectionStage = selectionStep
          ? {
              step: selectionStep,
              phase: buildPhaseInfo(selectionStep, selectionPhaseStatus),
              status: selectionStatus,
              resources: resourcesForProject,
            }
          : null;

        const currentProjectSummary = linkedProgramProject
          ? {
              programProjectId: linkedProgramProject._id,
              projectId: linkedProgramProject.projectId,
              phasesStatus: linkedProgramProject.phases_status || [],
              initialIndex: linkedProgramProject.initialIndex || null,
              lastIndex: linkedProgramProject.lastIndex || null,
              auditedIndex: linkedProgramProject.auditedIndex || null,
              formData: linkedProgramProject.formData || {},
              createdAt: linkedProgramProject.createdAt,
              updatedAt: linkedProgramProject.updatedAt,
            }
          : null;

        let includeParticipant = true;

        if (phaseIdStr) {
          includeParticipant =
            linkedProgramProject &&
            (linkedProgramProject.phases_status || []).some(
              (phaseEntry) =>
                phaseEntry.phaseId &&
                phaseEntry.phaseId.toString() === phaseIdStr
            );
        }

        if (includeParticipant && stepIdStr) {
          if (!programProjectIdStr) {
            includeParticipant = false;
          } else {
            const stepsForProject =
              programProjectStepsMap.get(programProjectIdStr) || [];
            includeParticipant = stepsForProject.some(
              (stepDoc) =>
                stepDoc.stepId && stepDoc.stepId.toString() === stepIdStr
            );
          }
        }

        if (!includeParticipant) {
          continue;
        }

        enrichedParticipants.push({
          ...participantBase,
          user: sanitizedUser,
          userOrganisations: sanitizedUserOrganisations,
          organizations: organisationsForParticipant,
          usager: sanitizedUsager,
          project: sanitizedProject,
          currentProject: currentProjectSummary,
          stages: {
            candidature: candidatureStage,
            preSelection: preSelectionStage,
            selection: selectionStage,
          },
          availableSteps: stepDescriptors,
        });
      }

      const totalCount = enrichedParticipants.length;
      const limitNum = parseInt(limit, 10);
      const pageNum = parseInt(page, 10);
      const totalPages =
        totalCount === 0 ? 0 : Math.ceil(totalCount / limitNum);
      const safePage =
        totalPages === 0 ? 0 : Math.min(Math.max(pageNum, 1), totalPages);
      const startIndex = safePage === 0 ? 0 : (safePage - 1) * limitNum;
      const paginatedParticipants =
        totalCount === 0
          ? []
          : enrichedParticipants.slice(startIndex, startIndex + limitNum);

      logger.info(
        `Found ${paginatedParticipants.length} participants (filtered total: ${totalCount}) for program ${programId}`
      );

      return {
        participants: paginatedParticipants,
        totalCount,
        totalPages,
        currentPage: safePage,
      };
    } catch (error) {
      logger.error(
        `Failed to get participants with filters: ${error.message}`,
        {
          filters,
          stack: error.stack,
        }
      );

      if (error instanceof ProgramNotFoundError) {
        throw error;
      }

      if (error instanceof InvalidIdError) {
        throw error;
      }

      throw new ParticipantsFetchError();
    }
  }

  /**
   * Get all phases for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of phases with their details
   */
  async getProgramPhases(programId) {
    try {
      logger.info(`Getting phases for program ${programId}`);

      // Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const ProgramStep = require("../models/ProgramStep");
      const Step = require("../models/Step");
      const Phase = require("../models/Phase");

      // Get all program steps for this program
      const programSteps = await ProgramStep.find({ programId })
        .populate({
          path: "step",
          populate: {
            path: "phaseId",
            model: "Phase",
          },
        })
        .sort({ startDate: 1 });

      // Group by phases and aggregate step information
      const phaseMap = new Map();

      for (const programStep of programSteps) {
        if (programStep.step && programStep.step.phaseId) {
          const phase = programStep.step.phaseId;
          const phaseId = phase._id.toString();

          if (!phaseMap.has(phaseId)) {
            phaseMap.set(phaseId, {
              _id: phase._id,
              name: phase.name,
              description: phase.description,
              number: phase.number,
              steps: [],
              startDate: programStep.startDate,
              endDate: programStep.endDate,
              stepCount: 0,
            });
          }

          const phaseData = phaseMap.get(phaseId);
          phaseData.steps.push({
            _id: programStep.step._id,
            name: programStep.step.name,
            description: programStep.step.description,
            number: programStep.step.number,
            startDate: programStep.startDate,
            endDate: programStep.endDate,
            statut: programStep.statut,
          });
          phaseData.stepCount += 1;

          // Update phase dates to span all steps
          if (programStep.startDate < phaseData.startDate) {
            phaseData.startDate = programStep.startDate;
          }
          if (programStep.endDate > phaseData.endDate) {
            phaseData.endDate = programStep.endDate;
          }
        }
      }

      const phases = Array.from(phaseMap.values()).sort(
        (a, b) => a.number - b.number
      );

      logger.info(`Found ${phases.length} phases for program ${programId}`);
      return phases;
    } catch (error) {
      logger.error(`Failed to get program phases: ${error.message}`);

      if (error instanceof ProgramNotFoundError) {
        throw error;
      }

      throw new ParticipantsFetchError();
    }
  }

  /**
   * Get all steps for a specific phase in a program
   * @param {string} programId - Program ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} List of steps for the phase
   */
  async getProgramPhaseSteps(programId, phaseId) {
    try {
      logger.info(`Getting steps for program ${programId}, phase ${phaseId}`);

      // Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const ProgramStep = require("../models/ProgramStep");
      const Step = require("../models/Step");

      // Get all steps for this phase
      const steps = await Step.find({ phaseId }).sort({ number: 1 });
      const stepIds = steps.map((step) => step._id);

      // Get program steps for these steps
      const programSteps = await ProgramStep.find({
        programId,
        step: { $in: stepIds },
      })
        .populate("step")
        .sort({ startDate: 1 });

      const result = programSteps.map((programStep) => ({
        _id: programStep.step._id,
        name: programStep.step.name,
        description: programStep.step.description,
        number: programStep.step.number,
        phaseId: programStep.step.phaseId,
        startDate: programStep.startDate,
        endDate: programStep.endDate,
        statut: programStep.statut,
        durationInDays: programStep.durationInDays,
      }));

      logger.info(
        `Found ${result.length} steps for phase ${phaseId} in program ${programId}`
      );
      return result;
    } catch (error) {
      logger.error(`Failed to get program phase steps: ${error.message}`);

      if (error instanceof ProgramNotFoundError) {
        throw error;
      }

      throw new ParticipantsFetchError();
    }
  }

  /**
   * Get all steps for a program (across all phases)
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} List of all steps for the program
   */
  async getProgramSteps(programId) {
    try {
      logger.info(`Getting all steps for program ${programId}`);

      // Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      const ProgramStep = require("../models/ProgramStep");

      // Get all program steps for this program
      const programSteps = await ProgramStep.find({ programId })
        .populate({
          path: "step",
          populate: {
            path: "phaseId",
            model: "Phase",
          },
        })
        .sort({ startDate: 1 });

      const result = programSteps.map((programStep) => ({
        _id: programStep.step._id,
        name: programStep.step.name,
        description: programStep.step.description,
        number: programStep.step.number,
        phaseId: programStep.step.phaseId._id,
        phaseName: programStep.step.phaseId.name,
        phaseNumber: programStep.step.phaseId.number,
        startDate: programStep.startDate,
        endDate: programStep.endDate,
        statut: programStep.statut,
        durationInDays: programStep.durationInDays,
      }));

      logger.info(`Found ${result.length} steps for program ${programId}`);
      return result;
    } catch (error) {
      logger.error(`Failed to get program steps: ${error.message}`);

      if (error instanceof ProgramNotFoundError) {
        throw error;
      }

      throw new ParticipantsFetchError();
    }
  }

  /**
   * Reinitialize steps for a participant's project
   * @param {string} participantId - Participant ID
   * @returns {Promise<Object>} Result of step reinitialization
   */
  async reinitializeParticipantSteps(participantId) {
    try {
      logger.info(`Reinitializing steps for participant ${participantId}`);

      // 1. Find the participant
      const participant = await Participant.findById(participantId);
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // 2. Find the associated ProgramProject using participant email
      const ProgramProject = require("../models/ProgramProject");
      const Project = require("../models/Project");

      // Find project by participant email (since projects have usagerId which links to users)
      const User = require("../models/User");
      const UserOrganization = require("../models/UserOrganization");

      let programProject = null;

      // Try to find by email through User -> UserOrganization -> Project
      const user = await User.findOne({ email: participant.email });
      if (user) {
        const userOrg = await UserOrganization.findOne({ user_id: user._id });
        if (userOrg) {
          const project = await Project.findOne({ usagerId: userOrg._id });
          if (project) {
            programProject = await ProgramProject.findOne({
              programId: participant.programId,
              projectId: project._id,
            });
          }
        }
      }

      // If still not found, try to find any ProgramProject for this program and participant
      if (!programProject) {
        logger.warn(
          `No ProgramProject found via email lookup, trying direct approach`
        );
        programProject = await ProgramProject.findOne({
          programId: participant.programId,
        });
      }

      if (!programProject) {
        logger.warn(`No ProgramProject found for participant ${participantId}`);
        throw new Error("No ProgramProject found for this participant");
      }

      logger.info(
        `Found ProgramProject ${programProject._id} for participant ${participantId}`
      );

      // 3. Delete existing ProgramProjectStep records
      const ProgramProjectStep = require("../models/ProgramProjectStep");
      const deletedResult = await ProgramProjectStep.deleteMany({
        programProjectId: programProject._id,
      });

      logger.info(`Deleted ${deletedResult.deletedCount} existing steps`);

      // 4. Try to initialize steps using ProgramProjectStepService
      const ProgramProjectStepService = require("./ProgramProjectStepService");
      const stepService = new ProgramProjectStepService();

      const createdSteps = await stepService.initializeStepsForProject(
        programProject._id,
        participant.programId
      );

      logger.info(
        `Created ${createdSteps.length} new steps for participant ${participantId}`
      );

      // 5. If no steps were created, log the issue
      if (createdSteps.length === 0) {
        logger.warn(
          `No steps created for program project ${programProject._id} in program ${participant.programId}`
        );
        logger.warn(
          `This usually means no ProgramStep records exist for this program`
        );
      }

      // 6. Update the first step to "pending_action" if it's the candidature step
      if (createdSteps.length > 0) {
        const firstStep = createdSteps[0];
        if (firstStep.status === "locked") {
          firstStep.status = "pending_action";
          await firstStep.save();
          logger.info(`Updated first step ${firstStep._id} to pending_action`);
        }
      }

      return {
        participantId: participant._id,
        programProjectId: programProject._id,
        programId: participant.programId,
        deletedStepsCount: deletedResult.deletedCount,
        createdStepsCount: createdSteps.length,
        steps: createdSteps.map((step) => ({
          stepId: step.stepId,
          status: step.status,
          createdAt: step.createdAt,
        })),
      };
    } catch (error) {
      logger.error(
        `Failed to reinitialize participant steps: ${error.message}`,
        {
          participantId,
          error: error.stack,
        }
      );

      if (error instanceof ParticipantNotFoundError) {
        throw error;
      }

      throw new Error(`Failed to reinitialize steps: ${error.message}`);
    }
  }

  /**
   * Debug step initialization for a participant
   * @param {string} participantId - Participant ID
   * @returns {Promise<Object>} Debug information
   */
  async debugParticipantSteps(participantId) {
    try {
      logger.info(`Debugging steps for participant ${participantId}`);

      // 1. Find the participant
      const participant = await Participant.findById(participantId);
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      const debugInfo = {
        participant: {
          _id: participant._id,
          email: participant.email,
          programId: participant.programId,
          status: participant.status,
        },
        programProject: null,
        phasePrograms: [],
        programSteps: [],
        existingProgramProjectSteps: [],
        issues: [],
      };

      // 2. Find the associated ProgramProject
      const ProgramProject = require("../models/ProgramProject");
      const Project = require("../models/Project");
      const User = require("../models/User");
      const UserOrganization = require("../models/UserOrganization");

      let programProject = null;

      // Try to find by email through User -> UserOrganization -> Project
      const user = await User.findOne({ email: participant.email });
      if (user) {
        const userOrg = await UserOrganization.findOne({ user_id: user._id });
        if (userOrg) {
          const project = await Project.findOne({ usagerId: userOrg._id });
          if (project) {
            programProject = await ProgramProject.findOne({
              programId: participant.programId,
              projectId: project._id,
            });
          } else {
            debugInfo.issues.push("No project found for user organization");
          }
        } else {
          debugInfo.issues.push("No user organization found for user");
        }
      } else {
        debugInfo.issues.push("No user found with participant email");
      }

      // If still not found, try to find any ProgramProject for this program
      if (!programProject) {
        programProject = await ProgramProject.findOne({
          programId: participant.programId,
        });
        if (programProject) {
          debugInfo.issues.push(
            "Found ProgramProject but not linked to participant's project"
          );
        }
      }

      debugInfo.programProject = programProject
        ? {
            _id: programProject._id,
            programId: programProject.programId,
            projectId: programProject.projectId,
            phases_status: programProject.phases_status,
          }
        : null;

      // 3. Check PhaseProgram records (deprecated - kept for debugging)
      const PhaseProgram = require("../models/PhaseProgram");
      const phasePrograms = await PhaseProgram.find({
        programId: participant.programId,
      });
      debugInfo.phasePrograms = phasePrograms.map((pp) => ({
        _id: pp._id,
        phaseId: pp.phaseId,
        programId: pp.programId,
        steps: pp.steps?.length || 0,
        note: "PhaseProgram is deprecated - using ProgramStep instead",
      }));

      if (phasePrograms.length === 0) {
        debugInfo.issues.push(
          "No PhaseProgram records found (this is expected - using ProgramStep instead)"
        );
      }

      // 4. Check ProgramStep records
      const ProgramStep = require("../models/ProgramStep");
      const programSteps = await ProgramStep.find({
        programId: participant.programId,
      }).populate("step");
      debugInfo.programSteps = programSteps.map((ps) => ({
        _id: ps._id,
        stepId: ps.stepId,
        stepName: ps.step?.name || "Unknown",
        startDate: ps.startDate,
        endDate: ps.endDate,
      }));

      if (programSteps.length === 0) {
        debugInfo.issues.push(
          "No ProgramStep records found for this program - this is the main issue preventing step initialization"
        );
      }

      // 5. Check existing ProgramProjectStep records
      if (programProject) {
        const ProgramProjectStep = require("../models/ProgramProjectStep");
        const existingSteps = await ProgramProjectStep.find({
          programProjectId: programProject._id,
        }).populate("stepId");

        debugInfo.existingProgramProjectSteps = existingSteps.map((pps) => ({
          _id: pps._id,
          stepId: pps.stepId,
          stepName: pps.stepId?.name || "Unknown",
          status: pps.status,
          createdAt: pps.createdAt,
        }));

        if (existingSteps.length === 0) {
          debugInfo.issues.push(
            "No ProgramProjectStep records found for this ProgramProject"
          );
        }
      }

      // 6. Summary
      if (debugInfo.issues.length === 0) {
        debugInfo.issues.push(
          "No obvious issues found - steps should be working"
        );
      }

      logger.info(
        `Debug completed for participant ${participantId}: ${debugInfo.issues.length} issues found`
      );
      return debugInfo;
    } catch (error) {
      logger.error(`Failed to debug participant steps: ${error.message}`, {
        participantId,
        error: error.stack,
      });

      if (error instanceof ParticipantNotFoundError) {
        throw error;
      }

      throw new Error(`Failed to debug steps: ${error.message}`);
    }
  }

  /**
   * Create ProgramStep records for a program from Phase and Step models
   * @param {string} programId - Program ID
   * @param {string} startDate - Start date for the first step
   * @param {number} stepDurationDays - Duration in days for each step
   * @returns {Promise<Object>} Result of ProgramStep creation
   */
  async createProgramSteps(programId, startDate, stepDurationDays = 15) {
    try {
      logger.info(`Creating ProgramStep records for program ${programId}`);

      // 1. Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // 2. Check if ProgramStep records already exist
      const ProgramStep = require("../models/ProgramStep");
      const existingSteps = await ProgramStep.find({ programId });
      if (existingSteps.length > 0) {
        logger.info(
          `${existingSteps.length} ProgramStep records already exist for program ${programId}`
        );
        return {
          programId,
          createdStepsCount: 0,
          message: "ProgramStep records already exist",
          programSteps: existingSteps.map((ps) => ({
            _id: ps._id,
            stepId: ps.stepId,
            startDate: ps.startDate,
            endDate: ps.endDate,
            durationInDays: ps.durationInDays,
          })),
        };
      }

      // 3. Get all phases
      const Phase = require("../models/Phase");
      const phases = await Phase.find({}).sort({ number: 1 });

      if (phases.length === 0) {
        throw new Error("No phases found in the system");
      }

      // 4. Get all steps for these phases
      const Step = require("../models/Step");
      const allSteps = await Step.find({
        phaseId: { $in: phases.map((p) => p._id) },
      })
        .populate("phaseId")
        .sort({ "phaseId.number": 1, number: 1 });

      if (allSteps.length === 0) {
        throw new Error("No steps found for the phases");
      }

      // 5. Create ProgramStep records
      const programSteps = [];
      let currentDate = new Date(startDate);

      for (const step of allSteps) {
        const endDate = new Date(currentDate);
        endDate.setDate(endDate.getDate() + stepDurationDays);

        const programStep = new ProgramStep({
          step: step._id,
          programId: programId,
          statut: "pending",
          startDate: new Date(currentDate),
          endDate: endDate,
          durationInDays: stepDurationDays,
        });

        const savedProgramStep = await programStep.save();
        programSteps.push(savedProgramStep);

        // Move to next step
        currentDate = new Date(endDate);
      }

      logger.info(
        `Created ${programSteps.length} ProgramStep records for program ${programId}`
      );

      return {
        programId,
        createdStepsCount: programSteps.length,
        programSteps: programSteps.map((ps) => ({
          _id: ps._id,
          stepId: ps.step,
          stepName:
            allSteps.find((s) => s._id.toString() === ps.step.toString())
              ?.name || "Unknown",
          phaseName:
            allSteps.find((s) => s._id.toString() === ps.step.toString())
              ?.phaseId?.name || "Unknown",
          startDate: ps.startDate,
          endDate: ps.endDate,
          durationInDays: ps.durationInDays,
        })),
      };
    } catch (error) {
      logger.error(`Failed to create program steps: ${error.message}`, {
        programId,
        startDate,
        stepDurationDays,
        error: error.stack,
      });

      if (error instanceof ProgramNotFoundError) {
        throw error;
      }

      throw new Error(`Failed to create program steps: ${error.message}`);
    }
  }

  /**
   * Get participant count evolution for a program over the last 12 months by status
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} Evolution data formatted for charts
   */
  async getParticipantCountEvolutionByProgram(programId) {
    try {
      logger.info(
        `Getting participant count evolution by status for program ID: ${programId}`
      );

      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Generate the last 12 months
      let months = [];
      let currentDate = new Date();

      try {
        for (let i = 11; i >= 0; i--) {
          const date = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i,
            1
          );
          const endDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - i + 1,
            0,
            23,
            59,
            59,
            999
          );

          months.push({
            label: date.toLocaleDateString("fr-FR", {
              year: "numeric",
              month: "long",
            }),
            startDate: date,
            endDate: endDate,
            month: date.getMonth() + 1,
            year: date.getFullYear(),
          });
        }
      } catch (dateError) {
        logger.error(`Error generating date ranges: ${dateError.message}`);
        throw new ParticipantEvolutionCalculationError();
      }

      // Get all participants for this program
      let participants;
      try {
        participants = await Participant.find({
          programId: new mongoose.Types.ObjectId(programId),
        }).lean();
      } catch (fetchError) {
        logger.error(`Error fetching participants: ${fetchError.message}`);
        throw new ParticipantEvolutionFetchFailedError();
      }

      // Validate participants data
      if (!Array.isArray(participants)) {
        throw new ParticipantEvolutionDataCorruptedError();
      }

      // Initialize result structure
      let evolutionData;
      try {
        evolutionData = months.map((month) => {
          const monthData = {
            period: month.label,
            month: month.month,
            year: month.year,
            total: 0,
            byStatus: {},
          };

          // Initialize all statuses with 0
          Object.values(ParticipantStatus).forEach((status) => {
            monthData.byStatus[status] = 0;
          });

          return monthData;
        });
      } catch (initError) {
        logger.error(`Error initializing evolution data: ${initError.message}`);
        throw new ParticipantEvolutionCalculationError();
      }

      // Count participants by month and status
      try {
        participants.forEach((participant) => {
          if (!participant.createdAt || !participant.status) {
            logger.warn(`Participant with incomplete data: ${participant._id}`);
            return;
          }

          const createdDate = new Date(participant.createdAt);

          // Find the month this participant belongs to
          const monthIndex = months.findIndex(
            (month) => createdDate <= month.endDate
          );

          if (monthIndex !== -1) {
            // Count participant for all months from creation month to end
            for (let i = monthIndex; i < months.length; i++) {
              if (!evolutionData[i] || !evolutionData[i].byStatus) {
                throw new ParticipantEvolutionDataCorruptedError();
              }

              // Validate status exists in enum
              if (
                !Object.values(ParticipantStatus).includes(participant.status)
              ) {
                logger.warn(
                  `Invalid participant status: ${participant.status} for participant ${participant._id}`
                );
                throw new ParticipantStatusProcessingError();
              }

              evolutionData[i].byStatus[participant.status] =
                (evolutionData[i].byStatus[participant.status] || 0) + 1;
              evolutionData[i].total++;
            }
          }
        });
      } catch (processingError) {
        if (processingError instanceof CustomError) {
          throw processingError;
        }
        logger.error(
          `Error processing participants data: ${processingError.message}`
        );
        throw new ParticipantEvolutionCalculationError();
      }

      // Get current statistics for summary
      let currentTotal, statusSummary;
      try {
        currentTotal = await Participant.countDocuments({
          programId: new mongoose.Types.ObjectId(programId),
        });

        statusSummary = await Participant.aggregate([
          { $match: { programId: new mongoose.Types.ObjectId(programId) } },
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ]);
      } catch (summaryError) {
        logger.error(`Error fetching summary data: ${summaryError.message}`);
        throw new ParticipantEvolutionFetchFailedError();
      }

      const currentByStatus = {};
      Object.values(ParticipantStatus).forEach((status) => {
        currentByStatus[status] = 0;
      });

      statusSummary.forEach((item) => {
        if (item._id && currentByStatus.hasOwnProperty(item._id)) {
          currentByStatus[item._id] = item.count;
        }
      });

      return {
        programId,
        programName: program.name || "Programme sans nom",
        programAcronym: program.acronym || "N/A",
        period: "12 derniers mois",
        evolution: evolutionData,
        summary: {
          currentTotal,
          currentByStatus,
          availableStatuses: Object.values(ParticipantStatus),
        },
      };
    } catch (error) {
      logger.error(
        `Error in getParticipantCountEvolutionByProgram: ${error.stack}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ParticipantEvolutionFetchFailedError();
    }
  }

  /**
   * Creates multiple participants from an array of participant data
   * @param {Array<Object>} participantsDataArray - Array of participant data objects
   * @returns {Promise<Array<Object>>} Array of creation results with status and data
   */
  async createMultipleParticipants(participantsDataArray) {
    const { validParticipants, errors } =
      await this.validateAndPrepareParticipants(participantsDataArray);

    if (!validParticipants.length) return errors;

    try {
      const createdParticipants = await ParticipantRepository.bulkCreate(
        validParticipants
      );
      this.sendInvitationsAsync(createdParticipants);

      return [...this.formatSuccessResults(createdParticipants), ...errors];
    } catch (error) {
      return [
        ...this.handleBulkCreateError(error, validParticipants),
        ...errors,
      ];
    }
  }

  // ************Helpers**/
  async validateAndPrepareParticipants(participantsData) {
    const validParticipants = [];
    const errors = [];

    for (const data of participantsData) {
      try {
        const validated = await this.validateData(data);
        validParticipants.push({
          ...validated,
          code: uuidv4().substring(0, 8).toUpperCase(),
          status: ParticipantStatus.PENDING,
        });
      } catch (error) {
        errors.push(this.formatError(error, data));
      }
    }

    return { validParticipants, errors };
  }

  async validateData(data) {
    // Verification of the obligated fields
    if (!data.email) throw new MissingRequiredFieldError("email");
    if (!data.programId) throw new MissingRequiredFieldError("programId");

    // Validation of the format of ObjectId
    if (!mongoose.Types.ObjectId.isValid(data.programId)) {
      throw new InvalidIdError("programId");
    }

    // Verification the existence of the program
    const programExists = await ProgramRepository.findById(data.programId);
    if (!programExists) throw new ProgramNotFoundError(data.programId);

    return {
      email: data.email,
      programId: data.programId,
      tel: data.tel || null,
      promoterName: data.promoterName || null,
      companyName: data.companyName || null,
    };
  }

  formatError(error, data) {
    const baseError = {
      status: "error",
      email: data?.email || "unknown",
      programId: data?.programId || "unknown",
      details: error.message,
    };

    if (
      error instanceof MissingRequiredFieldError ||
      error instanceof ProgramNotFoundError
    ) {
      return { ...baseError, error: error.message };
    }

    return {
      ...baseError,
      error: "Validation failed",
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
    };
  }

  formatSuccessResults(participants) {
    return participants.map((p) => ({
      status: "success",
      data: p,
      email: p.email,
      message: "Participant created successfully",
    }));
  }

  handleBulkCreateError(error, participants) {
    return error.code === 11000
      ? participants.map((p) => this.formatDuplicateError(p))
      : participants.map((p) => this.formatDatabaseError(p, error));
  }

  formatDuplicateError(participant) {
    return {
      status: "error",
      email: participant.email,
      error: "Participant already exists",
      details: "Duplicate key error",
    };
  }

  formatDatabaseError(participant, error) {
    return {
      status: "error",
      email: participant.email,
      error: "Database operation failed",
      details: error.message,
    };
  }

  async sendInvitationsAsync(participants) {
    try {
      await Promise.all(
        participants.map((p) =>
          emailService.sendMailForInvitation({
            email: p.email,
            signupUrl: `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${p.code}`,
          })
        )
      );
    } catch (emailError) {
      logger.error("Batch email sending failed", emailError);
    }
  }
  //******Helpers end **/

  /**
   * retrieve participant by code
   * @param {string} code - unique code of participant
   * @returns {Promise<Object>} participant
   * @throws {ParticipantNotFoundError} if participant not found
   * @throws {ProgramNotFoundError} if the program associated doesn't exist
   */
  async getParticipantByCode(code) {
    try {
      // Check that the code is valid (not empty or undefined)
      if (!code) {
        throw new ParticipantNotFoundError();
      }

      const participant = await Participant.findOne({ code });

      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Check that the associated program exists
      if (participant.programId) {
        const program = await Program.findById(participant.programId);
        if (!program) {
          logger.warn(
            `Program with ID ${participant.programId} not found for participant with code ${code}`
          );
          throw new ProgramNotFoundError();
        }
      }

      return participant;
    } catch (error) {
      logger.error(`Failed to get participant by code: ${error.message}`);

      // Propagate specific errors
      if (
        error instanceof ParticipantNotFoundError ||
        error instanceof ProgramNotFoundError
      ) {
        throw error;
      }

      throw new GeneralInternalServerError();
    }
  }

  /**
   * Checks if status transition is valid
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   * @returns {boolean} True if transition is valid, false otherwise
   */
  isValidStatusTransition(currentStatus, newStatus) {
    const validTransitions = {
      [ParticipantStatus.PENDING]: [ParticipantStatus.INVITED],
      [ParticipantStatus.INVITED]: [
        ParticipantStatus.REGISTERED,
        ParticipantStatus.APPROVED,
        ParticipantStatus.REJECTED,
      ],
      [ParticipantStatus.REGISTERED]: [
        ParticipantStatus.APPROVED,
        ParticipantStatus.REJECTED,
        ParticipantStatus.COMPLETED,
      ],
      [ParticipantStatus.APPROVED]: [
        ParticipantStatus.PRESELECTED,
        ParticipantStatus.COMPLETED,
      ],
      [ParticipantStatus.PRESELECTED]: [ParticipantStatus.COMPLETED],
      [ParticipantStatus.REJECTED]: [], // Final status
      [ParticipantStatus.COMPLETED]: [],
    };

    return validTransitions[currentStatus]?.includes(newStatus) || false;
  }

  /**
   * Updates participant status
   * @param {string} participantId - Participant ID
   * @param {string} newStatus - New status
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   * @throws {InvalidStatusTransitionError} If status transition is invalid
   */
  async updateParticipantStatus(participantId, newStatus) {
    try {
      const participant = await Participant.findById(participantId);
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Check if status transition is valid
      if (!this.isValidStatusTransition(participant.status, newStatus)) {
        throw new InvalidStatusTransitionError(participant.status, newStatus);
      }

      // Update status and associated timestamps
      participant.status = newStatus;

      // Update timestamps based on new status
      if (newStatus === ParticipantStatus.INVITED) {
        participant.invitationSentAt = new Date();
      } else if (newStatus === ParticipantStatus.REGISTERED) {
        participant.registeredAt = new Date();
      } else if (newStatus === ParticipantStatus.APPROVED) {
        participant.approvedAt = new Date();

        // Update ProgramProjectStep for "Candidature" step to "completed"
        try {
          const ProgramProject = require("../models/ProgramProject");
          const ProgramProjectStep = require("../models/ProgramProjectStep");
          const Step = require("../models/Step");
          const User = require("../models/User");
          const UserOrganisation = require("../models/UserOrganisation");
          const CorporateProject = require("../models/CorporateProject");

          // Find the user's project via email
          // Path: Participant.email → User → UserOrganisation → CorporateProject → projectId → ProgramProject

          // 1. Find user by email
          const user = await User.findOne({ email: participant.email });
          if (!user) {
            logger.warn(`No user found for participant email: ${participant.email}`);
            return;
          }

          // 2. Find UserOrganisation for this user
          const userOrganisation = await UserOrganisation.findOne({ user_id: user._id });
          if (!userOrganisation) {
            logger.warn(`No UserOrganisation found for user: ${user._id}`);
            return;
          }

          // 3. Find CorporateProject via UserOrganisation
          const corporateProject = await CorporateProject.findOne({
            userOrganisationId: { $in: [userOrganisation._id] }
          });
          if (!corporateProject) {
            logger.warn(`No CorporateProject found for UserOrganisation: ${userOrganisation._id}`);
            return;
          }

          // 4. Get projectIds from CorporateProject
          const projectIds = corporateProject.projectId || [];
          if (projectIds.length === 0) {
            logger.warn(`No projectIds found in CorporateProject: ${corporateProject._id}`);
            return;
          }

          // 5. Find the ProgramProject for this participant's project and program
          const programProject = await ProgramProject.findOne({
            programId: participant.programId,
            projectId: { $in: projectIds }
          });

          if (!programProject) {
            logger.warn(`No ProgramProject found for programId: ${participant.programId}, projectIds: ${projectIds}`);
            return;
          }

          // 6. Find the "Candidature" step
          const candidatureStep = await Step.findOne({
            name: { $regex: /^candidature$/i }
          });

          if (!candidatureStep) {
            logger.warn(`Candidature step not found`);
            return;
          }

          // 7. Update the ProgramProjectStep status to "completed"
          const updated = await ProgramProjectStep.findOneAndUpdate(
            {
              programProjectId: programProject._id,
              stepId: candidatureStep._id
            },
            {
              status: "completed",
              completedAt: new Date()
            },
            { new: true }
          );

          if (updated) {
            logger.info(
              `Updated ProgramProjectStep for Candidature to completed for participant ${participantId}`
            );
          } else {
            logger.warn(
              `ProgramProjectStep not found for programProject: ${programProject._id}, candidature step: ${candidatureStep._id}`
            );
          }
        } catch (stepUpdateError) {
          logger.error(
            `Failed to update ProgramProjectStep on participant approval: ${stepUpdateError.message}`
          );
          // Don't throw - this is a secondary operation
        }
      } else if (newStatus === ParticipantStatus.PRESELECTED) {
        participant.preselectedAt = new Date();
      } else if (newStatus === ParticipantStatus.COMPLETED) {
        participant.completedAt = new Date();
      }

      await participant.save();
      logger.info(
        `Participant ${participantId} status updated to ${newStatus}`
      );

      return participant;
    } catch (error) {
      logger.error(`Failed to update participant status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Links a user to a participant
   * @param {string} code - Participant code
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   */
  async linkUsagerToParticipant(code, usagerId) {
    try {
      const participant = await Participant.findOne({ code });
      if (!participant) {
        throw new ParticipantNotFoundError();
      }

      // Update the participant
      participant.usagerId = usagerId;

      // Update status if necessary
      if (
        participant.status === ParticipantStatus.INVITED ||
        participant.status === ParticipantStatus.PENDING
      ) {
        await this.updateParticipantStatus(
          participant._id,
          ParticipantStatus.REGISTERED
        );
      } else {
        await participant.save();
      }

      logger.info(
        `Linked usager ${usagerId} to participant ${participant._id}`
      );

      return participant;
    } catch (error) {
      logger.error(`Failed to link usager to participant: ${error.message}`);
      throw error;
    }
  }
  /**
   * Checks if a user can take an exam for a given project
   * @param {string} usagerId - User ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} Information about remaining evaluations
   * @throws {UsagerNotFoundError} If the user doesn't exist
   */
  async canUserTakeExam(usagerId, projectId) {
    try {
      // Get the user
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
        logger.warn(`User not found: ${usagerId}`);
        throw new UsagerNotFoundError();
      }

      // Get the user account associated with the usager to get the email
      const user = await User.findById(usager.user_id[0]._id);
      if (!user) {
        logger.warn(
          `User account associated with usager ${usagerId} not found`
        );
        throw new UsagerNotFoundError(
          "User account associated with usager not found"
        );
      }

      // Get all program-project relationships for this project
      const programProjects = await ProgramProject.find({ projectId });

      // if the project is not associated with any program, allow the exam without limit
      if (!programProjects || programProjects.length === 0) {
        return {
          remainingEvaluations: -1, // Unlimited
          message:
            "Project not associated with any program, no evaluation limit",
        };
      }

      // Get all programs associated with this project
      const programIds = programProjects.map((pp) => pp.programId);
      const programs = await Program.find({ _id: { $in: programIds } });

      // Check if the user is a participant in any of these programs
      let userProgram = null;
      let participant = null;

      for (const program of programs) {
        const tempParticipant = await Participant.findOne({
          email: user.email,
          programId: program._id,
        });

        if (tempParticipant) {
          userProgram = program;
          participant = tempParticipant;
          break;
        }
      }

      // if the user is not affiliated with any program, allow the exam without limit
      if (!participant) {
        return {
          remainingEvaluations: -1, // Unlimited
          message: "User not affiliated with any program, no evaluation limit",
        };
      }

      // Get the maximum number of evaluations allowed from the program
      const maxEvaluations = userProgram.numberOfEvaluationsForParticipant;

      // If the limit is 0 or negative, consider there is no limit
      if (maxEvaluations <= 0) {
        return {
          remainingEvaluations: -1, // Unlimited
          message: "No evaluation limit defined for this program",
        };
      }

      // Count the number of exams already taken by the user for this project
      const examCount = await Exam.countDocuments({
        usagerId: usagerId,
        projectId: projectId,
      });

      // Check if the user can take another exam
      if (examCount >= maxEvaluations) {
        const message = `User has already taken the maximum number of evaluations (${maxEvaluations}) for this project`;
        logger.warn(message);
        throw new MaxEvaluationsReachedError(message);
      }

      return {
        remainingEvaluations: maxEvaluations - examCount,
        message: `User can take an evaluation (${examCount}/${maxEvaluations} completed)`,
      };
    } catch (error) {
      logger.error(`Error checking user exams: ${error.message}`);
      throw error; // Propagate the error to be handled by the controller
    }
  }

  /**
   * Get all participants from programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Array>} List of participants
   */
  async getParticipantsByInstitutionId(institutionId) {
    try {
      // Validation ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(`Getting participants for institution ID: ${institutionId}`);

      // Get programs
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      if (!programs) {
        logger.error(
          `Program service returned null for institution: ${institutionId}`
        );
        throw new ProgramServiceUnavailableError();
      }

      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return [];
      }

      logger.info(
        `Found ${programs.length} programs for institution: ${institutionId}`
      );

      // Retrieving participants
      try {
        const participantsArrays = await Promise.all(
          programs.map((program) => {
            logger.info(`Fetching participants for program: ${program._id}`);
            return this.getParticipantsByProgram(program._id);
          })
        );

        const allParticipants = participantsArrays.flat();
        logger.info(
          `Found ${allParticipants.length} total participants for institution: ${institutionId}`
        );

        return allParticipants;
      } catch (fetchError) {
        logger.error(`Error fetching participants: ${fetchError.message}`);
        throw new ParticipantsFetchError();
      }
    } catch (error) {
      logger.error(`Failed to get participants: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error; // Propagate custom errors
      }
      throw new ParticipantsFetchError(); // Capture unexpected errors
    }
  }

  /**
   * Get participant count evolution for an institution
   * @param {string} institutionId - Institution ID
   * @param {number} daysInterval - Number of days to compare (default: 1 day)
   * @returns {Promise<Object>} Evolution data
   */
  async getParticipantCountEvolution(institutionId, daysInterval = 1) {
    try {
      logger.info(
        `Getting participant count evolution for institution ID: ${institutionId}`
      );

      // Get current date and previous date
      const currentDate = new Date();
      const previousDate = new Date();
      previousDate.setDate(previousDate.getDate() - daysInterval);

      // Format dates to start/end of days
      const today = new Date(currentDate.setHours(23, 59, 59, 999));
      const startOfToday = new Date(currentDate);
      startOfToday.setHours(0, 0, 0, 0);

      const previousDay = new Date(previousDate.setHours(23, 59, 59, 999));
      const startOfPreviousDay = new Date(previousDate);
      startOfPreviousDay.setHours(0, 0, 0, 0);

      // Get programs of the institution
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      if (!programs || programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          currentCount: 0,
          previousCount: 0,
          difference: 0,
          percentageChange: 0,
          trend: "stable",
        };
      }

      const programIds = programs.map((program) => program._id);

      // Count all participants until today
      const currentTotalCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: today },
      });

      // Count all participants until previous day
      const previousTotalCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: previousDay },
      });

      // Count participants added today
      const todayCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $gte: startOfToday, $lte: today },
      });

      // Count participants added on previous day
      const previousDayCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $gte: startOfPreviousDay, $lte: previousDay },
      });

      // Calculate difference and percentage change
      const difference = todayCount - previousDayCount;
      let percentageChange = 0;

      if (previousDayCount > 0) {
        percentageChange =
          ((todayCount - previousDayCount) / previousDayCount) * 100;
      } else if (todayCount > 0) {
        percentageChange = 100; // If previous day had 0, and today has some, that's 100% increase
      }

      // Determine trend
      let trend = "stable";
      if (percentageChange > 0) {
        trend = "increasing";
      } else if (percentageChange < 0) {
        trend = "decreasing";
      }

      return {
        currentTotalCount,
        previousTotalCount,
        todayCount,
        previousDayCount,
        difference,
        percentageChange: parseFloat(percentageChange.toFixed(2)),
        trend,
      };
    } catch (error) {
      logger.error(`Error in getParticipantCountEvolution: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Get selection rate of participants for all programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Object>} Selection rate data
   */
  async getParticipantSelectionRate(institutionId, includeDetails = false) {
    try {
      logger.info(
        `Getting participant selection rate for institution ID: ${institutionId}`
      );

      // Get programs of the institution
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      if (!programs || programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          totalParticipants: 0,
          selectedParticipants: 0,
          selectionRate: 0,
          programsAnalyzed: 0,
        };
      }

      const programIds = programs.map((program) => program._id);

      // Count total registered participants (those who have at least started the process)
      const totalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: {
          $in: [
            ParticipantStatus.REGISTERED,
            ParticipantStatus.PROCESSING,
            ParticipantStatus.SELECTED,
            ParticipantStatus.REJECTED,
            ParticipantStatus.COMPLETED,
          ],
        },
      });

      // Count selected participants (those who have been selected after evaluation)
      const selectedParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: {
          $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED],
        },
      });

      // Calculate selection rate
      let selectionRate = 0;
      if (totalParticipants > 0) {
        selectionRate = (selectedParticipants / totalParticipants) * 100;
      }

      // Get monthly comparison for trend analysis
      const currentDate = new Date();
      const lastMonthDate = new Date();
      lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

      // Selection rate for previous month
      const lastMonthTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: {
          $in: [
            ParticipantStatus.REGISTERED,
            ParticipantStatus.PROCESSING,
            ParticipantStatus.SELECTED,
            ParticipantStatus.REJECTED,
            ParticipantStatus.COMPLETED,
          ],
        },
        createdAt: { $lte: lastMonthDate },
      });

      const lastMonthSelectedParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        status: {
          $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED],
        },
        createdAt: { $lte: lastMonthDate },
      });

      let lastMonthSelectionRate = 0;
      if (lastMonthTotalParticipants > 0) {
        lastMonthSelectionRate =
          (lastMonthSelectedParticipants / lastMonthTotalParticipants) * 100;
      }

      // Calculate change in selection rate
      const selectionRateChange = selectionRate - lastMonthSelectionRate;

      // Determine trend
      let trend = "stable";
      if (selectionRateChange > 0) {
        trend = "increasing";
      } else if (selectionRateChange < 0) {
        trend = "decreasing";
      }

      // If details are requested, get the selection rates by program
      let programDetails = [];
      if (includeDetails) {
        const programDetailsPromises = programs.map((program) =>
          this.getSelectionRateByProgram(program._id)
        );

        programDetails = await Promise.all(programDetailsPromises);

        // Add program name for better readability
        programDetails = programDetails.map((detail, index) => ({
          ...detail,
          programName: programs[index].name,
        }));
      }

      return {
        totalParticipants,
        selectedParticipants,
        selectionRate: parseFloat(selectionRate.toFixed(2)),
        lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
        selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
        trend,
        programsAnalyzed: programs.length,
        programDetails: includeDetails ? programDetails : undefined,
      };
    } catch (error) {
      logger.error(`Error in getParticipantSelectionRate: ${error.stack}`);
      throw error;
    }
  }

  // Add this method to get the selection rates by program

  async getSelectionRateByProgram(programId) {
    const totalParticipants = await Participant.countDocuments({
      programId: programId,
      status: {
        $in: [
          ParticipantStatus.REGISTERED,
          ParticipantStatus.PROCESSING,
          ParticipantStatus.SELECTED,
          ParticipantStatus.REJECTED,
          ParticipantStatus.COMPLETED,
        ],
      },
    });

    const selectedParticipants = await Participant.countDocuments({
      programId: programId,
      status: {
        $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED],
      },
    });

    let selectionRate = 0;
    if (totalParticipants > 0) {
      selectionRate = (selectedParticipants / totalParticipants) * 100;
    }

    return {
      programId,
      totalParticipants,
      selectedParticipants,
      selectionRate: parseFloat(selectionRate.toFixed(2)),
    };
  }

  /**
   * Get global selection rate of participants across all programs
   * @returns {Promise<Object>} Global selection rate data
   */
  async getGlobalParticipantSelectionRate() {
    try {
      logger.info("Getting global participant selection rate");

      // Count total registered participants (those who have at least started the process)
      const totalParticipants = await Participant.countDocuments({
        status: {
          $in: [
            ParticipantStatus.REGISTERED,
            ParticipantStatus.PROCESSING,
            ParticipantStatus.SELECTED,
            ParticipantStatus.REJECTED,
            ParticipantStatus.COMPLETED,
          ],
        },
      });

      // Count selected participants (those who have been selected after evaluation)
      const selectedParticipants = await Participant.countDocuments({
        status: {
          $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED],
        },
      });

      // Calculate selection rate
      let selectionRate = 0;
      if (totalParticipants > 0) {
        selectionRate = (selectedParticipants / totalParticipants) * 100;
      }

      // Get monthly comparison for trend analysis
      const currentDate = new Date();
      const lastMonthDate = new Date();
      lastMonthDate.setMonth(lastMonthDate.getMonth() - 1);

      // Selection rate for previous month
      const lastMonthTotalParticipants = await Participant.countDocuments({
        status: {
          $in: [
            ParticipantStatus.REGISTERED,
            ParticipantStatus.PROCESSING,
            ParticipantStatus.SELECTED,
            ParticipantStatus.REJECTED,
            ParticipantStatus.COMPLETED,
          ],
        },
        createdAt: { $lte: lastMonthDate },
      });

      const lastMonthSelectedParticipants = await Participant.countDocuments({
        status: {
          $in: [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED],
        },
        createdAt: { $lte: lastMonthDate },
      });

      let lastMonthSelectionRate = 0;
      if (lastMonthTotalParticipants > 0) {
        lastMonthSelectionRate =
          (lastMonthSelectedParticipants / lastMonthTotalParticipants) * 100;
      }

      // Calculate change in selection rate
      const selectionRateChange = selectionRate - lastMonthSelectionRate;

      // Determine trend
      let trend = "stable";
      if (selectionRateChange > 0) {
        trend = "increasing";
      } else if (selectionRateChange < 0) {
        trend = "decreasing";
      }

      // Count total programs
      const totalPrograms = await Program.countDocuments({});

      return {
        totalParticipants,
        selectedParticipants,
        selectionRate: parseFloat(selectionRate.toFixed(2)),
        lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
        selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
        trend,
        totalPrograms,
      };
    } catch (error) {
      logger.error(
        `Error in getGlobalParticipantSelectionRate: ${error.stack}`
      );
      throw error;
    }
  }

  /**
   * Compare selection rates between institutions
   * @param {number} limit - Number of top institutions to return (default: 10)
   * @returns {Promise<Array>} Comparison data between institutions
   */
  async compareInstitutionSelectionRates(limit = 10) {
    try {
      logger.info(
        `Comparing selection rates between institutions (limit: ${limit})`
      );

      // Get all institutions
      const institutions = await Institution.find({}).limit(limit);

      // Calculate selection rate for each institution
      const institutionRatesPromises = institutions.map(async (institution) => {
        const selectionRateData = await this.getParticipantSelectionRate(
          institution._id
        );

        return {
          institutionId: institution._id,
          institutionName: institution.name,
          selectionRate: selectionRateData.selectionRate,
          totalParticipants: selectionRateData.totalParticipants,
          selectedParticipants: selectionRateData.selectedParticipants,
          trend: selectionRateData.trend,
        };
      });

      let institutionRates = await Promise.all(institutionRatesPromises);

      // Sort by selection rate (highest first)
      institutionRates = institutionRates.sort(
        (a, b) => b.selectionRate - a.selectionRate
      );

      // Calculate global average for comparison
      const globalData = await this.getGlobalParticipantSelectionRate();
      const globalAverage = globalData.selectionRate;

      return {
        institutions: institutionRates,
        globalAverage,
        highestRate:
          institutionRates.length > 0 ? institutionRates[0].selectionRate : 0,
        lowestRate:
          institutionRates.length > 0
            ? institutionRates[institutionRates.length - 1].selectionRate
            : 0,
      };
    } catch (error) {
      logger.error(`Error in compareInstitutionSelectionRates: ${error.stack}`);
      throw error;
    }
  }

  /**
   * Calculate the growth rate of participants for an institution
   * @param {string} institutionId - ID of the institution
   * @param {number} periodInDays - Period to calculate growth rate (default: 30 days)
   * @returns {Promise<Object>} Growth rate data
   */
  async getParticipantGrowthRate(institutionId, periodInDays = 30) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(
        `Calculating growth rate for institution ID: ${institutionId} over ${periodInDays} days`
      );

      // Retrieving institution programs
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      if (!programs) {
        logger.error(
          `Program service returned null for institution: ${institutionId}`
        );
        throw new ProgramServiceUnavailableError();
      }

      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          growthRate: 0,
          currentCount: 0,
          previousCount: 0,
          periodInDays: periodInDays,
        };
      }

      const programIds = programs.map((program) => program._id);

      // Current date
      const currentDate = new Date();

      // Previous date (periodInDays days ago)
      const previousDate = new Date();
      previousDate.setDate(previousDate.getDate() - periodInDays);

      // Current number of participants
      const currentCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: currentDate },
      });

      // Number of participants at the previous date
      const previousCount = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: previousDate },
      });

      // Growth rate calculation
      let growthRate = 0;

      if (previousCount > 0) {
        // Formula: ((current value - previous value) / previous value) * 100
        growthRate = ((currentCount - previousCount) / previousCount) * 100;
      } else if (currentCount > 0) {
        // If no participants before but there are now, growth is considered 100%
        growthRate = 100;
      }

      // Round to 2 decimal places
      growthRate = Math.round(growthRate * 100) / 100;

      logger.info(
        `Growth rate calculated: ${growthRate}% for institution: ${institutionId}`
      );

      return {
        growthRate,
        currentCount,
        previousCount,
        periodInDays,
      };
    } catch (error) {
      logger.error(`Failed to calculate growth rate: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get count of selected participants for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<number>} Count of selected participants
   */
  async getSelectedParticipantsCount(institutionId) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(
        `Getting selected participants count for institution ID: ${institutionId}`
      );

      // Retrieving institution programs
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      if (!programs) {
        logger.error(
          `Program service returned null for institution: ${institutionId}`
        );
        throw new ProgramServiceUnavailableError();
      }

      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return 0;
      }

      logger.info(
        `Found ${programs.length} programs for institution: ${institutionId}`
      );

      // Retrieve program IDs
      const programIds = programs.map((program) => program._id);

      // Count active projects for each program
      const selectedCount = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        // Check that the project has at least one active phase
        phases_status: {
          $elemMatch: {
            status: "in progress",
            // Check that the phase has at least one active step
            steps: {
              $elemMatch: {
                status: "in progress",
              },
            },
          },
        },
      });

      logger.info(
        `Found ${selectedCount} selected participants for institution: ${institutionId}`
      );

      return selectedCount;
    } catch (error) {
      logger.error(`Failed to get selected participants count: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Compare selection rate with previous month for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<Object>} Selection rate comparison data
   */
  async getSelectionRateComparison(institutionId) {
    try {
      // Validation of ID
      if (!isValidObjectId(institutionId)) {
        logger.error(`Invalid institution ID format: ${institutionId}`);
        throw new InvalidIdError();
      }

      logger.info(
        `Calculating selection rate comparison for institution: ${institutionId}`
      );

      // Retrieving institution programs
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );

      if (!programs) {
        logger.error(
          `Program service returned null for institution: ${institutionId}`
        );
        throw new ProgramServiceUnavailableError();
      }

      if (programs.length === 0) {
        logger.info(`No programs found for institution ID: ${institutionId}`);
        return {
          variationPercentage: 0,
          currentRate: 0,
          previousRate: 0,
          currentMonth: new Date().toLocaleString("fr", {
            month: "long",
            year: "numeric",
          }),
          previousMonth: new Date(
            new Date().setMonth(new Date().getMonth() - 1)
          ).toLocaleString("fr", { month: "long", year: "numeric" }),
        };
      }

      const programIds = programs.map((program) => program._id);

      // Dates for the current month
      const currentDate = new Date();
      const firstDayCurrentMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        1
      );
      const lastDayCurrentMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0
      );

      // Dates for the previous month
      const firstDayPreviousMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1
      );
      const lastDayPreviousMonth = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        0
      );

      // Calculation of the selection rate for the current month
      const currentTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayCurrentMonth },
      });

      const currentSelectedParticipants = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayCurrentMonth },
        phases_status: {
          $elemMatch: {
            status: "in progress",
            steps: {
              $elemMatch: {
                status: "in progress",
              },
            },
          },
        },
      });

      // Calculation of the selection rate for the previous month
      const previousTotalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayPreviousMonth },
      });

      const previousSelectedParticipants = await ProgramProject.countDocuments({
        programId: { $in: programIds },
        createdAt: { $lte: lastDayPreviousMonth },
        phases_status: {
          $elemMatch: {
            status: "in progress",
            steps: {
              $elemMatch: {
                status: "in progress",
              },
            },
          },
        },
      });

      // Calculation of the selection rate
      const currentRate =
        currentTotalParticipants > 0
          ? (currentSelectedParticipants / currentTotalParticipants) * 100
          : 0;

      const previousRate =
        previousTotalParticipants > 0
          ? (previousSelectedParticipants / previousTotalParticipants) * 100
          : 0;

      // Calculation of the selection rate variation
      let variationPercentage = 0;

      if (previousRate > 0) {
        variationPercentage =
          ((currentRate - previousRate) / previousRate) * 100;
      } else if (currentRate > 0) {
        variationPercentage = 100; // If the previous rate was 0, the variation is 100%
      }

      // Round to 2 decimal places
      currentRate = Math.round(currentRate * 100) / 100;
      previousRate = Math.round(previousRate * 100) / 100;
      variationPercentage = Math.round(variationPercentage * 100) / 100;

      logger.info(
        `Selection rate comparison calculated: Current=${currentRate}%, Previous=${previousRate}%, Variation=${variationPercentage}%`
      );

      return {
        variationPercentage,
        currentRate,
        previousRate,
        currentMonth: firstDayCurrentMonth.toLocaleString("fr", {
          month: "long",
          year: "numeric",
        }),
        previousMonth: firstDayPreviousMonth.toLocaleString("fr", {
          month: "long",
          year: "numeric",
        }),
        currentSelectedCount: currentSelectedParticipants,
        currentTotalCount: currentTotalParticipants,
        previousSelectedCount: previousSelectedParticipants,
        previousTotalCount: previousTotalParticipants,
      };
    } catch (error) {
      logger.error(
        `Failed to calculate selection rate comparison: ${error.stack}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participants count by phase and status for a user organisation
   * @param {string} userOrganisationId - User Organisation ID
   * @returns {Promise<Array>} Detailed data of participants by phase and status
   */
  async getParticipantsByPhase(userOrganisationId) {
    try {
      // ID validation
      if (!isValidObjectId(userOrganisationId)) {
        logger.error(`Invalid user organisation ID format: ${userOrganisationId}`);
        throw new InvalidIdError();
      }

      logger.info(
        `Retrieving participants by phase for user organisation: ${userOrganisationId}`
      );

      // Get UserOrganisation to verify it exists
      const UserOrganisation = require("../models/UserOrganisation");
      const userOrg = await UserOrganisation.findById(userOrganisationId).lean();

      if (!userOrg) {
        logger.error(`User organisation not found: ${userOrganisationId}`);
        throw new InvalidIdError();
      }

      // Get programs via Prog_Int_Actors
      const { ProgIntActors } = require("../models/Prog_Int_Actors");
      const progIntActors = await ProgIntActors.find({
        UserOrganisationId: userOrganisationId,
        status: "active",
      }).select("ProgramId").lean();

      if (!progIntActors || progIntActors.length === 0) {
        logger.info(`No programs found for user organisation ID: ${userOrganisationId}`);
        return [];
      }

      const programIds = progIntActors.map((actor) => actor.ProgramId);

      // Get all ProgramProject for these programs
      const ProgramProject = require("../models/ProgramProject");
      const programProjects = await ProgramProject.find({
        programId: { $in: programIds },
      }).select("_id").lean();

      if (!programProjects || programProjects.length === 0) {
        logger.info(`No program projects found for user organisation ID: ${userOrganisationId}`);
        return [];
      }

      const programProjectIds = programProjects.map((pp) => pp._id);

      // Get all program project steps (participant statuses in steps)
      const ProgramProjectStep = require("../models/ProgramProjectStep");
      const programProjectSteps = await ProgramProjectStep.find({
        programProjectId: { $in: programProjectIds },
      })
        .populate({
          path: "stepId",
          populate: {
            path: "phaseId",
          },
        })
        .lean();

      if (!programProjectSteps || programProjectSteps.length === 0) {
        logger.info(`No program project steps found for user organisation ID: ${userOrganisationId}`);
        return [];
      }

      // Group results by phase
      const resultsByPhase = {};

      // Process program project steps and group by phase
      for (const programProjectStep of programProjectSteps) {
        if (!programProjectStep.stepId || !programProjectStep.stepId.phaseId) {
          continue;
        }

        const phase = programProjectStep.stepId.phaseId;
        const phaseId = phase._id.toString();
        const phaseName = phase.name || `Phase ${phase.number || ""}`;

        if (!resultsByPhase[phaseId]) {
          resultsByPhase[phaseId] = {
            phaseId,
            phaseName,
            statuses: {
              "Current Phase": 0,
              Locked: 0,
              Completed: 0,
            },
            steps: {},
          };
        }

        // Map ProgramProjectStep status to PhaseProgram status format
        const phaseStatus = this.mapProgramProjectStepStatusToPhaseStatus(programProjectStep.status);
        resultsByPhase[phaseId].statuses[phaseStatus] =
          (resultsByPhase[phaseId].statuses[phaseStatus] || 0) + 1;

        // Process the step
        const stepId = programProjectStep.stepId._id.toString();

        if (!resultsByPhase[phaseId].steps[stepId]) {
          resultsByPhase[phaseId].steps[stepId] = {
            stepId,
            statuses: {
              "No Start": 0,
              "In Progress": 0,
              Completed: 0,
              Locked: 0,
            },
          };
        }

        // Map ProgramProjectStep status to step status format
        const stepStatus = this.mapProgramProjectStepStatusToStepStatus(programProjectStep.status);
        resultsByPhase[phaseId].steps[stepId].statuses[stepStatus] =
          (resultsByPhase[phaseId].steps[stepId].statuses[stepStatus] || 0) + 1;
      }

      // Convert to array for final result
      const results = Object.values(resultsByPhase).map((phase) => ({
        phaseId: phase.phaseId,
        phaseName: phase.phaseName,
        statuses: Object.entries(phase.statuses).map(([status, count]) => ({
          status,
          count,
        })),
        steps: Object.values(phase.steps).map((step) => ({
          stepId: step.stepId,
          statuses: Object.entries(step.statuses).map(([status, count]) => ({
            status,
            count,
          })),
        })),
      }));

      return results;
    } catch (error) {
      logger.error(`Error retrieving participants by phase: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Map ProgramProjectStep status to PhaseProgram status format
   * @param {string} programProjectStepStatus - ProgramProjectStep status (locked, pending_action, pending_review, completed, rejected)
   * @returns {string} PhaseProgram status (Current Phase, Locked, Completed)
   */
  mapProgramProjectStepStatusToPhaseStatus(programProjectStepStatus) {
    const statusMap = {
      locked: "Locked",
      pending_action: "Current Phase",
      pending_review: "Current Phase",
      completed: "Completed",
      rejected: "Locked",
    };
    return statusMap[programProjectStepStatus] || "Locked";
  }

  /**
   * Map ProgramProjectStep status to step status format
   * @param {string} programProjectStepStatus - ProgramProjectStep status (locked, pending_action, pending_review, completed, rejected)
   * @returns {string} Step status (No Start, In Progress, Completed, Locked)
   */
  mapProgramProjectStepStatusToStepStatus(programProjectStepStatus) {
    const statusMap = {
      locked: "Locked",
      pending_action: "In Progress",
      pending_review: "In Progress",
      completed: "Completed",
      rejected: "Locked",
    };
    return statusMap[programProjectStepStatus] || "No Start";
  }

  /**
   * Get monthly evolution of the number of participants for a specific phase of a program
   * @param {string} programId - Program ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} Monthly evolution data
   */
  async getParticipantEvolutionByProgramAndPhase(programId, phaseId) {
    try {
      // IDs validation
      if (!mongoose.Types.ObjectId.isValid(programId)) {
        logger.error(`Invalid program ID format: ${programId}`);
        throw new InvalidIdError("programId");
      }

      if (!mongoose.Types.ObjectId.isValid(phaseId)) {
        logger.error(`Invalid phase ID format: ${phaseId}`);
        throw new InvalidIdError("phaseId");
      }

      logger.info(
        `Retrieving participant evolution for program ${programId} and phase ${phaseId}`
      );

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Program not found: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Get program-phases for this program and phase
      const phaseProgram = await PhaseProgram.findOne({
        programId,
        phaseId,
      });

      if (!phaseProgram) {
        logger.info(
          `No program-phase found for program ${programId} and phase ${phaseId}`
        );
        return [];
      }

      // Get start date (12 months back from today)
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 12);

      // Get participants linked to this program
      const participants = await Participant.find({
        programId,
        createdAt: { $gte: startDate },
      });

      // Organize data by month
      const monthlyData = {};

      // Initialize last 12 months with 0 participants
      for (let i = 0; i <= 11; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthKey = date.toLocaleString("en", {
          month: "long",
          year: "numeric",
        });
        monthlyData[monthKey] = 0;
      }

      // Count participants by month
      participants.forEach((participant) => {
        const monthKey = participant.createdAt.toLocaleString("en", {
          month: "long",
          year: "numeric",
        });
        if (monthlyData[monthKey] !== undefined) {
          monthlyData[monthKey]++;
        }
      });

      // Convert to array for final result
      const results = Object.entries(monthlyData).map(
        ([month, numberOfParticipants]) => ({
          month,
          numberOfParticipants,
        })
      );

      // Sort by date (from oldest to newest)
      results.sort((a, b) => {
        const [monthA, yearA] = a.month.split(" ");
        const [monthB, yearB] = b.month.split(" ");

        if (yearA !== yearB) {
          return parseInt(yearA) - parseInt(yearB);
        }

        const months = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ];
        return months.indexOf(monthA) - months.indexOf(monthB);
      });

      return results;
    } catch (error) {
      logger.error(`Error retrieving participant evolution: ${error.stack}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participants of a program with their eligibility percentages
   * @param {string} programId - Program ID
   * @param {Object} options - Pagination and sorting options
   * @returns {Promise<Object>} - Participants with pagination info
   */
  async getParticipantsEligibility(programId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        sortBy = "eligibilityPercentage",
        sortOrder = "desc",
      } = options;

      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Check if program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Build query for participants
      const query = { programId };

      // Calculate skip value for pagination
      const skip = (page - 1) * limit;

      // Build sort object
      const sortObject = {};
      sortObject[sortBy] = sortOrder === "desc" ? -1 : 1;

      // Get participants with pagination
      const [participants, totalParticipants] = await Promise.all([
        Participant.find(query).sort(sortObject).skip(skip).limit(limit).lean(),
        Participant.countDocuments(query),
      ]);

      // Get all program-projects for this program with project and usager information
      const programProjects = await ProgramProject.find({ programId })
        .populate({
          path: "projectId",
          select: "title usagerId",
          populate: {
            path: "usagerId",
            model: "usager",
            select: "user_id function",
          },
        })
        .lean();

      // Create a map of email -> project for faster lookup
      const emailToProjectMap = new Map();

      for (const pp of programProjects) {
        if (pp.projectId && pp.projectId.usagerId) {
          try {
            // Get user information from usager
            const user = await User.findOne({
              _id: { $in: pp.projectId.usagerId.user_id },
            })
              .select("email")
              .lean();

            if (user && user.email) {
              emailToProjectMap.set(user.email, {
                id: pp.projectId._id,
                title: pp.projectId.title,
                usager: {
                  function: pp.projectId.usagerId.function,
                },
              });
            }
          } catch (userError) {
            logger.error(
              `Error getting user for usager ${pp.projectId.usagerId._id}: ${userError.message}`
            );
          }
        }
      }

      // Enrich participants with project information
      const enrichedParticipants = participants.map((participant) => {
        const projectInfo = emailToProjectMap.get(participant.email) || null;

        return {
          _id: participant._id,
          email: participant.email,
          tel: participant.tel,
          promoterName:
            participant.promoterName ||
            (projectInfo ? projectInfo.usager.function : null),
          companyName: participant.companyName,
          status: participant.status,
          eligibilityPercentage: participant.eligibilityPercentage || 0,
          registeredAt: participant.registeredAt,
          createdAt: participant.createdAt,
          project: projectInfo,
          code: participant.code,
        };
      });

      // Calculate pagination info
      const totalPages = Math.ceil(totalParticipants / limit);
      const hasNextPage = page < totalPages;
      const hasPrevPage = page > 1;

      // Calculate eligibility statistics
      const eligibilityStats = this.calculateEligibilityStats(participants);

      return {
        participants: enrichedParticipants,
        pagination: {
          currentPage: page,
          totalPages,
          totalParticipants,
          hasNextPage,
          hasPrevPage,
          limit,
        },
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
        },
        eligibilityStats,
      };
    } catch (error) {
      logger.error(`Error getting participants eligibility: ${error.message}`, {
        error,
      });
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calculate eligibility statistics for participants
   * @param {Array} participants - Array of participants
   * @returns {Object} - Eligibility statistics
   */
  calculateEligibilityStats(participants) {
    const stats = {
      totalParticipants: participants.length,
      averageEligibility: 0,
      ranges: {
        excellent: 0, // 80-100%
        good: 0, // 60-79%
        average: 0, // 40-59%
        low: 0, // 0-39%
      },
    };

    if (participants.length === 0) return stats;

    let totalPercentage = 0;

    participants.forEach((participant) => {
      const percentage = participant.eligibilityPercentage || 0;
      totalPercentage += percentage;

      if (percentage >= 80) {
        stats.ranges.excellent++;
      } else if (percentage >= 60) {
        stats.ranges.good++;
      } else if (percentage >= 40) {
        stats.ranges.average++;
      } else {
        stats.ranges.low++;
      }
    });

    stats.averageEligibility = Math.round(
      totalPercentage / participants.length
    );

    return stats;
  }

  /**
   * Send deadline notifications to all participants of a program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} - Results of email sending
   */
  async sendDeadlineNotifications(programId) {
    try {
      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Get program information
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Get all participants for this program
      const participants = await Participant.find({
        programId,
        status: {
          $in: [ParticipantStatus.REGISTERED, ParticipantStatus.INVITED],
        },
      }).lean();

      if (participants.length === 0) {
        return {
          message: "No participants found for this program",
          successful: 0,
          failed: 0,
          totalParticipants: 0,
        };
      }

      // Send emails to all participants
      const emailResults =
        await emailService.sendDeadlineNotificationToParticipants(
          participants,
          program
        );

      logger.info(
        `Deadline notifications sent for program ${programId}: ${emailResults.successful} successful, ${emailResults.failed} failed`
      );

      return {
        message: "Deadline notifications sent",
        successful: emailResults.successful,
        failed: emailResults.failed,
        totalParticipants: participants.length,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
        },
      };
    } catch (error) {
      logger.error(`Error sending deadline notifications: ${error.message}`, {
        error,
      });
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Process participants approval/rejection based on eligibility threshold
   * @param {string} programId - Program ID
   * @param {number} threshold - Eligibility threshold percentage (0-100)
   * @param {boolean} sendEmails - Whether to send notification emails
   * @returns {Promise<Object>} - Results of the processing
   */
  async processParticipantsByThreshold(
    programId,
    threshold = 70,
    sendEmails = true
  ) {
    try {
      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Validate threshold
      if (threshold < 0 || threshold > 100) {
        throw new Error("Threshold must be between 0 and 100");
      }

      // Get program information
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Update program status to IN_PROGRESS when processing participants
      program.status = "In progress";
      await program.save();

      // Get all participants for this program who are still registered (not yet processed)
      const participants = await Participant.find({
        programId,
        status: {
          $in: [ParticipantStatus.REGISTERED, ParticipantStatus.INVITED],
        },
      });

      if (participants.length === 0) {
        return {
          message: "No participants found for processing",
          approved: 0,
          rejected: 0,
          totalProcessed: 0,
          emailResults: {
            successful: 0,
            failed: 0,
          },
        };
      }

      const approvedParticipants = [];
      const rejectedParticipants = [];

      // Process each participant based on threshold
      for (const participant of participants) {
        const eligibilityPercentage = participant.eligibilityPercentage || 0;

        if (eligibilityPercentage >= threshold) {
          // Approve participant
          participant.status = ParticipantStatus.APPROVED;
          participant.approvedAt = new Date();
          approvedParticipants.push(participant);
        } else {
          // Reject participant
          participant.status = ParticipantStatus.REJECTED;
          participant.rejectedAt = new Date();
          rejectedParticipants.push(participant);
        }

        await participant.save();
      }

      logger.info(
        `Processed ${participants.length} participants for program ${programId}: ${approvedParticipants.length} approved, ${rejectedParticipants.length} rejected`
      );

      // Send notification emails if requested
      let emailResults = { successful: 0, failed: 0 };
      if (sendEmails) {
        try {
          // Send approval emails
          const approvalEmailResults = await Promise.allSettled(
            approvedParticipants.map((participant) =>
              emailService.sendApprovalEmail({
                email: participant.email,
                participantName: participant.promoterName || "Participant",
                programName: program.name,
                eligibilityPercentage: participant.eligibilityPercentage,
              })
            )
          );

          // Send rejection emails
          const rejectionEmailResults = await Promise.allSettled(
            rejectedParticipants.map((participant) =>
              emailService.sendRejectionEmail({
                email: participant.email,
                participantName: participant.promoterName || "Participant",
                programName: program.name,
                eligibilityPercentage: participant.eligibilityPercentage,
                threshold: threshold,
              })
            )
          );

          // Count successful emails
          emailResults.successful = [
            ...approvalEmailResults,
            ...rejectionEmailResults,
          ].filter((result) => result.status === "fulfilled").length;

          emailResults.failed = [
            ...approvalEmailResults,
            ...rejectionEmailResults,
          ].filter((result) => result.status === "rejected").length;

          logger.info(
            `Email notifications sent: ${emailResults.successful} successful, ${emailResults.failed} failed`
          );
        } catch (emailError) {
          logger.error(
            `Error sending notification emails: ${emailError.message}`
          );
          // Continue without failing the entire process
        }
      }

      return {
        message: "Participants processed successfully",
        approved: approvedParticipants.length,
        rejected: rejectedParticipants.length,
        totalProcessed: participants.length,
        threshold: threshold,
        emailResults,
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
        },
      };
    } catch (error) {
      logger.error(
        `Error processing participants by threshold: ${error.message}`,
        {
          error,
        }
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participant evolution by period for dashboard charts (by program)
   * @param {string} programId - Program ID
   * @param {string} period - Period type ('day', 'week', 'month')
   * @param {number} periodsCount - Number of periods to go back
   * @returns {Promise<Object>} - Evolution data formatted for charts
   */
  async getParticipantEvolutionByProgram(
    programId,
    period = "month",
    periodsCount = 12
  ) {
    try {
      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Verify program exists
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Generate date ranges based on period type
      const dateRanges = this.generateDateRanges(period, periodsCount);

      // Get evolution data for each period for this specific program
      const evolutionData = await Promise.all(
        dateRanges.map(async (range) => {
          const participantsByStatus =
            await this.getParticipantsByStatusInPeriodForProgram(
              programId,
              range.start,
              range.end
            );

          return {
            period: range.label,
            startDate: range.start,
            endDate: range.end,
            total: Object.values(participantsByStatus).reduce(
              (sum, count) => sum + count,
              0
            ),
            byStatus: participantsByStatus,
          };
        })
      );

      // Calculate summary statistics for this program
      const totalParticipants = await Participant.countDocuments({
        programId: mongoose.Types.ObjectId(programId),
      });

      const statusSummary = await this.getOverallStatusSummaryForProgram(
        programId
      );

      return {
        programId,
        programName: program.name,
        programAcronym: program.acronym,
        period,
        periodsCount,
        evolution: evolutionData.reverse(), // Most recent first
        summary: {
          totalParticipants,
          periodsAnalyzed: evolutionData.length,
          byStatus: statusSummary,
        },
      };
    } catch (error) {
      logger.error(
        `Error getting participant evolution by program: ${error.message}`,
        { error }
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participant evolution by period for dashboard charts (by institution)
   * @param {string} institutionId - Institution ID
   * @param {string} period - Period type ('day', 'week', 'month')
   * @param {number} periodsCount - Number of periods to go back
   * @returns {Promise<Object>} - Evolution data formatted for charts
   */
  async getParticipantEvolutionByPeriod(
    institutionId,
    period = "month",
    periodsCount = 12
  ) {
    try {
      // Validate institution ID
      if (!isValidObjectId(institutionId)) {
        throw new InvalidIdError("institutionId");
      }

      // Get programs for this institution
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      if (!programs || programs.length === 0) {
        return {
          institutionId,
          evolution: [],
          summary: {
            totalParticipants: 0,
            periodsAnalyzed: 0,
            byStatus: {},
          },
        };
      }

      const programIds = programs.map((p) => p._id);

      // Generate date ranges based on period type
      const dateRanges = this.generateDateRanges(period, periodsCount);

      // Get evolution data for each period
      const evolutionData = await Promise.all(
        dateRanges.map(async (range) => {
          const participantsByStatus =
            await this.getParticipantsByStatusInPeriod(
              programIds,
              range.start,
              range.end
            );

          return {
            period: range.label,
            startDate: range.start,
            endDate: range.end,
            total: Object.values(participantsByStatus).reduce(
              (sum, count) => sum + count,
              0
            ),
            byStatus: participantsByStatus,
          };
        })
      );

      // Calculate summary statistics
      const totalParticipants = await Participant.countDocuments({
        programId: { $in: programIds },
      });

      const statusSummary = await this.getOverallStatusSummary(programIds);

      return {
        institutionId,
        period,
        periodsCount,
        evolution: evolutionData.reverse(), // Most recent first
        summary: {
          totalParticipants,
          periodsAnalyzed: evolutionData.length,
          byStatus: statusSummary,
        },
      };
    } catch (error) {
      logger.error(`Error getting participant evolution: ${error.message}`, {
        error,
      });
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Generate date ranges for the specified period
   * @param {string} period - Period type ('day', 'week', 'month')
   * @param {number} count - Number of periods
   * @returns {Array} - Array of date ranges
   */
  generateDateRanges(period, count) {
    const ranges = [];
    const now = new Date();

    for (let i = count - 1; i >= 0; i--) {
      let start, end, label;

      if (period === "month") {
        start = new Date(now.getFullYear(), now.getMonth() - i, 1);
        end = new Date(
          now.getFullYear(),
          now.getMonth() - i + 1,
          0,
          23,
          59,
          59
        );
        label = start.toLocaleDateString("fr-FR", {
          year: "numeric",
          month: "short",
        });
      } else if (period === "week") {
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - i * 7 - now.getDay());
        weekStart.setHours(0, 0, 0, 0);

        start = weekStart;
        end = new Date(weekStart);
        end.setDate(weekStart.getDate() + 6);
        end.setHours(23, 59, 59);

        label = `Sem. ${start.getDate()}/${start.getMonth() + 1}`;
      } else {
        // day
        start = new Date(now);
        start.setDate(now.getDate() - i);
        start.setHours(0, 0, 0, 0);

        end = new Date(start);
        end.setHours(23, 59, 59);

        label = start.toLocaleDateString("fr-FR", {
          day: "2-digit",
          month: "2-digit",
        });
      }

      ranges.push({ start, end, label });
    }

    return ranges;
  }

  /**
   * Get participants count by status for a specific period (single program)
   * @param {string} programId - Program ID
   * @param {Date} startDate - Period start date
   * @param {Date} endDate - Period end date
   * @returns {Promise<Object>} - Participants count by status
   */
  async getParticipantsByStatusInPeriodForProgram(
    programId,
    startDate,
    endDate
  ) {
    try {
      const result = await Participant.aggregate([
        {
          $match: {
            programId: mongoose.Types.ObjectId(programId),
            createdAt: { $lte: endDate },
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      // Initialize all statuses with 0
      const statusCounts = {};
      Object.values(ParticipantStatus).forEach((status) => {
        statusCounts[status] = 0;
      });

      // Fill with actual counts
      result.forEach((item) => {
        if (item._id && statusCounts.hasOwnProperty(item._id)) {
          statusCounts[item._id] = item.count;
        }
      });

      return statusCounts;
    } catch (error) {
      logger.error(
        `Error getting participants by status in period for program: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get participants count by status for a specific period (multiple programs)
   * @param {Array} programIds - Array of program IDs
   * @param {Date} startDate - Period start date
   * @param {Date} endDate - Period end date
   * @returns {Promise<Object>} - Participants count by status
   */
  async getParticipantsByStatusInPeriod(programIds, startDate, endDate) {
    try {
      const result = await Participant.aggregate([
        {
          $match: {
            programId: { $in: programIds },
            createdAt: { $lte: endDate },
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]);

      // Initialize all statuses with 0
      const statusCounts = {};
      Object.values(ParticipantStatus).forEach((status) => {
        statusCounts[status] = 0;
      });

      // Fill with actual counts
      result.forEach((item) => {
        if (item._id && statusCounts.hasOwnProperty(item._id)) {
          statusCounts[item._id] = item.count;
        }
      });

      return statusCounts;
    } catch (error) {
      logger.error(
        `Error getting participants by status in period: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get overall status summary for a single program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} - Overall status summary
   */
  async getOverallStatusSummaryForProgram(programId) {
    try {
      const result = await Participant.aggregate([
        {
          $match: {
            programId: mongoose.Types.ObjectId(programId),
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            averageEligibility: { $avg: "$eligibilityPercentage" },
          },
        },
      ]);

      const summary = {};
      Object.values(ParticipantStatus).forEach((status) => {
        summary[status] = {
          count: 0,
          averageEligibility: 0,
        };
      });

      result.forEach((item) => {
        if (item._id && summary.hasOwnProperty(item._id)) {
          summary[item._id] = {
            count: item.count,
            averageEligibility: Math.round(item.averageEligibility || 0),
          };
        }
      });

      return summary;
    } catch (error) {
      logger.error(
        `Error getting overall status summary for program: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get overall status summary across all periods (multiple programs)
   * @param {Array} programIds - Array of program IDs
   * @returns {Promise<Object>} - Overall status summary
   */
  async getOverallStatusSummary(programIds) {
    try {
      const result = await Participant.aggregate([
        {
          $match: {
            programId: { $in: programIds },
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            averageEligibility: { $avg: "$eligibilityPercentage" },
          },
        },
      ]);

      const summary = {};
      Object.values(ParticipantStatus).forEach((status) => {
        summary[status] = {
          count: 0,
          averageEligibility: 0,
        };
      });

      result.forEach((item) => {
        if (item._id && summary.hasOwnProperty(item._id)) {
          summary[item._id] = {
            count: item.count,
            averageEligibility: Math.round(item.averageEligibility || 0),
          };
        }
      });

      return summary;
    } catch (error) {
      logger.error(`Error getting overall status summary: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get participants summary by status for a program
   * @param {string} programId - Program ID
   * @returns {Promise<Object>} - Summary of participants by status
   */
  async getParticipantsSummaryByStatus(programId) {
    try {
      // Validate program ID
      if (!isValidObjectId(programId)) {
        throw new InvalidIdError("programId");
      }

      // Get program information
      const program = await Program.findById(programId);
      if (!program) {
        throw new ProgramNotFoundError();
      }

      // Get counts by status
      const statusCounts = await Participant.aggregate([
        { $match: { programId: mongoose.Types.ObjectId(programId) } },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            averageEligibility: { $avg: "$eligibilityPercentage" },
          },
        },
      ]);

      // Get total count
      const totalParticipants = await Participant.countDocuments({ programId });

      // Format the results
      const summary = {
        totalParticipants,
        byStatus: {},
        program: {
          id: program._id,
          name: program.name,
          acronym: program.acronym,
        },
      };

      // Initialize all possible statuses
      Object.values(ParticipantStatus).forEach((status) => {
        summary.byStatus[status] = {
          count: 0,
          percentage: 0,
          averageEligibility: 0,
        };
      });

      // Fill in actual data
      statusCounts.forEach(({ _id: status, count, averageEligibility }) => {
        summary.byStatus[status] = {
          count,
          percentage:
            totalParticipants > 0 ? (count / totalParticipants) * 100 : 0,
          averageEligibility: Math.round(averageEligibility || 0),
        };
      });

      return summary;
    } catch (error) {
      logger.error(`Error getting participants summary: ${error.message}`, {
        error,
      });
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get participants count by phase and status for a specific program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} Detailed data of participants by phase and status for the program
   */
  async getParticipantsByPhaseForProgram(programId) {
    try {
      // ID validation
      if (!isValidObjectId(programId)) {
        logger.error(`Invalid program ID format: ${programId}`);
        throw new InvalidIdError();
      }

      logger.info(`Retrieving participants by phase for program: ${programId}`);

      // Verify that the program exists
      const program = await Program.findById(programId);
      if (!program) {
        logger.error(`Program not found with ID: ${programId}`);
        throw new ProgramNotFoundError();
      }

      // Get all program phases for this program
      const phasePrograms = await PhaseProgram.find({
        programId: programId,
      }).populate("phaseId");

      if (!phasePrograms || phasePrograms.length === 0) {
        logger.info(`No phases found for program ID: ${programId}`);
        return [];
      }

      // Group results by phase
      const resultsByPhase = {};

      // Initialize results structure
      for (const phaseProgram of phasePrograms) {
        const phaseName =
          phaseProgram.phaseId.name || `Phase ${phaseProgram.order}`;
        const phaseId = phaseProgram.phaseId._id.toString();

        if (!resultsByPhase[phaseId]) {
          resultsByPhase[phaseId] = {
            phaseId,
            phaseName,
            statuses: {
              "Current Phase": 0,
              Locked: 0,
              Completed: 0,
            },
            steps: {},
          };
        }

        // Increment counter for this phase status
        resultsByPhase[phaseId].statuses[phaseProgram.status] += 1;

        // Process the steps
        for (const step of phaseProgram.steps) {
          const stepId = step.stepId.toString();

          if (!resultsByPhase[phaseId].steps[stepId]) {
            resultsByPhase[phaseId].steps[stepId] = {
              stepId,
              statuses: {
                "No Start": 0,
                "In Progress": 0,
                Completed: 0,
                Locked: 0,
              },
            };
          }

          // Increment counter for this step status
          resultsByPhase[phaseId].steps[stepId].statuses[step.status] += 1;
        }
      }

      // Convert to array for final result
      const results = Object.values(resultsByPhase).map((phase) => ({
        phaseId: phase.phaseId,
        phaseName: phase.phaseName,
        statuses: Object.entries(phase.statuses).map(([status, count]) => ({
          status,
          count,
        })),
        steps: Object.values(phase.steps).map((step) => ({
          stepId: step.stepId,
          statuses: Object.entries(step.statuses).map(([status, count]) => ({
            status,
            count,
          })),
        })),
      }));

      logger.info(
        `Successfully retrieved phase data for program: ${programId}. Found ${results.length} phases.`
      );

      return results;
    } catch (error) {
      logger.error(
        `Error retrieving participants by phase for program: ${error.stack}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ParticipantService();
