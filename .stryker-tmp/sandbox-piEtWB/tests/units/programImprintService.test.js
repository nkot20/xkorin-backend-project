// @ts-nocheck
const ProgramImprintService = require('../../services/ProgramImprintService');
const ProgramImprintRepository = require('../../repositories/ProgramImprintRepository');
const UsagerRepository = require('../../repositories/UsagerRepository');
const UserRepository = require('../../repositories/UserRepository');
const CompanyRepository = require('../../repositories/CompanyRepository');
const ProgramImprintCreationFailedError = require('../../exceptions/ProgramImprintCreationFailedError');
const ProgramImprintInvalidDataError = require('../../exceptions/ProgramImprintInvalidDataError');
const Exam = require('../../models/Exam');
const logger = require('../../logger');
const ProgramImprintCompaniesFetchFailedError = require('../../exceptions/ProgramImprintCompaniesFetchFailedError');
jest.mock('../../repositories/ProgramImprintRepository');
jest.mock('../../models/Exam', () => ({
    find: jest.fn(),
    countDocuments: jest.fn(),
}));
jest.mock('../../repositories/UsagerRepository');
jest.mock('../../repositories/UserRepository');
jest.mock('../../repositories/CompanyRepository');
jest.mock('../../logger');

describe('ProgramImprintService', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new program imprint', async () => {
            const payload = { imprintId: '1', programId: '2' };
            const createdImprint = { _id: '3', ...payload };

            ProgramImprintRepository.create.mockResolvedValue(createdImprint);

            const result = await ProgramImprintService.create(payload);

            expect(ProgramImprintRepository.create).toHaveBeenCalledWith(payload);
            expect(result).toEqual(createdImprint);
        });

        it('should throw ProgramImprintInvalidDataError if payload is invalid', async () => {
            await expect(ProgramImprintService.create(null)).rejects.toThrow(ProgramImprintInvalidDataError);
        });

        it('should throw ProgramImprintCreationFailedError if creation fails', async () => {
            const payload = { imprintId: '1', programId: '2' };
            const error = new Error('Creation failed');
            ProgramImprintRepository.create.mockRejectedValue(error);

            await expect(ProgramImprintService.create(payload)).rejects.toThrow(ProgramImprintCreationFailedError);
        });
    });

    describe('ProgramImprintService.getParticipantsAndCompaniesByProgram', () => {
        const programId = 'someProgramId';
      
        // Common options for pagination
        let options;
      
        beforeEach(() => {
          // Reset mocks before each test
          jest.clearAllMocks();
          options = {
            search: '',
            page: 1,
            limit: 5
          };
        });
      
        it('should return participants with company info and pagination (no search)', async () => {
          // Arrange
          const mockExams = [
            { usagerId: 'usager1' },
            { usagerId: 'usager2' }
          ];
          const mockParticipants = [
            {
              _id: 'usager1',
              user_id: ['user1'],
              company_id: 'company1'
            },
            {
              _id: 'usager2',
              user_id: ['user2'],
              company_id: 'company2'
            }
          ];
          const mockCompanies = [
            { _id: 'company1', name: 'Company A' },
            { _id: 'company2', name: 'Company B' }
          ];
      
          // Mock Exam.find
          Exam.find.mockImplementation(() => ({
            select: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(mockExams),
          }));
      
          // Mock countDocuments
          Exam.countDocuments.mockResolvedValue(10);
      
          // Mock UsagerRepository
          UsagerRepository.getUsagerByIds.mockResolvedValue(mockParticipants);
      
          // Mock CompanyRepository
          CompanyRepository.getCompany
            .mockResolvedValueOnce(mockCompanies[0]) // For participant with company1
            .mockResolvedValueOnce(mockCompanies[1]); // For participant with company2
      
          // Act
          const result = await ProgramImprintService.getParticipantsAndCompaniesByProgram(programId, options);
      
          // Assert
          expect(Exam.find).toHaveBeenCalledWith({ programId });
          expect(UsagerRepository.getUsagerByIds).toHaveBeenCalledWith(['usager1', 'usager2']);
          expect(CompanyRepository.getCompany).toHaveBeenCalledTimes(2);
          expect(result).toHaveProperty('participantsWithCompany');
          expect(result).toHaveProperty('pagination');
      
          const { participantsWithCompany, pagination } = result;
          expect(participantsWithCompany).toHaveLength(2);
          expect(participantsWithCompany[0].participant._id).toBe('usager1');
          expect(participantsWithCompany[0].company).toEqual({ _id: 'company1', name: 'Company A' });
          expect(participantsWithCompany[1].participant._id).toBe('usager2');
          expect(participantsWithCompany[1].company).toEqual({ _id: 'company2', name: 'Company B' });
      
          expect(pagination.totalDocs).toBe(10);
          expect(pagination.page).toBe(1);
          expect(pagination.limit).toBe(5);
        });
      
        it('should filter participants by user name when search is provided', async () => {
          // Arrange
          options.search = 'john'; // Provide a search term
      
          const mockExams = [
            { usagerId: 'usager1' },
            { usagerId: 'usager2' }
          ];
          const mockParticipants = [
            {
              _id: 'usager1',
              user_id: ['user1'],
              company_id: 'company1'
            },
            {
              _id: 'usager2',
              user_id: ['user2'],
              company_id: 'company2'
            }
          ];
          const mockUser1 = { _id: 'user1', name: 'John Doe' };
          const mockUser2 = { _id: 'user2', name: 'Jane Smith' };
      
          // Mock Exam.find
          Exam.find.mockImplementation(() => ({
            select: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockReturnThis(),
            lean: jest.fn().mockResolvedValue(mockExams),
          }));
      
          // Mock countDocuments
          Exam.countDocuments.mockResolvedValue(2);
      
          // Mock UsagerRepository
          UsagerRepository.getUsagerByIds.mockResolvedValue(mockParticipants);
      
          // Mock UserRepository
          UserRepository.getUserById
            .mockResolvedValueOnce(mockUser1)
            .mockResolvedValueOnce(mockUser2);
      
          // Mock CompanyRepository
          CompanyRepository.getCompany.mockResolvedValue({ _id: 'company1', name: 'Company One' });
      
          // Act
          const result = await ProgramImprintService.getParticipantsAndCompaniesByProgram(programId, options);
      
          // Assert
          expect(Exam.find).toHaveBeenCalledWith({ programId });
          expect(UserRepository.getUserById).toHaveBeenCalledWith('user1');
          expect(UserRepository.getUserById).toHaveBeenCalledWith('user2');
      
          // Because search = 'john', only user1 with name 'John Doe' matches.
          const { participantsWithCompany } = result;
          expect(participantsWithCompany).toHaveLength(1);
          expect(participantsWithCompany[0].participant._id).toBe('usager1');
        });        
      
        it('should throw ProgramImprintCompaniesFetchFailedError on any unexpected error', async () => {
          // Arrange
          // Simulate an error from the Exam model
          Exam.find.mockImplementation(() => {
            throw new Error('Database connection error');
          });
      
          // Act & Assert
          await expect(
            ProgramImprintService.getParticipantsAndCompaniesByProgram(programId, options)
          ).rejects.toThrow(ProgramImprintCompaniesFetchFailedError);
      
          // Ensure the logger is called
          expect(logger.error).toHaveBeenCalled();
        });
      });

    describe('getImprintsForProgram', () => {
        it('should return imprints for a given program ID', async () => {
            const programId = 'program1';
            const mockImprints = [{ _id: 'imprint1', programId }, { _id: 'imprint2', programId }];

            ProgramImprintRepository.findImprintsByProgramId.mockResolvedValue(mockImprints);

            const result = await ProgramImprintService.getImprintsForProgram(programId);

            expect(ProgramImprintRepository.findImprintsByProgramId).toHaveBeenCalledWith(programId);
            expect(result).toEqual(mockImprints);
        });

        it('should throw ProgramImprintInvalidDataError if fetching fails', async () => {
            const programId = 'program1';
            const error = new Error('Fetching failed');
            ProgramImprintRepository.findImprintsByProgramId.mockRejectedValue(error);

            await expect(ProgramImprintService.getImprintsForProgram(programId)).rejects.toThrow(ProgramImprintInvalidDataError);
            expect(logger.error).toHaveBeenCalledWith('Error fetching imprint For Program', error);
        });
    });
});