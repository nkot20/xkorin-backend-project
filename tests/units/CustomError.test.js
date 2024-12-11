const express = require('express');
const request = require('supertest');
const errorHandler = require('../../middlewares/errorHandler'); // Mettez à jour le chemin
const AuthMissingFieldError = require('../../exceptions/AuthMissingFieldError');

describe('errorHandler Middleware', () => {
    let app;

    beforeEach(() => {
        app = express();

        // Route fictive qui lance AuthMissingFieldError
        app.get('/test-auth-error', (req, res, next) => {
            next(new AuthMissingFieldError());
        });

        // Route fictive qui lance une erreur générique
        app.get('/test-generic-error', (req, res, next) => {
            next(new Error('Something went wrong'));
        });

        // Utilisation du middleware errorHandler
        app.use(errorHandler);
    });

    test('should handle AuthMissingFieldError correctly in English', async () => {
        const response = await request(app)
            .get('/test-auth-error')
            .set('Accept-Language', 'en');

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'AUTH_MISSING_FIELD',
                message: "The 'email' field is required.",
            },
        });
    });

    test('should handle AuthMissingFieldError correctly in French', async () => {
        const response = await request(app)
            .get('/test-auth-error')
            .set('Accept-Language', 'fr');

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'AUTH_MISSING_FIELD',
                message: "Le champ 'email' est obligatoire.",
            },
        });
    });

    test('should default to English if language not supported', async () => {
        const response = await request(app)
            .get('/test-auth-error')
            .set('Accept-Language', 'es'); // Langue non supportée

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'AUTH_MISSING_FIELD',
                message: "The 'email' field is required.",
            },
        });
    });

    test('should handle generic errors correctly', async () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

        const response = await request(app)
            .get('/test-generic-error');

        expect(response.status).toBe(500);
        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'ERR_INTERNAL_SERVER',
                message: 'An internal error occurred.',
            },
        });

        expect(consoleSpy).toHaveBeenCalledWith(expect.any(Error));

        consoleSpy.mockRestore();
    });
});
