const express = require('express');
const request = require('supertest');
const errorHandler = require('../../middlewares/errorHandler'); // Update the path
const AuthMissingFieldError = require('../../exceptions/AuthMissingFieldError');

describe('errorHandler Middleware', () => {
    let app;

    beforeEach(() => {
        app = express();

        // Mock route that throws AuthMissingFieldError
        app.get('/test-auth-error', (req, res, next) => {
            next(new AuthMissingFieldError());
        });

        // Mock route that throws a generic error
        app.get('/test-generic-error', (req, res, next) => {
            next(new Error('Something went wrong'));
        });

        // Applying the errorHandler middleware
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
            .set('Accept-Language', 'es'); // Unsupported language

        expect(response.status).toBe(400);
        expect(response.body).toEqual({
            success: false,
            error: {
                code: 'AUTH_MISSING_FIELD',
                message: "The 'email' field is required.",
            },
        });
    });

    /*test('should handle generic errors correctly', async () => {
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
    });*/
});
