const examRepository = require('../repositories/ExamRepository');
const mongoose = require('mongoose');
const personRepository = require('../repositories/PersonRepository');
const companyRepository = require('../repositories/CompanyRepository');
const programService = require('../services/ProgramService');
const institutionService = require('../services/InstitutionService');
const UsagerRepository = require('../repositories/UsagerRepository');
const UsagerCompanyRepository = require('../repositories/UsagerCompanyRepository');
const logger = require('../logger');
const ExamCreationFailedError = require('../exceptions/exam/ExamCreationFailedError');
const ExamNotFoundError = require('../exceptions/exam/ExamNotFoundError');
const ProgramNotFoundError = require('../exceptions/programs/ProgramNotFoundError');
const InstitutionNotFoundError = require('../exceptions/Institution/InstitutionNotFoundError');
const CompanyNotFoundError = require('../exceptions/Company/CompanyNotFoundError');
const ExamProfileNotFoundError = require('../exceptions/exam/ExamProfileNotFoundError');
const UsagerNotFoundError = require('../exceptions/usager/UsagerNotFoundError');
const ImprintRepository = require('../repositories/ImprintRepository');
const CiiCalculationError = require('../exceptions/imprints/CiiCalculationError');
const imprint = require('../models/Imprint');
const PrecomputedImprintRepository = require('../repositories/PrecomputedImprintRepository');
const { getCache, setCache } = require('../common/cache');
const ImprintCalculationFailedError = require('../exceptions/imprints/ImprintCalculationFailedError');
const variable = require('../models/Variable');
const ExamRepository = require('../repositories/ExamRepository');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');

class ExamService {

    async createExam(payload) {
        try {
            const exam = await examRepository.create(payload);
            return exam;
        } catch (error) {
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
      
            const institution = await institutionService.getInstitutionById(program.institutionId);
            if (!institution) throw new InstitutionNotFoundError();
      
            const usager = await UsagerRepository.getUsagerById(exam.usagerId);
            if (!usager) throw new UsagerNotFoundError();
            const usagerCompany= await UsagerCompanyRepository.getByUsagerId(usager._id)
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
            const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
            const programIds = programs.map(program => program._id);
            return await examRepository.findByUsagerIdAndProgramIds(usagerId, programIds);
          } catch (error) {
            logger.error(`Error in getExamsByUsagerAndInstitution: ${error.message}`);
            throw error;
          }
    }

    async getLatestExamByUsagerAndInstitution(usagerId, institutionId) {
        try {
            const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
            const programIds = programs.map(program => program._id);
            return await examRepository.findOneByUsagerIdAndProgramIds(usagerId, programIds);
          } catch (error) {
            logger.error(`Error in getLatestExamByUsagerAndInstitution: ${error.message}`);
            throw error;
          }
    }

