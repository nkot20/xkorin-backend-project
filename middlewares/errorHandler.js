const CustomError = require('../exceptions/CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');
const logger = require('../logger');

const errorHandler = (err, req, res, next) => {
    if (err instanceof CustomError) {
        // Lire le header 'Accept-Language'
        const langHeader = req.headers['accept-language'];
        // Extraire la première langue préférée
        const lang = langHeader ? langHeader.split(',')[0].trim().toLowerCase() : 'en';
        // Définir les langues supportées
        const supportedLanguages = ['en', 'fr'];
        // Choisir la langue si supportée, sinon par défaut 'en'
        const selectedLang = supportedLanguages.includes(lang) ? lang : 'en';
        // Récupérer le message dans la langue sélectionnée
        const message = err.getMessage(selectedLang);

        return res.status(err.status).json({
            error: {
                code: err.code,
                message: message,
            }
        });
    }

    // Pour les erreurs non gérées, utilisez SERVER_INTERNAL_ERROR
    logger.error('Unhandled error', { error: err.message });
    const langHeader = req.headers['accept-language'];
    const lang = langHeader ? langHeader.split(',')[0].trim().toLowerCase() : 'en';
    const supportedLanguages = ['en', 'fr'];
    const selectedLang = supportedLanguages.includes(lang) ? lang : 'en';
    const errorDetails = ERROR_CATALOG.SERVER_INTERNAL_ERROR;
    const message = errorDetails.messages[selectedLang] || errorDetails.messages['en'];

    res.status(errorDetails.status).json({
        error: {
            code: errorDetails.code,
            message: message,
        }
    });
};

module.exports = errorHandler;
