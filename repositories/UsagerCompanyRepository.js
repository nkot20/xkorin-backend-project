const UsagerCompany = require('../models/Usager_compagny');

class UsagerCompanyRepository {

  async createOrUpdateUsagerCompany(usagerId, companyId, isPromoter) {
    try {
        let usagerCompany = await UsagerCompany.findOne({ usager: usagerId, company: companyId });

        if (!usagerCompany) {
            usagerCompany = new UsagerCompany({
                usager: usagerId,
                company: companyId,
                isPromoter
            });
        } else {
            usagerCompany.isPromoter = isPromoter;
        }

        const savedUsagerCompany = await usagerCompany.save();
        if (!savedUsagerCompany) {
            throw new Error('Failed to save UsagerCompany.');
        }

        return savedUsagerCompany;
    } catch (error) {
        throw new Error(`Error creating or updating UsagerCompany: ${error.message}`);
    }
}


  async getUsagerCompanyByUsagerAndCompany(usagerId, companyId) {
    return UsagerCompany
      .findOne({ usager: usagerId, company: companyId })
      .populate('usager')
      .populate('company')
      .exec();
  }

  async getAllUsagerCompanies() {
    return UsagerCompany
      .find({})
      .populate('usager')
      .populate('company')
      .exec();
  }


  async deleteUsagerCompany(usagerId, companyId) {
    return UsagerCompany.deleteOne({ usager: usagerId, company: companyId });
  }


  async getByUsagerId(usagerId) {
    try {
      return await UsagerCompany.findOne({ usager: usagerId });
    } catch (error) {
      throw error;
    }
  }

  getByUsagerId(usagerId) {
    return UsagerCompany.findOne({ usager: usagerId }).populate('company');
}

}


module.exports = new UsagerCompanyRepository();
