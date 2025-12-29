const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
const ImprintRepository = require("../repositories/ImprintRepository");
const ExamService = require("../services/ExamService");
const ImprintService = require("../services/ImprintService");
const Usager = require("../models/Usager");
const Project = require("../models/Project");
const ProgramProject = require("../models/ProgramProject");
const Participant = require("../models/Participant");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const User = require("../models/User");
const Program = require("../models/Program");
const UserOrganisation = require("../models/UserOrganisation");
const CorporateProject = require("../models/CorporateProject");
const Exam = require("../models/Exam");
const mongoose = require("mongoose");

class ExamController {
  /**
   * Helper method to get user ID from UserOrganisation
   * @param {string} userOrganisationId - The UserOrganisation ID
   * @returns {Promise<Object>} Object containing userId and userOrg
   * @throws {Error} If UserOrganisation not found or no user associated
   */
  async getUserFromOrganisation(userOrganisationId) {
    const userOrg = await UserOrganisation.findById(userOrganisationId)
      .populate("user_id")
      .lean();
    if (!userOrg) {
      throw new Error("UserOrganisation not found");
    }

    const userId = userOrg.user_id[0] || userOrg.user_id;
    if (!userId) {
      throw new Error("No user associated with this organization");
    }

    return {
      userId: userId._id || userId,
      userOrg,
    };
  }

