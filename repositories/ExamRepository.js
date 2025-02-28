require("dotenv").config();
const Exam = require("../models/Exam");
const Person = require("../models/Person");
const Company = require("../models/Company");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const mongoose = require("mongoose");
const logger = require("../logger");
const { ExamStatus } = require("../models/Exam");

class ExamRepository {
  async create(payload) {
    return await Exam.create(payload);
  }

  async findById(id) {
    return await Exam.findById(id).exec();
  }

  async findAll() {
    return await Exam.find().exec();
  }

  async findByPersonId(personId) {
    return await Exam.find({ personId }).sort({ createdAt: -1 }).exec();
  }

  async findByUsagerIdAndProgramIds(usagerId, programIds) {
    return await Exam.find({
      usagerId,
      programId: { $in: programIds },
    }).exec();
  }

  async findOneByUsagerIdAndProgramIds(usagerId, programIds) {
    return await Exam.findOne({
      usagerId,
      programId: { $in: programIds },
    })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllProgramIds(programIds) {
    return await Exam.find({
      programId: { $in: programIds },
    }).exec();
  }

  async findLatestExam(usagerId) {
    return await Exam.findOne({
      usagerId,
    })
      .sort({ createdAt: -1 })
      .exec();
  }

  async aggregateUsagerProfile(examId) {
    return await Exam.aggregate([
      { $match: { _id: mongoose.Types.ObjectId(examId) } },
      {
        $lookup: {
          from: "usagers",
          localField: "usagerId",
          foreignField: "_id",
          as: "usagerProfile",
        },
      },
      { $unwind: "$usagerProfile" },
      {
        $project: {
          _id: 0,
          "usagerProfile._id": 1,
          "usagerProfile.name": 1,
          "usagerProfile.email": 1,
          "usagerProfile.birthdate": 1,
          "usagerProfile.gender": 1,
          "usagerProfile.mobile_no": 1,
          "usagerProfile.matrimonial_status": 1,
          "usagerProfile.level_of_education": 1,
          "usagerProfile.role": 1,
          "usagerProfile.profil_id": 1,
        },
      },
    ]);
  }

  async aggregateInstitution(examId) {
    return await Exam.aggregate([
      { $match: { _id: mongoose.Types.ObjectId(examId) } },
      {
        $lookup: {
          from: "programs",
          localField: "programId",
          foreignField: "_id",
          as: "program",
        },
      },
      { $unwind: "$program" },
      {
        $lookup: {
          from: "institutions",
          localField: "program.institutionId",
          foreignField: "_id",
          as: "institution",
        },
      },
      { $unwind: "$institution" },
      {
        $project: {
          _id: 0,
          "institution._id": 1,
          "institution.name": 1,
          "institution.email": 1,
          "institution.phoneNumber": 1,
          "institution.address": 1,
          "institution.type": 1,
          "institution.status": 1,
          "institution.customization": 1,
        },
      },
    ]);
  }

  async findByUsagerId(usagerId) {
    try {
      return await Exam.find({ usagerId });
    } catch (error) {
      logger.error("Error in ExamRepository.findByUsagerId:", error.message);
      throw error;
    }
  }

  async count(query) {
    return Exam.countDocuments(query);
  }

  async findByUsagerAndProgram(usagerId, programId) {
    return Exam.findOne({ usagerId, programId });
  }

  async getTotalExam() {
    try {
      const totalEvaluations = await Exam.countDocuments({});
      return totalEvaluations;
    } catch (error) {
      logger.error("Error in getTotal:", error);
      throw error;
    }
  }

  async getAuditStatistics() {
    try {
      // Count the total exams
      const totalExams = await Exam.countDocuments();

      if (totalExams === 0) {
        return { totalExams: 0, auditedExams: 0, nonAuditedExams: 0 };
      }

      // Count the number of audited exams
      const auditedExams = await Exam.countDocuments({ audited: true });

      // Count the number of non audited exams (can be derived from totalExams - auditedExams)
      const nonAuditedExams = totalExams - auditedExams;

      return { totalExams, auditedExams, nonAuditedExams };
    } catch (error) {
      logger.error("Error in getAuditStatistics:", error);
      throw new GeneralInternalServerError();
    }
  }

  async getAuditStatisticsByUser(usagerId) {
    try {
      // Count the total exams for this usager
      const totalExams = await Exam.countDocuments({ usagerId });

      if (totalExams === 0) {
        return { totalExams: 0, auditedExams: 0, nonAuditedExams: 0 };
      }

      // Count the number of audited exams for this usager
      const auditedExams = await Exam.countDocuments({
        usagerId,
        audited: true,
      });

      // Calculate the number of non audited exams
      const nonAuditedExams = totalExams - auditedExams;

      return { totalExams, auditedExams, nonAuditedExams };
    } catch (error) {
      logger.error("Error in getAuditStatisticsByUser:", error);
      throw error;
    }
  }

  async getExamsForUserInPeriod(usagerId, dateFrom, dateTo) {
    return Exam.find({
      usagerId,
      createdAt: { $gte: dateFrom, $lte: dateTo },
    }).sort({ createdAt: 1 });
  }

  /**
   * Get all exams (all usagers) on a given period
   */
  async getAllExamsInPeriod(dateFrom, dateTo) {
    return Exam.find({
      createdAt: { $gte: dateFrom, $lte: dateTo },
    }).sort({ createdAt: 1 });
  }

  async findByStatus(status) {
    return await Exam.find({ status }).exec();
  }

  async findByUsagerIdAndStatus(usagerId, status) {
    return await Exam.find({ usagerId, status }).exec();
  }

  async countByStatus(status) {
    return await Exam.countDocuments({ status });
  }

  async getStatusStatistics() {
    try {
      const totalExams = await Exam.countDocuments();

      if (totalExams === 0) {
        return {
          totalExams: 0,
          todoExams: 0,
          inProgressExams: 0,
          completedExams: 0,
          auditedExams: 0,
        };
      }

      // Compter les examens par statut
      const todoExams = await this.countByStatus(ExamStatus.TODO);
      const inProgressExams = await this.countByStatus(ExamStatus.IN_PROGRESS);
      const completedExams = await this.countByStatus(ExamStatus.COMPLETED);
      const auditedExams = await this.countByStatus(ExamStatus.AUDITED);

      return {
        totalExams,
        todoExams,
        inProgressExams,
        completedExams,
        auditedExams,
        todoPercentage: (todoExams / totalExams) * 100,
        inProgressPercentage: (inProgressExams / totalExams) * 100,
        completedPercentage: (completedExams / totalExams) * 100,
        auditedPercentage: (auditedExams / totalExams) * 100,
      };
    } catch (error) {
      logger.error("Error in getStatusStatistics:", error);
      throw error;
    }
  }

  async getStatusStatisticsByUser(usagerId) {
    try {
      const totalExams = await Exam.countDocuments({ usagerId });

      if (totalExams === 0) {
        return {
          totalExams: 0,
          todoExams: 0,
          inProgressExams: 0,
          completedExams: 0,
          auditedExams: 0,
        };
      }

      // Compter les examens par statut pour cet utilisateur
      const todoExams = await Exam.countDocuments({
        usagerId,
        status: ExamStatus.TODO,
      });
      const inProgressExams = await Exam.countDocuments({
        usagerId,
        status: ExamStatus.IN_PROGRESS,
      });
      const completedExams = await Exam.countDocuments({
        usagerId,
        status: ExamStatus.COMPLETED,
      });
      const auditedExams = await Exam.countDocuments({
        usagerId,
        status: ExamStatus.AUDITED,
      });

      return {
        totalExams,
        todoExams,
        inProgressExams,
        completedExams,
        auditedExams,
        todoPercentage: (todoExams / totalExams) * 100,
        inProgressPercentage: (inProgressExams / totalExams) * 100,
        completedPercentage: (completedExams / totalExams) * 100,
        auditedPercentage: (auditedExams / totalExams) * 100,
      };
    } catch (error) {
      logger.error("Error in getStatusStatisticsByUser:", error);
      throw error;
    }
  }
}

module.exports = new ExamRepository();
