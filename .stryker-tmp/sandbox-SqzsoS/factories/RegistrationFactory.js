// @ts-nocheck
const CompanyRegistrationStrategy = require('../strategies/CompanyRegistrationStrategy');
const InstitutionRegistrationStrategy = require('../strategies/InstitutionRegistrationStrategy');
const CustomError = require('../exceptions/CustomError');

class RegistrationFactory {
    static getRegistrationStrategy(type) {
        switch (type) {
            case 'company':
                return new CompanyRegistrationStrategy();
            case 'institution':
                return new InstitutionRegistrationStrategy();
            default:
                throw new CustomError('Invalid registration type', 400);
        }
    }
}

module.exports = RegistrationFactory;