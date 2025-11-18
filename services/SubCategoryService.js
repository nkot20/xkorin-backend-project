const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const SubcategoryCreationFailedError = require("../exceptions/SubcategoryCreationFailedError");
const SubcategoryNotFoundError = require("../exceptions/SubcategoryNotFoundError");
const logger = require("../logger");
const SubCategoryRepository = require("../repositories/SubCategoryRepository");

class SubCategoryService {
  async createSubCategoryWithTranslations(payload, translations) {
    try {
      const englishCategory = translations.find(
        (translation) => translation.isoCode === "en"
      );
      if (!englishCategory) {
        throw new Error("English translation is required");
      }

      const subCategory = await SubCategoryRepository.createSubCategory({
        label: englishCategory.label,
        categoryId: payload.categoryId,
      });

      await Promise.all(
        translations.map(async (subCategoryTranslation) => {
          const language = await SubCategoryRepository.findLanguageByIsoCode(
            subCategoryTranslation.isoCode
          );
          if (language) {
            await SubCategoryRepository.createSubCategoryTranslation({
              label: subCategoryTranslation.label,
              languageId: language._id,
              subcategoryId: subCategory._id,
            });
          }
        })
      );

      return subCategory;
    } catch (error) {
      logger.error("Error creating subcategory with translations: ", error);
      if (error.message === "English translation is required") {
        throw error; // Keep the validation error message
      }
      throw new SubcategoryCreationFailedError(); // Use specific error
    }
  }

  async getAllSubCategoriesWithTranslations(lang = 'en') {
    try {
      const subCategories = await SubCategoryRepository.findAllSubCategories();
      const response = [];

      for (const subCategory of subCategories) {
        // Récupérer la traduction selon la langue demandée
        // Utiliser les champs fr/en du modèle SubCategory
        const translationText = lang === 'fr' ? subCategory.fr : subCategory.en;

        // Récupérer la catégorie pour déterminer le rôle
        let role = [];
        if (subCategory.categoryId) {
          const category = await SubCategoryRepository.findCategoryById(subCategory.categoryId);
          if (category) {
            if (category.type === 'company') {
              role = [3, 4];
            } else if (category.type === 'institution') {
              role = [5];
            }
          }
        }

        // Préparer l'objet subcategory avec profilId et role
        const subcategoryObj = subCategory.toObject ? subCategory.toObject() : subCategory;
        const subcategoryWithExtras = {
          ...subcategoryObj,
          profilId: subCategory.profilId,
          role: role
        };

        response.push({
          subcategory: subcategoryWithExtras,
          translation: translationText
        });
      }

      return response;
    } catch (error) {
      logger.error(
        "Error getting all subcategories with translations: ",
        error
      );
      throw new GeneralInternalServerError();
    }
  }

  async getAllSubCategoriesByLanguage(isoCode) {
    try {
      const subCategories = await SubCategoryRepository.findAllSubCategories();

      const response = subCategories.map((subCategory) => {
        const doc = subCategory.toObject ? subCategory.toObject() : subCategory;

        const { fr, en, ...rest } = doc;

        return isoCode === "fr"
          ? { ...rest, label: fr }
          : { ...rest, label: en };
      });

      return response;
    } catch (error) {
      logger.error("Error getting all subcategories by language: ", error);
      throw new GeneralInternalServerError();
    }
  }

  async getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory) {
    try {
      // Find the language by ISO code
      const language = await SubCategoryRepository.findLanguageByIsoCode(isoCode);
      if (!language) {
        throw new Error(`Language with ISO code '${isoCode}' not found`);
      }

      // Find subcategories by category ID
      const subCategories =
        await SubCategoryRepository.findSubCategoriesByCategoryId(idCategory);

      if (!subCategories || subCategories.length === 0) {
        throw new SubcategoryNotFoundError();
      }

      // Map through subcategories and find their translations
      const results = await Promise.all(
        subCategories.map(async (subCategory) => {
          // Try to find translation for this subcategory and language
          const translation = await SubCategoryRepository.findSubCategoryTranslation(
            subCategory._id,
            language._id
          );

          // Récupérer le profil si profilId existe
          let profil = null;
          if (subCategory.profilId) {
            profil = await SubCategoryRepository.findProfilById(subCategory.profilId);
          }

          return {
            _id: subCategory._id,
            label: translation ? translation.label : subCategory.label,
            profil: profil,
            profilId: subCategory.profilId
          };
        })
      );

      return results;
    } catch (error) {
      logger.error(
        "Error getting subcategories by language and category:",
        error
      );
      if (error instanceof SubcategoryNotFoundError) {
        throw error;
      }
      throw error; // Propagate original error for database errors
    }
  }
}

module.exports = new SubCategoryService();
