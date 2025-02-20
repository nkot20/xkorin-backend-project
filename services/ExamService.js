const examRepository = require('../repositories/ExamRepository');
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
const imprintRepository = require('../repositories/ImprintRepository');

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
        const cacheKey = `${usagerId}_${programId}_cci`;
        const cachedData = await getCache(cacheKey);
        if (cachedData) {
            return cachedData;
        }

        // Récupérer l'examen associé à l'usager et au programme
        const exam = await examRepository.findByUsagerAndProgram(usagerId, programId);
        if (!exam) {
            throw new Error('Exam not found for the given usager and program');
        }

        // Récupérer tous les imprints
        const imprints = await Imprint.find();

        // Calculer le score de chaque imprint de manière concurrente
        const scores = await Promise.all(
            imprints.map(imprint => imprintRepository.calculateImprintValue(imprint.id, exam._id))
        );

        // Somme des scores pour obtenir l'indice de confiance (CCI)
        const cci = scores.reduce((sum, val) => sum + val, 0);
        logger.info(`CCI: ${cci} for usager ${usagerId} and program ${programId}`);

        // Construire le résultat avec les scores des imprints et les catégories
        const imprintScores = imprints.reduce((acc, imprint, idx) => {
            const score = scores[idx];
            const category = imprintRepository.determineCategory(score);

            acc[imprint.id] = {
                score,
                category
            };
            return acc;
        }, {});

        const result = {
            imprintScores,   
            confidenceIndex: cci 
        };

        await setCache(cacheKey, result);
        return result;
    } catch (error) {
        logger.error(error);
        throw new CiiCalculationError();
    }
}

}

module.exports = new ExamService();
