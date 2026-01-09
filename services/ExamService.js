const examRepository = require("../repositories/ExamRepository");
const mongoose = require("mongoose");
const companyRepository = require("../repositories/CompanyRepository");
const programService = require("../services/ProgramService");
const institutionService = require("../services/InstitutionService");
const UsagerRepository = require("../repositories/UsagerRepository");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const UserOrganisation = require("../models/UserOrganisation");
const CorporateProject = require("../models/CorporateProject");
const Project = require("../models/Project");
const Organization = require("../models/Organization");
const User = require("../models/User");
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
const { getCache, setCache } = require("../common/cache");
const ImprintCalculationFailedError = require("../exceptions/imprints/ImprintCalculationFailedError");
const variable = require("../models/Variable");
const ExamRepository = require("../repositories/ExamRepository");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const { ExamStatus } = require("../models/Exam");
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
const subcategoryImprintRepository = require("../repositories/SubCategoryImprintRepository");

// Individual evaluation exceptions
const IndividualExamAlreadyExistsError = require("../exceptions/exam/IndividualExamAlreadyExistsError");
const MemberNotInProjectError = require("../exceptions/exam/MemberNotInProjectError");
const ParentExamNotFoundError = require("../exceptions/exam/ParentExamNotFoundError");
const CorporateProjectNotFoundError = require("../exceptions/exam/CorporateProjectNotFoundError");

class ExamService {
  /**
   * Create an exam (group or individual)
   * 
   * For GROUP exams: parentExamId should be null or absent
   * For INDIVIDUAL exams: parentExamId should reference the group exam
   * 
   * @param {Object} payload - Exam creation payload
   * @param {string} payload.corporateProjectId - CorporateProject ID for this exam
   * @param {string} [payload.parentExamId] - Parent group exam ID (for individual exams)
   * @param {string} [payload.usagerId] - Legacy usager ID
   * @param {string} [payload.projectId] - Legacy project ID
   * @returns {Promise<Object>} Created exam
   */
  async createExam(payload) {
    try {
      // ===== INDIVIDUAL EVALUATION VALIDATION =====
      // If parentExamId is provided, this is an individual evaluation
      if (payload.parentExamId) {
        await this.validateIndividualExam(payload);
      }

      // ===== AUTO-POPULATE userOrganisationId and projectId =====
      // If these fields are not provided but corporateProjectId is, populate them
      if (payload.corporateProjectId && (!payload.userOrganisationId || !payload.projectId)) {
        const corporateProject = await CorporateProject.findById(
          payload.corporateProjectId
        ).lean();

        if (corporateProject) {
          // Get userOrganisationId (handle both array and single value)
          if (!payload.userOrganisationId) {
            const userOrgId = Array.isArray(corporateProject.userOrganisationId)
              ? corporateProject.userOrganisationId[0]
              : corporateProject.userOrganisationId;
            if (userOrgId) {
              payload.userOrganisationId = userOrgId;
              logger.info(
                `Auto-populated userOrganisationId: ${userOrgId} for exam`
              );
            }
          }

          // Get projectId (handle both array and single value)
          if (!payload.projectId) {
            const projectId = Array.isArray(corporateProject.projectId)
              ? corporateProject.projectId[0]
              : corporateProject.projectId;
            if (projectId) {
              payload.projectId = projectId;
              logger.info(`Auto-populated projectId: ${projectId} for exam`);
            }
          }
        }
      }

      // Check if the user can take an exam for this project (legacy support)
      if (payload.usagerId && payload.projectId) {
        try {
          // This method throws an exception if the user cannot take the exam
          await participantService.canUserTakeExam(
            payload.usagerId,
            payload.projectId
          );

          // If we reach this point, it means the user can take the exam
          logger.info(
            `User ${payload.usagerId} can take exam for project ${payload.projectId}`
          );
        } catch (verificationError) {
          // Let specific errors bubble up (they will be handled by the controller)
          throw verificationError;
        }
      }

      if (!payload.status) {
        payload.status = ExamStatus.TODO;
      }
      const exam = await examRepository.create(payload);

      logger.info(
        `Created exam ${exam._id} (parentExamId: ${payload.parentExamId || 'null - GROUP EXAM'}, userOrganisationId: ${exam.userOrganisationId}, projectId: ${exam.projectId})`
      );

      return exam;
    } catch (error) {
      // If it's a custom error, propagate it
      if (error instanceof CustomError) {
        throw error;
      }

      // Otherwise, throw a generic error
      logger.error(`Error creating exam: ${error.message}`);
      throw new ExamCreationFailedError();
    }
  }

  /**
   * Validate individual exam creation
   * Ensures:
   * 1. Parent exam exists
   * 2. CorporateProject exists and belongs to the same project
   * 3. Member hasn't already created an individual exam for this group
   * 
   * @param {Object} payload - Exam creation payload
   * @throws {ParentExamNotFoundError} If parent exam doesn't exist
   * @throws {CorporateProjectNotFoundError} If CorporateProject doesn't exist
   * @throws {MemberNotInProjectError} If member doesn't belong to the project
   * @throws {IndividualExamAlreadyExistsError} If individual exam already exists
   */
  async validateIndividualExam(payload) {
    const { parentExamId, corporateProjectId } = payload;

    logger.info(
      `Validating individual exam: parentExamId=${parentExamId}, corporateProjectId=${corporateProjectId}`
    );

    // 1. Verify parent exam exists and get its data
    const parentExam = await Exam.findById(parentExamId).lean();
    if (!parentExam) {
      logger.error(`Parent exam not found: ${parentExamId}`);
      throw new ParentExamNotFoundError();
    }

    // Ensure parent exam is actually a group exam (parentExamId should be null)
    if (parentExam.parentExamId) {
      logger.error(
        `Parent exam ${parentExamId} is not a group exam (has its own parent)`
      );
      throw new ParentExamNotFoundError();
    }

    // 2. Verify the member's CorporateProject exists
    const memberCP = await CorporateProject.findById(corporateProjectId).lean();
    if (!memberCP) {
      logger.error(`Member CorporateProject not found: ${corporateProjectId}`);
      throw new CorporateProjectNotFoundError();
    }

    // 3. Get the owner's CorporateProject from parent exam
    const ownerCP = await CorporateProject.findById(
      parentExam.corporateProjectId
    ).lean();
    if (!ownerCP) {
      logger.error(
        `Owner CorporateProject not found: ${parentExam.corporateProjectId}`
      );
      throw new CorporateProjectNotFoundError();
    }

    // 4. Verify both CorporateProjects belong to the same project
    const memberProjectId = Array.isArray(memberCP.projectId)
      ? memberCP.projectId[0]?.toString()
      : memberCP.projectId?.toString();
    const ownerProjectId = Array.isArray(ownerCP.projectId)
      ? ownerCP.projectId[0]?.toString()
      : ownerCP.projectId?.toString();

    if (memberProjectId !== ownerProjectId) {
      logger.error(
        `Member project ${memberProjectId} doesn't match owner project ${ownerProjectId}`
      );
      throw new MemberNotInProjectError();
    }

    // 5. Check uniqueness: member should only have ONE individual exam per group exam
    const existingIndividualExam = await Exam.findOne({
      corporateProjectId: corporateProjectId,
      parentExamId: parentExamId,
    }).lean();

    if (existingIndividualExam) {
      logger.error(
        `Individual exam already exists for member ${corporateProjectId} in group ${parentExamId}`
      );
      throw new IndividualExamAlreadyExistsError();
    }

    logger.info(
      `Individual exam validation passed for member ${corporateProjectId} in group ${parentExamId}`
    );
  }

