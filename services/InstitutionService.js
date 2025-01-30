const InstitutionRepository = require('../repositories/InstitutionRepository');
const ProgramService = require('../services/ProgramService');
const UserRepository = require('../repositories/UserRepository');
const InstitutionCreationError = require('../exceptions/Institution/InstitutionCreationError');
const InstitutionFetchError = require('../exceptions/Institution/InstitutionFetchError');
const InstitutionNotFoundError = require('../exceptions/Institution/InstitutionNotFoundError');
const InstitutionUpdateError = require('../exceptions/Institution/InstitutionUpdateError');
class InstitutionService {
    async createInstitution(payload) {
        try {
            return await InstitutionRepository.create(payload);
        } catch (error) {
            throw new InstitutionCreationError();
        }
    }

    async updateInstitution(id, payload) {
        try {
            const updated = await InstitutionRepository.update(id, payload);
            if (!updated) {
                throw new InstitutionNotFoundError(); 
            }
            return updated;
        } catch (error) {
            if (error instanceof InstitutionNotFoundError) {
                throw error;
            }
            throw new InstitutionUpdateError();
        }
    }

    async updateAfterFirstInscription(userId, institutionId, payload) {
        try {
            const updatedInstitution = await this.updateInstitution(institutionId, payload.institution);

            await ProgramService.create({
                institutionId,
                name: payload.program.name,
                targetInstitutionId: payload.program.targetInstitutionId
            });

            await UserRepository.updateUser(userId, { alreadyLogin: true });

            return updatedInstitution;
        } catch (error) {
            throw error;
        }
    }

    async getAllInstitutions() {
        try {
            return await InstitutionRepository.findAll();
        } catch (error) {
            throw new InstitutionFetchError();
        }
    }


    async getAllInstitutionsByStatuts(status) {
        try {
            return await InstitutionRepository.findByStatus(status);
        } catch (error) {
            throw new InstitutionFetchError();
        }
    }

    async getInstitutionByName(name) {
        try {
            const institution = await InstitutionRepository.findByName(name);
            if (!institution) {
                throw new InstitutionNotFoundError();
            }
            return institution;
        } catch (error) {
            if (error instanceof InstitutionNotFoundError) {
                throw error;
            }
            throw new InstitutionFetchError();
        }
    }

    async getInstitutionById(id) {
        try {
            const institution = await InstitutionRepository.findById(id);
            if (!institution) {
                throw new InstitutionNotFoundError();
            }
            return institution;
        } catch (error) {
            if (error instanceof InstitutionNotFoundError) {
                throw error;
            }
            throw new InstitutionFetchError();
        }
    }

    async getInstitutionByAdminId(id) {
        try {
            const institution = await InstitutionRepository.findByAdminId(id);
            if (!institution) {
                throw new InstitutionNotFoundError();
            }
            return institution;
        } catch (error) {
            if (error instanceof InstitutionNotFoundError) {
                throw error;
            }
            throw new InstitutionFetchError();
        }
    }
    async getInstitutionsByType(type) {
        try {
            return await InstitutionRepository.findByType(type);
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new InstitutionService();
