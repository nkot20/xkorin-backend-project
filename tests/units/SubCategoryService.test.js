const SubCategoryService = require('../../services/SubCategoryService');
const SubCategoryRepository = require('../../repositories/SubCategoryRepository');

jest.mock('../../repositories/SubCategoryRepository');

describe('SubCategoryService', () => {

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe('createSubCategoryWithTranslations', () => {
        it('should create subcategory with translations successfully', async () => {
            const payload = { categoryId: 'category123' };
            const translations = [
                { isoCode: 'en', label: 'English Label' },
                { isoCode: 'fr', label: 'French Label' }
            ];

            const mockSubCategory = { _id: 'subCategory123', label: 'English Label' };

            SubCategoryRepository.createSubCategory.mockResolvedValue(mockSubCategory);
            SubCategoryRepository.findLanguageByIsoCode.mockResolvedValue({ _id: 'language123' });
            SubCategoryRepository.createSubCategoryTranslation.mockResolvedValue({});

            const result = await SubCategoryService.createSubCategoryWithTranslations(payload, translations);

            expect(SubCategoryRepository.createSubCategory).toHaveBeenCalledWith({
                label: 'English Label',
                categoryId: 'category123'
            });
            expect(SubCategoryRepository.createSubCategoryTranslation).toHaveBeenCalledTimes(2);  // For 'en' and 'fr'
            expect(result).toEqual(mockSubCategory);
        });

        it('should throw error if English translation is not provided', async () => {
            const payload = { categoryId: 'category123' };
            const translations = [{ isoCode: 'fr', label: 'French Label' }];

            await expect(SubCategoryService.createSubCategoryWithTranslations(payload, translations))
                .rejects
                .toThrow('English translation is required');
        });

        it('should throw error if an error occurs while creating subcategory', async () => {
            const payload = { categoryId: 'category123' };
            const translations = [
                { isoCode: 'en', label: 'English Label' }
            ];

            SubCategoryRepository.createSubCategory.mockRejectedValue(new Error('Database error'));

            await expect(SubCategoryService.createSubCategoryWithTranslations(payload, translations))
                .rejects
                .toThrow('Database error');
        });
    });

    describe('getAllSubCategoriesWithTranslations', () => {
        it('should return all subcategories with translations in English', async () => {
            const subCategories = [{
                _id: 'subCategory123',
                fr: 'Label Français',
                en: 'English Label',
                categoryId: 'category123',
                profilId: 'profil123',
                toObject: function() {
                    const { toObject, ...rest } = this;
                    return rest;
                }
            }];
            const mockCategory = { _id: 'category123', type: 'company' };

            SubCategoryRepository.findAllSubCategories.mockResolvedValue(subCategories);
            SubCategoryRepository.findCategoryById.mockResolvedValue(mockCategory);

            const result = await SubCategoryService.getAllSubCategoriesWithTranslations('en');

            expect(SubCategoryRepository.findAllSubCategories).toHaveBeenCalled();
            expect(SubCategoryRepository.findCategoryById).toHaveBeenCalledWith('category123');
            expect(result).toEqual([
                {
                    subcategory: {
                        _id: 'subCategory123',
                        fr: 'Label Français',
                        en: 'English Label',
                        categoryId: 'category123',
                        profilId: 'profil123',
                        role: [3, 4]
                    },
                    translation: 'English Label'
                }
            ]);
        });

        it('should return all subcategories with translations in French', async () => {
            const subCategories = [{
                _id: 'subCategory123',
                fr: 'Label Français',
                en: 'English Label',
                categoryId: 'category123',
                profilId: 'profil123',
                toObject: function() {
                    const { toObject, ...rest } = this;
                    return rest;
                }
            }];
            const mockCategory = { _id: 'category123', type: 'institution' };

            SubCategoryRepository.findAllSubCategories.mockResolvedValue(subCategories);
            SubCategoryRepository.findCategoryById.mockResolvedValue(mockCategory);

            const result = await SubCategoryService.getAllSubCategoriesWithTranslations('fr');

            expect(SubCategoryRepository.findAllSubCategories).toHaveBeenCalled();
            expect(SubCategoryRepository.findCategoryById).toHaveBeenCalledWith('category123');
            expect(result).toEqual([
                {
                    subcategory: {
                        _id: 'subCategory123',
                        fr: 'Label Français',
                        en: 'English Label',
                        categoryId: 'category123',
                        profilId: 'profil123',
                        role: [5]
                    },
                    translation: 'Label Français'
                }
            ]);
        });

        it('should throw error if an error occurs while retrieving subcategories', async () => {
            SubCategoryRepository.findAllSubCategories.mockRejectedValue(new Error('Database error'));

            await expect(SubCategoryService.getAllSubCategoriesWithTranslations('en'))
                .rejects
                .toThrow('Database error');
        });
    });

    describe('getAllSubCategoriesByLanguageAndCategory', () => {
        it('should return subcategories by language and category', async () => {
            const isoCode = 'en';
            const idCategory = 'category123';
            const language = { _id: 'language123', isoCode: 'en' };
            const subCategories = [{
                _id: 'subCategory123',
                label: 'Default Label',
                profilId: 'profil123'
            }];
            const translation = { label: 'Translated Label' };
            const mockProfil = { _id: 'profil123', fr: 'Profil FR', en: 'Profile EN' };

            SubCategoryRepository.findLanguageByIsoCode.mockResolvedValue(language);
            SubCategoryRepository.findSubCategoriesByCategoryId.mockResolvedValue(subCategories);
            SubCategoryRepository.findSubCategoryTranslation.mockResolvedValue(translation);
            SubCategoryRepository.findProfilById.mockResolvedValue(mockProfil);

            const result = await SubCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);

            expect(SubCategoryRepository.findLanguageByIsoCode).toHaveBeenCalledWith('en');
            expect(SubCategoryRepository.findSubCategoriesByCategoryId).toHaveBeenCalledWith(idCategory);
            expect(SubCategoryRepository.findSubCategoryTranslation).toHaveBeenCalledWith('subCategory123', 'language123');
            expect(SubCategoryRepository.findProfilById).toHaveBeenCalledWith('profil123');
            expect(result).toEqual([{
                _id: 'subCategory123',
                label: 'Translated Label',
                profil: mockProfil,
                profilId: 'profil123'
            }]);
        });

        it('should return default label if no translation is found', async () => {
            const isoCode = 'en';
            const idCategory = 'category123';
            const language = { _id: 'language123', isoCode: 'en' };
            const subCategories = [{
                _id: 'subCategory123',
                label: 'Default Label',
                profilId: 'profil123'
            }];
            const mockProfil = { _id: 'profil123', fr: 'Profil FR', en: 'Profile EN' };

            SubCategoryRepository.findLanguageByIsoCode.mockResolvedValue(language);
            SubCategoryRepository.findSubCategoriesByCategoryId.mockResolvedValue(subCategories);
            SubCategoryRepository.findSubCategoryTranslation.mockResolvedValue(null);
            SubCategoryRepository.findProfilById.mockResolvedValue(mockProfil);

            const result = await SubCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);

            expect(result).toEqual([{
                _id: 'subCategory123',
                label: 'Default Label',
                profil: mockProfil,
                profilId: 'profil123'
            }]);
        });

        it('should return null profil if no profilId exists', async () => {
            const isoCode = 'en';
            const idCategory = 'category123';
            const language = { _id: 'language123', isoCode: 'en' };
            const subCategories = [{
                _id: 'subCategory123',
                label: 'Default Label',
                profilId: null
            }];
            const translation = { label: 'Translated Label' };

            SubCategoryRepository.findLanguageByIsoCode.mockResolvedValue(language);
            SubCategoryRepository.findSubCategoriesByCategoryId.mockResolvedValue(subCategories);
            SubCategoryRepository.findSubCategoryTranslation.mockResolvedValue(translation);

            const result = await SubCategoryService.getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory);

            expect(SubCategoryRepository.findProfilById).not.toHaveBeenCalled();
            expect(result).toEqual([{
                _id: 'subCategory123',
                label: 'Translated Label',
                profil: null,
                profilId: null
            }]);
        });

        it('should throw error if an error occurs while retrieving subcategories by language and category', async () => {
            SubCategoryRepository.findLanguageByIsoCode.mockRejectedValue(new Error('Database error'));

            await expect(SubCategoryService.getAllSubCategoriesByLanguageAndCategory('en', 'category123'))
                .rejects
                .toThrow('Database error');
        });
    });
});
