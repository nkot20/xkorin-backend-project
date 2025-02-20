const CustomError = require('../exceptions/CustomError');
const { ERROR_CATALOG } = require('../utils/errorCatalog');
const logger = require('../logger');

const errorHandler = (err, req, res, next) => {
    const langHeader = req.headers['accept-language'];
    const lang = langHeader ? langHeader.split(',')[0].trim().toLowerCase() : 'en';
    const supportedLanguages = ['en', 'fr'];
    const selectedLang = supportedLanguages.includes(lang) ? lang : 'en';

    if (err instanceof CustomError) {
        const message = err.getMessage(selectedLang);

        return res.status(err.status).json({
            success: false, 
            error: {
                code: err.code,
                message: message,
            }
        });
    }

    logger.error('Unhandled error', { error: err.message });

    const errorDetails = ERROR_CATALOG.SERVER_INTERNAL_ERROR;
    const message = errorDetails.messages[selectedLang] || errorDetails.messages['en'];

    res.status(errorDetails.status).json({
        success: false, 
        error: {
            code: errorDetails.code,
            message: message,
        }
    });
};

module.exports = errorHandler;
