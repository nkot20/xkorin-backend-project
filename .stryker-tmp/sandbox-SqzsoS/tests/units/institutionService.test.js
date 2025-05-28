// @ts-nocheck
const InstitutionService = require('../../services/InstitutionService');
const InstitutionRepository = require('../../repositories/InstitutionRepository');
const ProgramService = require('../../services/ProgramService');
const UserRepository = require('../../repositories/UserRepository');
const InstitutionCreationError = require('../../exceptions/Institution/InstitutionCreationError');
const InstitutionUpdateError = require('../../exceptions/Institution/InstitutionUpdateError');
const InstitutionFetchError = require('../../exceptions/Institution/InstitutionFetchError');
const InstitutionNotFoundError = require('../../exceptions/Institution/InstitutionNotFoundError');

jest.mock('../../repositories/InstitutionRepository');
jest.mock('../../services/ProgramService');
jest.mock('../../repositories/UserRepository');

describe('InstitutionService', () => {
    describe('createInstitution', () => {
        it('should create an institution successfully', async () => {
            const payload = { name: 'Test Institution' };
            const createdInstitution = { id: 1, ...payload };

            InstitutionRepository.create.mockResolvedValue(createdInstitution);

            const result = await InstitutionService.createInstitution(payload);

            expect(result).toEqual(createdInstitution);
            expect(InstitutionRepository.create).toHaveBeenCalledWith(payload);
        });

        it('should throw InstitutionCreationError on repository error', async () => {
            InstitutionRepository.create.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.createInstitution({ name: 'Test' })).rejects.toThrow(InstitutionCreationError);
        });
    });

    describe('updateInstitution', () => {
        it('should update an institution successfully', async () => {
            const id = 1;
            const payload = { name: 'Updated Institution' };
            const updatedInstitution = { id, ...payload };

            InstitutionRepository.update.mockResolvedValue(updatedInstitution);

            const result = await InstitutionService.updateInstitution(id, payload);

            expect(result).toEqual(updatedInstitution);
            expect(InstitutionRepository.update).toHaveBeenCalledWith(id, payload);
        });

        it('should throw InstitutionNotFoundError if institution does not exist', async () => {
            const id = 1;
            const payload = { name: 'Updated Institution' };

            InstitutionRepository.update.mockResolvedValue(null);

            await expect(InstitutionService.updateInstitution(id, payload)).rejects.toThrow(InstitutionNotFoundError);
        });

        it('should throw InstitutionUpdateError on unexpected error', async () => {
            InstitutionRepository.update.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.updateInstitution(1, { name: 'Test' })).rejects.toThrow(InstitutionUpdateError);
        });
    });

    describe('updateAfterFirstInscription', () => {
        it('should update institution, create program, and update user', async () => {
            const userId = 1;
            const institutionId = 1;
            const payload = {
                institution: { name: 'Updated Institution' },
                program: { name: 'Test Program', targetInstitutionId: 2 }
            };

            InstitutionRepository.update.mockResolvedValue({ id: institutionId, name: 'Updated Institution' });
            ProgramService.create.mockResolvedValue({ id: 1, ...payload.program });
            UserRepository.updateUser.mockResolvedValue({ id: userId, alreadyLogin: true });

            const result = await InstitutionService.updateAfterFirstInscription(userId, institutionId, payload);

            expect(result).toEqual({ id: institutionId, name: 'Updated Institution' });
            expect(InstitutionRepository.update).toHaveBeenCalledWith(institutionId, payload.institution);
            expect(ProgramService.create).toHaveBeenCalledWith({
                institutionId,
                name: payload.program.name,
                targetInstitutionId: payload.program.targetInstitutionId
            });
            expect(UserRepository.updateUser).toHaveBeenCalledWith(userId, { alreadyLogin: true });
        });

        it('should throw an error if any step fails', async () => {
            InstitutionRepository.update.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.updateAfterFirstInscription(1, 1, { institution: {}, program: {} })).rejects.toThrow();
        });
    });

    describe('getAllInstitutions', () => {
        it('should return all institutions', async () => {
            const institutions = [{ id: 1, name: 'Institution 1' }, { id: 2, name: 'Institution 2' }];

            InstitutionRepository.findAll.mockResolvedValue(institutions);

            const result = await InstitutionService.getAllInstitutions();

            expect(result).toEqual(institutions);
            expect(InstitutionRepository.findAll).toHaveBeenCalled();
        });

        it('should throw InstitutionFetchError on repository error', async () => {
            InstitutionRepository.findAll.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getAllInstitutions()).rejects.toThrow(InstitutionFetchError);
        });
    });

    describe('getAllInstitutionsByStatuts', () => {
        it('should return institutions by status', async () => {
            const status = 'active';
            const institutions = [{ id: 1, name: 'Institution 1', status }];

            InstitutionRepository.findByStatus.mockResolvedValue(institutions);

            const result = await InstitutionService.getAllInstitutionsByStatuts(status);

            expect(result).toEqual(institutions);
            expect(InstitutionRepository.findByStatus).toHaveBeenCalledWith(status);
        });

        it('should throw InstitutionFetchError on repository error', async () => {
            InstitutionRepository.findByStatus.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getAllInstitutionsByStatuts('active')).rejects.toThrow(InstitutionFetchError);
        });
    });

    describe('getInstitutionByName', () => {
        it('should return institution by name', async () => {
            const name = 'Institution 1';
            const institution = { id: 1, name };

            InstitutionRepository.findByName.mockResolvedValue(institution);

            const result = await InstitutionService.getInstitutionByName(name);

            expect(result).toEqual(institution);
            expect(InstitutionRepository.findByName).toHaveBeenCalledWith(name);
        });

        it('should throw InstitutionNotFoundError if institution does not exist', async () => {
            InstitutionRepository.findByName.mockResolvedValue(null);

            await expect(InstitutionService.getInstitutionByName('Nonexistent')).rejects.toThrow(InstitutionNotFoundError);
        });

        it('should throw InstitutionFetchError on unexpected error', async () => {
            InstitutionRepository.findByName.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getInstitutionByName('Institution 1')).rejects.toThrow(InstitutionFetchError);
        });
    });

    describe('getInstitutionById', () => {
        it('should return institution by id', async () => {
            const id = 1;
            const institution = { id, name: 'Institution 1' };

            InstitutionRepository.findById.mockResolvedValue(institution);

            const result = await InstitutionService.getInstitutionById(id);

            expect(result).toEqual(institution);
            expect(InstitutionRepository.findById).toHaveBeenCalledWith(id);
        });

        it('should throw InstitutionNotFoundError if institution does not exist', async () => {
            InstitutionRepository.findById.mockResolvedValue(null);

            await expect(InstitutionService.getInstitutionById(1)).rejects.toThrow(InstitutionNotFoundError);
        });

        it('should throw InstitutionFetchError on unexpected error', async () => {
            InstitutionRepository.findById.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getInstitutionById(1)).rejects.toThrow(InstitutionFetchError);
        });
    });

    describe('getInstitutionByAdminId', () => {
        it('should return institution by admin id', async () => {
            const id = 1;
            const institution = { id, name: 'Institution 1', adminId: id };

            InstitutionRepository.findByAdminId.mockResolvedValue(institution);

            const result = await InstitutionService.getInstitutionByAdminId(id);

            expect(result).toEqual(institution);
            expect(InstitutionRepository.findByAdminId).toHaveBeenCalledWith(id);
        });

        it('should throw InstitutionNotFoundError if institution does not exist', async () => {
            InstitutionRepository.findByAdminId.mockResolvedValue(null);

            await expect(InstitutionService.getInstitutionByAdminId(1)).rejects.toThrow(InstitutionNotFoundError);
        });

        it('should throw InstitutionFetchError on unexpected error', async () => {
            InstitutionRepository.findByAdminId.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getInstitutionByAdminId(1)).rejects.toThrow(InstitutionFetchError);
        });
    });

    describe('getInstitutionsByType', () => {
        it('should return institutions by type', async () => {
            const type = 'university';
            const institutions = [{ id: 1, name: 'Institution 1', type }];

            InstitutionRepository.findByType.mockResolvedValue(institutions);

            const result = await InstitutionService.getInstitutionsByType(type);

            expect(result).toEqual(institutions);
            expect(InstitutionRepository.findByType).toHaveBeenCalledWith(type);
        });

        it('should throw an error on repository failure', async () => {
            InstitutionRepository.findByType.mockRejectedValue(new Error('Repository Error'));

            await expect(InstitutionService.getInstitutionsByType('university')).rejects.toThrow();
        });
    });
});
