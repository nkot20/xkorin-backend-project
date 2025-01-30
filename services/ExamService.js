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

    async getExamsByPersonAndInstitution(personId, institutionId) {
        try {
            const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
            const programIds = programs.map(program => program._id);
            return await examRepository.findByPersonIdAndProgramIds(personId, programIds);
          } catch (error) {
            logger.error(`Error in getExamsByPersonAndInstitution: ${error.message}`);
            throw error;
          }
    }

    async getLatestExamByPersonAndInstitution(personId, institutionId) {
        try {
            const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
            const programIds = programs.map(program => program._id);
            return await examRepository.findOneByPersonIdAndProgramIds(personId, programIds);
          } catch (error) {
            logger.error(`Error in getLatestExamByPersonAndInstitution: ${error.message}`);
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


    async getLatestExam(personId) {
        try {
            return await examRepository.findLatestExam(personId);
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
        console.log("usager", usager);
        if (!usager) {
          throw new UsagerNotFoundError();
        }
    
        // Fetch exams by usager ID
        const exams = await examRepository.findByUsagerId(usagerId);
        console.log("exams", exams);
    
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
        logger.error(`Error in getExamByUsagerId: ${error.message}`);
        throw error;
      }
    }
    
}

module.exports = new ExamService();
