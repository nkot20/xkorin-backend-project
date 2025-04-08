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

  async getAllSubCategoriesWithTranslations() {
    try {
      const subCategories = await SubCategoryRepository.findAllSubCategories();
      const response = [];

      for (const subCategory of subCategories) {
        const translations =
          await SubCategoryRepository.findSubCategoryTranslations(
            subCategory._id
          );
        const translationText = translations.map((t) => t.label).join(" / ");
        response.push({ subCategory, translation: translationText });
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
      const language = await SubCategoryRepository.findLanguageByIsoCode(
        isoCode
      );
      const subCategories =
        await SubCategoryRepository.findSubCategoriesByCategoryId(idCategory);

      if (!subCategories || subCategories.length === 0) {
        throw new SubcategoryNotFoundError();
      }

      const results = [];

      for (const subCategory of subCategories) {
        const translation =
          await SubCategoryRepository.findSubCategoryTranslation(
            subCategory._id,
            language._id
          );
        results.push({
          _id: subCategory._id,
          label: translation ? translation.label : subCategory.label,
        });
      }

      return results;
    } catch (error) {
      logger.error(
        "Error getting subcategories by language and category:",
        error
      );
      if (error instanceof SubcategoryNotFoundError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
}

module.exports = new SubCategoryService();
