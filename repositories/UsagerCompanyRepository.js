const { logger } = require("express-winston");
const UsagerCompany = require("../models/Usager_compagny");

class UsagerCompanyRepository {
  async createOrUpdateUsagerCompany(usagerId, companyId, isPromoter) {
    try {
      let usagerCompany = await UsagerCompany.findOne({
        usager: usagerId,
        company: companyId,
      });

      if (!usagerCompany) {
        usagerCompany = new UsagerCompany({
          usager: usagerId,
          company: companyId,
          isPromoter,
        });
      } else {
        usagerCompany.isPromoter = isPromoter;
      }

      const savedUsagerCompany = await usagerCompany.save();
      if (!savedUsagerCompany) {
        logger.error("Failed to save UsagerCompany.");
        throw new UsagerCompanyCreationFailedError();
      }

      return savedUsagerCompany;
    } catch (error) {
      logger.error(`Error in createOrUpdateUsagerCompany: ${error}`);
      throw new UsagerCompanyCreationFailedError();
    }
  }

  /**
   * Get a UsagerCompany by usagerId and companyId
   * @param {String} usagerId
   * @param {String} companyId
   * @param {String}
   */
  async getUsagerCompanyByUsagerAndCompany(usagerId, companyId) {
    try {
      const usagerCompany = await UsagerCompany.findOne({
        usager: usagerId,
        company: companyId,
      })
        .populate("usager")
        .populate("company")
        .exec();

      if (!usagerCompany) {
        throw new UsagerCompanyNotFoundError();
      }

      return usagerCompany;
    } catch (error) {
      logger.error(`Error in getUsagerCompanyByUsagerAndCompany: ${error}`);
      if (error instanceof UsagerCompanyNotFoundError) {
        throw error;
      }
      throw new UsagerCompanyFetchFailedError();
    }
  }

  /**
   * Get all UsagerCompanies
   * @param {String}
   */
  async getAllUsagerCompanies() {
    try {
      return await UsagerCompany.find({})
        .populate("usager")
        .populate("company")
        .exec();
    } catch (error) {
      logger.error(`Error in getAllUsagerCompanies: ${error}`);
      throw new UsagerCompanyFetchFailedError();
    }
  }

  /**
   * Delete a UsagerCompany by usagerId and companyId
   * @param {String} usagerId
   * @param {String} companyId
   * @param {String}
   */
  async deleteUsagerCompany(usagerId, companyId) {
    try {
      const result = await UsagerCompany.deleteOne({
        usager: usagerId,
        company: companyId,
      });
      if (result.deletedCount === 0) {
        // Means no document was deleted, so not found
        throw new UsagerCompanyNotFoundError();
      }
      return result;
    } catch (error) {
      logger.error(`Error in deleteUsagerCompany: ${error}`);
      if (error instanceof UsagerCompanyNotFoundError) {
        // The record was not found, so we rethrow the 404
        throw error;
      }
      throw new UsagerCompanyDeleteFailedError();
    }
  }

  /**
   * Get a single UsagerCompany by usagerId (any company)
   * @param {String} usagerId
   * @param {String}
   */
  async getByUsagerId(usagerId) {
    try {
      const record = await UsagerCompany.findOne({ usager: usagerId });
      return record; // can be null if not found
    } catch (error) {
      logger.error(`Error in getByUsagerId: ${error}`);
      throw new UsagerCompanyFetchFailedError();
    }
  }

  /**
   * Find a promoter by usagerId
   * @param {String} usagerId
   * @param {String}
   */
  async findPromoterByUsagerId(usagerId) {
    try {
      return await UsagerCompany.findOne({
        usager: usagerId,
        isPromoter: true,
      });
    } catch (error) {
      logger.error(`Error in findPromoterByUsagerId: ${error}`);
      throw new UsagerCompanyFetchFailedError();
    }
  }

  async getCompanyByUserId(userId) {
    try {
      return await UsagerCompany.findOne({ user_id: userId }).populate(
        "company"
      );
    } catch (error) {
      logger.error(`Error in findPromoterByUsagerId: ${error}`);
      throw new UsagerCompanyFetchFailedError();
    }
  }

  async findByUsagerId(usagerId) {
    return UsagerCompany.find({ usager: usagerId }).populate("company");
  }
}

module.exports = new UsagerCompanyRepository();
