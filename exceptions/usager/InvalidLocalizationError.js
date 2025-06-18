const CustomError = require('../CustomError');

class InvalidLocalizationError extends CustomError {
  constructor(details = null) {
    super();
    this.code = 'INVALID_LOCALIZATION';
    this.status = 400;
    this.details = details;
  }

  getMessage(lang = 'en') {
    const messages = {
      en: this.details 
        ? `Invalid localization data: ${this.details}` 
        : 'Invalid localization coordinates. Please provide valid longitude (-180 to 180) and latitude (-90 to 90) values.',
      fr: this.details 
        ? `Données de localisation invalides: ${this.details}` 
        : 'Coordonnées de localisation invalides. Veuillez fournir des valeurs de longitude (-180 à 180) et de latitude (-90 à 90) valides.'
    };
    return messages[lang] || messages.en;
  }
}

module.exports = InvalidLocalizationError;