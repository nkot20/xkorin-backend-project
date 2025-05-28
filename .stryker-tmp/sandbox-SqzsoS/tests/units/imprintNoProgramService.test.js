// @ts-nocheck
const ImprintNoProgramService = require('../../services/ImprintNoProgramService');
const imprintNoProgramRepository = require('../../repositories/ImprintNoProgramRepository');
const ImprintNoProgramCreationFailedError = require('../../exceptions/ImprintNoProgramCreationFailedError');
const ImprintNoProgramInvalidDataError = require('../../exceptions/ImprintNoProgramInvalidDataError');

jest.mock('../../repositories/ImprintNoProgramRepository');

describe('ImprintNoProgramService', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('create', () => {
        it('should create a new imprint no program', async () => {
            const payload = { imprintId: '1', programId: '2' };
            const createdImprint = { _id: '3', ...payload };

            imprintNoProgramRepository.create.mockResolvedValue(createdImprint);

            const result = await ImprintNoProgramService.create(payload);

            expect(imprintNoProgramRepository.create).toHaveBeenCalledWith(payload);
            expect(result).toEqual(createdImprint);
        });

        it('should throw ImprintNoProgramInvalidDataError if payload is invalid', async () => {
            await expect(ImprintNoProgramService.create(null)).rejects.toThrow(ImprintNoProgramInvalidDataError);
        });

        it('should throw ImprintNoProgramCreationFailedError if creation fails', async () => {
            const payload = { imprintId: '1', programId: '2' };
            const error = new Error('Creation failed');
            imprintNoProgramRepository.create.mockRejectedValue(error);

            await expect(ImprintNoProgramService.create(payload)).rejects.toThrow(ImprintNoProgramCreationFailedError);
        });
    });

    describe('getById', () => {
        it('should return an imprint no program by ID', async () => {
            const imprintId = '1';
            const imprintNoProgram = { _id: imprintId, imprintId: '1', programId: '2' };

            imprintNoProgramRepository.findById.mockResolvedValue(imprintNoProgram);

            const result = await ImprintNoProgramService.getById(imprintId);

            expect(imprintNoProgramRepository.findById).toHaveBeenCalledWith(imprintId);
            expect(result).toEqual(imprintNoProgram);
        });

        it('should throw ImprintNoProgramInvalidDataError if imprint not found', async () => {
            const imprintId = '1';
            imprintNoProgramRepository.findById.mockResolvedValue(null);

            await expect(ImprintNoProgramService.getById(imprintId)).rejects.toThrow(ImprintNoProgramInvalidDataError);
        });
    });

    describe('getAll', () => {
        it('should return all imprint no programs', async () => {
            const imprintNoPrograms = [{ _id: '1', imprintId: '1', programId: '2' }];

            imprintNoProgramRepository.findAll.mockResolvedValue(imprintNoPrograms);

            const result = await ImprintNoProgramService.getAll();

            expect(imprintNoProgramRepository.findAll).toHaveBeenCalled();
            expect(result).toEqual(imprintNoPrograms);
        });
    });
}); 