  /**
   * Get all individual exams for a group exam
   * 
   * @param {string} groupExamId - ID of the group exam
   * @returns {Promise<Array>} List of individual exams with member details
   */
  async getIndividualExams(groupExamId) {
    try {
      const individualExams = await Exam.find({
        parentExamId: groupExamId,
      })
        .populate({
          path: "corporateProjectId",
          populate: {
            path: "userOrganisationId",
            populate: {
              path: "user_id",
              select: "name email avatar",
            },
          },
        })
        .lean();

      return individualExams.map((exam) => ({
        examId: exam._id,
        status: exam.status,
        score: exam.score,
        createdAt: exam.createdAt,
        member: this.extractMemberFromCorporateProject(exam.corporateProjectId),
      }));
    } catch (error) {
      logger.error(`Error getting individual exams: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extract member information from CorporateProject
   * @private
   */
  extractMemberFromCorporateProject(corporateProject) {
    if (!corporateProject) return null;

    const userOrgArray = Array.isArray(corporateProject.userOrganisationId)
      ? corporateProject.userOrganisationId
      : [corporateProject.userOrganisationId];

    const userOrg = userOrgArray[0];
    if (!userOrg) return null;

    const user = Array.isArray(userOrg.user_id)
      ? userOrg.user_id[0]
      : userOrg.user_id;

    return {
      corporateProjectId: corporateProject._id,
      userOrganisationId: userOrg._id,
      isOwner: corporateProject.isOwner,
      user: user
        ? {
            userId: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
          }
        : null,
    };
  }

  /**
   * Get group exam evaluation status
   * Returns completion rate and individual exam statuses
   * 
   * @param {string} groupExamId - ID of the group exam
   * @returns {Promise<Object>} Evaluation status with completion rate
   */
  async getGroupExamStatus(groupExamId) {
    try {
      const groupExam = await Exam.findById(groupExamId)
        .populate("corporateProjectId")
        .lean();

      if (!groupExam) {
        throw new ExamNotFoundError();
      }

      // Verify it's a group exam
      if (groupExam.parentExamId) {
        throw new Error("The provided exam is not a group exam");
      }

      // Get the project ID from the group exam
      const projectId = Array.isArray(groupExam.corporateProjectId?.projectId)
        ? groupExam.corporateProjectId.projectId[0]
        : groupExam.corporateProjectId?.projectId;

      // Get all CorporateProjects for this project (all members)
      const allMembers = await CorporateProject.find({
        projectId: projectId,
      }).lean();

      // Get all individual exams for this group
      const individualExams = await Exam.find({
        parentExamId: groupExamId,
      }).lean();

      const completedExams = individualExams.filter(
        (e) => e.status === ExamStatus.COMPLETED
      );

      return {
        groupExamId,
        groupScore: groupExam.score,
        groupStatus: groupExam.status,
        totalMembers: allMembers.length,
        evaluatedMembers: individualExams.length,
        completedEvaluations: completedExams.length,
        completionRate:
          allMembers.length > 0
            ? Math.round((completedExams.length / allMembers.length) * 100)
            : 0,
        individualExams: individualExams.map((e) => ({
          examId: e._id,
          corporateProjectId: e.corporateProjectId,
          status: e.status,
          score: e.score,
        })),
      };
    } catch (error) {
      logger.error(`Error getting group exam status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Find the group exam for a project
   * 
   * @param {string} projectId - Project ID
   * @returns {Promise<Object|null>} Group exam or null
   */
  async findGroupExamForProject(projectId) {
    try {
      // Find the owner's CorporateProject
      const ownerCP = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!ownerCP) {
        logger.warn(`No owner CorporateProject found for project ${projectId}`);
        return null;
      }

      // Find the group exam (parentExamId = null)
      const groupExam = await Exam.findOne({
        corporateProjectId: ownerCP._id,
        parentExamId: null,
      }).lean();

      return groupExam;
    } catch (error) {
      logger.error(`Error finding group exam for project: ${error.message}`);
      throw error;
    }
  }

  async getExamById(id) {
    try {
      const examDoc = await examRepository.findById(id);
      if (!examDoc) throw new ExamNotFoundError();

      const exam =
        typeof examDoc.toObject === "function" ? examDoc.toObject() : examDoc;

      const response = {
        exam,
        user: null,
        userOrganisation: null,
        organization: null,
        project: null,
        corporateProject: null,
        usager: null,
        company: null,
      };

      if (exam.corporateProjectId) {
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        )
          .select("userOrganisationId projectId isOwner createdAt updatedAt")
          .lean();

        if (corporateProject) {
          response.corporateProject = corporateProject;

          const resolvedProjectId = Array.isArray(corporateProject.projectId)
            ? corporateProject.projectId[0]
            : corporateProject.projectId;

          if (resolvedProjectId) {
            response.project = await Project.findById(resolvedProjectId).lean();
          }

          const resolvedUserOrgId = Array.isArray(
            corporateProject.userOrganisationId
          )
            ? corporateProject.userOrganisationId[0]
            : corporateProject.userOrganisationId;

          if (resolvedUserOrgId) {
            const userOrganisation = await UserOrganisation.findById(
              resolvedUserOrgId
            )
              .select(
                "organisation_id user_id function role status createdAt updatedAt"
              )
              .lean();

            if (userOrganisation) {
              response.userOrganisation = userOrganisation;

              const organisationId =
                userOrganisation.organisation_id ||
                userOrganisation.organisationId;
              if (organisationId) {
                response.organization = await Organization.findById(
                  organisationId
                ).lean();
              }

              let userId = null;
              if (Array.isArray(userOrganisation.user_id)) {
                userId = userOrganisation.user_id[0];
              } else {
                userId = userOrganisation.user_id;
              }

              if (userId) {
                response.user = await User.findById(userId)
                  .select(
                    "name email mobile_no gender country_code role type status avatar"
                  )
                  .lean();

                if (response.user && !response.usager) {
                  response.usager = {
                    _id: response.user._id,
                    name: response.user.name,
                    email: response.user.email,
                    mobile_no: response.user.mobile_no,
                    gender: response.user.gender,
                    country_code: response.user.country_code,
                    role: response.user.role,
                    type: response.user.type,
                    status: response.user.status,
                    avatar: response.user.avatar,
                  };
                }
              }
            }
          }
        }
      }

      // Legacy fallback for historical exams still linked via usager/company
      if (!response.usager && exam.usagerId) {
        try {
          const legacyUsager = await UsagerRepository.getUsagerById(
            exam.usagerId
          );
          if (legacyUsager) {
            response.usager = legacyUsager;

            try {
              const usagerCompany =
                await UsagerCompanyRepository.getByUsagerId(legacyUsager._id);
              if (usagerCompany?.company) {
                const company = await companyRepository.getCompany(
                  usagerCompany.company
                );
                if (company) {
                  response.company = company;
                }
              }
            } catch (legacyCompanyError) {
              logger.warn(
                `Legacy company lookup failed for exam ${id}: ${legacyCompanyError.message}`
              );
            }
          }
        } catch (legacyError) {
          logger.warn(
            `Legacy usager lookup failed for exam ${id}: ${legacyError.message}`
          );
        }
      }

      // Fallback: if project still missing and exam contains projectId
      if (!response.project && exam.projectId) {
        response.project = await Project.findById(exam.projectId).lean();
      }

      // Ensure we expose a user object even when only legacy usager data exists
      if (!response.user && response.usager) {
        response.user = {
          _id: response.usager._id,
          name: response.usager.name,
          email: response.usager.email,
          mobile_no: response.usager.mobile_no,
          gender: response.usager.gender,
          country_code: response.usager.country_code,
          role: response.usager.role || null,
          type: response.usager.type || null,
          status: response.usager.status || null,
          avatar: response.usager.avatar || null,
        };
      }

      return {
        exam,
        corporateProject: response.corporateProject,
        project: response.project,
        userOrganisation: response.userOrganisation,
        user: response.user,
      };

    } catch (error) {
      logger.error(`Error in getExamById: ${error.message}`);
      throw error; // Let the custom error bubble up
    }
  }

  async getUsagerProfileByExamId(examId) {
    try {
      const result = await examRepository.aggregateUsagerProfile(examId);

      // If no result, throw ExamProfileNotFoundError
      if (!result || result.length === 0) {
        throw new ExamProfileNotFoundError();
      }

      return result[0].usagerProfile.profil_id;
    } catch (error) {
      logger.error(`Error in getUsagerProfileByExamId: ${error.message}`);
      throw error;
    }
  }

  async getExamsByUsagerAndInstitution(usagerId, institutionId) {
    try {
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      const programIds = programs.map((program) => program._id);
      return await examRepository.findByUsagerIdAndProgramIds(
        usagerId,
        programIds
      );
    } catch (error) {
      logger.error(`Error in getExamsByUsagerAndInstitution: ${error.message}`);
      throw error;
    }
  }

  async getLatestExamByUsagerAndInstitution(usagerId, institutionId) {
    try {
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      const programIds = programs.map((program) => program._id);
      return await examRepository.findOneByUsagerIdAndProgramIds(
        usagerId,
        programIds
      );
    } catch (error) {
      logger.error(
        `Error in getLatestExamByUsagerAndInstitution: ${error.message}`
      );
      throw error;
    }
  }

  async getExamByInstitution(institutionId) {
    try {
      const programs =
        await programService.listProgramsByInstitutionWithoutPagination(
          institutionId
        );
      const programIds = programs.map((program) => program._id);
      return await examRepository.findAllProgramIds(programIds);
    } catch (error) {
      logger.error(`Error in getExamByInstitution: ${error.message}`);
      throw error;
    }
  }

  async getLatestExam(usagerId) {
    try {
      return await examRepository.findLatestExam(usagerId);
    } catch (error) {
      logger.error(`Error in getLatestExam: ${error.message}`);
      throw error;
    }
  }

  async getAllExams() {
    try {
      return await examRepository.findAll();
    } catch (error) {
      logger.error(`Error in getAllExams: ${error.message}`);
      throw error;
    }
  }

  async getInstitutionByExamId(examId) {
    try {
      const result = await examRepository.aggregateInstitution(examId);
      if (!result || result.length === 0) {
        throw new InstitutionNotFoundError();
      }
      return result[0].institution;
    } catch (error) {
      logger.error(`Error in getInstitutionByExamId: ${error.message}`);
      throw error;
    }
  }

  async getExamByUsagerId(usagerId) {
    try {
      // Check if the usager exists
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
        throw new UsagerNotFoundError();
      }

      // Fetch exams by usager ID
      const exams = await examRepository.findByUsagerId(usagerId);

      // For each exam, fetch project details
      return await Promise.all(
        exams.map(async (exam) => {
          const project = await projectService.getById(exam.projectId);
          if (!project) throw new ProjectNotFoundError();

          return { exam, project };
        })
      );
    } catch (error) {
      logger.error(`Error in getExamByUsagerId: ${error}`);
      throw error;
    }
  }

