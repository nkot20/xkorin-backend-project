const CustomError = require('../exceptions/CustomError');
const logger = require('../logger');

const errorHandler = (err, req, res, next) => {
    if (err instanceof CustomError) {
        const lang = req.headers['accept-language'] || 'en'; // Language detection
        return res.status(err.status).json({
            success: false,
            error: {
                code: err.code,
                message: err.getMessage(lang),
            },
        });
    }

    // Handle unknown errors
    logger.error(err); // Log for debugging
    res.status(500).json({
        success: false,
        error: {
            code: 'ERR_INTERNAL_SERVER',
            message: 'An internal error occurred.',
        },
    });
};

module.exports = errorHandler;