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
      const institution = await InstitutionRepository.findByIdWithManager(id);
      if (!institution) {
        throw new InstitutionNotFoundError();
      }
      return institution;
    } catch (error) {
      if (error instanceof CustomError) throw error;
      throw new InstitutionFetchError();
    }
  }

  /**
   * PATCH institution, puis renvoie l'institution MAJ + manager
   */
  async updateInstitutionById(id, payload) {
  try {
    const updated = await InstitutionRepository.updateById(id, payload);
    if (!updated) {
      throw new InstitutionNotFoundError();
    }
    return await InstitutionRepository.findByIdWithManager(id);
  } catch (error) {
    if (error instanceof CustomError) throw error;

    if (error?.name === 'ValidationError') {
      const details = Object.values(error.errors || {}).map(e => e.message).join('; ');
      // lève une erreur métier dédiée si tu l'as, sinon garde InstitutionUpdateError
      throw new InstitutionUpdateError(details || error.message);
    }

    // Log utile avant de renvoyer l'erreur générique
    console.error('[InstitutionService.updateInstitutionById]', error.name, error.message);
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
