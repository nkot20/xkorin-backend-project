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
const ProfilRepository = require("../repositories/ProfilRepository");
const ServerInternalError = require("../exceptions/ServerInternalError");
const logger = require("../logger");
class ProfilService {
  async createProfilWithTranslations(translations) {
    if (stryMutAct_9fa48("8533")) {
      {}
    } else {
      stryCov_9fa48("8533");
      try {
        if (stryMutAct_9fa48("8534")) {
          {}
        } else {
          stryCov_9fa48("8534");
          const englishProfil = translations.find(stryMutAct_9fa48("8535") ? () => undefined : (stryCov_9fa48("8535"), profil => stryMutAct_9fa48("8538") ? profil.isoCode !== "en" : stryMutAct_9fa48("8537") ? false : stryMutAct_9fa48("8536") ? true : (stryCov_9fa48("8536", "8537", "8538"), profil.isoCode === "en")));
          if (stryMutAct_9fa48("8542") ? false : stryMutAct_9fa48("8541") ? true : stryMutAct_9fa48("8540") ? englishProfil : (stryCov_9fa48("8540", "8541", "8542"), !englishProfil)) {
            if (stryMutAct_9fa48("8543")) {
              {}
            } else {
              stryCov_9fa48("8543");
              throw new Error("English translation is required");
            }
          }
          const newProfil = await ProfilRepository.createProfil(stryMutAct_9fa48("8545") ? {} : (stryCov_9fa48("8545"), {
            label: englishProfil.label
          }));
          await Promise.all(translations.map(async profil => {
            if (stryMutAct_9fa48("8546")) {
              {}
            } else {
              stryCov_9fa48("8546");
              const language = await ProfilRepository.findLanguageByIsoCode(profil.isoCode);
              if (stryMutAct_9fa48("8548") ? false : stryMutAct_9fa48("8547") ? true : (stryCov_9fa48("8547", "8548"), language)) {
                if (stryMutAct_9fa48("8549")) {
                  {}
                } else {
                  stryCov_9fa48("8549");
                  await ProfilRepository.createProfilTranslation(stryMutAct_9fa48("8550") ? {} : (stryCov_9fa48("8550"), {
                    label: profil.label,
                    languageId: language._id,
                    profilId: newProfil._id
                  }));
                }
              }
            }
          }));
          return newProfil;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8551")) {
          {}
        } else {
          stryCov_9fa48("8551");
          logger.error("Error creating profil with translations: ", error);
          throw new ServerInternalError();
        }
      }
    }
  }
  async getAllProfilsWithTranslations() {
    if (stryMutAct_9fa48("8553")) {
      {}
    } else {
      stryCov_9fa48("8553");
      try {
        if (stryMutAct_9fa48("8554")) {
          {}
        } else {
          stryCov_9fa48("8554");
          const profils = await ProfilRepository.findAllProfils();
          const response = stryMutAct_9fa48("8555") ? ["Stryker was here"] : (stryCov_9fa48("8555"), []);
          await Promise.all(profils.map(async profil => {
            if (stryMutAct_9fa48("8556")) {
              {}
            } else {
              stryCov_9fa48("8556");
              const profilTranslations = await ProfilRepository.findProfilTranslations(profil._id);
              const translation = profilTranslations.map(stryMutAct_9fa48("8557") ? () => undefined : (stryCov_9fa48("8557"), t => t.label)).join(" / ");
              response.push(stryMutAct_9fa48("8559") ? {} : (stryCov_9fa48("8559"), {
                profil,
                translation
              }));
            }
          }));
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8560")) {
          {}
        } else {
          stryCov_9fa48("8560");
          logger.error("Error getting all profils with translations: ", error);
          throw new ServerInternalError();
        }
      }
    }
  }
  async getAllProfilsByLanguage(isoCode) {
    if (stryMutAct_9fa48("8562")) {
      {}
    } else {
      stryCov_9fa48("8562");
      try {
        if (stryMutAct_9fa48("8563")) {
          {}
        } else {
          stryCov_9fa48("8563");
          const profils = await ProfilRepository.findAllProfils();
          const response = profils.map(profil => {
            if (stryMutAct_9fa48("8564")) {
              {}
            } else {
              stryCov_9fa48("8564");
              const doc = profil.toObject ? profil.toObject() : profil;
              const {
                fr,
                en,
                ...rest
              } = doc;
              return (stryMutAct_9fa48("8567") ? isoCode !== "fr" : stryMutAct_9fa48("8566") ? false : stryMutAct_9fa48("8565") ? true : (stryCov_9fa48("8565", "8566", "8567"), isoCode === "fr")) ? stryMutAct_9fa48("8569") ? {} : (stryCov_9fa48("8569"), {
                ...rest,
                label: fr
              }) : stryMutAct_9fa48("8570") ? {} : (stryCov_9fa48("8570"), {
                ...rest,
                label: en
              });
            }
          });
          return response;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8571")) {
          {}
        } else {
          stryCov_9fa48("8571");
          logger.error("Error getting all profils by language:", error);
          throw new ServerInternalError();
        }
      }
    }
  }
  async getProfilById(id) {
    if (stryMutAct_9fa48("8573")) {
      {}
    } else {
      stryCov_9fa48("8573");
      try {
        if (stryMutAct_9fa48("8574")) {
          {}
        } else {
          stryCov_9fa48("8574");
          return await ProfilRepository.findProfilById(id);
        }
      } catch (error) {
        if (stryMutAct_9fa48("8575")) {
          {}
        } else {
          stryCov_9fa48("8575");
          logger.error("Error getting profil by ID: ", error);
          throw new ServerInternalError();
        }
      }
    }
  }
}
module.exports = new ProfilService();