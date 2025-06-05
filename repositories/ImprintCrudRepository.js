const Imprint = require("../models/Imprint");
const logger = require("../logger");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const imprintInstitutionRepository = require("../repositories/ImprintInstitutionRepository");

class ImprintCrudRepository {
  /**
   * Create a new imprint
   * @param {Object} data - The imprint data
   * @returns {Promise<Object>} The created imprint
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
      logger.error("Error creating imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get all imprints
   * @returns {Promise<Array>} List of imprints
   */
  async findAll() {
    try {
      return await Imprint.find().sort({ createdAt: -1 });
    } catch (error) {
      logger.error("Error retrieving imprints:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Get an imprint by its ID
   * @param {string} id - The ID of the imprint
   * @returns {Promise<Object>} The found imprint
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
      logger.error("Error retrieving imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Update an imprint
   * @param {string} id - The ID of the imprint
   * @param {Object} data - The new data
   * @returns {Promise<Object>} The updated imprint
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
      logger.error("Error updating imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Delete an imprint
   * @param {string} id - The ID of the imprint
   * @returns {Promise<Object>} The deleted imprint
   */
  async delete(id) {
    try {
      const imprint = await Imprint.findByIdAndDelete(id);
      if (!imprint) {
        throw new ImprintNotFoundError();
      }

      // delete relations with institutions if they exist
      await imprintInstitutionRepository.deleteByImprintId(id);

      return imprint;
    } catch (error) {
      if (error instanceof ImprintNotFoundError) {
        throw error;
      }
      logger.error("Error deleting imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Check if an imprint exists
   * @param {string} id - The ID of the imprint
   * @returns {Promise<boolean>} True if the imprint exists
   */
  async exists(id) {
    try {
      const count = await Imprint.countDocuments({ _id: id });
      return count > 0;
    } catch (error) {
      logger.error("Error checking if imprint exists:", error);
      return false;
    }
  }

  /**
   * Get imprints with pagination
   * @param {number} page - The page number
   * @param {number} limit - The number of elements per page
   * @returns {Promise<Object>} Paginated result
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
      logger.error("Error retrieving paginated imprints:", error);
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new ImprintCrudRepository();
