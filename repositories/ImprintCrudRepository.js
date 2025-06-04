const Imprint = require("../models/Imprint");
const logger = require("../logger");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const imprintInstitutionRepository = require("../repositories/ImprintInstitutionRepository");

class ImprintCrudRepository {
  /**
   * Créer un nouvel imprint
   * @param {Object} data - Les données de l'imprint
   * @returns {Promise<Object>} L'imprint créé
   */
  async create(data) {
    try {
      const imprint = await Imprint.create(data);

      if (data.isAddedForAnInstitution) {
        const imprintInstitution = {
          imprintId: imprint._id,
          institutionId: data.institutionId,
          status: "Able",
          isAddedForAnInstitution: true,
        };
        await imprintInstitutionRepository.create(imprintInstitution);
      }

      return imprint;
    } catch (error) {
      logger.error("Erreur lors de la création de l'imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Récupérer tous les imprints
   * @returns {Promise<Array>} Liste des imprints
   */
  async findAll() {
    try {
      return await Imprint.find().sort({ createdAt: -1 });
    } catch (error) {
      logger.error("Erreur lors de la récupération des imprints:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Récupérer un imprint par son ID
   * @param {string} id - L'ID de l'imprint
   * @returns {Promise<Object>} L'imprint trouvé
   */
  async findById(id) {
    try {
      const imprint = await Imprint.findById(id);
      if (!imprint) {
        throw new ImprintNotFoundError();
      }
      return imprint;
    } catch (error) {
      if (error instanceof ImprintNotFoundError) {
        throw error;
      }
      logger.error("Erreur lors de la récupération de l'imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Mettre à jour un imprint
   * @param {string} id - L'ID de l'imprint
   * @param {Object} data - Les nouvelles données
   * @returns {Promise<Object>} L'imprint mis à jour
   */
  async update(id, data) {
    try {
      const imprint = await Imprint.findByIdAndUpdate(
        id,
        { ...data, updatedAt: new Date() },
        { new: true, runValidators: true }
      );

      if (!imprint) {
        throw new ImprintNotFoundError();
      }

      return imprint;
    } catch (error) {
      if (error instanceof ImprintNotFoundError) {
        throw error;
      }
      logger.error("Erreur lors de la mise à jour de l'imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Supprimer un imprint
   * @param {string} id - L'ID de l'imprint
   * @returns {Promise<Object>} L'imprint supprimé
   */
  async delete(id) {
    try {
      const imprint = await Imprint.findByIdAndDelete(id);
      if (!imprint) {
        throw new ImprintNotFoundError();
      }

      // Supprimer également les relations avec les institutions si elles existent
      await imprintInstitutionRepository.deleteByImprintId(id);

      return imprint;
    } catch (error) {
      if (error instanceof ImprintNotFoundError) {
        throw error;
      }
      logger.error("Erreur lors de la suppression de l'imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Vérifier si un imprint existe
   * @param {string} id - L'ID de l'imprint
   * @returns {Promise<boolean>} True si l'imprint existe
   */
  async exists(id) {
    try {
      const count = await Imprint.countDocuments({ _id: id });
      return count > 0;
    } catch (error) {
      logger.error(
        "Erreur lors de la vérification de l'existence de l'imprint:",
        error
      );
      return false;
    }
  }

  /**
   * Récupérer les imprints avec pagination
   * @param {number} page - Numéro de page
   * @param {number} limit - Nombre d'éléments par page
   * @returns {Promise<Object>} Résultat paginé
   */
  async findWithPagination(page = 1, limit = 10) {
    try {
      const skip = (page - 1) * limit;
      const [imprints, total] = await Promise.all([
        Imprint.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
        Imprint.countDocuments(),
      ]);

      return {
        imprints,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: limit,
        },
      };
    } catch (error) {
      logger.error(
        "Erreur lors de la récupération paginée des imprints:",
        error
      );
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ImprintCrudRepository();
