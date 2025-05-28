// @ts-nocheck
const ProfileDatabaseError = require('../../exceptions/ProfileDatabaseError');
const { ERROR_CATALOG } = require('../../utils/errorCatalog');
const CustomError = require('../../exceptions/CustomError');

describe('ProfileDatabaseError', () => {
    let error;

    beforeEach(() => {
        error = new ProfileDatabaseError();
        console.log('ProfileDatabaseError instance created.');
    });

    test('should be an instance of CustomError', () => {
        expect(error).toBeInstanceOf(CustomError);
        console.log('ProfileDatabaseError is an instance of CustomError.');
    });

    test('should have correct code', () => {
        expect(error.code).toBe(ERROR_CATALOG.PROFILE_DATABASE_ERROR.code);
        console.log(`ProfileDatabaseError code is ${error.code}.`);
    });

    test('should have correct status', () => {
        expect(error.status).toBe(ERROR_CATALOG.PROFILE_DATABASE_ERROR.status);
        console.log(`ProfileDatabaseError status is ${error.status}.`);
    });

    test('should have correct messages', () => {
        expect(error.messages).toEqual(ERROR_CATALOG.PROFILE_DATABASE_ERROR.messages);
        console.log('ProfileDatabaseError messages are correct.');
    });

    test('should return correct message based on language', () => {
        expect(error.getMessage('en')).toBe(ERROR_CATALOG.PROFILE_DATABASE_ERROR.messages.en);
        expect(error.getMessage('fr')).toBe(ERROR_CATALOG.PROFILE_DATABASE_ERROR.messages.fr);
        // Langue non supportée, retourne anglais
        expect(error.getMessage('es')).toBe(ERROR_CATALOG.PROFILE_DATABASE_ERROR.messages.en);
        console.log('ProfileDatabaseError getMessage works correctly for different languages.');
    });
});
