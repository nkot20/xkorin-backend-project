// @ts-nocheck
const Profil = require('../../models/Profil');
const ProfilTranslation = require('../../models/ProfilTranslation');
const Language = require('../../models/Language');
const profilService = require('../../services/ProfilService');
const GeneralInternalServerError = require('../../exceptions/GeneralInternalServerError');
const ServerInternalError = require('../../exceptions/ServerInternalError');

jest.mock('../../models/Profil');
jest.mock('../../models/ProfilTranslation');
jest.mock('../../models/Language');

describe('ProfilService', () => {
    afterEach(() => {
        jest.clearAllMocks(); 
    });

    describe('create', () => {
        it('should create a new profil with translations', async () => {
            const translations = [
                { isoCode: 'en', label: 'English Label' },
                { isoCode: 'fr', label: 'French Label' }
            ];
            const newProfil = { _id: '1', label: 'English Label' };

            Profil.create.mockResolvedValue(newProfil);
            Language.findOne.mockResolvedValue({ _id: '123' });
            ProfilTranslation.create.mockResolvedValue();

            const result = await profilService.createProfilWithTranslations(translations);

            expect(Profil.create).toHaveBeenCalledWith({ label: 'English Label' });
            expect(ProfilTranslation.create).toHaveBeenCalledTimes(2);
            expect(result).toEqual(newProfil);
        });

        it('should throw a GeneralInternalServerError if creation fails', async () => {
            const error = new Error('Creation failed');
            Profil.create.mockRejectedValue(error);

            await expect(
                profilService.createProfilWithTranslations([{ isoCode: 'en', label: 'Label' }])
            ).rejects.toThrow(ServerInternalError);

            try {
                await profilService.createProfilWithTranslations([{ isoCode: 'en', label: 'Label' }]);
            } catch (err) {
                expect(err).toBeInstanceOf(ServerInternalError);
                expect(err.code).toBe('INTERNAL_SERVER_ERROR');
                expect(err.status).toBe(500);
                expect(err.messages.en).toBe('An internal server error occurred.');
            }
        });
    });

    describe('getAll', () => {
        it('should return all profils with translations', async () => {
            const profils = [{ _id: '1', label: 'Profil 1' }];
            const translations = [{ label: 'Translation 1', profilId: '1' }];
            const expectedResponse = [{ profil: profils[0], translation: 'Translation 1' }];

            Profil.find.mockResolvedValue(profils);
            ProfilTranslation.find.mockResolvedValue(translations);

            const result = await profilService.getAllProfilsWithTranslations();

            expect(Profil.find).toHaveBeenCalled();
            expect(ProfilTranslation.find).toHaveBeenCalled();
            expect(result).toEqual(expectedResponse);
        });

        it('should throw a GeneralInternalServerError if fetching fails', async () => {
            const error = new Error('Fetching failed');
            Profil.find.mockRejectedValue(error);

            await expect(profilService.getAllProfilsWithTranslations())
                .rejects.toThrow(ServerInternalError);

            try {
                await profilService.getAllProfilsWithTranslations();
            } catch (err) {
                expect(err).toBeInstanceOf(ServerInternalError);
                expect(err.code).toBe('INTERNAL_SERVER_ERROR');
                expect(err.status).toBe(500);
                expect(err.messages.en).toBe('An internal server error occurred.');
            }
        });
    });

    describe('getAllByLanguage', () => {
        it('should return all profils with labels in the specified language', async () => {
            const isoCode = 'en';
            const language = { _id: '123' };
            const profils = [{ _id: '1' }];
            const profilTranslations = [{ label: 'English Label', languageId: '123' }];

            Language.findOne.mockResolvedValue(language);
            Profil.find.mockResolvedValue(profils);
            ProfilTranslation.findOne.mockResolvedValue(profilTranslations[0]);

            const result = await profilService.getAllProfilsByLanguage(isoCode);

            expect(Language.findOne).toHaveBeenCalledWith({ isoCode });
            expect(Profil.find).toHaveBeenCalled();
            expect(ProfilTranslation.findOne).toHaveBeenCalled();
            expect(result).toEqual([{ _id: '1', label: 'English Label' }]);
        });

        it('should throw a GeneralInternalServerError if fetching fails', async () => {
            const error = new Error('Fetching failed');
            Language.findOne.mockRejectedValue(error);

            await expect(profilService.getAllProfilsByLanguage('en'))
                .rejects.toThrow(ServerInternalError);

            try {
                await profilService.getAllProfilsByLanguage('en');
            } catch (err) {
                expect(err).toBeInstanceOf(ServerInternalError);
                expect(err.code).toBe('INTERNAL_SERVER_ERROR');
                expect(err.status).toBe(500);
                expect(err.messages.en).toBe('An internal server error occurred.');
            }
        });
    });

    describe('getProfilById', () => {
        it('should return a profil by ID', async () => {
            const profilId = '1';
            const profil = { _id: profilId, label: 'Profil 1' };

            Profil.findById.mockResolvedValue(profil);

            const result = await profilService.getProfilById(profilId);

            expect(Profil.findById).toHaveBeenCalledWith(profilId);
            expect(result).toEqual(profil);
        });

        it('should throw a GeneralInternalServerError if fetching fails', async () => {
            const error = new Error('Fetching failed');
            Profil.findById.mockRejectedValue(error);

            await expect(profilService.getProfilById('1'))
                .rejects.toThrow(ServerInternalError);

            try {
                await profilService.getProfilById('1');
            } catch (err) {
                expect(err).toBeInstanceOf(ServerInternalError);
                expect(err.code).toBe('INTERNAL_SERVER_ERROR');
                expect(err.status).toBe(500);
                expect(err.messages.en).toBe('An internal server error occurred.');
            }
        });
    });
});
