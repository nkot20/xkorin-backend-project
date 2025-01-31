const imprintNoProgramRepository = require('../repositories/ImprintNoProgramRepository');
const ImprintNoProgramCreationFailedError = require('../exceptions/ImprintNoProgramCreationFailedError');
const ImprintNoProgramInvalidDataError = require('../exceptions/ImprintNoProgramInvalidDataError');

class ImprintNoProgramService {
    async create(payload) {
        try {
            if (!payload || typeof payload !== 'object') {
                throw new ImprintNoProgramInvalidDataError();
            }

            return await imprintNoProgramRepository.create(payload);
        } catch (error) {
            if (error instanceof ImprintNoProgramInvalidDataError) {
                throw error; // Re-throw known errors
            }
            throw new ImprintNoProgramCreationFailedError(); 
        }
    }

    async getById(id) {
        try {
            const imprintNoProgram = await imprintNoProgramRepository.findById(id);
            if (!imprintNoProgram) {
                throw new ImprintNoProgramInvalidDataError(); 
            }
            return imprintNoProgram;
        } catch (error) {
            throw error;
        }
    }

    async getAll() {
        try {
            return await imprintNoProgramRepository.findAll();
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new ImprintNoProgramService(); 