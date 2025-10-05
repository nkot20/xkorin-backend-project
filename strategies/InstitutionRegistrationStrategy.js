const institutionService = require("../services/InstitutionService");
const { InstitutionStatus } = require("../utils/enum");
const InstitutionRepository = require("../repositories/InstitutionRepository");
const InstitutionAlreadyExistsError = require("../exceptions/Institution/InstitutionAlreadyExistsError");

class InstitutionRegistrationStrategy {
  async register(datas, userId) {
    // Check if an institution with this name already exists
    const existingInstitution = await InstitutionRepository.findByName(
      datas.company
    );
    if (existingInstitution) {
      throw new InstitutionAlreadyExistsError();
    }

    const institution = await institutionService.createInstitution({
      name: datas.company,
      status: InstitutionStatus.ACTIVE,
      agreements: datas.agreements,
      subcategory_id: datas.subcategory,
    });

    // Note: Email is sent by AuthService.sendValidationEmail() after this

    return institution;
  }
}

module.exports = InstitutionRegistrationStrategy;
