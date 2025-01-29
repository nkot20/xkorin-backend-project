const ProgramService = require('../../services/ProgramService');
const programRepository = require('../../repositories/ProgramRepository');
const institutionService = require('../../services/InstitutionService');
const programImprintService = require('../../services/ProgramImprintService');
const Program = require('../../models/Program');
const Institution = require('../../models/Institution');
const { ObjectId } = require('mongodb');

jest.mock('../../repositories/ProgramRepository');
jest.mock('../../services/InstitutionService');
jest.mock('../../services/ProgramImprintService');
jest.mock('../../models/Program');
jest.mock('../../models/Institution');

describe('ProgramService', () => {
    describe('ProgramService - create', () => {
        const mockInstitution = { _id: '6675cc8228464981b4cbc539' };
        
        beforeEach(() => {
            // Simule que l'institution existe
            institutionService.getInstitutionById.mockResolvedValue(mockInstitution);
        });
    
        afterEach(() => {
            jest.clearAllMocks(); // Nettoie les mocks après chaque test
        });
    
        it('✅ Devrait créer un programme avec succès', async () => {
            const payload = { 
                name: 'Program A', 
                institutionId: mockInstitution._id, 
                imprintIds: ['123', '456'], 
                targetInstitutionId: 'Nothing' 
            };
            
            const mockProgram = { _id: 'program1', ...payload };
            
            institutionService.getInstitutionByName.mockResolvedValue(mockInstitution);
            programRepository.findOneByName.mockResolvedValue(null);
            programRepository.save.mockResolvedValue(mockProgram);
            programImprintService.create.mockResolvedValue();
    
            const result = await ProgramService.create(payload);
    
            expect(result).toEqual(mockProgram);
            expect(institutionService.getInstitutionById).toHaveBeenCalledWith(payload.institutionId);
            expect(institutionService.getInstitutionByName).toHaveBeenCalledWith(expect.any(String));
            expect(programRepository.findOneByName).toHaveBeenCalledWith(payload.name);
            expect(programRepository.save).toHaveBeenCalledWith({ ...payload, targetInstitutionId: mockInstitution._id });
            expect(programImprintService.create).toHaveBeenCalledTimes(payload.imprintIds.length);
        });
    
        it('❌ Devrait échouer si le programme existe déjà', async () => {
            const payload = { 
                name: 'Program A', 
                institutionId: mockInstitution._id, 
                imprintIds: [] 
            };
    
            programRepository.findOneByName.mockResolvedValue({});
    
            await expect(ProgramService.create(payload)).rejects.toThrow('Program already exists');
        });
    
        it('❌ Devrait échouer si l’institution n’existe pas', async () => {
            const payload = { name: 'Program A', institutionId: 'invalid_id', imprintIds: [] };
    
            institutionService.getInstitutionById.mockResolvedValue(null);
    
            await expect(ProgramService.create(payload)).rejects.toThrow('Institution not found');
            expect(institutionService.getInstitutionById).toHaveBeenCalledWith(payload.institutionId);
            expect(programRepository.findOneByName).not.toHaveBeenCalled();
        });
    
    });
    
    describe('update', () => {
        it('should update a program', async () => {
            const id = 'program1';
            const payload = { name: 'Updated Program' };

            programRepository.updateOne.mockResolvedValue({ _id: id, ...payload });

            const result = await ProgramService.update(id, payload);

            expect(programRepository.updateOne).toHaveBeenCalledWith(id, payload);
            expect(result).toEqual({ _id: id, ...payload });
        });
    });

    describe('getAll', () => {
        it('should retrieve all programs', async () => {
            const mockPrograms = [{ _id: 'program1' }, { _id: 'program2' }];
            programRepository.find.mockResolvedValue(mockPrograms);

            const result = await ProgramService.getAll();

            expect(programRepository.find).toHaveBeenCalled();
            expect(result).toEqual(mockPrograms);
        });
    });

    describe('getByName', () => {
        it('should retrieve a program by name', async () => {
            const name = 'Program A';
            const mockProgram = { _id: 'program1', name };
            programRepository.findOneByName.mockResolvedValue(mockProgram);

            const result = await ProgramService.getByName(name);

            expect(programRepository.findOneByName).toHaveBeenCalledWith(name);
            expect(result).toEqual(mockProgram);
        });
    });

    describe('listProgramsByInstitutionWithoutPagination', () => {
        it('should retrieve programs by institution without pagination', async () => {
            const institutionId = 'institution1';
            const mockPrograms = [{ _id: 'program1' }, { _id: 'program2' }];
            programRepository.findByInstitutionWithoutPagination.mockResolvedValue(mockPrograms);

            const result = await ProgramService.listProgramsByInstitutionWithoutPagination(institutionId);

            expect(programRepository.findByInstitutionWithoutPagination).toHaveBeenCalledWith(institutionId);
            expect(result).toEqual(mockPrograms);
        });
    });

    const { ObjectId } = require('mongodb');

describe('listProgramsByInstitution', () => {
    it('should retrieve programs by institution with pagination', async () => {
        const institutionId = new ObjectId('64f9993ebfb5c0001a00000a'); // Simulé comme un ObjectId valide
        const options = { page: 1, limit: 10, search: '', sortBy: 'name', sortDirection: 1 };

        const mockPrograms = [
            {
                _id: new ObjectId('64f9993ebfb5c0001a00000b'),
                targetInstitutionId: new ObjectId('64f9993ebfb5c0001a00000c'),
                _doc: { name: 'Program A' },
            },
        ];
        const mockInstitution = [
            { _id: new ObjectId('64f9993ebfb5c0001a00000c'), name: 'Institution B' },
        ];

        // Mock Program.find with chainable methods
        Program.find.mockReturnValue({
            select: jest.fn().mockReturnThis(),
            sort: jest.fn().mockReturnThis(),
            skip: jest.fn().mockReturnThis(),
            limit: jest.fn().mockResolvedValue(mockPrograms),
        });

        // Mock Institution.find with .select()
        Institution.find.mockReturnValue({
            select: jest.fn().mockResolvedValue(mockInstitution),
        });

        // Mock Program.countDocuments
        Program.countDocuments.mockResolvedValue(1);

        const result = await ProgramService.listProgramsByInstitution(institutionId.toHexString(), options);

        expect(Program.find).toHaveBeenCalled();
        expect(Institution.find).toHaveBeenCalledWith({ _id: { $in: [mockPrograms[0].targetInstitutionId] } });
        expect(result).toHaveProperty('programs');
        expect(result).toHaveProperty('pagination');
        expect(result.programs[0].targetInstitution).toEqual({
            _id: mockInstitution[0]._id,
            name: mockInstitution[0].name,
        });
    });
});

    

    describe('archivedProgram', () => {
        it('should archive a program', async () => {
            const id = 'program1';

            programRepository.archiveProgram.mockResolvedValue({ _id: id, archived: true });

            const result = await ProgramService.archivedProgram(id);

            expect(programRepository.archiveProgram).toHaveBeenCalledWith(id);
            expect(result).toEqual({ _id: id, archived: true });
        });
    });
});
