const createSelectLeanMock = (resolvedValue = null) => ({
  select: jest.fn().mockReturnThis(),
  populate: jest.fn().mockReturnThis(),
  lean: jest.fn().mockResolvedValue(resolvedValue),
});

jest.mock('../../logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn(),
}));

jest.mock('../../common/cache', () => ({
  getCache: jest.fn(),
  setCache: jest.fn(),
}));

jest.mock('../../repositories/ExamRepository', () => ({
  create: jest.fn(),
  findById: jest.fn(),
  aggregateUsagerProfile: jest.fn(),
  findByPersonIdAndProgramIds: jest.fn(),
}));

jest.mock('../../services/ProgramService', () => ({
  getById: jest.fn(),
  listProgramsByInstitutionWithoutPagination: jest.fn(),
}));

jest.mock('../../services/InstitutionService', () => ({
  getInstitutionById: jest.fn(),
}));

jest.mock('../../repositories/UsagerRepository', () => ({
  getUsagerById: jest.fn(),
}));

jest.mock('../../repositories/UsagerCompanyRepository', () => ({
  getByUsagerId: jest.fn(),
}));

jest.mock('../../repositories/CompanyRepository', () => ({
  getCompany: jest.fn(),
}));

jest.mock('../../services/ParticipantService', () => ({
  canUserTakeExam: jest.fn().mockResolvedValue(true),
}));

jest.mock('../../services/ImprintService', () => ({
  calculateImprint: jest.fn(),
}));

jest.mock('../../services/ProgramProjectService', () => ({
  getProgramProjectsByProgramId: jest.fn(),
}));

jest.mock('../../repositories/PrecomputedImprintRepository', () => ({
  findOne: jest.fn(),
}));

jest.mock('../../repositories/SubCategoryImprintRepository', () => ({
  find: jest.fn(),
}));

jest.mock('../../models/Imprint', () => ({
  findById: jest.fn(),
}));

jest.mock('../../models/Variable', () => ({
  find: jest.fn(),
}));

jest.mock('../../models/Exam', () => ({
  findById: jest.fn(),
  ExamStatus: { TODO: 'TODO', IN_PROGRESS: 'IN_PROGRESS', COMPLETED: 'COMPLETED' },
}));

jest.mock('../../models/Question', () => ({
  find: jest.fn(),
}));

jest.mock('../../models/Answer', () => ({
  find: jest.fn(),
}));

jest.mock('../../models/CorporateProject', () => ({
  findById: jest.fn(() => createSelectLeanMock(null)),
}));

jest.mock('../../models/Project', () => ({
  findById: jest.fn(() => ({
    lean: jest.fn().mockResolvedValue(null),
  })),
}));

jest.mock('../../models/UserOrganisation', () => ({
  findById: jest.fn(() => createSelectLeanMock(null)),
}));

jest.mock('../../models/Organization', () => ({
  findById: jest.fn(() => ({
    lean: jest.fn().mockResolvedValue(null),
  })),
}));

jest.mock('../../models/User', () => ({
  findById: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    lean: jest.fn().mockResolvedValue(null),
  })),
}));

const ExamService = require('../../services/ExamService.js');
const examRepository = require('../../repositories/ExamRepository');
const programService = require('../../services/ProgramService');
const institutionService = require('../../services/InstitutionService');
const UsagerRepository = require('../../repositories/UsagerRepository');
const UsagerCompanyRepository = require('../../repositories/UsagerCompanyRepository');
const companyRepository = require('../../repositories/CompanyRepository');
const participantService = require('../../services/ParticipantService');

const ExamCreationFailedError = require('../../exceptions/exam/ExamCreationFailedError');
const ExamNotFoundError = require('../../exceptions/exam/ExamNotFoundError');
const ProgramNotFoundError = require('../../exceptions/programs/ProgramNotFoundError');
const ExamProfileNotFoundError = require('../../exceptions/exam/ExamProfileNotFoundError');

describe('ExamService', () => {

    describe('getExamById', () => {
        it('should retrieve exam with associated data successfully', async () => {
            const examId = 'exam1';
            const mockExam = { _id: examId, programId: 'program1', usagerId: 'usager1' };
            const mockProgram = { _id: 'program1', institutionId: 'institution1' };
            const mockUsager = { _id: 'usager1', name: 'Usager A' };
            const mockCompany = { _id: 'company1', name: 'Company A' };
            const mockUsagerCompany = { company: 'company1' };

            examRepository.findById.mockResolvedValue(mockExam);
            programService.getById.mockResolvedValue(mockProgram);
            UsagerRepository.getUsagerById.mockResolvedValue(mockUsager);
            UsagerCompanyRepository.getByUsagerId.mockResolvedValue(mockUsagerCompany);
            companyRepository.getCompany.mockResolvedValue(mockCompany);

            const result = await ExamService.getExamById(examId);

            expect(result).toMatchObject({
                exam: mockExam,
                userOrganisation: null,
                project: null,
                corporateProject: null,
            });
            expect(result.user).toEqual(
                expect.objectContaining({
                    _id: mockUsager._id,
                    name: mockUsager.name,
                })
            );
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
});
