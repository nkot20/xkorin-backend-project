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
require("dotenv").config();
const CategoryRepository = require("../repositories/CategoryRepository");
const CategoryTranslationRepository = require("../repositories/CategoryTranslationRepository");
const LanguageRepository = require("../repositories/LanguageRepository");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const logger = require("../logger");
class CategoryService {
  async createCategoryWithTranslations(payload, translations) {
    if (stryMutAct_9fa48("5977")) {
      {}
    } else {
      stryCov_9fa48("5977");
      try {
        if (stryMutAct_9fa48("5978")) {
          {}
        } else {
          stryCov_9fa48("5978");
          const englishCategory = translations.find(stryMutAct_9fa48("5979") ? () => undefined : (stryCov_9fa48("5979"), translation => stryMutAct_9fa48("5982") ? translation.isoCode !== "en" : stryMutAct_9fa48("5981") ? false : stryMutAct_9fa48("5980") ? true : (stryCov_9fa48("5980", "5981", "5982"), translation.isoCode === "en")));
          if (stryMutAct_9fa48("5986") ? false : stryMutAct_9fa48("5985") ? true : stryMutAct_9fa48("5984") ? englishCategory : (stryCov_9fa48("5984", "5985", "5986"), !englishCategory)) {
            if (stryMutAct_9fa48("5987")) {
              {}
            } else {
              stryCov_9fa48("5987");
              throw new Error("English translation is required");
            }
          }
          const category = await CategoryRepository.createCategory(stryMutAct_9fa48("5989") ? {} : (stryCov_9fa48("5989"), {
            label: englishCategory.label,
            type: payload.type
          }));
          await Promise.all(translations.map(async categoryTranslation => {
            if (stryMutAct_9fa48("5990")) {
              {}
            } else {
              stryCov_9fa48("5990");
              const language = await LanguageRepository.findLanguageByIsoCode(categoryTranslation.isoCode);
              if (stryMutAct_9fa48("5992") ? false : stryMutAct_9fa48("5991") ? true : (stryCov_9fa48("5991", "5992"), language)) {
                if (stryMutAct_9fa48("5993")) {
                  {}
                } else {
                  stryCov_9fa48("5993");
                  const categoryTranslationRepository = await CategoryTranslationRepository.createCategoryTranslation(stryMutAct_9fa48("5994") ? {} : (stryCov_9fa48("5994"), {
                    label: categoryTranslation.label,
                    languageId: language._id,
                    categoryId: category._id
                  }));
                }
              }
            }
          }));
          return category;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5995")) {
          {}
        } else {
          stryCov_9fa48("5995");
          logger.error("Error creating category: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAllCategory() {
    if (stryMutAct_9fa48("5997")) {
      {}
    } else {
      stryCov_9fa48("5997");
      try {
        if (stryMutAct_9fa48("5998")) {
          {}
        } else {
          stryCov_9fa48("5998");
          return await CategoryRepository.findAllCategories();
        }
      } catch (error) {
        if (stryMutAct_9fa48("5999")) {
          {}
        } else {
          stryCov_9fa48("5999");
          logger.error("Error creating category: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAllCategoriesWithTranslations() {
    if (stryMutAct_9fa48("6001")) {
      {}
    } else {
      stryCov_9fa48("6001");
      try {
        if (stryMutAct_9fa48("6002")) {
          {}
        } else {
          stryCov_9fa48("6002");
          const categories = await CategoryRepository.findAllCategories();
          const response = stryMutAct_9fa48("6003") ? ["Stryker was here"] : (stryCov_9fa48("6003"), []);
          await Promise.all(categories.map(async category => {
            if (stryMutAct_9fa48("6004")) {
              {}
            } else {
              stryCov_9fa48("6004");
              const categoryTranslations = await CategoryTranslationRepository.findCategoryTranslationsByCategoryId(category._id);
              let translation = categoryTranslations.map(stryMutAct_9fa48("6005") ? () => undefined : (stryCov_9fa48("6005"), value => value.label)).join(" / ");
              response.push(stryMutAct_9fa48("6007") ? {} : (stryCov_9fa48("6007"), {
                category,
                translation
              }));
            }
          }));
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6008")) {
          {}
        } else {
          stryCov_9fa48("6008");
          logger.error("Error during list category: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getAllCategoriesByLanguage(isoCode) {
    if (stryMutAct_9fa48("6010")) {
      {}
    } else {
      stryCov_9fa48("6010");
      try {
        if (stryMutAct_9fa48("6011")) {
          {}
        } else {
          stryCov_9fa48("6011");
          const categories = await CategoryRepository.findAllCategories();
          if (stryMutAct_9fa48("6014") ? !categories && categories.length === 0 : stryMutAct_9fa48("6013") ? false : stryMutAct_9fa48("6012") ? true : (stryCov_9fa48("6012", "6013", "6014"), (stryMutAct_9fa48("6015") ? categories : (stryCov_9fa48("6015"), !categories)) || (stryMutAct_9fa48("6017") ? categories.length !== 0 : stryMutAct_9fa48("6016") ? false : (stryCov_9fa48("6016", "6017"), categories.length === 0)))) {
            if (stryMutAct_9fa48("6018")) {
              {}
            } else {
              stryCov_9fa48("6018");
              return stryMutAct_9fa48("6019") ? ["Stryker was here"] : (stryCov_9fa48("6019"), []);
            }
          }
          const response = stryMutAct_9fa48("6020") ? categories.map(category => {
            if (!category) return null;
            const doc = category.toObject ? category.toObject() : {
              ...category
            };
            const {
              fr,
              en,
              ...rest
            } = doc;
            return isoCode === "fr" ? {
              ...rest,
              label: doc.label || fr || en || ""
            } : {
              ...rest,
              label: doc.label || en || fr || ""
            };
          }) : (stryCov_9fa48("6020"), categories.map(category => {
            if (stryMutAct_9fa48("6021")) {
              {}
            } else {
              stryCov_9fa48("6021");
              if (stryMutAct_9fa48("6024") ? false : stryMutAct_9fa48("6023") ? true : stryMutAct_9fa48("6022") ? category : (stryCov_9fa48("6022", "6023", "6024"), !category)) return null;
              const doc = category.toObject ? category.toObject() : stryMutAct_9fa48("6025") ? {} : (stryCov_9fa48("6025"), {
                ...category
              });
              const {
                fr,
                en,
                ...rest
              } = doc;
              return (stryMutAct_9fa48("6028") ? isoCode !== "fr" : stryMutAct_9fa48("6027") ? false : stryMutAct_9fa48("6026") ? true : (stryCov_9fa48("6026", "6027", "6028"), isoCode === "fr")) ? stryMutAct_9fa48("6030") ? {} : (stryCov_9fa48("6030"), {
                ...rest,
                label: stryMutAct_9fa48("6033") ? (doc.label || fr || en) && "" : stryMutAct_9fa48("6032") ? false : stryMutAct_9fa48("6031") ? true : (stryCov_9fa48("6031", "6032", "6033"), (stryMutAct_9fa48("6035") ? (doc.label || fr) && en : stryMutAct_9fa48("6034") ? false : (stryCov_9fa48("6034", "6035"), (stryMutAct_9fa48("6037") ? doc.label && fr : stryMutAct_9fa48("6036") ? false : (stryCov_9fa48("6036", "6037"), doc.label || fr)) || en)) || "")
              }) : stryMutAct_9fa48("6039") ? {} : (stryCov_9fa48("6039"), {
                ...rest,
                label: stryMutAct_9fa48("6042") ? (doc.label || en || fr) && "" : stryMutAct_9fa48("6041") ? false : stryMutAct_9fa48("6040") ? true : (stryCov_9fa48("6040", "6041", "6042"), (stryMutAct_9fa48("6044") ? (doc.label || en) && fr : stryMutAct_9fa48("6043") ? false : (stryCov_9fa48("6043", "6044"), (stryMutAct_9fa48("6046") ? doc.label && en : stryMutAct_9fa48("6045") ? false : (stryCov_9fa48("6045", "6046"), doc.label || en)) || fr)) || "")
              });
            }
          }).filter(Boolean));
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("6048")) {
          {}
        } else {
          stryCov_9fa48("6048");
          logger.error("Error during list category: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * get category with them translation
   * @param id
   * @returns {Promise<{translation: *, category: Category}
   */
  async getCategoryWithTranslation(id) {
    if (stryMutAct_9fa48("6050")) {
      {}
    } else {
      stryCov_9fa48("6050");
      try {
        if (stryMutAct_9fa48("6051")) {
          {}
        } else {
          stryCov_9fa48("6051");
          const category = await CategoryRepository.findCategoryById(id);
          const categoryTranslations = await CategoryTranslationRepository.findCategoryTranslationsByCategoryId(category._id);
          return stryMutAct_9fa48("6052") ? {} : (stryCov_9fa48("6052"), {
            category,
            translations: categoryTranslations
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("6053")) {
          {}
        } else {
          stryCov_9fa48("6053");
          logger.error("Error during list category: ", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
}
module.exports = new CategoryService();