  async getExamCountByUsagerId(usagerId, status = "all") {
    const usager = await UsagerRepository.getUsagerById(usagerId);
    if (!usager) {
      throw new UsagerNotFoundError();
    }

    let query = { usagerId };
    switch (status) {
      case "inProgress":
        query.audited = false;
        break;
      case "notAudited":
        query.audited = false;
        break;
      case "audited":
        query.audited = true;
        break;
      case "all":
      default:
        break;
    }

    const count = await examRepository.count(query);
    return count;
  }

  async getConfidenceIndexByUsagerAndProject(usagerId, projectId) {
    try {
      // 1. Get the exam associated with the user and project
      const exams = await Exam.find({ usagerId, projectId });
      if (!exams) {
        throw new Error("Exam not found for the given usager and project");
      }

      let totalCci = 0;
      for (const exam of exams) {
        const result = await this.getConfidenceIndexNoCategory(exam._id);
        // result.confidenceIndex contient la somme de tous les imprintScores
        totalCci += result;
      }

      const averageCci = totalCci / exams.length;

      return {
        totalCci,
        averageCci,
        examsCount: exams.length,
      };
    } catch (error) {
      logger.error("Error in getConfidenceIndexByUsagerAndProject", error);
      throw new CiiCalculationError();
    }
  }

