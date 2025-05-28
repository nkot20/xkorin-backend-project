// @ts-nocheck
// services/ImprintInstitutionService.js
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
const ImprintInstitutionRepository = require('../repositories/ImprintInstitutionRepository');
const ImprintRepository = require('../repositories/ImprintRepository'); // Assuming you have a similar repository for Imprint

class ImprintInstitutionService {
  async create(payload) {
    if (stryMutAct_9fa48("7146")) {
      {}
    } else {
      stryCov_9fa48("7146");
      try {
        if (stryMutAct_9fa48("7147")) {
          {}
        } else {
          stryCov_9fa48("7147");
          return await ImprintInstitutionRepository.create(payload);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7148")) {
          {}
        } else {
          stryCov_9fa48("7148");
          throw error;
        }
      }
    }
  }
  async getImprintsByInstitution(institutionId) {
    if (stryMutAct_9fa48("7149")) {
      {}
    } else {
      stryCov_9fa48("7149");
      try {
        if (stryMutAct_9fa48("7150")) {
          {}
        } else {
          stryCov_9fa48("7150");
          // Récupérer toutes les empreintes
          const imprints = await ImprintRepository.getAll(); // Adjust this if necessary

          // Récupérer les empreintes liées à l'institution spécifiée
          const imprintInstitutions = await ImprintInstitutionRepository.findByInstitutionId(institutionId);

          // Créer une map pour les empreintes de l'institution
          const imprintInstitutionMap = new Map();
          imprintInstitutions.forEach(imprintInst => {
            if (stryMutAct_9fa48("7151")) {
              {}
            } else {
              stryCov_9fa48("7151");
              if (stryMutAct_9fa48("7153") ? false : stryMutAct_9fa48("7152") ? true : (stryCov_9fa48("7152", "7153"), imprintInst.isAddedForAnInstitution)) {
                if (stryMutAct_9fa48("7154")) {
                  {}
                } else {
                  stryCov_9fa48("7154");
                  imprintInstitutionMap.set(imprintInst.imprintId.toString(), imprintInst);
                }
              }
            }
          });

          // Créer une map pour les empreintes non ajoutées pour l'institution
          const imprintNonInstitutionMap = new Map();
          imprintInstitutions.forEach(imprintInst => {
            if (stryMutAct_9fa48("7155")) {
              {}
            } else {
              stryCov_9fa48("7155");
              if (stryMutAct_9fa48("7158") ? false : stryMutAct_9fa48("7157") ? true : stryMutAct_9fa48("7156") ? imprintInst.isAddedForAnInstitution : (stryCov_9fa48("7156", "7157", "7158"), !imprintInst.isAddedForAnInstitution)) {
                if (stryMutAct_9fa48("7159")) {
                  {}
                } else {
                  stryCov_9fa48("7159");
                  imprintNonInstitutionMap.set(imprintInst.imprintId.toString(), imprintInst);
                }
              }
            }
          });

          // Filtrer et préparer les résultats
          const result = await Promise.all(imprints.map(async imprint => {
            if (stryMutAct_9fa48("7160")) {
              {}
            } else {
              stryCov_9fa48("7160");
              const imprintIdStr = imprint._id.toString();
              let imprintInstitution = null;
              if (stryMutAct_9fa48("7162") ? false : stryMutAct_9fa48("7161") ? true : (stryCov_9fa48("7161", "7162"), imprintInstitutionMap.has(imprintIdStr))) {
                if (stryMutAct_9fa48("7163")) {
                  {}
                } else {
                  stryCov_9fa48("7163");
                  // Prendre la dernière apparition pour l'institution spécifique
                  imprintInstitution = imprintInstitutionMap.get(imprintIdStr);
                }
              } else if (stryMutAct_9fa48("7165") ? false : stryMutAct_9fa48("7164") ? true : (stryCov_9fa48("7164", "7165"), imprintNonInstitutionMap.has(imprintIdStr))) {
                if (stryMutAct_9fa48("7166")) {
                  {}
                } else {
                  stryCov_9fa48("7166");
                  // Prendre la dernière apparition des empreintes non ajoutées pour l'institution
                  imprintInstitution = imprintNonInstitutionMap.get(imprintIdStr);
                }
              } else {
                if (stryMutAct_9fa48("7167")) {
                  {}
                } else {
                  stryCov_9fa48("7167");
                  // Pour les empreintes non trouvées dans imprintInstitutions, prendre celles avec un statut actif
                  imprintInstitution = stryMutAct_9fa48("7168") ? {} : (stryCov_9fa48("7168"), {
                    imprintId: imprint._id,
                    status: 'Able',
                    institutionId,
                    isAddedForAnInstitution: stryMutAct_9fa48("7170") ? true : (stryCov_9fa48("7170"), false)
                  });
                }
              }

              // Ajouter le nom de l'empreinte au résultat
              return stryMutAct_9fa48("7171") ? {} : (stryCov_9fa48("7171"), {
                ...imprintInstitution,
                name: imprint.name
              });
            }
          }));

          // Filtrer les résultats nuls
          return stryMutAct_9fa48("7172") ? result : (stryCov_9fa48("7172"), result.filter(stryMutAct_9fa48("7173") ? () => undefined : (stryCov_9fa48("7173"), item => stryMutAct_9fa48("7176") ? item === null : stryMutAct_9fa48("7175") ? false : stryMutAct_9fa48("7174") ? true : (stryCov_9fa48("7174", "7175", "7176"), item !== null))));
        }
      } catch (error) {
        if (stryMutAct_9fa48("7177")) {
          {}
        } else {
          stryCov_9fa48("7177");
          console.error('Error getting imprints by institution:', error);
          throw error;
        }
      }
    }
  }
}
module.exports = new ImprintInstitutionService();