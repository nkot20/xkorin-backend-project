// repositories/SubCategoryRepository.js
const SubCategory = require('../models/SubCategory');
const SubCategoryTranslation = require('../models/SubCategoryTranslation');
const Language = require('../models/Language');
const Profil = require('../models/Profil');
const Category = require('../models/Category');
const logger = require('../logger');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');

class SubCategoryRepository {
    async createSubCategory(subCategoryData) {
        try {
            return await SubCategory.create(subCategoryData);
        } catch (error) {
            logger.error("Error creating subcategory: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async createSubCategoryTranslation(translationData) {
        try {
            return await SubCategoryTranslation.create(translationData);
        } catch (error) {
            logger.error("Error creating subcategory translation: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findLanguageByIsoCode(isoCode) {
        try {
            return await Language.findOne({ isoCode });
        } catch (error) {
            logger.error("Error finding language: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findAllSubCategories() {
        try {
            return await SubCategory.find();
        } catch (error) {
            logger.error("Error finding subcategories: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findSubCategoryTranslations(subCategoryId) {
        try {
            return await SubCategoryTranslation.find({ subcategoryId: subCategoryId });
        } catch (error) {
            logger.error("Error finding subcategory translations: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findSubCategoriesByCategoryId(categoryId) {
        try {
            return await SubCategory.find({ categoryId });
        } catch (error) {
            logger.error("Error finding subcategories by category: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findSubCategoryTranslation(subCategoryId, languageId) {
        try {
            return await SubCategoryTranslation.findOne({ subCategoryId, languageId });
        } catch (error) {
            logger.error("Error finding subcategory translation: ", error);
            throw error;
        }
    }

    async findProfilById(profilId) {
        try {
            return await Profil.findById(profilId);
        } catch (error) {
            logger.error("Error finding profil: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findCategoryById(categoryId) {
        try {
            return await Category.findById(categoryId);
        } catch (error) {
            logger.error("Error finding category: ", error);
            throw new GeneralInternalServerError();
        }
    }

    async findSubCategoriesByProfilId(profilId) {
        try {
            return await SubCategory.find({ profilId });
        } catch (error) {
            logger.error("Error finding subcategories by profil: ", error);
            throw new GeneralInternalServerError();
        }
    }
}

module.exports = new SubCategoryRepository();