    async getExamByInstitution(institutionId) {
        try {
            const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
            const programIds = programs.map(program => program._id);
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
    
            const institution = await institutionService.getInstitutionById(program.institutionId);
            if (!institution) throw new InstitutionNotFoundError();
    
            return { exam, program, institution };
          })
        );
      } catch (error) {
        logger.error(`Error in getExamByUsagerId: ${error}`);
        throw error;
      }
    }

    async getExamCountByUsagerId(usagerId, status = 'all') {
      const usager = await UsagerRepository.getUsagerById(usagerId);
      if (!usager) {
          throw new UsagerNotFoundError();
      }

      let query = { usagerId };
      switch (status) {
          case 'inProgress':
              query.audited = false;
              break;
          case 'notAudited':
              query.audited = false;
              break;
          case 'audited':
              query.audited = true;
              break;
          case 'all':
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
            throw new Error('Exam not found for the given usager and program');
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
      logger.error('Error in getAllUsersCCIForProgram', error);
      throw new CiiCalculationError();
    }
  }


  async getTotalEvaluations() {
    try {
      return await ExamRepository.getTotalExam();
    } catch (error) {
      logger.error('Error in ExamService.getTotalEvaluations:', error);
      throw new GeneralInternalServerError();
    }
  }

  async getAuditPercentage() {
    try {
      const { totalExams, auditedExams, nonAuditedExams } = await ExamRepository.getAuditStatistics();

      if (totalExams === 0) {
        return { totalExams: 0, auditedPercentage: 0, nonAuditedPercentage: 0 };
      }

      const auditedPercentage = ((auditedExams / totalExams) * 100).toFixed(2);
      const nonAuditedPercentage = ((nonAuditedExams / totalExams) * 100).toFixed(2);

      return {
        totalExams,
        auditedPercentage: parseFloat(auditedPercentage),  
        nonAuditedPercentage: parseFloat(nonAuditedPercentage),
      };
    } catch (error) {
      logger.error('Error in getAuditPercentage:', error);
      throw new GeneralInternalServerError();
    }
  }

  async getConfidenceIndexNoCategory(examId) {
    try {
      return new Promise(async (resolve, reject) => {
          const cacheKey = `${examId}_cci`;

          // Vérifier le cache
          const cachedData = await getCache(cacheKey);
          if (cachedData) {
              return resolve(cachedData);
          } else {
              // Si les données ne sont pas dans le cache, les calculer
              const imprints = await imprint.find();
              let response = [];

              await Promise.all(imprints.map(async (imprint) => {
                  this.calculateImprintValue(imprint.id, examId).then(value => {
                      response.push(value);
                  });

              }));
              const cci = response.reduce((sum, value) => sum + value, 0);
              console.log("CCI ------------------------------------------------------------------", cci, examId)
              resolve(cci);
          }
      });

  } catch (error) {
    logger.error("Error in getConfidenceIndexNoCategory", error);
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
    let precomputed = await PrecomputedImprintRepository.findByExamAndImprint(examId, imprintId);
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
      typeof imprintId === "string" ? mongoose.Types.ObjectId(imprintId) : imprintId;

    // Aggregate from the "Variable" collection (or the corresponding Mongoose model),
    // targeting only "leaf" variables (where children is absent or empty).
    const result = await variable.aggregate([
      // Match variables for the given imprint
      {
        $match: { imprintId: imprintObjectId }
      },
      // Keep only leaf variables
      {
        $match: {
          $or: [
            { children: { $exists: false } },
            { children: { $size: 0 } }
          ]
        }
      },
      // Lookup questions for each variable
      {
        $lookup: {
          from: "questions",
          localField: "_id",
          foreignField: "variableId",
          as: "questions"
        }
      },
      // Unwind the questions array
      {
        $unwind: {
          path: "$questions",
          preserveNullAndEmptyArrays: true
        }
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
                    { $eq: ["$examId", examObjectId] }
                  ]
                }
              }
            },
            {
              $lookup: {
                from: "options",
                localField: "optionId",
                foreignField: "_id",
                as: "option"
              }
            },
            {
              $unwind: {
                path: "$option",
                preserveNullAndEmptyArrays: true
              }
            }
          ],
          as: "answers"
        }
      },
      // Unwind the answers array to compute values at the variable level
      {
        $unwind: {
          path: "$answers",
          preserveNullAndEmptyArrays: true
        }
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
              $cond: ["$questions.weighting", "$answers.option.value", 0]
            }
          },
          // Same logic for the "non-weighted" value
          value: {
            $max: {
              $cond: [
                { $not: "$questions.weighting" },
                "$answers.option.value",
                0
              ]
            }
          }
        }
      },
      // Second grouping to get the total sum of weights and collect all variables
      {
        $group: {
          _id: null,
          totalWeight: { $sum: "$weight" },
          variables: {
            $push: {
              weight: "$weight",
              value: "$value"
            }
          }
        }
      },
      // Project only the required fields
      {
        $project: {
          _id: 0,
          totalWeight: 1,
          variables: 1
        }
      }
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

    // 4. Save the precomputed result to the database and update the cache
    precomputed = await PrecomputedImprintRepository.save(examId, imprintId, score);
    await setCache(cacheKey, score);

    return score;
  } catch (error) {
    logger.error("Error in calculateImprintValue", error);
    throw new ImprintCalculationFailedError();
  }
}

}

module.exports = new ExamService();