  async getAllUsersCCIForProject(projectId) {
    try {
      // get all the exams for the project
      const exams = await Exam.find({ projectId });

      if (!exams || exams.length === 0) {
        return 0; // no exam -> average CCI = 0
      }

      // group the exams by usagerId
      const examsByUser = new Map();
      for (const exam of exams) {
        const uid = String(exam.usagerId);
        if (!examsByUser.has(uid)) {
          examsByUser.set(uid, []);
        }
        examsByUser.get(uid).push(exam._id);
      }

      // calculate the total CCI for each user
      let totalCciAllUsers = 0;
      let userCount = 0;

      for (const [uid, examIds] of examsByUser.entries()) {
        let totalCciUser = 0;

        for (const examId of examIds) {
          const result = await this.getConfidenceIndexNoCategory(examId);
          totalCciUser += result;
        }

        totalCciAllUsers += totalCciUser;
        userCount++;
      }

      // calculate the average CCI for all users
      const averageCciAllUsers = totalCciAllUsers / userCount;

      return averageCciAllUsers;
    } catch (error) {
      logger.error("Error in getAllUsersCCIForProject", error);
      throw new CiiCalculationError();
    }
  }

  async getTotalEvaluations() {
    try {
      return await ExamRepository.getTotalExam();
    } catch (error) {
      logger.error("Error in ExamService.getTotalEvaluations:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getAuditPercentage() {
    try {
      const { totalExams, auditedExams, nonAuditedExams } =
        await ExamRepository.getAuditStatistics();

      if (totalExams === 0) {
        return { totalExams: 0, auditedPercentage: 0, nonAuditedPercentage: 0 };
      }

      const auditedPercentage = ((auditedExams / totalExams) * 100).toFixed(2);
      const nonAuditedPercentage = (
        (nonAuditedExams / totalExams) *
        100
      ).toFixed(2);

      return {
        totalExams,
        auditedPercentage: parseFloat(auditedPercentage),
        nonAuditedPercentage: parseFloat(nonAuditedPercentage),
      };
    } catch (error) {
      logger.error("Error in getAuditPercentage:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getUserMonthlyCCIForLast12Months(usagerId) {
    try {
      const today = new Date();
      const monthsData = [];

      // For each month of the last 12 months
      for (let i = 0; i < 12; i++) {
        const startDate = new Date(today);
        startDate.setMonth(today.getMonth() - i);
        startDate.setDate(1);
        startDate.setHours(0, 0, 0, 0);

        const endDate = new Date(startDate);
        endDate.setMonth(startDate.getMonth() + 1);
        endDate.setDate(0);
        endDate.setHours(23, 59, 59, 999);

        // Get exams for this user during this month
        const exams = await examRepository.getExamsForUserInPeriod(
          usagerId,
          startDate,
          endDate
        );

        // Calculate average CCI if exams exist
        let averageCCI = 0;
        if (exams.length > 0) {
          const totalCCI = exams.reduce((sum, exam) => {
            // Here we assume you have a CCI field in your exam model
            return sum + (exam.cci || 0);
          }, 0);
          averageCCI = totalCCI / exams.length;
        }

        // Format month name (e.g. "JAN", "FEB", etc.)
        const monthName = startDate
          .toLocaleString("en-US", { month: "short" })
          .toUpperCase();

        monthsData.unshift({
          month: monthName,
          value: Math.round(averageCCI),
        });
      }

      return monthsData;
    } catch (error) {
      logger.error(
        `Error in getUserMonthlyCCIForLast12Months: ${error.message}`
      );
      throw error;
    }
  }

  async getGlobalMonthlyMinCCIForLast12Months() {
    const dateFrom = this.getDate12MonthsAgo();
    const dateTo = new Date();

    // 1. Get all the exams for all users in the period
    const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
    if (!exams || exams.length === 0) {
      return []; // No exam -> return an empty array
    }

    // 2. Calculate the CCI of each exam in parallel, then group by month
    const cciPromises = exams.map((exam) =>
      this.getConfidenceIndexNoCategory(exam._id)
    );
    const cciResults = await Promise.all(cciPromises);

    // grouped = { "2024-03": [cci1, cci2, ...], "2024-04": [...], ... }
    const grouped = {};
    exams.forEach((exam, index) => {
      const monthKey = this.getMonthKey(exam.createdAt);
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(cciResults[index]);
    });

    // 3. For each month, find the min
    const result = Object.entries(grouped).map(([month, cciValues]) => {
      const min = Math.min(...cciValues);
      return {
        month,
        minCci: min,
        count: cciValues.length,
      };
    });

    // 4. Sort by chronological order
    result.sort((a, b) => a.month.localeCompare(b.month));

    return result;
  }

  async getGlobalMonthlyMaxCCIForLast12Months() {
    const dateFrom = this.getDate12MonthsAgo();
    const dateTo = new Date();

    // 1. Get all the exams for all users in the period
    const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
    if (!exams || exams.length === 0) {
      return []; // No exam -> return an empty array
    }

    // 2. Calculate the CCI for each exam and group by month
    const cciPromises = exams.map((exam) =>
      this.getConfidenceIndexNoCategory(exam._id)
    );
    const cciResults = await Promise.all(cciPromises);

    const grouped = {};
    exams.forEach((exam, index) => {
      const monthKey = this.getMonthKey(exam.createdAt);
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(cciResults[index]);
    });

    // 3. For each month, find the max
    const result = Object.entries(grouped).map(([month, cciValues]) => {
      const max = Math.max(...cciValues);
      return {
        month,
        maxCci: max,
        count: cciValues.length,
      };
    });

    // 4. Sort by chronological order
    result.sort((a, b) => a.month.localeCompare(b.month));

    return result;
  }

  async getGlobalMonthlyAvgCCIForLast12Months() {
    const dateFrom = this.getDate12MonthsAgo();
    const dateTo = new Date();

    // 1. Get all the exams (all users) in the period
    const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
    if (!exams || exams.length === 0) {
      return []; // No exam -> return an empty array
    }

    // 2. Calculate the CCI of each exam, group by month
    const cciPromises = exams.map((exam) =>
      this.getConfidenceIndexNoCategory(exam._id)
    );
    const cciResults = await Promise.all(cciPromises);

    // grouped = { "YYYY-MM": [cci1, cci2, ...] }
    const grouped = {};
    exams.forEach((exam, index) => {
      const monthKey = this.getMonthKey(exam.createdAt);
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(cciResults[index]);
    });

    // 3. For each month, calculate the average
    const result = Object.entries(grouped).map(([month, cciValues]) => {
      const sum = cciValues.reduce((acc, val) => acc + val, 0);
      const avg = sum / cciValues.length;
      return {
        month,
        avgCci: avg,
        count: cciValues.length,
      };
    });

    // 4. Sort by chronological order
    result.sort((a, b) => a.month.localeCompare(b.month));

    return result;
  }

  getMonthKey(date) {
    // Return a string "YYYY-MM"
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    return `${year}-${month}`;
  }

  getDate12MonthsAgo() {
    const date = new Date();
    date.setMonth(date.getMonth() - 12);
    // We want everything from this date until now
    return date;
  }

  async getConfidenceIndexNoCategory(examId) {
    try {
      return new Promise(async (resolve, reject) => {
        const cacheKey = `${examId}_cci`;

        // Check the cache
        const cachedData = await getCache(cacheKey);
        if (cachedData) {
          return resolve(cachedData);
        } else {
          // If the data is not in the cache, calculate it
          const imprints = await imprint.find();
          let response = [];

          await Promise.all(
            imprints.map(async (imprint) => {
              this.calculateImprintValue(imprint.id, examId).then((value) => {
                response.push(value);
              });
            })
          );
          const cci = response.reduce((sum, value) => sum + value, 0);
          console.log(
            "CCI ------------------------------------------------------------------",
            cci,
            examId
          );
          resolve(cci);
        }
      });
    } catch (error) {
      logger.error("Error in getConfidenceIndexNoCategory", error);
      throw error;
    }
  }
  async getConfidenceIndex(examId) {
    try {
      // Get all imprints
      const imprints = await Imprint.find();

      // Calculate each imprint's score concurrently
      const scores = await Promise.all(
        imprints.map((imprint) =>
          this.calculateImprintValue(imprint.id, examId)
        )
      );

      // Sum them to get the Confidence Index (CCI)
      const cci = scores.reduce((sum, val) => sum + val, 0);
      logger.info(`CCI: ${cci} for exam ${examId}`);

      // Build result with imprint scores + categories
      const imprintScores = imprints.reduce((acc, imprint, idx) => {
        const score = scores[idx];
        // The fix: do NOT multiply by (1/7)*1216 again;
        // `score` is already the final rating from calculateImprintValue.
        const category = this.determineCategory(score);

        acc[imprint.id] = {
          score,
          category,
        };
        return acc;
      }, {});

      const result = {
        imprintScores, // Each imprint + category
        confidenceIndex: cci, // Sum of all imprint scores
      };

      return result;
    } catch (error) {
      logger.error(error);
      throw new CiiCalculationError();
    }
  }
  async getAuditPercentageByUser(usagerId) {
    try {
      const { totalExams, auditedExams, nonAuditedExams } =
        await ExamRepository.getAuditStatisticsByUser(usagerId);

      if (totalExams === 0) {
        return { totalExams: 0, auditedPercentage: 0, nonAuditedPercentage: 0 };
      }

      const auditedPercentage = ((auditedExams / totalExams) * 100).toFixed(2);
      const nonAuditedPercentage = (
        (nonAuditedExams / totalExams) *
        100
      ).toFixed(2);

      return {
        totalExams,
        auditedPercentage: parseFloat(auditedPercentage),
        nonAuditedPercentage: parseFloat(nonAuditedPercentage),
      };
    } catch (error) {
      logger.error("Error in getAuditPercentageByUser:", error);
      throw error;
    }
  }

  async calculateImprintValue(imprintId, examId) {
    // Cache key based on examId and imprintId
    const cacheKey = `${examId}_${imprintId}`;

    try {
      // 1. Check the cache first
      const cachedData = await getCache(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // 2. Check if a precomputed result already exists in the database
      let precomputed = await PrecomputedImprintRepository.findByExamAndImprint(
        examId,
        imprintId
      );
      if (precomputed) {
        // Update the cache with the precomputed score
        await setCache(cacheKey, precomputed.score);
        return precomputed.score;
      }

      // 3. Perform a single MongoDB aggregation

      // Convert examId and imprintId to ObjectId if needed
      const examObjectId =
        typeof examId === "string" ? mongoose.Types.ObjectId(examId) : examId;
      const imprintObjectId =
        typeof imprintId === "string"
          ? mongoose.Types.ObjectId(imprintId)
          : imprintId;

      // Aggregate from the "Variable" collection (or the corresponding Mongoose model),
      // targeting only "leaf" variables (where children is absent or empty).
      const result = await variable.aggregate([
        // Match variables for the given imprint
        {
          $match: { imprintId: imprintObjectId },
        },
        // Keep only leaf variables
        {
          $match: {
            $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
          },
        },
        // Lookup questions for each variable
        {
          $lookup: {
            from: "questions",
            localField: "_id",
            foreignField: "variableId",
            as: "questions",
          },
        },
        // Unwind the questions array
        {
          $unwind: {
            path: "$questions",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup answers for each question, then look up their options
        {
          $lookup: {
            from: "answers",
            let: { qId: "$questions._id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$questionId", "$$qId"] },
                      { $eq: ["$examId", examObjectId] },
                    ],
                  },
                },
              },
              {
                $lookup: {
                  from: "options",
                  localField: "optionId",
                  foreignField: "_id",
                  as: "option",
                },
              },
              {
                $unwind: {
                  path: "$option",
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            as: "answers",
          },
        },
        // Unwind the answers array to compute values at the variable level
        {
          $unwind: {
            path: "$answers",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Group by variable ID to aggregate weight and value
        {
          $group: {
            _id: "$_id", // _id here corresponds to the variable
            // Use $max if multiple questions with "weighting = true" exist,
            // so we don't overwrite it with the last value.
            // (Here we assume there is only one "weighted" question per variable, otherwise adapt logic)
            weight: {
              $max: {
                $cond: ["$questions.weighting", "$answers.option.value", 0],
              },
            },
            // Same logic for the "non-weighted" value
            value: {
              $max: {
                $cond: [
                  { $not: "$questions.weighting" },
                  "$answers.option.value",
                  0,
                ],
              },
            },
          },
        },
        // Second grouping to get the total sum of weights and collect all variables
        {
          $group: {
            _id: null,
            totalWeight: { $sum: "$weight" },
            variables: {
              $push: {
                weight: "$weight",
                value: "$value",
              },
            },
          },
        },
        // Project only the required fields
        {
          $project: {
            _id: 0,
            totalWeight: 1,
            variables: 1,
          },
        },
      ]);

      let score = 0;
      if (result && result.length > 0) {
        const { totalWeight, variables } = result[0];

        // Compute the overall score: weighted sum, then normalization
        const weightedSum = variables.reduce((sum, v) => {
          // Avoid division by zero
          if (!totalWeight) return sum;
          return sum + (v.weight / totalWeight) * v.value;
        }, 0);

        score = Math.ceil((weightedSum / 7) * 1216);

        // Handle NaN score
        if (isNaN(score)) {
          score = 0;
        }
      }

      await setCache(cacheKey, score);

      return score;
    } catch (error) {
      logger.error("Error in calculateImprintValue", error);
      throw new ImprintCalculationFailedError();
    }
  }

  // Methods to update exam status
  async updateExamStatus(examId, newStatus) {
    try {
      const exam = await examRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      exam.status = newStatus;

      // Update audited field to maintain compatibility
      if (newStatus === ExamStatus.AUDITED) {
        exam.audited = true;
      } else {
        exam.audited = false;
      }

      await exam.save();
      return exam;
    } catch (error) {
      logger.error(`Error updating exam status: ${error.message}`);
      throw error;
    }
  }

  // Specific methods for each status
  async markExamAsInProgress(examId) {
    return this.updateExamStatus(examId, ExamStatus.IN_PROGRESS);
  }

  async markExamAsCompleted(examId) {
    return this.updateExamStatus(examId, ExamStatus.COMPLETED);
  }

  async markExamAsAudited(examId) {
    return this.updateExamStatus(examId, ExamStatus.AUDITED);
  }

  // Method to check if an exam is complete
  async isExamComplete(examId) {
    try {
      const exam = await examRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      const isComplete =
        exam.status === ExamStatus.COMPLETED ||
        exam.status === ExamStatus.AUDITED;
      return isComplete;
    } catch (error) {
      logger.error(`Error checking if exam is complete: ${error.message}`);
      throw error;
    }
  }

  async checkExamCompletion(examId) {
    try {
      // 1. Get the exam
      const exam = await examRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      // Get the profilId from the exam's usager
      const profilResult = await this.getUsagerProfileByExamId(examId);
      if (
        !profilResult ||
        !profilResult.profil_id ||
        profilResult.profil_id.length === 0
      ) {
        logger.warn(`No profile found for exam ${examId}`);
        return false;
      }

      // Extract the first profil_id from the array
      const profilId = profilResult.profil_id[0];

      // 2. Get the project associated with the exam
      const project = await mongoose.model("Project").findById(exam.projectId);
      if (!project) {
        logger.error(`Project not found for exam ${examId}`);
        return false;
      }

      // 3. Get the program associated with the project
      const program = await this.getById(project.programId);
      if (!program) {
        logger.error(`Program not found for project ${project._id}`);
        return false;
      }

      // 4. Get the institution associated with the program
      const institution = await institutionService.getInstitutionById(
        program.institutionId
      );
      if (!institution) {
        logger.error(`Institution not found for program ${program._id}`);
        return false;
      }

      // 5. Get the subcategory associated with the institution
      const subcategoryId = institution.subCategoryId;

      // 6. Get all imprints regardless of subcategory
      let imprints = [];

      if (subcategoryId) {
        // Get all imprints for this subcategory
        const imprintIds =
          await subcategoryImprintRepository.findImprintIdsBySubcategoryId(
            subcategoryId
          );
        imprints = await imprint
          .find({ _id: { $in: imprintIds } })
          .sort({ number: 1 })
          .lean();
      } else {
        // If no subcategory, get the imprint for this exam
        const imprintId = await this.getImprintIdForExam(examId);
        const foundImprint = await imprint.findById(imprintId).lean();
        if (foundImprint) {
          imprints = [foundImprint];
        }
      }

      if (imprints.length === 0) {
        logger.warn(`No imprints found for exam ${examId}`);
        return false;
      }

      // Check completion for each imprint individually
      let allImprintsComplete = true;

      for (const imp of imprints) {
        // Get all leaf variables (without children) for this imprint
        const leafVariables = await Variable.find({
          imprintId: imp._id,
          $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
        }).lean();

        // Get all questions for these variables with profilId filter
        const variableIds = leafVariables.map((v) => v._id);
        const questions = await Question.find({
          variableId: { $in: variableIds },
          profilId: profilId,
        });

        // Get answers already provided for this exam for these questions
        const questionIds = questions.map((q) => q._id);
        const answers = await Answer.find({
          examId,
          questionId: { $in: questionIds },
        });

        // Check if all questions for this imprint have answers
        const answeredQuestionIds = new Set(
          answers.map((a) => a.questionId.toString())
        );
        const imprintComplete = questions.every((q) =>
          answeredQuestionIds.has(q._id.toString())
        );

        if (!imprintComplete) {
          allImprintsComplete = false;
          break; // No need to check other imprints
        }
      }

      // If all imprints are complete, mark the exam as completed
      if (allImprintsComplete) {
        await this.markExamAsCompleted(examId);
        logger.info(`Exam ${examId} marked as completed`);
        return true;
      }

      console.log("⏳ The exam is not yet complete");
      return false;
    } catch (error) {
      logger.error("Error in checkExam", error);
      throw new Error(error);
    }
  }

  async auditExam(examId) {
    try {
      await this.markExamAsAudited(examId);
      return { success: true, message: "Exam Mark to Edited" };
    } catch (error) {
      logger.error("AuditedExam Error", error);
      throw error;
    }
  }

  async getExamsWithCategories(usagerId) {
    try {
      // Get all exams for the user
      const exams = await examRepository.findByUsagerId(usagerId);
      if (!exams || exams.length === 0) {
        return [];
      }

      // Filter exams without projectId
      const examsWithProject = exams.filter((exam) => exam.projectId);
      if (examsWithProject.length === 0) {
        logger.warn(`No exams with projectId found for user ${usagerId}`);
        return [];
      }

      // For each exam, get project details and confidence index category
      const examsWithDetails = await Promise.all(
        examsWithProject.map(async (exam) => {
          let project = null;

          try {
            // Get project details
            project = await ProjectService.getProjectById(exam.projectId);
            if (!project) {
              logger.warn(`Project not found for exam ${exam._id}`);
              return null;
            }
          } catch (error) {
            logger.warn(
              `Error fetching project for exam ${exam._id}: ${error.message}`
            );
            return null;
          }

          // Get confidence index and category
          let confidenceIndex = 0;
          let category = "Explorer"; // Default category

          try {
            const imprintScore = await this.getConfidenceIndex(exam._id);
            if (imprintScore && imprintScore.confidenceIndex) {
              confidenceIndex = imprintScore.confidenceIndex;

              // Get the first category from imprints (if available)
              const imprintKeys = Object.keys(imprintScore.imprintScores);
              if (imprintKeys.length > 0) {
                category = imprintScore.imprintScores[imprintKeys[0]].category;
              }
            }
          } catch (error) {
            logger.error(
              `Error getting confidence index for exam ${exam._id}:`,
              error
            );
          }

          return {
            exam,
            project,
            score: confidenceIndex,
            category,
          };
        })
      );

      // Filter out null results (projects not found)
      return examsWithDetails.filter((item) => item !== null);
    } catch (error) {
      logger.error(`Error in getExamsWithCategories: ${error.message}`);
      throw error;
    }
  }

  async getExamsProgramProjects(usagerId) {
    try {
      const exams = await examRepository.findByUsagerId(usagerId);
      return exams;
    } catch (error) {
      logger.error(`Error in getExamsProgramProjects: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get comprehensive confidence indices for a program
   * @param {string} programId - ID of the program
   * @param {string} usagerId - Optional ID of the user
   * @returns {Object} User and global statistics for the program
   */
  async getProgramConfidenceIndices(programId, usagerId) {
    try {
      // Get all ProgramProjects for this program
      const allProgramProjects =
        await programProjectService.getProgramProjectsByProgramId(programId);

      if (!allProgramProjects || allProgramProjects.length === 0) {
        return {
          user: null,
          global: {
            count: 0,
            initialIndex: { average: 0 },
            auditedIndex: { average: 0 },
            lastIndex: { average: 0 },
            graduated: { average: 0 },
          },
        };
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
        // Process initialIndex
        if (pp.initialIndex && pp.initialIndex.score) {
          globalInitialIndexSum += pp.initialIndex.score;
          countInitial++;
        }

        // Process auditedIndex
        if (pp.auditedIndex && pp.auditedIndex.score) {
          globalAuditedIndexSum += pp.auditedIndex.score;
          countAudited++;
        }

        // Process lastIndex
        if (pp.lastIndex && pp.lastIndex.score) {
          globalLastIndexSum += pp.lastIndex.score;
          countLast++;

          // Calculate graduated (difference between lastIndex and initialIndex)
          if (pp.initialIndex && pp.initialIndex.score) {
            const graduated = pp.lastIndex.score - pp.initialIndex.score;
            globalGraduatedSum += graduated;
            countGraduated++;
          }
        }

        // Check if this project belongs to the requested user
        if (usagerId) {
          const project = await projectService.getProjectById(pp.projectId);
          if (
            project &&
            project.usagerId &&
            project.usagerId.toString() === usagerId
          ) {
            let graduated = 0;
            if (
              pp.lastIndex &&
              pp.lastIndex.score &&
              pp.initialIndex &&
              pp.initialIndex.score
            ) {
              graduated = pp.lastIndex.score - pp.initialIndex.score;
            }

            userData = {
              initialIndex: pp.initialIndex ? pp.initialIndex.score : 0,
              auditedIndex: pp.auditedIndex ? pp.auditedIndex.score : 0,
              lastIndex: pp.lastIndex ? pp.lastIndex.score : 0,
              graduated: graduated,
            };
          }
        }
      }

      // Calculate averages
      const globalInitialAvg =
        countInitial > 0 ? Math.round(globalInitialIndexSum / countInitial) : 0;
      const globalAuditedAvg =
        countAudited > 0 ? Math.round(globalAuditedIndexSum / countAudited) : 0;
      const globalLastAvg =
        countLast > 0 ? Math.round(globalLastIndexSum / countLast) : 0;
      const globalGraduatedAvg =
        countGraduated > 0
          ? Math.round(globalGraduatedSum / countGraduated)
          : 0;

      // Build and return results
      return {
        user: userData,
        global: {
          count: allProgramProjects.length,
          initialIndex: {
            average: globalInitialAvg,
            count: countInitial,
          },
          auditedIndex: {
            average: globalAuditedAvg,
            count: countAudited,
          },
          lastIndex: {
            average: globalLastAvg,
            count: countLast,
          },
          graduated: {
            average: globalGraduatedAvg,
            count: countGraduated,
          },
        },
      };
    } catch (error) {
      logger.error(`Error in getProgramConfidenceIndices: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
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
    try {
      // Get the specific program-project relationship
      const programProject =
        await programProjectService.getProgramProjectByProgramAndProject(
          programId,
          projectId
        );

      if (!programProject) {
        throw new Error("Program-project relationship not found");
      }

      // Get all ProgramProject for this program (for global statistics)
      const allProgramProjects =
        await programProjectService.getProgramProjectsByProgramId(programId);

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
        // Process initialIndex
        if (pp.initialIndex && pp.initialIndex.score) {
          globalInitialIndexSum += pp.initialIndex.score;
          countInitial++;
        }

        // Process auditedIndex
        if (pp.auditedIndex && pp.auditedIndex.score) {
          globalAuditedIndexSum += pp.auditedIndex.score;
          countAudited++;
        }

        // Process lastIndex
        if (pp.lastIndex && pp.lastIndex.score) {
          globalLastIndexSum += pp.lastIndex.score;
          countLast++;

          // Calculate graduated (difference between lastIndex and initialIndex)
          if (pp.initialIndex && pp.initialIndex.score) {
            const graduated = pp.lastIndex.score - pp.initialIndex.score;
            globalGraduatedSum += graduated;
            countGraduated++;
          }
        }
      }

      // Calculate global averages
      const globalInitialAvg =
        countInitial > 0 ? Math.round(globalInitialIndexSum / countInitial) : 0;
      const globalAuditedAvg =
        countAudited > 0 ? Math.round(globalAuditedIndexSum / countAudited) : 0;
      const globalLastAvg =
        countLast > 0 ? Math.round(globalLastIndexSum / countLast) : 0;
      const globalGraduatedAvg =
        countGraduated > 0
          ? Math.round(globalGraduatedSum / countGraduated)
          : 0;

      // Prepare specific project data
      let projectData = {
        initialIndex: programProject.initialIndex
          ? programProject.initialIndex.score
          : 0,
        auditedIndex: programProject.auditedIndex
          ? programProject.auditedIndex.score
          : 0,
        lastIndex: programProject.lastIndex
          ? programProject.lastIndex.score
          : 0,
        graduated: 0,
      };

      // Calculate graduated for the project (difference between lastIndex and initialIndex)
      if (
        programProject.initialIndex &&
        programProject.initialIndex.score &&
        programProject.lastIndex &&
        programProject.lastIndex.score
      ) {
        projectData.graduated =
          programProject.lastIndex.score - programProject.initialIndex.score;
      }

      // Prepare the result
      const result = {
        project: projectData,
        global: {
          initialIndex: globalInitialAvg,
          auditedIndex: globalAuditedAvg,
          lastIndex: globalLastAvg,
          graduated: globalGraduatedAvg,
        },
      };

      // Add user data only if usagerId is provided and the user is the project owner
      if (usagerId) {
        const project = await projectService.getProjectById(projectId);
        if (
          project &&
          project.usagerId &&
          project.usagerId.toString() === usagerId
        ) {
          result.user = projectData;
        }
      }

      return result;
    } catch (error) {
      logger.error(
        `Error in getProgramProjectConfidenceIndices: ${error.message}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }

  async getAuditPercentageByUsager(usagerId) {
    try {
      return await examRepository.getAuditPercentageByUsager(usagerId);
    } catch (error) {
      logger.error(`Error in getAuditPercentageByUsager: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get project statistics for a specific user and global statistics
   * @param {string} usagerId - ID of the user to get statistics for
   * @returns {Object} Object containing user and global project statistics
   */
  async getProjectStatistics(usagerId) {
    try {
      // Get user project statistics
      const userStats = await examRepository.getProjectStatisticsByUsagerId(
        usagerId
      );

      // Get global project statistics
      const globalStats = await examRepository.getGlobalProjectStatistics();

      return {
        user: userStats,
        global: globalStats,
      };
    } catch (error) {
      logger.error(`Error in getProjectStatistics: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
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
    try {
      // Generate data for the last 12 months
      const today = new Date();
      const monthsData = [];
      const dateFrom = this.getDate12MonthsAgo();

      // If programId and projectId are provided, use the existing logic
      if (programId && projectId) {
        // First, verify that the program-project relationship exists
        const programProject =
          await programProjectService.getProgramProjectByProgramAndProject(
            programId,
            projectId
          );

        if (!programProject) {
          throw new Error("Program-project relationship not found");
        }

        // Get all ProgramProject for this program
        const allProgramProjects =
          await programProjectService.getProgramProjectsByProgramId(programId);

        // For each month of the last 12 months
        for (let i = 0; i < 12; i++) {
          const startDate = new Date(today);
          startDate.setMonth(today.getMonth() - i);
          startDate.setDate(1);
          startDate.setHours(0, 0, 0, 0);

          const endDate = new Date(startDate);
          endDate.setMonth(startDate.getMonth() + 1);
          endDate.setDate(0);
          endDate.setHours(23, 59, 59, 999);

          // Collect all scores for the month
          const scoresForMonth = [];

          // Explore all programProjects to collect scores
          for (const pp of allProgramProjects) {
            // Check if lastIndex exists and if the exam is in the period
            if (pp.lastIndex && pp.lastIndex.examId) {
              // Get the exam to check the date
              const exam = await examRepository.findById(pp.lastIndex.examId);
              if (
                exam &&
                exam.createdAt >= startDate &&
                exam.createdAt <= endDate
              ) {
                scoresForMonth.push(pp.lastIndex.score);
              }
            }
          }

          // Initialize default values
          let min = 0;
          let max = 0;
          let avg = 0;
          let user = 0;

          if (scoresForMonth.length > 0) {
            // Calculate min, max, average
            min = Math.min(...scoresForMonth);
            max = Math.max(...scoresForMonth);
            avg = Math.round(
              scoresForMonth.reduce((sum, val) => sum + val, 0) /
                scoresForMonth.length
            );
          }

          // Get the user's score if it exists for this month
          if (
            usagerId &&
            programProject.lastIndex &&
            programProject.lastIndex.score
          ) {
            const userExam = await examRepository.findById(
              programProject.lastIndex.examId
            );
            if (
              userExam &&
              userExam.createdAt >= startDate &&
              userExam.createdAt <= endDate
            ) {
              user = programProject.lastIndex.score;
            }
          }

          // Format the month name (e.g. "JAN", "FEB", etc.)
          const monthName = startDate
            .toLocaleString("en-US", { month: "short" })
            .toUpperCase();

          monthsData.unshift({
            month: monthName,
            min,
            max,
            avg,
            user,
          });
        }

        return {
          monthly: monthsData,
          current: {
            initial: programProject.initialIndex
              ? programProject.initialIndex.score
              : 0,
            audited: programProject.auditedIndex
              ? programProject.auditedIndex.score
              : 0,
            last: programProject.lastIndex ? programProject.lastIndex.score : 0,
          },
        };
      }
      // If programId and projectId are not provided, display the global evolution of all exams
      else {
        // Get all exams over the last 12 months
        const allExams = await examRepository.getAllExamsInPeriod(
          dateFrom,
          today
        );

        if (!allExams || allExams.length === 0) {
          // Return empty data if no exam found
          for (let i = 0; i < 12; i++) {
            const startDate = new Date(today);
            startDate.setMonth(today.getMonth() - i);

            const monthName = startDate
              .toLocaleString("en-US", { month: "short" })
              .toUpperCase();

            monthsData.unshift({
              month: monthName,
              min: 0,
              max: 0,
              avg: 0,
              user: 0,
              count: 0,
            });
          }

          return {
            monthly: monthsData,
            current: {
              initial: 0,
              audited: 0,
              last: 0,
            },
          };
        }

        // Calculate the confidence indices for all exams
        const cciPromises = allExams.map((exam) =>
          this.getConfidenceIndexNoCategory(exam._id)
        );
        const cciResults = await Promise.all(cciPromises);

        // Organize the results by month
        const grouped = {};
        allExams.forEach((exam, index) => {
          // Extract the month from the date
          const date = new Date(exam.createdAt);
          const monthName = date
            .toLocaleString("en-US", { month: "short" })
            .toUpperCase();

          if (!grouped[monthName]) {
            grouped[monthName] = [];
          }

          grouped[monthName].push({
            score: cciResults[index],
            examId: exam._id,
            usagerId: exam.usagerId,
          });
        });

        // For each month of the last 12 months
        for (let i = 0; i < 12; i++) {
          const startDate = new Date(today);
          startDate.setMonth(today.getMonth() - i);

          const monthName = startDate
            .toLocaleString("en-US", { month: "short" })
            .toUpperCase();

          const scoresThisMonth = grouped[monthName] || [];

          // Initialize default values
          let min = 0;
          let max = 0;
          let avg = 0;
          let user = 0;
          let count = scoresThisMonth.length;

          if (count > 0) {
            // Extract all scores for this month
            const scores = scoresThisMonth.map((item) => item.score);

            // Calculate min, max, average
            min = Math.min(...scores);
            max = Math.max(...scores);
            avg = Math.round(scores.reduce((sum, val) => sum + val, 0) / count);

            // If a usagerId is provided, find their score for this month
            if (usagerId) {
              const userExam = scoresThisMonth.find(
                (item) =>
                  item.usagerId &&
                  item.usagerId.toString() === usagerId.toString()
              );

              if (userExam) {
                user = userExam.score;
              }
            }
          }

          monthsData.unshift({
            month: monthName,
            min,
            max,
            avg,
            user,
            count,
          });
        }

        // Calculate the current global values (averages)
        const allScores = cciResults.filter((score) => score > 0);
        const totalScore = allScores.reduce((sum, val) => sum + val, 0);
        const avgScore =
          allScores.length > 0 ? Math.round(totalScore / allScores.length) : 0;

        // User score if provided
        let userScore = 0;
        if (usagerId) {
          const userExams = allExams.filter(
            (exam) =>
              exam.usagerId && exam.usagerId.toString() === usagerId.toString()
          );

          if (userExams.length > 0) {
            // Take the latest score
            const latestExam = userExams.sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            )[0];

            const latestIndex = allExams.findIndex(
              (exam) => exam._id.toString() === latestExam._id.toString()
            );

            if (latestIndex !== -1) {
              userScore = cciResults[latestIndex];
            }
          }
        }

        return {
          monthly: monthsData,
          current: {
            initial: 0, // No concept of initial index in global
            audited: 0, // No concept of audited index in global
            last: avgScore,
            user: userScore,
          },
          totalExams: allExams.length,
        };
      }
    } catch (error) {
      logger.error(`Error in getConfidenceIndexEvolution: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ExamService();
