// middleware/validateSchema.js
const Joi = require('joi');
const AuthMissingFieldError = require('../exceptions/AuthMissingFieldError');
const AuthInvalidEmailError = require('../exceptions/AuthInvalidEmailError');
// Importez d'autres exceptions si nécessaire

const validationAuthSchema = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            const details = error.details[0];
            const field = details.context.key;
            const type = details.type;

            switch (field) {
                case 'email':
                    if (type === 'any.required') {
                        return next(new AuthMissingFieldError());
                    }
                    if (type === 'string.email') {
                        return next(new AuthInvalidEmailError());
                    }
                    break;
                case 'password':
                    if (type === 'any.required') {
                        return next(new AuthMissingFieldError());
                    }
                    // Ajoutez d'autres validations spécifiques si nécessaire
                    break;
                // Gérez d'autres champs si nécessaire
                default:
                    return next(new ProfileDatabaseError()); // Ou une autre exception appropriée
            }
        }
        next();
    };
};

module.exports = validationAuthSchema;
