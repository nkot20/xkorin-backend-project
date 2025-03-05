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

class ExamService {
  async createExam(payload) {
    try {
      // Check if the user can take an exam for this program
      if (payload.usagerId && payload.programId) {
        try {
          // This method throws an exception if the user cannot take the exam
          await participantService.canUserTakeExam(
            payload.usagerId,
            payload.programId
          );

          // If we reach this point, it means the user can take the exam
          logger.info(
            `User ${payload.usagerId} can take exam for program ${payload.programId}`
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
      return exam;
    } catch (error) {
      // Si c'est une erreur personnalisée, la propager
      if (error instanceof CustomError) {
        throw error;
      }

      // Sinon, lancer une erreur générique
      logger.error(`Error creating exam: ${error.message}`);
      throw new ExamCreationFailedError();
    }
  }

  async getExamById(id) {
    try {
      const exam = await examRepository.findById(id);
      if (!exam) throw new ExamNotFoundError();

      const program = await programService.getById(exam.programId);
      if (!program) throw new ProgramNotFoundError();

      const institution = await institutionService.getInstitutionById(
        program.institutionId
      );
      if (!institution) throw new InstitutionNotFoundError();

      const usager = await UsagerRepository.getUsagerById(exam.usagerId);
      if (!usager) throw new UsagerNotFoundError();
      const usagerCompany = await UsagerCompanyRepository.getByUsagerId(
        usager._id
      );
      const company = await companyRepository.getCompany(usagerCompany.company);
      if (!company) throw new CompanyNotFoundError();
      return { exam, usager, company, institution };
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

      // For each exam, fetch program & institution
      return await Promise.all(
        exams.map(async (exam) => {
          const program = await programService.getById(exam.programId);
          if (!program) throw new ProgramNotFoundError();

          const institution = await institutionService.getInstitutionById(
            program.institutionId
          );
          if (!institution) throw new InstitutionNotFoundError();

          return { exam, program, institution };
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

  async getConfidenceIndexByUsagerAndProgram(usagerId, programId) {
    try {
      // 1. Get the exam associated with the user and program
      const exams = await Exam.find({ usagerId, programId });
      if (!exams) {
        throw new Error("Exam not found for the given usager and program");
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
      logger.error("Error in getConfidenceIndexByUsagerAndProgram", error);
      throw new CiiCalculationError();
    }
  }

  async getAllUsersCCIForProgram(programId) {
    try {
      // get all the exams for the program
      const exams = await Exam.find({ programId });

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
      logger.error("Error in getAllUsersCCIForProgram", error);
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
    const dateFrom = this.getDate12MonthsAgo();
    const dateTo = new Date();

    // 1. Recieved all the exams of the user on the period
    const exams = await ExamRepository.getExamsForUserInPeriod(
      usagerId,
      dateFrom,
      dateTo
    );
    if (!exams || exams.length === 0) {
      return []; // No exams => return an empty array
    }

    // 2. Calculate the CCI for each exam, then group by month
    // We use an object "grouped" of the form { "YYYY-MM": [cci1, cci2, ...] }
    const grouped = {};

    // Prepare the calculation in parallel:
    const cciPromises = exams.map((exam) =>
      this.getConfidenceIndexNoCategory(exam._id)
    );
    const cciResults = await Promise.all(cciPromises);

    exams.forEach((exam, idx) => {
      const monthKey = this.getMonthKey(exam.createdAt);
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      // confidenceIndex for this exam
      grouped[monthKey].push(cciResults[idx]);
    });

    // 3. For each monthKey, we calculate the average
    const result = Object.entries(grouped).map(([month, cciValues]) => {
      const sum = cciValues.reduce((acc, val) => acc + val, 0);
      const avg = sum / cciValues.length;
      return {
        month,
        averageCci: avg,
        count: cciValues.length,
      };
    });

    // 4. Optional: sort by chronological order (YYYY-MM sorts well in ASCII)
    result.sort((a, b) => a.month.localeCompare(b.month));

    return result;
  }

  async getGlobalMonthlyMinCCIForLast12Months() {
    const dateFrom = this.getDate12MonthsAgo();
    const dateTo = new Date();

    // 1. Get all the exams for all usagers on the period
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

    // 1. Get all the exams for all usagers on the period
    const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
    if (!exams || exams.length === 0) {
      return []; // No exam -> return an empty array
    }

    // 2. Calculate the CCI for each exam + group by month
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

    // 1. Get all the exams (all usagers) on the period
    const exams = await ExamRepository.getAllExamsInPeriod(dateFrom, dateTo);
    if (!exams || exams.length === 0) {
      return []; // no exam -> return an empty array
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
    // On veut tout depuis cette date jusqu'à maintenant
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
      const imprintId = await this.getImprintIdForExam(examId);

      const variables = await Variable.find({
        imprintId,
        $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
      });

      // 2. Get all questions for these variables
      const variableIds = variables.map((v) => v._id);
      const questions = await Question.find({
        variableId: { $in: variableIds },
      });

      // 3. Get answers already provided
      const questionIds = questions.map((q) => q._id);
      const answers = await Answer.find({
        examId,
        questionId: { $in: questionIds },
      });

      // 4. Check if all mandatory questions have answers
      const answeredQuestionIds = new Set(
        answers.map((a) => a.questionId.toString())
      );
      const mandatoryQuestions = questions.filter((q) => q.weighting);
      const allMandatoryQuestionsAnswered = mandatoryQuestions.every((q) =>
        answeredQuestionIds.has(q._id.toString())
      );

      // 5. If all mandatory questions are answered
      if (allMandatoryQuestionsAnswered) {
        await this.markExamAsCompleted(examId);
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
}

module.exports = new ExamService();
