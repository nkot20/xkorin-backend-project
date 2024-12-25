const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const logger = require('../logger');
const SubCategoryRepository = require('../repositories/SubCategoryRepository');

class SubCategoryService {
    async createSubCategoryWithTranslations(payload, translations) {
        try {
          const englishCategory = translations.find(translation => translation.isoCode === 'en');
          if (!englishCategory) {
            throw new Error('English translation is required');
          }
      
          const subCategory = await SubCategoryRepository.createSubCategory({
            label: englishCategory.label,
            categoryId: payload.categoryId
          });
      
          await Promise.all(translations.map(async (subCategoryTranslation) => {
            const language = await SubCategoryRepository.findLanguageByIsoCode(subCategoryTranslation.isoCode);
            if (language) {
              await SubCategoryRepository.createSubCategoryTranslation({
                label: subCategoryTranslation.label,
                languageId: language._id,
                subcategoryId: subCategory._id
              });
            }
          }));
      
          return subCategory;
        } catch (error) {
          logger.error("Error creating subcategory with translations: ", error);
          throw new GeneralInternalServerError();
        }
      }
      

      async getAllSubCategoriesWithTranslations(isoCode) {
        try {
          const subCategories = await SubCategoryRepository.findAllSubCategories();
      
          const response = subCategories.map((subCategory) => {
            const doc = subCategory.toObject ? subCategory.toObject() : subCategory;
      
            const label = doc[isoCode] || doc.en; // Fallback to 'en' if the specified language is not available
      
            // Return the subCategory with the dynamic label
            return {
              ...doc,
              label,
            };
          });
      
          return response;
        } catch (error) {
          logger.error("Error getting all subcategories by language: ", error);
          throw new GeneralInternalServerError();
        }
      }
      

      async getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory) {
        try {
          const subCategories = await SubCategoryRepository.findSubCategoriesByCategoryId(idCategory);
      
          const response = subCategories.map((subCategory) => {
            const doc = subCategory.toObject ? subCategory.toObject() : subCategory;
      
            const { fr, en, ...rest } = doc;
      
            return isoCode === 'fr'
              ? { ...rest, label: fr }
              : { ...rest, label: en };
          });
      
          return response;
        } catch (error) {
          logger.error("Error getting subcategories by language and category:", error);
          throw new GeneralInternalServerError();
        }
      }
      
    
}

module.exports = new SubCategoryService();
