// const logger = require('../logger');

// const errorHandler = (err, req, res, next) => {
//     // Log l'erreur
//     logger.error(err.message, err);

//     // Détermine le type de réponse basé sur le type d'erreur
//     const statusCode = err.statusCode || 500;
//     const message = err.message || 'Internal Server Error';

//     res.status(statusCode).json({
//         status: 'error',
//         statusCode,
//         message,
//     });
// };

// module.exports = errorHandler;

// middlewares/errorHandler.js
const CustomError = require('../exceptions/CustomError');

const errorHandler = (err, req, res, next) => {
    if (err instanceof CustomError) {
        const lang = req.headers['accept-language'] || 'en'; // Détection de la langue
        return res.status(err.status).json({
            success: false,
            error: {
                code: err.code,
                message: err.getMessage(lang),
            },
        });
    }

    // Gérer les erreurs inconnues
    console.error(err); // Log pour le débogage
    res.status(500).json({
        success: false,
        error: {
            code: 'ERR_INTERNAL_SERVER',
            message: 'An internal error occurred.',
        },
    });
};

module.exports = errorHandler;
