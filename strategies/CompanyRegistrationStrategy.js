const companyRepository = require("../repositories/CompanyRepository");
const CompanyAlreadyExistsError = require("../exceptions/Company/CompanyAlreadyExistsError");

class CompanyRegistrationStrategy {
  async register(datas, usagerId) {
    // Check if a company with this name already exists
    const existingCompany = await companyRepository.getCompanyByName(
      datas.company
    );
    if (existingCompany) {
      throw new CompanyAlreadyExistsError();
    }

    // Create the company
    const company = await companyRepository.createCompany({
      name: datas.company,
      adminId: usagerId,
      agreements: datas.agreements,
    });

    // Note: Email is sent by AuthService.sendValidationEmail() after this

    return company;
  }
}

module.exports = CompanyRegistrationStrategy;
