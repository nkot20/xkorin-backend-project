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
const VariableRepository = require('../repositories/VariableRepository');
const Language = require("../models/Language");
const Weight = require('../models/Weight');
const Question = require('../models/Question');
const Proposition = require('../models/Proposition');
const imprintInstitutionService = require('../services/ImprintInstitutionService');
const Imprint = require('../models/Imprint');
const Option = require("../models/Option");
const VariableTranslation = require("../models/VariableTranslation");
class VariableService {
  async createVariable(datas, names, problems) {
    if (stryMutAct_9fa48("10773")) {
      {}
    } else {
      stryCov_9fa48("10773");
      try {
        if (stryMutAct_9fa48("10774")) {
          {}
        } else {
          stryCov_9fa48("10774");
          const englishName = names.find(stryMutAct_9fa48("10775") ? () => undefined : (stryCov_9fa48("10775"), name => stryMutAct_9fa48("10778") ? name.isoCode !== 'en' : stryMutAct_9fa48("10777") ? false : stryMutAct_9fa48("10776") ? true : (stryCov_9fa48("10776", "10777", "10778"), name.isoCode === 'en')));
          const englishProblem = problems.find(stryMutAct_9fa48("10780") ? () => undefined : (stryCov_9fa48("10780"), problem => stryMutAct_9fa48("10783") ? problem.isoCode !== 'en' : stryMutAct_9fa48("10782") ? false : stryMutAct_9fa48("10781") ? true : (stryCov_9fa48("10781", "10782", "10783"), problem.isoCode === 'en')));
          if (stryMutAct_9fa48("10787") ? !englishName && !englishProblem : stryMutAct_9fa48("10786") ? false : stryMutAct_9fa48("10785") ? true : (stryCov_9fa48("10785", "10786", "10787"), (stryMutAct_9fa48("10788") ? englishName : (stryCov_9fa48("10788"), !englishName)) || (stryMutAct_9fa48("10789") ? englishProblem : (stryCov_9fa48("10789"), !englishProblem)))) {
            if (stryMutAct_9fa48("10790")) {
              {}
            } else {
              stryCov_9fa48("10790");
              throw new Error('English name and problem are required');
            }
          }
          datas.name = englishName.name;
          datas.problem = englishProblem.problem;
          const variable = await VariableRepository.create(datas);
          if (stryMutAct_9fa48("10794") ? false : stryMutAct_9fa48("10793") ? true : stryMutAct_9fa48("10792") ? variable : (stryCov_9fa48("10792", "10793", "10794"), !variable)) {
            if (stryMutAct_9fa48("10795")) {
              {}
            } else {
              stryCov_9fa48("10795");
              throw new Error('Error when registering variable');
            }
          }
          await this.createTranslations(variable._id, names, problems);
          return variable;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10797")) {
          {}
        } else {
          stryCov_9fa48("10797");
          console.error("Error creating variable:", error);
          throw error;
        }
      }
    }
  }
  async createTranslations(variableId, names, problems) {
    if (stryMutAct_9fa48("10799")) {
      {}
    } else {
      stryCov_9fa48("10799");
      await Promise.all(names.map(async value => {
        if (stryMutAct_9fa48("10800")) {
          {}
        } else {
          stryCov_9fa48("10800");
          const language = await Language.findOne(stryMutAct_9fa48("10801") ? {} : (stryCov_9fa48("10801"), {
            isoCode: value.isoCode
          }));
          if (stryMutAct_9fa48("10803") ? false : stryMutAct_9fa48("10802") ? true : (stryCov_9fa48("10802", "10803"), language)) {
            if (stryMutAct_9fa48("10804")) {
              {}
            } else {
              stryCov_9fa48("10804");
              await VariableRepository.createTranslation(stryMutAct_9fa48("10805") ? {} : (stryCov_9fa48("10805"), {
                label: value.name,
                languageId: language._id,
                variableId: variableId,
                type: 'Name'
              }));
            }
          }
        }
      }));
      await Promise.all(problems.map(async value => {
        if (stryMutAct_9fa48("10807")) {
          {}
        } else {
          stryCov_9fa48("10807");
          const language = await Language.findOne(stryMutAct_9fa48("10808") ? {} : (stryCov_9fa48("10808"), {
            isoCode: value.isoCode
          }));
          if (stryMutAct_9fa48("10810") ? false : stryMutAct_9fa48("10809") ? true : (stryCov_9fa48("10809", "10810"), language)) {
            if (stryMutAct_9fa48("10811")) {
              {}
            } else {
              stryCov_9fa48("10811");
              await VariableRepository.createTranslation(stryMutAct_9fa48("10812") ? {} : (stryCov_9fa48("10812"), {
                label: value.name,
                languageId: language._id,
                variableId: variableId,
                type: 'Problem'
              }));
            }
          }
        }
      }));
    }
  }
  async removeVariable(variableId) {
    if (stryMutAct_9fa48("10814")) {
      {}
    } else {
      stryCov_9fa48("10814");
      try {
        if (stryMutAct_9fa48("10815")) {
          {}
        } else {
          stryCov_9fa48("10815");
          await VariableRepository.findByIdAndDelete(variableId);
          await VariableRepository.updateOne(stryMutAct_9fa48("10816") ? {} : (stryCov_9fa48("10816"), {
            variables: variableId
          }), stryMutAct_9fa48("10817") ? {} : (stryCov_9fa48("10817"), {
            $pull: stryMutAct_9fa48("10818") ? {} : (stryCov_9fa48("10818"), {
              variables: variableId
            })
          }));
          await Imprint.updateMany(stryMutAct_9fa48("10819") ? {} : (stryCov_9fa48("10819"), {
            variables: variableId
          }), stryMutAct_9fa48("10820") ? {} : (stryCov_9fa48("10820"), {
            $pull: stryMutAct_9fa48("10821") ? {} : (stryCov_9fa48("10821"), {
              variables: variableId
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("10822")) {
          {}
        } else {
          stryCov_9fa48("10822");
          console.error("Error removing variable:", error);
          throw error;
        }
      }
    }
  }
  async updateVariable(variableId, datas, definitions, names, problems) {
    if (stryMutAct_9fa48("10824")) {
      {}
    } else {
      stryCov_9fa48("10824");
      try {
        if (stryMutAct_9fa48("10825")) {
          {}
        } else {
          stryCov_9fa48("10825");
          const englishName = names.find(stryMutAct_9fa48("10826") ? () => undefined : (stryCov_9fa48("10826"), name => stryMutAct_9fa48("10829") ? name.isoCode !== 'en' : stryMutAct_9fa48("10828") ? false : stryMutAct_9fa48("10827") ? true : (stryCov_9fa48("10827", "10828", "10829"), name.isoCode === 'en')));
          if (stryMutAct_9fa48("10833") ? false : stryMutAct_9fa48("10832") ? true : stryMutAct_9fa48("10831") ? englishName : (stryCov_9fa48("10831", "10832", "10833"), !englishName)) {
            if (stryMutAct_9fa48("10834")) {
              {}
            } else {
              stryCov_9fa48("10834");
              throw new Error('English name is required');
            }
          }
          datas.name = englishName.name;
          if (stryMutAct_9fa48("10837") ? false : stryMutAct_9fa48("10836") ? true : (stryCov_9fa48("10836", "10837"), datas.isFactor)) {
            if (stryMutAct_9fa48("10838")) {
              {}
            } else {
              stryCov_9fa48("10838");
              const englishDefinition = definitions.find(stryMutAct_9fa48("10839") ? () => undefined : (stryCov_9fa48("10839"), definition => stryMutAct_9fa48("10842") ? definition.isoCode !== 'en' : stryMutAct_9fa48("10841") ? false : stryMutAct_9fa48("10840") ? true : (stryCov_9fa48("10840", "10841", "10842"), definition.isoCode === 'en')));
              if (stryMutAct_9fa48("10845") ? false : stryMutAct_9fa48("10844") ? true : (stryCov_9fa48("10844", "10845"), englishDefinition)) {
                if (stryMutAct_9fa48("10846")) {
                  {}
                } else {
                  stryCov_9fa48("10846");
                  datas.definition = englishDefinition.label;
                }
              }
            }
          }
          const variable = await VariableRepository.updateOne(stryMutAct_9fa48("10847") ? {} : (stryCov_9fa48("10847"), {
            _id: variableId
          }), datas);
          if (stryMutAct_9fa48("10850") ? false : stryMutAct_9fa48("10849") ? true : stryMutAct_9fa48("10848") ? variable : (stryCov_9fa48("10848", "10849", "10850"), !variable)) {
            if (stryMutAct_9fa48("10851")) {
              {}
            } else {
              stryCov_9fa48("10851");
              throw new Error('Error updating variable');
            }
          }
          await this.updateTranslations(variableId, names, problems, definitions, datas.isFactor);
          return variable;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10853")) {
          {}
        } else {
          stryCov_9fa48("10853");
          console.error("Error updating variable:", error);
          throw error;
        }
      }
    }
  }
  async updateTranslations(variableId, names, problems, definitions, isFactor) {
    if (stryMutAct_9fa48("10855")) {
      {}
    } else {
      stryCov_9fa48("10855");
      await Promise.all(names.map(async value => {
        if (stryMutAct_9fa48("10856")) {
          {}
        } else {
          stryCov_9fa48("10856");
          const language = await Language.findOne(stryMutAct_9fa48("10857") ? {} : (stryCov_9fa48("10857"), {
            isoCode: value.isoCode
          }));
          if (stryMutAct_9fa48("10859") ? false : stryMutAct_9fa48("10858") ? true : (stryCov_9fa48("10858", "10859"), language)) {
            if (stryMutAct_9fa48("10860")) {
              {}
            } else {
              stryCov_9fa48("10860");
              const translation = await VariableRepository.findTranslation(language._id, variableId, 'Name');
              if (stryMutAct_9fa48("10864") ? translation.length !== 0 : stryMutAct_9fa48("10863") ? false : stryMutAct_9fa48("10862") ? true : (stryCov_9fa48("10862", "10863", "10864"), translation.length === 0)) {
                if (stryMutAct_9fa48("10865")) {
                  {}
                } else {
                  stryCov_9fa48("10865");
                  await VariableRepository.createTranslation(stryMutAct_9fa48("10866") ? {} : (stryCov_9fa48("10866"), {
                    languageId: language._id,
                    variableId: variableId,
                    type: 'Name',
                    label: value.name
                  }));
                }
              } else {
                if (stryMutAct_9fa48("10868")) {
                  {}
                } else {
                  stryCov_9fa48("10868");
                  await VariableRepository.updateTranslation(stryMutAct_9fa48("10869") ? {} : (stryCov_9fa48("10869"), {
                    languageId: language._id,
                    variableId: variableId,
                    type: 'Name'
                  }), stryMutAct_9fa48("10871") ? {} : (stryCov_9fa48("10871"), {
                    label: value.name
                  }));
                }
              }
            }
          }
        }
      }));
      await Promise.all(problems.map(async value => {
        if (stryMutAct_9fa48("10872")) {
          {}
        } else {
          stryCov_9fa48("10872");
          const language = await Language.findOne(stryMutAct_9fa48("10873") ? {} : (stryCov_9fa48("10873"), {
            isoCode: value.isoCode
          }));
          if (stryMutAct_9fa48("10875") ? false : stryMutAct_9fa48("10874") ? true : (stryCov_9fa48("10874", "10875"), language)) {
            if (stryMutAct_9fa48("10876")) {
              {}
            } else {
              stryCov_9fa48("10876");
              const translation = await VariableRepository.findTranslation(language._id, variableId, 'Problem');
              if (stryMutAct_9fa48("10880") ? translation.length !== 0 : stryMutAct_9fa48("10879") ? false : stryMutAct_9fa48("10878") ? true : (stryCov_9fa48("10878", "10879", "10880"), translation.length === 0)) {
                if (stryMutAct_9fa48("10881")) {
                  {}
                } else {
                  stryCov_9fa48("10881");
                  await VariableRepository.createTranslation(stryMutAct_9fa48("10882") ? {} : (stryCov_9fa48("10882"), {
                    languageId: language._id,
                    variableId: variableId,
                    type: 'Problem',
                    label: stryMutAct_9fa48("10886") ? value.label && ' ' : stryMutAct_9fa48("10885") ? false : stryMutAct_9fa48("10884") ? true : (stryCov_9fa48("10884", "10885", "10886"), value.label || ' ')
                  }));
                }
              } else {
                if (stryMutAct_9fa48("10888")) {
                  {}
                } else {
                  stryCov_9fa48("10888");
                  await VariableRepository.updateTranslation(stryMutAct_9fa48("10889") ? {} : (stryCov_9fa48("10889"), {
                    languageId: language._id,
                    variableId: variableId,
                    type: 'Problem'
                  }), stryMutAct_9fa48("10891") ? {} : (stryCov_9fa48("10891"), {
                    label: stryMutAct_9fa48("10894") ? value.label && ' ' : stryMutAct_9fa48("10893") ? false : stryMutAct_9fa48("10892") ? true : (stryCov_9fa48("10892", "10893", "10894"), value.label || ' ')
                  }));
                }
              }
            }
          }
        }
      }));
      if (stryMutAct_9fa48("10897") ? false : stryMutAct_9fa48("10896") ? true : (stryCov_9fa48("10896", "10897"), isFactor)) {
        if (stryMutAct_9fa48("10898")) {
          {}
        } else {
          stryCov_9fa48("10898");
          await Promise.all(definitions.map(async value => {
            if (stryMutAct_9fa48("10899")) {
              {}
            } else {
              stryCov_9fa48("10899");
              const language = await Language.findOne(stryMutAct_9fa48("10900") ? {} : (stryCov_9fa48("10900"), {
                isoCode: value.isoCode
              }));
              if (stryMutAct_9fa48("10902") ? false : stryMutAct_9fa48("10901") ? true : (stryCov_9fa48("10901", "10902"), language)) {
                if (stryMutAct_9fa48("10903")) {
                  {}
                } else {
                  stryCov_9fa48("10903");
                  const translation = await VariableRepository.findTranslation(language._id, variableId, 'Definition');
                  if (stryMutAct_9fa48("10907") ? translation.length !== 0 : stryMutAct_9fa48("10906") ? false : stryMutAct_9fa48("10905") ? true : (stryCov_9fa48("10905", "10906", "10907"), translation.length === 0)) {
                    if (stryMutAct_9fa48("10908")) {
                      {}
                    } else {
                      stryCov_9fa48("10908");
                      await VariableRepository.createTranslation(stryMutAct_9fa48("10909") ? {} : (stryCov_9fa48("10909"), {
                        languageId: language._id,
                        variableId: variableId,
                        type: 'Definition',
                        label: stryMutAct_9fa48("10913") ? value.label && '' : stryMutAct_9fa48("10912") ? false : stryMutAct_9fa48("10911") ? true : (stryCov_9fa48("10911", "10912", "10913"), value.label || '')
                      }));
                    }
                  } else {
                    if (stryMutAct_9fa48("10915")) {
                      {}
                    } else {
                      stryCov_9fa48("10915");
                      await VariableRepository.updateTranslation(stryMutAct_9fa48("10916") ? {} : (stryCov_9fa48("10916"), {
                        languageId: language._id,
                        variableId: variableId,
                        type: 'Definition'
                      }), stryMutAct_9fa48("10918") ? {} : (stryCov_9fa48("10918"), {
                        label: stryMutAct_9fa48("10921") ? value.label && '' : stryMutAct_9fa48("10920") ? false : stryMutAct_9fa48("10919") ? true : (stryCov_9fa48("10919", "10920", "10921"), value.label || '')
                      }));
                    }
                  }
                }
              }
            }
          }));
        }
      }
    }
  }
  async getVariableById(variableId) {
    if (stryMutAct_9fa48("10923")) {
      {}
    } else {
      stryCov_9fa48("10923");
      try {
        if (stryMutAct_9fa48("10924")) {
          {}
        } else {
          stryCov_9fa48("10924");
          const variable = await VariableRepository.findById(variableId);
          if (stryMutAct_9fa48("10927") ? false : stryMutAct_9fa48("10926") ? true : stryMutAct_9fa48("10925") ? variable : (stryCov_9fa48("10925", "10926", "10927"), !variable)) {
            if (stryMutAct_9fa48("10928")) {
              {}
            } else {
              stryCov_9fa48("10928");
              throw new Error('Variable not found');
            }
          }
          const language = await Language.find();
          const names = await this.getTranslation(variable._id, 'Name');
          if (stryMutAct_9fa48("10933") ? names.length !== 0 : stryMutAct_9fa48("10932") ? false : stryMutAct_9fa48("10931") ? true : (stryCov_9fa48("10931", "10932", "10933"), names.length === 0)) {
            if (stryMutAct_9fa48("10934")) {
              {}
            } else {
              stryCov_9fa48("10934");
              language.forEach(value => {
                if (stryMutAct_9fa48("10935")) {
                  {}
                } else {
                  stryCov_9fa48("10935");
                  if (stryMutAct_9fa48("10938") ? value.isoCode !== 'en' : stryMutAct_9fa48("10937") ? false : stryMutAct_9fa48("10936") ? true : (stryCov_9fa48("10936", "10937", "10938"), value.isoCode === 'en')) names.push(stryMutAct_9fa48("10940") ? {} : (stryCov_9fa48("10940"), {
                    isoCode: 'en',
                    label: variable.name
                  }));else names.push(stryMutAct_9fa48("10942") ? {} : (stryCov_9fa48("10942"), {
                    isoCode: value.isoCode,
                    label: ''
                  }));
                }
              });
            }
          }
          const definitions = await this.getTranslation(variable._id, 'Definition');
          const problems = await this.getTranslation(variable._id, 'Problem');
          if (stryMutAct_9fa48("10947") ? false : stryMutAct_9fa48("10946") ? true : (stryCov_9fa48("10946", "10947"), variable.isFactor)) {
            if (stryMutAct_9fa48("10948")) {
              {}
            } else {
              stryCov_9fa48("10948");
              if (stryMutAct_9fa48("10951") ? definitions.length !== 0 : stryMutAct_9fa48("10950") ? false : stryMutAct_9fa48("10949") ? true : (stryCov_9fa48("10949", "10950", "10951"), definitions.length === 0)) {
                if (stryMutAct_9fa48("10952")) {
                  {}
                } else {
                  stryCov_9fa48("10952");
                  language.forEach(value => {
                    if (stryMutAct_9fa48("10953")) {
                      {}
                    } else {
                      stryCov_9fa48("10953");
                      definitions.push(stryMutAct_9fa48("10954") ? {} : (stryCov_9fa48("10954"), {
                        isoCode: value.isoCode,
                        label: ''
                      }));
                    }
                  });
                }
              }
            }
          }
          if (stryMutAct_9fa48("10958") ? problems.length !== 0 : stryMutAct_9fa48("10957") ? false : stryMutAct_9fa48("10956") ? true : (stryCov_9fa48("10956", "10957", "10958"), problems.length === 0)) {
            if (stryMutAct_9fa48("10959")) {
              {}
            } else {
              stryCov_9fa48("10959");
              language.forEach(value => {
                if (stryMutAct_9fa48("10960")) {
                  {}
                } else {
                  stryCov_9fa48("10960");
                  problems.push(stryMutAct_9fa48("10961") ? {} : (stryCov_9fa48("10961"), {
                    isoCode: value.isoCode,
                    label: ''
                  }));
                }
              });
            }
          }
          return stryMutAct_9fa48("10963") ? {} : (stryCov_9fa48("10963"), {
            variable,
            names,
            definitions,
            problems
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("10964")) {
          {}
        } else {
          stryCov_9fa48("10964");
          console.error("Error retrieving variable by ID:", error);
          throw error;
        }
      }
    }
  }
  async getTranslation(variableId, type) {
    if (stryMutAct_9fa48("10966")) {
      {}
    } else {
      stryCov_9fa48("10966");
      try {
        if (stryMutAct_9fa48("10967")) {
          {}
        } else {
          stryCov_9fa48("10967");
          return await VariableRepository.findTranslations(variableId, type);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10968")) {
          {}
        } else {
          stryCov_9fa48("10968");
          console.error(`Error retrieving ${type} translations:`, error);
          throw error;
        }
      }
    }
  }
  async removeFactorFromVariable(variableId, factorId) {
    if (stryMutAct_9fa48("10970")) {
      {}
    } else {
      stryCov_9fa48("10970");
      try {
        if (stryMutAct_9fa48("10971")) {
          {}
        } else {
          stryCov_9fa48("10971");
          await VariableRepository.updateOne(stryMutAct_9fa48("10972") ? {} : (stryCov_9fa48("10972"), {
            _id: variableId
          }), stryMutAct_9fa48("10973") ? {} : (stryCov_9fa48("10973"), {
            $pull: stryMutAct_9fa48("10974") ? {} : (stryCov_9fa48("10974"), {
              factors: factorId
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("10975")) {
          {}
        } else {
          stryCov_9fa48("10975");
          console.error("Error removing factor from variable:", error);
          throw error;
        }
      }
    }
  }
  async addFactorToVariable(variableId, factorId) {
    if (stryMutAct_9fa48("10977")) {
      {}
    } else {
      stryCov_9fa48("10977");
      try {
        if (stryMutAct_9fa48("10978")) {
          {}
        } else {
          stryCov_9fa48("10978");
          await VariableRepository.updateOne(stryMutAct_9fa48("10979") ? {} : (stryCov_9fa48("10979"), {
            _id: variableId
          }), stryMutAct_9fa48("10980") ? {} : (stryCov_9fa48("10980"), {
            $push: stryMutAct_9fa48("10981") ? {} : (stryCov_9fa48("10981"), {
              factors: factorId
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("10982")) {
          {}
        } else {
          stryCov_9fa48("10982");
          console.error("Error adding factor to variable:", error);
          throw error;
        }
      }
    }
  }
  async addVariableToVariable(parentVariableId, childVariableId) {
    if (stryMutAct_9fa48("10984")) {
      {}
    } else {
      stryCov_9fa48("10984");
      try {
        if (stryMutAct_9fa48("10985")) {
          {}
        } else {
          stryCov_9fa48("10985");
          await VariableRepository.updateOne(stryMutAct_9fa48("10986") ? {} : (stryCov_9fa48("10986"), {
            _id: parentVariableId
          }), stryMutAct_9fa48("10987") ? {} : (stryCov_9fa48("10987"), {
            $push: stryMutAct_9fa48("10988") ? {} : (stryCov_9fa48("10988"), {
              variables: childVariableId
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("10989")) {
          {}
        } else {
          stryCov_9fa48("10989");
          console.error("Error adding child variable to parent variable:", error);
          throw error;
        }
      }
    }
  }
  async getVariablesByCompany(companyId) {
    if (stryMutAct_9fa48("10991")) {
      {}
    } else {
      stryCov_9fa48("10991");
      try {
        if (stryMutAct_9fa48("10992")) {
          {}
        } else {
          stryCov_9fa48("10992");
          return await VariableRepository.findAllByCompanyId(companyId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("10993")) {
          {}
        } else {
          stryCov_9fa48("10993");
          console.error("Error retrieving variables by company:", error);
          throw error;
        }
      }
    }
  }
  async addChildrenToVariable(parentVariableId, datas, definitions, names, problems) {
    if (stryMutAct_9fa48("10995")) {
      {}
    } else {
      stryCov_9fa48("10995");
      try {
        if (stryMutAct_9fa48("10996")) {
          {}
        } else {
          stryCov_9fa48("10996");
          const englishName = names.find(stryMutAct_9fa48("10997") ? () => undefined : (stryCov_9fa48("10997"), name => stryMutAct_9fa48("11000") ? name.isoCode !== 'en' : stryMutAct_9fa48("10999") ? false : stryMutAct_9fa48("10998") ? true : (stryCov_9fa48("10998", "10999", "11000"), name.isoCode === 'en')));
          if (stryMutAct_9fa48("11004") ? false : stryMutAct_9fa48("11003") ? true : stryMutAct_9fa48("11002") ? englishName : (stryCov_9fa48("11002", "11003", "11004"), !englishName)) {
            if (stryMutAct_9fa48("11005")) {
              {}
            } else {
              stryCov_9fa48("11005");
              throw new Error('English name is required');
            }
          }
          datas.name = englishName.name;
          if (stryMutAct_9fa48("11008") ? false : stryMutAct_9fa48("11007") ? true : (stryCov_9fa48("11007", "11008"), datas.isFactor)) {
            if (stryMutAct_9fa48("11009")) {
              {}
            } else {
              stryCov_9fa48("11009");
              const englishDefinition = definitions.find(stryMutAct_9fa48("11010") ? () => undefined : (stryCov_9fa48("11010"), definition => stryMutAct_9fa48("11013") ? definition.isoCode !== 'en' : stryMutAct_9fa48("11012") ? false : stryMutAct_9fa48("11011") ? true : (stryCov_9fa48("11011", "11012", "11013"), definition.isoCode === 'en')));
              if (stryMutAct_9fa48("11016") ? false : stryMutAct_9fa48("11015") ? true : (stryCov_9fa48("11015", "11016"), englishDefinition)) {
                if (stryMutAct_9fa48("11017")) {
                  {}
                } else {
                  stryCov_9fa48("11017");
                  datas.definition = englishDefinition.label;
                }
              }
            }
          }
          const variable = await VariableRepository.create(datas);
          if (stryMutAct_9fa48("11020") ? false : stryMutAct_9fa48("11019") ? true : stryMutAct_9fa48("11018") ? variable : (stryCov_9fa48("11018", "11019", "11020"), !variable)) {
            if (stryMutAct_9fa48("11021")) {
              {}
            } else {
              stryCov_9fa48("11021");
              throw new Error('Error when registering variable');
            }
          }
          await this.createTranslations(variable._id, names, problems);
          if (stryMutAct_9fa48("11024") ? false : stryMutAct_9fa48("11023") ? true : (stryCov_9fa48("11023", "11024"), datas.isFactor)) {
            if (stryMutAct_9fa48("11025")) {
              {}
            } else {
              stryCov_9fa48("11025");
              await Promise.all(definitions.map(async value => {
                if (stryMutAct_9fa48("11026")) {
                  {}
                } else {
                  stryCov_9fa48("11026");
                  const language = await Language.findOne(stryMutAct_9fa48("11027") ? {} : (stryCov_9fa48("11027"), {
                    isoCode: value.isoCode
                  }));
                  if (stryMutAct_9fa48("11029") ? false : stryMutAct_9fa48("11028") ? true : (stryCov_9fa48("11028", "11029"), language)) {
                    if (stryMutAct_9fa48("11030")) {
                      {}
                    } else {
                      stryCov_9fa48("11030");
                      await VariableRepository.createTranslation(stryMutAct_9fa48("11031") ? {} : (stryCov_9fa48("11031"), {
                        label: stryMutAct_9fa48("11034") ? value.label && '' : stryMutAct_9fa48("11033") ? false : stryMutAct_9fa48("11032") ? true : (stryCov_9fa48("11032", "11033", "11034"), value.label || ''),
                        languageId: language._id,
                        variableId: variable._id,
                        type: 'Definition'
                      }));
                    }
                  }
                }
              }));
            }
          }
          await this.addVariableToVariable(parentVariableId, variable._id);
          return variable;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11037")) {
          {}
        } else {
          stryCov_9fa48("11037");
          console.error("Error adding child variable to parent:", error);
          throw error;
        }
      }
    }
  }
  async deleteVariableAndChildren(variableId) {
    if (stryMutAct_9fa48("11039")) {
      {}
    } else {
      stryCov_9fa48("11039");
      try {
        if (stryMutAct_9fa48("11040")) {
          {}
        } else {
          stryCov_9fa48("11040");
          const variable = await VariableRepository.findById(variableId);
          if (stryMutAct_9fa48("11043") ? false : stryMutAct_9fa48("11042") ? true : stryMutAct_9fa48("11041") ? variable : (stryCov_9fa48("11041", "11042", "11043"), !variable)) {
            if (stryMutAct_9fa48("11044")) {
              {}
            } else {
              stryCov_9fa48("11044");
              throw new Error('Variable not found');
            }
          }
          if (stryMutAct_9fa48("11048") ? variable.variables || variable.variables.length > 0 : stryMutAct_9fa48("11047") ? false : stryMutAct_9fa48("11046") ? true : (stryCov_9fa48("11046", "11047", "11048"), variable.variables && (stryMutAct_9fa48("11051") ? variable.variables.length <= 0 : stryMutAct_9fa48("11050") ? variable.variables.length >= 0 : stryMutAct_9fa48("11049") ? true : (stryCov_9fa48("11049", "11050", "11051"), variable.variables.length > 0)))) {
            if (stryMutAct_9fa48("11052")) {
              {}
            } else {
              stryCov_9fa48("11052");
              for (const childId of variable.variables) {
                if (stryMutAct_9fa48("11053")) {
                  {}
                } else {
                  stryCov_9fa48("11053");
                  await this.deleteVariableAndChildren(childId);
                }
              }
            }
          }
          await VariableRepository.findByIdAndDelete(variableId);
          await Question.deleteMany(stryMutAct_9fa48("11054") ? {} : (stryCov_9fa48("11054"), {
            variableId
          }));
          await Proposition.deleteMany(stryMutAct_9fa48("11055") ? {} : (stryCov_9fa48("11055"), {
            variableId
          }));
          await VariableRepository.deleteTranslations(variableId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("11056")) {
          {}
        } else {
          stryCov_9fa48("11056");
          console.error("Error deleting variable and its children:", error);
          throw error;
        }
      }
    }
  }
  async getLeafVariablesGroupedByImprints(institutionId, languageIsoCode) {
    if (stryMutAct_9fa48("11058")) {
      {}
    } else {
      stryCov_9fa48("11058");
      try {
        if (stryMutAct_9fa48("11059")) {
          {}
        } else {
          stryCov_9fa48("11059");
          // Lookup to get the language ID based on the ISO code
          const language = await Language.findOne(stryMutAct_9fa48("11060") ? {} : (stryCov_9fa48("11060"), {
            isoCode: languageIsoCode
          }));
          if (stryMutAct_9fa48("11063") ? false : stryMutAct_9fa48("11062") ? true : stryMutAct_9fa48("11061") ? language : (stryCov_9fa48("11061", "11062", "11063"), !language)) {
            if (stryMutAct_9fa48("11064")) {
              {}
            } else {
              stryCov_9fa48("11064");
              throw new Error('Language not found');
            }
          }
          const languageId = language._id;

          // Lookup to get the default option with value 7 and isItImportant flag true
          const defaultOption = await Option.findOne(stryMutAct_9fa48("11066") ? {} : (stryCov_9fa48("11066"), {
            value: 7,
            isItImportant: stryMutAct_9fa48("11067") ? false : (stryCov_9fa48("11067"), true)
          }));
          if (stryMutAct_9fa48("11070") ? false : stryMutAct_9fa48("11069") ? true : stryMutAct_9fa48("11068") ? defaultOption : (stryCov_9fa48("11068", "11069", "11070"), !defaultOption)) {
            if (stryMutAct_9fa48("11071")) {
              {}
            } else {
              stryCov_9fa48("11071");
              throw new Error('Default option with value 7 not found or is not marked as important');
            }
          }
          const defaultOptionId = defaultOption._id;

          // Retrieve all imprints
          const imprints = await imprintInstitutionService.getImprintsByInstitution(institutionId);

          // Process each imprint
          const result = await Promise.all(imprints.map(async imprint => {
            if (stryMutAct_9fa48("11073")) {
              {}
            } else {
              stryCov_9fa48("11073");
              // Find variables for the current imprint
              const newImprint = await Imprint.findById(imprint.imprintId);
              const variables = await VariableRepository.findByImprintId(imprint.imprintId);

              // Prepare an array to store processed variables
              const processedVariables = await Promise.all(variables.map(async variable => {
                if (stryMutAct_9fa48("11074")) {
                  {}
                } else {
                  stryCov_9fa48("11074");
                  // Find the latest weight for the variable from the weights collection
                  console.log(variable._id, institutionId);
                  const weight = await (stryMutAct_9fa48("11075") ? Weight.find({
                    variableId: variable._id,
                    institutionId
                  }).limit(1).select('optionId') : (stryCov_9fa48("11075"), Weight.find(stryMutAct_9fa48("11076") ? {} : (stryCov_9fa48("11076"), {
                    variableId: variable._id,
                    institutionId
                  })).sort(stryMutAct_9fa48("11077") ? {} : (stryCov_9fa48("11077"), {
                    createdAt: stryMutAct_9fa48("11078") ? +1 : (stryCov_9fa48("11078"), -1)
                  })).limit(1).select('optionId')));

                  // Determine the final weight to use
                  const finalWeight = weight.length ? weight[0].optionId : defaultOptionId;

                  // Find the variable translation based on language
                  const translation = await VariableTranslation.findOne(stryMutAct_9fa48("11080") ? {} : (stryCov_9fa48("11080"), {
                    variableId: variable._id,
                    type: 'Name',
                    languageId
                  }));

                  // Prepare the processed variable object
                  return stryMutAct_9fa48("11082") ? {} : (stryCov_9fa48("11082"), {
                    _id: variable._id,
                    name: translation ? translation.label : variable.name,
                    weight: finalWeight
                  });
                }
              }));

              // Return the processed imprint with variables
              return stryMutAct_9fa48("11083") ? {} : (stryCov_9fa48("11083"), {
                _id: imprint.imprintId,
                name: imprint.name,
                status: imprint.status,
                isAddedForAnInstitution: imprint.isAddedForAnInstitution,
                number: newImprint.number,
                variables: processedVariables
              });
            }
          }));

          // Sort the result by imprint number
          stryMutAct_9fa48("11084") ? result : (stryCov_9fa48("11084"), result.sort(stryMutAct_9fa48("11085") ? () => undefined : (stryCov_9fa48("11085"), (a, b) => stryMutAct_9fa48("11086") ? a.number + b.number : (stryCov_9fa48("11086"), a.number - b.number))));
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11087")) {
          {}
        } else {
          stryCov_9fa48("11087");
          console.error('Error getting leaf variables grouped by imprints:', error);
          throw error;
        }
      }
    }
  }
  async getTranslationsByLanguage(variableIds, languageIsoCode) {
    if (stryMutAct_9fa48("11089")) {
      {}
    } else {
      stryCov_9fa48("11089");
      const language = await Language.findOne(stryMutAct_9fa48("11090") ? {} : (stryCov_9fa48("11090"), {
        isoCode: languageIsoCode
      }));
      if (stryMutAct_9fa48("11093") ? false : stryMutAct_9fa48("11092") ? true : stryMutAct_9fa48("11091") ? language : (stryCov_9fa48("11091", "11092", "11093"), !language)) {
        if (stryMutAct_9fa48("11094")) {
          {}
        } else {
          stryCov_9fa48("11094");
          throw new Error('Language not found');
        }
      }
      const translations = await VariableTranslation.find(stryMutAct_9fa48("11096") ? {} : (stryCov_9fa48("11096"), {
        variableId: stryMutAct_9fa48("11097") ? {} : (stryCov_9fa48("11097"), {
          $in: variableIds
        }),
        languageId: language._id
      }));
      return translations.reduce((acc, translation) => {
        if (stryMutAct_9fa48("11098")) {
          {}
        } else {
          stryCov_9fa48("11098");
          if (stryMutAct_9fa48("11101") ? false : stryMutAct_9fa48("11100") ? true : stryMutAct_9fa48("11099") ? acc[translation.variableId] : (stryCov_9fa48("11099", "11100", "11101"), !acc[translation.variableId])) {
            if (stryMutAct_9fa48("11102")) {
              {}
            } else {
              stryCov_9fa48("11102");
              acc[translation.variableId] = {};
            }
          }
          acc[translation.variableId][translation.type] = translation.label;
          return acc;
        }
      }, {});
    }
  }
  groupVariablesByImprint(variables, imprints) {
    if (stryMutAct_9fa48("11103")) {
      {}
    } else {
      stryCov_9fa48("11103");
      const grouped = stryMutAct_9fa48("11104") ? ["Stryker was here"] : (stryCov_9fa48("11104"), []);
      imprints.forEach(imprint => {
        if (stryMutAct_9fa48("11105")) {
          {}
        } else {
          stryCov_9fa48("11105");
          const matchedVariables = stryMutAct_9fa48("11106") ? variables : (stryCov_9fa48("11106"), variables.filter(variable => {
            if (stryMutAct_9fa48("11107")) {
              {}
            } else {
              stryCov_9fa48("11107");
              return stryMutAct_9fa48("11108") ? variable.variables.every(varId => varId.toString() === imprint._id.toString()) : (stryCov_9fa48("11108"), variable.variables.some(stryMutAct_9fa48("11109") ? () => undefined : (stryCov_9fa48("11109"), varId => stryMutAct_9fa48("11112") ? varId.toString() !== imprint._id.toString() : stryMutAct_9fa48("11111") ? false : stryMutAct_9fa48("11110") ? true : (stryCov_9fa48("11110", "11111", "11112"), varId.toString() === imprint._id.toString()))));
            }
          }));
          if (stryMutAct_9fa48("11116") ? matchedVariables.length <= 0 : stryMutAct_9fa48("11115") ? matchedVariables.length >= 0 : stryMutAct_9fa48("11114") ? false : stryMutAct_9fa48("11113") ? true : (stryCov_9fa48("11113", "11114", "11115", "11116"), matchedVariables.length > 0)) {
            if (stryMutAct_9fa48("11117")) {
              {}
            } else {
              stryCov_9fa48("11117");
              grouped.push(stryMutAct_9fa48("11118") ? {} : (stryCov_9fa48("11118"), {
                imprint,
                variables: matchedVariables
              }));
            }
          }
        }
      });
      return grouped;
    }
  }
}
module.exports = new VariableService();