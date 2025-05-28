// @ts-nocheck
const CompanyRegistrationStrategy = require('./CompanyRegistrationStrategy');
const InstitutionRegistrationStrategy = require('./InstitutionRegistrationStrategy');

class RegistrationFactory {
  static getRegistrationStrategy(type) {
    switch (type) {
      case 'company':
        return new CompanyRegistrationStrategy();
      case 'institution':
        return new InstitutionRegistrationStrategy();
      default:
        throw new Error('Invalid registration type');
    }
  }
}

module.exports = RegistrationFactory;
