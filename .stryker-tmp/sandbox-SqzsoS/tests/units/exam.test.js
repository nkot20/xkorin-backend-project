// @ts-nocheck
const ExamService = require('../../services/ExamService');
const examRepository = require('../../repositories/ExamRepository');
const programService = require('../../services/ProgramService');
const institutionService = require('../../services/InstitutionService');
const UsagerRepository = require('../../repositories/UsagerRepository');
const UsagerCompanyRepository = require('../../repositories/UsagerCompanyRepository');
const companyRepository = require('../../repositories/CompanyRepository');

const ExamCreationFailedError = require('../../exceptions/exam/ExamCreationFailedError');
const ExamNotFoundError = require('../../exceptions/exam/ExamNotFoundError');
const ProgramNotFoundError = require('../../exceptions/programs/ProgramNotFoundError');
const InstitutionNotFoundError = require('../../exceptions/Institution/InstitutionNotFoundError');
const UsagerNotFoundError = require('../../exceptions/usager/UsagerNotFoundError');
const ExamProfileNotFoundError = require('../../exceptions/exam/ExamProfileNotFoundError');

jest.mock('../../repositories/ExamRepository');
jest.mock('../../services/ProgramService');
jest.mock('../../services/InstitutionService');
jest.mock('../../repositories/UsagerRepository');
jest.mock('../../repositories/UsagerCompanyRepository');
jest.mock('../../repositories/CompanyRepository');

describe('ExamService', () => {
    describe('createExam', () => {
        it('should create an exam successfully', async () => {
            const payload = { name: 'Exam A' };
            const mockExam = { _id: 'exam1', ...payload };

            examRepository.create.mockResolvedValue(mockExam);

            const result = await ExamService.createExam(payload);

            expect(examRepository.create).toHaveBeenCalledWith(payload);
            expect(result).toEqual(mockExam);
        });

        it('should throw ExamCreationFailedError on failure', async () => {
            const payload = { name: 'Exam A' };

            examRepository.create.mockRejectedValue(new Error('Database error'));

            await expect(ExamService.createExam(payload)).rejects.toThrow(ExamCreationFailedError);
        });
    });

    describe('getExamById', () => {
        it('should retrieve exam with associated data successfully', async () => {
            const examId = 'exam1';
            const mockExam = { _id: examId, programId: 'program1', usagerId: 'usager1' };
            const mockProgram = { _id: 'program1', institutionId: 'institution1' };
            const mockInstitution = { _id: 'institution1', name: 'Institution A' };
            const mockUsager = { _id: 'usager1', name: 'Usager A' };
            const mockCompany = { _id: 'company1', name: 'Company A' };
            const mockUsagerCompany = { company: 'company1' };

            examRepository.findById.mockResolvedValue(mockExam);
            programService.getById.mockResolvedValue(mockProgram);
            institutionService.getInstitutionById.mockResolvedValue(mockInstitution);
            UsagerRepository.getUsagerById.mockResolvedValue(mockUsager);
            UsagerCompanyRepository.getByUsagerId.mockResolvedValue(mockUsagerCompany);
            companyRepository.getCompany.mockResolvedValue(mockCompany);

            const result = await ExamService.getExamById(examId);

            expect(result).toEqual({
                exam: mockExam,
                usager: mockUsager,
                company: mockCompany,
                institution: mockInstitution,
            });
        });

        it('should throw ExamNotFoundError if exam does not exist', async () => {
            const examId = 'exam1';

            examRepository.findById.mockResolvedValue(null);

            await expect(ExamService.getExamById(examId)).rejects.toThrow(ExamNotFoundError);
        });

        it('should throw ProgramNotFoundError if program does not exist', async () => {
            const examId = 'exam1';
            const mockExam = { _id: examId, programId: 'program1' };

            examRepository.findById.mockResolvedValue(mockExam);
            programService.getById.mockResolvedValue(null);

            await expect(ExamService.getExamById(examId)).rejects.toThrow(ProgramNotFoundError);
        });
    });

    describe('getUsagerProfileByExamId', () => {
        it('should retrieve the usager profile successfully', async () => {
            const examId = 'exam1';
            const mockResult = [{ usagerProfile: { profil_id: 'profile1' } }];

            examRepository.aggregateUsagerProfile.mockResolvedValue(mockResult);

            const result = await ExamService.getUsagerProfileByExamId(examId);

            expect(result).toBe('profile1');
        });

        it('should throw ExamProfileNotFoundError if no profile is found', async () => {
            const examId = 'exam1';

            examRepository.aggregateUsagerProfile.mockResolvedValue([]);

            await expect(ExamService.getUsagerProfileByExamId(examId)).rejects.toThrow(ExamProfileNotFoundError);
        });
    });

    describe('getExamsByPersonAndInstitution', () => {
        it('should retrieve exams by person and institution', async () => {
            const personId = 'person1';
            const institutionId = 'institution1';
            const mockPrograms = [{ _id: 'program1' }, { _id: 'program2' }];
            const mockExams = [{ _id: 'exam1' }, { _id: 'exam2' }];

            programService.listProgramsByInstitutionWithoutPagination.mockResolvedValue(mockPrograms);
            examRepository.findByPersonIdAndProgramIds.mockResolvedValue(mockExams);

            const result = await ExamService.getExamsByPersonAndInstitution(personId, institutionId);

            expect(result).toEqual(mockExams);
        });
    });
});
