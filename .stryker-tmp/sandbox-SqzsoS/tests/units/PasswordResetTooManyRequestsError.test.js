// @ts-nocheck
const PasswordResetTooManyRequestsError = require('../../exceptions/PasswordResetTooManyRequestsError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
const CustomError = require('../../exceptions/CustomError');

describe('PasswordResetTooManyRequestsError', () => {
    let error;

    beforeEach(() => {
        error = new PasswordResetTooManyRequestsError();
        console.log('PasswordResetTooManyRequestsError instance created.');
    });

    test('should be an instance of CustomError', () => {
        expect(error).toBeInstanceOf(CustomError);
        console.log('PasswordResetTooManyRequestsError is an instance of CustomError.');
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.code);
        console.log(`PasswordResetTooManyRequestsError code is ${error.code}.`);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.status);
        console.log(`PasswordResetTooManyRequestsError status is ${error.status}.`);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.messages);
        console.log('PasswordResetTooManyRequestsError messages are correct.');
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.messages.fr);
       
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.PASSWORD_RESET_TOO_MANY_REQUESTS.messages.en);
        console.log('PasswordResetTooManyRequestsError getMessage works correctly for different languages.');
    });
});
