// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const SubcategoryCreationFailedError = require("../exceptions/SubcategoryCreationFailedError");
const SubcategoryNotFoundError = require("../exceptions/SubcategoryNotFoundError");
const logger = require("../logger");
const SubCategoryRepository = require("../repositories/SubCategoryRepository");
class SubCategoryService {
  async createSubCategoryWithTranslations(payload, translations) {
    if (stryMutAct_9fa48("10599")) {
      {}
    } else {
      stryCov_9fa48("10599");
      try {
        if (stryMutAct_9fa48("10600")) {
          {}
        } else {
          stryCov_9fa48("10600");
          const englishCategory = translations.find(stryMutAct_9fa48("10601") ? () => undefined : (stryCov_9fa48("10601"), translation => stryMutAct_9fa48("10604") ? translation.isoCode !== "en" : stryMutAct_9fa48("10603") ? false : stryMutAct_9fa48("10602") ? true : (stryCov_9fa48("10602", "10603", "10604"), translation.isoCode === "en")));
          if (stryMutAct_9fa48("10608") ? false : stryMutAct_9fa48("10607") ? true : stryMutAct_9fa48("10606") ? englishCategory : (stryCov_9fa48("10606", "10607", "10608"), !englishCategory)) {
            if (stryMutAct_9fa48("10609")) {
              {}
            } else {
              stryCov_9fa48("10609");
              throw new Error("English translation is required");
            }
          }
          const subCategory = await SubCategoryRepository.createSubCategory(stryMutAct_9fa48("10611") ? {} : (stryCov_9fa48("10611"), {
            label: englishCategory.label,
            categoryId: payload.categoryId
          }));
          await Promise.all(translations.map(async subCategoryTranslation => {
            if (stryMutAct_9fa48("10612")) {
              {}
            } else {
              stryCov_9fa48("10612");
              const language = await SubCategoryRepository.findLanguageByIsoCode(subCategoryTranslation.isoCode);
              if (stryMutAct_9fa48("10614") ? false : stryMutAct_9fa48("10613") ? true : (stryCov_9fa48("10613", "10614"), language)) {
                if (stryMutAct_9fa48("10615")) {
                  {}
                } else {
                  stryCov_9fa48("10615");
                  await SubCategoryRepository.createSubCategoryTranslation(stryMutAct_9fa48("10616") ? {} : (stryCov_9fa48("10616"), {
                    label: subCategoryTranslation.label,
                    languageId: language._id,
                    subcategoryId: subCategory._id
                  }));
                }
              }
            }
          }));
          return subCategory;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10617")) {
          {}
        } else {
          stryCov_9fa48("10617");
          logger.error("Error creating subcategory with translations: ", error);
          if (stryMutAct_9fa48("10621") ? error.message !== "English translation is required" : stryMutAct_9fa48("10620") ? false : stryMutAct_9fa48("10619") ? true : (stryCov_9fa48("10619", "10620", "10621"), error.message === "English translation is required")) {
            if (stryMutAct_9fa48("10623")) {
              {}
            } else {
              stryCov_9fa48("10623");
              throw error; // Keep the validation error message
            }
          }
          throw new SubcategoryCreationFailedError(); // Use specific error
        }
      }
    }
  }
  async getAllSubCategoriesWithTranslations() {
    if (stryMutAct_9fa48("10624")) {
      {}
    } else {
      stryCov_9fa48("10624");
      try {
        if (stryMutAct_9fa48("10625")) {
          {}
        } else {
          stryCov_9fa48("10625");
          const subCategories = await SubCategoryRepository.findAllSubCategories();
          const response = stryMutAct_9fa48("10626") ? ["Stryker was here"] : (stryCov_9fa48("10626"), []);
          for (const subCategory of subCategories) {
            if (stryMutAct_9fa48("10627")) {
              {}
            } else {
              stryCov_9fa48("10627");
              const translations = await SubCategoryRepository.findSubCategoryTranslations(subCategory._id);
              const translationText = translations.map(stryMutAct_9fa48("10628") ? () => undefined : (stryCov_9fa48("10628"), t => t.label)).join(" / ");
              response.push(stryMutAct_9fa48("10630") ? {} : (stryCov_9fa48("10630"), {
                subCategory,
                translation: translationText
              }));
            }
          }
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10631")) {
          {}
        } else {
          stryCov_9fa48("10631");
          logger.error("Error getting all subcategories with translations: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAllSubCategoriesByLanguage(isoCode) {
    if (stryMutAct_9fa48("10633")) {
      {}
    } else {
      stryCov_9fa48("10633");
      try {
        if (stryMutAct_9fa48("10634")) {
          {}
        } else {
          stryCov_9fa48("10634");
          const subCategories = await SubCategoryRepository.findAllSubCategories();
          const response = subCategories.map(subCategory => {
            if (stryMutAct_9fa48("10635")) {
              {}
            } else {
              stryCov_9fa48("10635");
              const doc = subCategory.toObject ? subCategory.toObject() : subCategory;
              const {
                fr,
                en,
                ...rest
              } = doc;
              return (stryMutAct_9fa48("10638") ? isoCode !== "fr" : stryMutAct_9fa48("10637") ? false : stryMutAct_9fa48("10636") ? true : (stryCov_9fa48("10636", "10637", "10638"), isoCode === "fr")) ? stryMutAct_9fa48("10640") ? {} : (stryCov_9fa48("10640"), {
                ...rest,
                label: fr
              }) : stryMutAct_9fa48("10641") ? {} : (stryCov_9fa48("10641"), {
                ...rest,
                label: en
              });
            }
          });
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10642")) {
          {}
        } else {
          stryCov_9fa48("10642");
          logger.error("Error getting all subcategories by language: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAllSubCategoriesByLanguageAndCategory(isoCode, idCategory) {
    if (stryMutAct_9fa48("10644")) {
      {}
    } else {
      stryCov_9fa48("10644");
      try {
        if (stryMutAct_9fa48("10645")) {
          {}
        } else {
          stryCov_9fa48("10645");
          const language = await SubCategoryRepository.findLanguageByIsoCode(isoCode);
          const subCategories = await SubCategoryRepository.findSubCategoriesByCategoryId(idCategory);
          if (stryMutAct_9fa48("10648") ? !subCategories && subCategories.length === 0 : stryMutAct_9fa48("10647") ? false : stryMutAct_9fa48("10646") ? true : (stryCov_9fa48("10646", "10647", "10648"), (stryMutAct_9fa48("10649") ? subCategories : (stryCov_9fa48("10649"), !subCategories)) || (stryMutAct_9fa48("10651") ? subCategories.length !== 0 : stryMutAct_9fa48("10650") ? false : (stryCov_9fa48("10650", "10651"), subCategories.length === 0)))) {
            if (stryMutAct_9fa48("10652")) {
              {}
            } else {
              stryCov_9fa48("10652");
              throw new SubcategoryNotFoundError();
            }
          }
          const results = stryMutAct_9fa48("10653") ? ["Stryker was here"] : (stryCov_9fa48("10653"), []);
          for (const subCategory of subCategories) {
            if (stryMutAct_9fa48("10654")) {
              {}
            } else {
              stryCov_9fa48("10654");
              const translation = await SubCategoryRepository.findSubCategoryTranslation(subCategory._id, language._id);
              results.push(stryMutAct_9fa48("10655") ? {} : (stryCov_9fa48("10655"), {
                _id: subCategory._id,
                label: translation ? translation.label : subCategory.label
              }));
            }
          }
          return results;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10656")) {
          {}
        } else {
          stryCov_9fa48("10656");
          logger.error("Error getting subcategories by language and category:", error);
          if (stryMutAct_9fa48("10659") ? false : stryMutAct_9fa48("10658") ? true : (stryCov_9fa48("10658", "10659"), error instanceof SubcategoryNotFoundError)) {
            if (stryMutAct_9fa48("10660")) {
              {}
            } else {
              stryCov_9fa48("10660");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
}
module.exports = new SubCategoryService();