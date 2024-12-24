// services/SubCategoryService.js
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
          console.error("Error creating subcategory with translations: ", error);
          throw error;
        }
      }
      

      async getAllSubCategoriesWithTranslations() {
        try {
          const subCategories = await SubCategoryRepository.findAllSubCategories();
      
          const response = subCategories.map((subCategory) => {
            const doc = subCategory.toObject ? subCategory.toObject() : subCategory;
            const translationsArr = [];
            if (doc.fr) translationsArr.push(doc.fr);
            if (doc.en) translationsArr.push(doc.en);
            const translation = translationsArr.join(' / ');
            return {
              subCategory: doc,
              translation
            };
          });
      
          return response;
        } catch (error) {
          console.error("Error getting all subcategories with translations: ", error);
          throw error;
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
          console.error("Error getting subcategories by language and category:", error);
          throw error;
        }
      }
      
    
}

module.exports = new SubCategoryService();
