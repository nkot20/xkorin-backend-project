const InstitutionRepository = require("../repositories/InstitutionRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const UserRepository = require("../repositories/UserRepository");
const InstitutionCreationError = require("../exceptions/Institution/InstitutionCreationError");
const InstitutionFetchError = require("../exceptions/Institution/InstitutionFetchError");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const InstitutionUpdateError = require("../exceptions/Institution/InstitutionUpdateError");
const { ProgramStatus } = require("../utils/enum");
const CustomError = require("../exceptions/CustomError");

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
      const updatedInstitution = await this.updateInstitution(
        institutionId,
        payload.institution
      );

      const programData = {
        institutionId,
        name: payload.program.name,
        targetInstitutionId: payload.program.targetInstitutionId,
        status: ProgramStatus.OPEN,
      };

      await ProgramRepository.save(programData);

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
      if (error instanceof CustomError) throw error;
      throw new InstitutionFetchError();
    }
  }

  async updateInstitutionById(id, updates) {
    try {
      const doc = await InstitutionRepository.updateById(id, updates);
      if (!doc) throw new InstitutionNotFoundError();
      return doc;
    } catch (error) {
      if (error instanceof CustomError || error?.isCustomError) throw error;
      // Erreurs de validation Mongoose → 400 logique
      if (error?.name === 'ValidationError' || error?.name === 'CastError') {
        throw new InstitutionUpdateError(error.message);
      }
      throw new InstitutionUpdateError(); // générique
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
