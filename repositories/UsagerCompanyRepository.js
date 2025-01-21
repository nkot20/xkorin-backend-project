const UsagerCompany = require('../models/Usager_compagny');

class UsagerCompanyRepository {

  async createOrUpdateUsagerCompany(usagerId, companyId, isPromoter) {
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

    return usagerCompany.save();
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
}


module.exports = new UsagerCompanyRepository();
