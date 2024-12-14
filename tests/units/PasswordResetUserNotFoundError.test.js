// tests/exceptions/PasswordResetUserNotFoundError.test.js

const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
const CustomError = require('../../exceptions/CustomError');

describe('PasswordResetUserNotFoundError', () => {
    let error;

    beforeEach(() => {
        error = new PasswordResetUserNotFoundError();
        console.log('PasswordResetUserNotFoundError instance created.');
    });

    test('should be an instance of CustomError', () => {
        expect(error).toBeInstanceOf(CustomError);
        console.log('PasswordResetUserNotFoundError is an instance of CustomError.');
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.code);
        console.log(`PasswordResetUserNotFoundError code is ${error.code}.`);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.status);
        console.log(`PasswordResetUserNotFoundError status is ${error.status}.`);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.messages);
        console.log('PasswordResetUserNotFoundError messages are correct.');
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.messages.fr);
        // Langue non supportée, retourne anglais
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.PASSWORD_RESET_USER_NOT_FOUND.messages.en);
        console.log('PasswordResetUserNotFoundError getMessage works correctly for different languages.');
    });
});