  async createExam(req, res) {
    try {
      const examData = {
        usagerId: req.body.usagerId,
        aim: req.body.aim,
        amount: req.body.amount,
        projectId: req.body.projectId,
      };
      const createdExam = await ExamService.createExam(examData);
      res.status(201).json(createdExam);
    } catch (error) {
      logger.error("Error in createExam controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
    }
  }

  /**
   * Create an exam for a user's organization and link project to organization
   * Required body: { userOrganisationId, projectId }
   * - Ensures a CorporateProject document exists linking organization to project
   * - Creates an Exam for the given project (no usager dependency)
   */
  async createExamForUserOrganisation(req, res) {
    try {
      const { userOrganisationId, projectId, aim, amount } = req.body;

      if (!userOrganisationId || !projectId) {
        return res.status(400).json({
          success: false,
          message: "userOrganisationId and projectId are required",
        });
      }

      // Validate user-organization link
      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res
          .status(404)
          .json({ success: false, message: "UserOrganisation not found" });
      }

      // Ensure the project exists
      const project = await Project.findById(projectId).lean();
      if (!project) {
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      }

      const organizationId = userOrg.organisation_id;

      // Find CorporateProject that links this userOrganisation and project
      let corporateProject = await CorporateProject.findOne({
        userOrganisationId: userOrganisationId,
        projectId: projectId,
      });

      if (!corporateProject) {
        return res.status(404).json({
          success: false,
          message:
            "No CorporateProject found linking this UserOrganisation and Project",
        });
      }

      // Create the exam using only the CorporateProject ID
      const examPayload = {
        corporateProjectId: corporateProject._id,
      };
      if (aim) examPayload.aim = aim;
      if (amount) examPayload.amount = amount;

      const createdExam = await ExamService.createExam(examPayload);

      return res.status(201).json({
        success: true,
        exam: createdExam,
        corporateProject,
      });
    } catch (error) {
      logger.error("Error in createExamForUserOrganisation controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * @route GET /:usagerId
   * @desc Get all exams for a specific person
   * @access Public
   * @param {string} personId - The ID of the person
   */

  async getExamsByUsagerId(req, res) {
    try {
      const usagerId = req.params.usagerId;

      const response = await ExamService.getExamByUsagerId(usagerId);

      res.status(200).json(response);
    } catch (error) {
      logger.error("Error in getExamsByUsagerId controller:", error);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }

      res.status(400).json({ message: error.message });
    }
  }

  /**
   * @route GET /details/:examId
   * @desc Get details of an exam by ID
   * @access Public
   * @param {string} examId - The ID of the exam
   */
  async getExamDetailsById(req, res) {
    try {
      const examId = req.params.examId;
      const examDetails = await ExamService.getExamById(examId);
      res.status(200).json({ success: true, ...examDetails });
    } catch (error) {
      logger.error("Error in getExamDetailsById controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      res.status(404).json({ message: error.message });
    }
  }

  /**
   * List exams for a user's organization via UserOrganisation
   * @route GET /front-office/exam/:userOrganisationId/user-organisation
   */
  async getExamsByUserOrganisationId(req, res) {
    try {
      const { userOrganisationId } = req.params;

      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res
          .status(404)
          .json({ success: false, message: "UserOrganisation not found" });
      }

      // Find projects linked to this user organization
      const corpLinks = await CorporateProject.find({
        userOrganisationId: userOrganisationId,
      })
        .select("projectId")
        .lean();
      const projectIds = [
        ...new Set(
          corpLinks
            .flatMap((cp) =>
              Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]
            )
            .filter((id) => id)
        ),
      ];

      if (projectIds.length === 0) {
        return res.status(200).json([]);
      }

      const exams = await Exam.find({ projectId: { $in: projectIds } }).lean();
      return res.status(200).json(exams);
    } catch (error) {
      logger.error("Error in getExamsByUserOrganisationId:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * List exams with their program-project relationships for a user's organization
   * @route GET /front-office/exam/user-organisations/:userOrganisationId/program-projects
   */
  async getExamsProgramProjectsByUserOrganisation(req, res) {
    try {
      const { userOrganisationId } = req.params;

      const userOrg = await UserOrganisation.findById(
        userOrganisationId
      ).lean();
      if (!userOrg) {
        return res
          .status(404)
          .json({ success: false, message: "UserOrganisation not found" });
      }
      // Get projects for this user organisation
      const corpLinks = await CorporateProject.find({
        userOrganisationId: userOrganisationId,
      })
        .select("projectId")
        .lean();
      const projectIds = [
        ...new Set(
          corpLinks
            .flatMap((cp) =>
              Array.isArray(cp.projectId) ? cp.projectId : [cp.projectId]
            )
            .filter((id) => id)
        ),
      ];
      if (projectIds.length === 0) return res.status(200).json([]);

      // Join ProgramProject + Exams for these projects
      const programProjects = await ProgramProject.find({
        projectId: { $in: projectIds },
      })
        .populate({ path: "programId", select: "name acronym logoProgram" })
        .populate({
          path: "projectId",
          select: "title createdAt financingNeeds",
        })
        .lean();

      const exams = await Exam.find({ projectId: { $in: projectIds } })
        .select("projectId status score createdAt")
        .lean();
      const examsByProject = exams.reduce((acc, e) => {
        const key = e.projectId.toString();
        if (!acc[key]) acc[key] = [];
        acc[key].push(e);
        return acc;
      }, {});

      const result = programProjects.map((pp) => ({
        programProjectId: pp._id,
        program: pp.programId,
        project: pp.projectId,
        phases_status: pp.phases_status,
        exams: examsByProject[pp.projectId._id.toString()] || [],
      }));

      return res.status(200).json(result);
    } catch (error) {
      logger.error(
        "Error in getExamsProgramProjectsByUserOrganisation:",
        error
      );
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * @route GET /all/exams
   * @desc Get all exams
   * @access Public
   */
  async getAllExams(req, res) {
    try {
      const allExams = await ExamService.getAllExams();
      res.status(200).json(allExams);
    } catch (error) {
      logger.error("Error in getAllExams controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      res
        .status(500)
        .json({ message: "An error occurred while fetching all exams" });
    }
  }

  /**
   * @route GET /all/:institutionId
   * @desc Get all exams related to an institution
   * @access Public
   */
  async getExamsByInstitution(req, res) {
    try {
      const institutionId = req.params.institutionId;
      const exams = await ExamService.getExamByInstitution(institutionId);
      res.status(200).json(exams);
    } catch (error) {
      logger.error("Error in getExamsByInstitution controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      res.status(400).json({ message: error.message });
    }
  }
  //done
  async getExamCountByUsagerId(req, res) {
    try {
      const { usagerId } = req.params;
      const { status } = req.query; // 'inProgress', 'notAudited', 'audited', 'all'

      const count = await ExamService.getExamCountByUsagerId(usagerId, status);
      res.json({ count });
    } catch (error) {
      if (error instanceof UsagerNotFoundError) {
        res.status(404).json({ message: error.message });
      } else {
        res.status(500).json({ message: error.message });
      }
    }
  }

  //done
  async getConfidenceIndexByUsagerAndProgram(req, res) {
    try {
      const { usagerId, programId } = req.params;

      const confidenceIndex =
        await ExamService.getConfidenceIndexByUsagerAndProgram(
          usagerId,
          programId
        );
      res.json(confidenceIndex);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }

  async getAllUsersCCIForProgram(req, res) {
    try {
      const { programId } = req.params;
      const results = await ExamService.getAllUsersCCIForProgram(programId);
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getAllUsersCCIForProgram controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            "An error occurred while fetching CCI for all users in the program",
        });
      }
    }
  }

  async getAuditPercentage(req, res) {
    try {
      const results = await ExamService.getAuditPercentage();
      res.status(200).json(results);
    } catch (error) {
      logger.error("Error in getAuditPercentage controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: "An error occurred while fetching audit percentage",
        });
      }
    }
  }

  async getAuditPercentageByUsager(req, res) {
    try {
      const usagerId = req.params.usagerId;
      const results = await ExamService.getAuditPercentageByUsager(usagerId);
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getAuditPercentageByUsager controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            "An error occurred while fetching audit percentage by usager",
        });
      }
    }
  }

  async getTotalExam(req, res) {
    try {
      const totalEvaluations = await ExamService.getTotalEvaluations();
      return res.status(200).json({ totalEvaluations });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      return res.status(500).json({ message: "Error serveur", error: error });
    }
  }

  async getGlobalMonthlyMinCCIForLast12Months(req, res) {
    try {
      const results = await ExamService.getGlobalMonthlyMinCCIForLast12Months();
      res.status(200).json(results);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      return res.status(500).json({ message: "Error serveur", error: error });
    }
  }
  async getGlobalMonthlyMaxCCIForLast12Months(req, res) {
    try {
      const results = await ExamService.getGlobalMonthlyMaxCCIForLast12Months();
      res.status(200).json(results);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      return res.status(500).json({ message: "Error serveur", error: error });
    }
  }

  async getGlobalMonthlyAvgCCIForLast12Months(req, res) {
    try {
      const results = await ExamService.getGlobalMonthlyAvgCCIForLast12Months();
      res.status(200).json(results);
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        throw new GeneralInternalServerError();
      }
      return res.status(500).json({ message: "Error serveur", error: error });
    }
  }
  async getUserMonthlyCCIForLast12Months(req, res) {
    try {
      const usagerId = req.params.usagerId;
      const results = await ExamService.getUserMonthlyCCIForLast12Months(
        usagerId
      );
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getUserMonthlyCCIForLast12Months controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: "An error occurred while fetching user monthly CCI",
        });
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
    try {
      const { usagerId, programId, projectId } = req.params;

      if (!usagerId) {
        return res.status(400).json({
          message: "usagerId is required",
        });
      }

      const results = await ExamService.getConfidenceIndexEvolution(
        programId || null,
        projectId || null,
        usagerId
      );
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getConfidenceIndexEvolution controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            "An error occurred while fetching confidence index evolution",
        });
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
    try {
      const { programId, usagerId } = req.params;

      // Validate mandatory params
      if (!programId) {
        return res.status(400).json({
          message: "programId is required",
        });
      }

      const results = await ExamService.getProgramConfidenceIndices(
        programId,
        usagerId
      );
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getProgramConfidenceIndices controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            "An error occurred while fetching program confidence indices",
        });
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
    try {
      const { programId, projectId, usagerId } = req.params;

      // Validate mandatory params
      if (!programId || !projectId) {
        return res.status(400).json({
          message: "programId and projectId are required",
        });
      }

      const results = await ExamService.getProgramProjectConfidenceIndices(
        programId,
        projectId,
        usagerId
      );
      res.status(200).json(results);
    } catch (error) {
      logger.error(
        "Error in getProgramProjectConfidenceIndices controller:",
        error.message
      );
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message:
            "An error occurred while fetching program-project confidence indices",
        });
      }
    }
  }

  async getExamsWithCategories(req, res) {
    try {
      const { usagerId } = req.params;
      const examsWithCategories = await ExamService.getExamsWithCategories(
        usagerId
      );

      return res.status(200).json(examsWithCategories);
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      logger.error(`Error in getExamsWithCategories: ${error.message}`);
      return res.status(500).json({
        message: "Internal server error while retrieving exams with categories",
      });
    }
  }

  /**
   * Get all exams with their categories for a specific user organization
   * @route GET /user-organisations/:userOrganisationId/categories
   */
  async getExamsWithCategoriesByUserOrganisation(req, res) {
    try {
      const { userOrganisationId } = req.params;

      // Get user from organization using helper
      const { userId } = await this.getUserFromOrganisation(userOrganisationId);
      const examsWithCategories = await ExamService.getExamsWithCategories(
        userId
      );

      return res.status(200).json(examsWithCategories);
    } catch (error) {
      if (error.message === "UserOrganisation not found") {
        return res.status(404).json({
          success: false,
          message: "UserOrganisation not found",
        });
      }

      if (error.message === "No user associated with this organization") {
        return res.status(404).json({
          success: false,
          message: "No user associated with this organization",
        });
      }

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      logger.error(
        `Error in getExamsWithCategoriesByUserOrganisation: ${error.message}`
      );
      return res.status(500).json({
        message: "Internal server error while retrieving exams with categories",
      });
    }
  }

  async getExamsProgramProjects(req, res) {
    try {
      const { usagerId } = req.params;
      const examsProgramProjects = await ExamService.getExamsProgramProjects(
        usagerId
      );

      return res.status(200).json(examsProgramProjects);
    } catch (error) {
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      }

      logger.error(`Error in getExamsProgramProjects: ${error.message}`);
      return res.status(500).json({
        message:
          "Internal server error while retrieving exams program projects",
      });
    }
  }

  /**
   * Get project statistics for a specific user and global statistics
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @returns {Object} User and global project statistics
   */
  async getProjectStatistics(req, res) {
    try {
      const usagerId = req.params.usagerId;
      const statistics = await ExamService.getProjectStatistics(usagerId);
      res.status(200).json(statistics);
    } catch (error) {
      logger.error("Error in getProjectStatistics controller:", error.message);
      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang),
        });
      } else {
        res.status(500).json({
          message: "An error occurred while fetching project statistics",
        });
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
    try {
      const { usagerId } = req.params;

      const candidatureService = require("../services/CandidatureService");
      const result = await candidatureService.getUserAppliedPrograms(usagerId);

      return res.status(200).json({
        success: true,
        count: result.count,
        data: result.data,
      });
    } catch (error) {
      logger.error(`Error fetching user applied programs: ${error.message}`, {
        error,
      });

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to fetch user applied programs",
        error: error.message,
      });
    }
  }

  /**
   * Get programs that a user organization has applied to with their statuses
   *
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @returns {Object} List of programs the user has applied to with statuses
   */
  async getUserAppliedProgramsByUserOrganisation(req, res) {
    try {
      const { userOrganisationId } = req.params;

      // Get user from organization using helper
      const { userId } = await this.getUserFromOrganisation(userOrganisationId);

      const candidatureService = require("../services/CandidatureService");
      const result = await candidatureService.getUserAppliedPrograms(userId);

      return res.status(200).json({
        success: true,
        count: result.count,
        data: result.data,
      });
    } catch (error) {
      if (error.message === "UserOrganisation not found") {
        return res.status(404).json({
          success: false,
          message: "UserOrganisation not found",
        });
      }

      if (error.message === "No user associated with this organization") {
        return res.status(404).json({
          success: false,
          message: "No user associated with this organization",
        });
      }

      logger.error(
        `Error fetching user applied programs by organization: ${error.message}`,
        {
          error,
        }
      );

      if (error instanceof CustomError) {
        return res.status(error.status).json({
          success: false,
          code: error.code,
          message: error.getMessage(),
        });
      }

      return res.status(500).json({
        success: false,
        message: "Failed to fetch user applied programs",
        error: error.message,
      });
    }
  }

  // ===================================================================
  // INDIVIDUAL / GROUP EVALUATION ENDPOINTS
  // ===================================================================

  /**
   * Create an individual evaluation exam linked to a group exam
   *
   * @route POST /exam/individual
   * @body {string} corporateProjectId - CorporateProject ID of the member
   * @body {string} parentExamId - ID of the group exam (parent)
   */
  async createIndividualExam(req, res) {
    try {
      const { corporateProjectId, parentExamId } = req.body;

      if (!corporateProjectId || !parentExamId) {
        return res.status(400).json({
          success: false,
          message: "corporateProjectId and parentExamId are required",
        });
      }

      // Validate ObjectIds
      if (
        !mongoose.Types.ObjectId.isValid(corporateProjectId) ||
        !mongoose.Types.ObjectId.isValid(parentExamId)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid corporateProjectId or parentExamId format",
        });
      }

      // Create the individual exam (validation is done in the service)
      const examPayload = {
        corporateProjectId,
        parentExamId,
      };

      const createdExam = await ExamService.createExam(examPayload);

      return res.status(201).json({
        success: true,
        message: "Individual exam created successfully",
        exam: createdExam,
      });
    } catch (error) {
      logger.error("Error in createIndividualExam controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get all individual exams for a group exam
   *
   * @route GET /exam/:groupExamId/individuals
   * @param {string} groupExamId - ID of the group exam
   */
  async getIndividualExams(req, res) {
    try {
      const { groupExamId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(groupExamId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid groupExamId format",
        });
      }

      const individualExams = await ExamService.getIndividualExams(groupExamId);

      return res.status(200).json({
        success: true,
        count: individualExams.length,
        data: individualExams,
      });
    } catch (error) {
      logger.error("Error in getIndividualExams controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get group exam status with evaluation completion rate
   *
   * @route GET /exam/:groupExamId/status
   * @param {string} groupExamId - ID of the group exam
   */
  async getGroupExamStatus(req, res) {
    try {
      const { groupExamId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(groupExamId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid groupExamId format",
        });
      }

      const status = await ExamService.getGroupExamStatus(groupExamId);

      return res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error("Error in getGroupExamStatus controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get evaluation status for a group (ImprintService version)
   * Returns detailed evaluation status including average scores
   *
   * @route GET /exam/:groupExamId/evaluation-status
   * @param {string} groupExamId - ID of the group exam
   */
  async getGroupEvaluationStatus(req, res) {
    try {
      const { groupExamId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(groupExamId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid groupExamId format",
        });
      }

      const status = await ImprintService.getGroupEvaluationStatus(groupExamId);

      return res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      logger.error("Error in getGroupEvaluationStatus controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Find or create the group exam for a project
   *
   * @route POST /exam/group/:projectId
   * @param {string} projectId - ID of the project
   */
  async findOrCreateGroupExam(req, res) {
    try {
      const { projectId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(projectId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid projectId format",
        });
      }

      // First, try to find an existing group exam
      let groupExam = await ExamService.findGroupExamForProject(projectId);

      if (groupExam) {
        return res.status(200).json({
          success: true,
          message: "Existing group exam found",
          exam: groupExam,
          created: false,
        });
      }

      // No group exam exists, create one
      // Find the owner's CorporateProject
      const ownerCP = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!ownerCP) {
        return res.status(404).json({
          success: false,
          message: "No owner CorporateProject found for this project",
        });
      }

      // Create the group exam
      const examPayload = {
        corporateProjectId: ownerCP._id,
        // parentExamId is null by default (group exam)
      };

      groupExam = await ExamService.createExam(examPayload);

      return res.status(201).json({
        success: true,
        message: "Group exam created successfully",
        exam: groupExam,
        created: true,
      });
    } catch (error) {
      logger.error("Error in findOrCreateGroupExam controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Recalculate group exam score from individual exams
   *
   * @route POST /exam/:groupExamId/recalculate
   * @param {string} groupExamId - ID of the group exam
   */
  async recalculateGroupScore(req, res) {
    try {
      const { groupExamId } = req.params;

      if (!mongoose.Types.ObjectId.isValid(groupExamId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid groupExamId format",
        });
      }

      const updatedExam = await ImprintService.recalculateGroupScore(
        groupExamId
      );

      return res.status(200).json({
        success: true,
        message: "Group score recalculated successfully",
        exam: updatedExam,
      });
    } catch (error) {
      logger.error("Error in recalculateGroupScore controller:", error);
      if (error instanceof CustomError) {
        return res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "en"),
        });
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ExamController();
