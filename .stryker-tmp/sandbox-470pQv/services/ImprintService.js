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
const ImprintRepository = require("../repositories/ImprintRepository");
const VariableTranslation = require("../models/VariableTranslation");
const Variable = require("../models/Variable");
const FileGenerationError = require("../exceptions/imprints/FileGenerationError");
const CustomError = require("../exceptions/CustomError");
const logger = require("../logger");
const ListFetchError = require("../exceptions/imprints/ListFetchError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const ExamNotFoundError = require("../exceptions/exam/ExamNotFoundError");
const ImprintCalculationFailedError = require("../exceptions/imprints/ImprintCalculationFailedError");
class ImprintService {
  async getListImprint() {
    if (stryMutAct_9fa48("7203")) {
      {}
    } else {
      stryCov_9fa48("7203");
      try {
        if (stryMutAct_9fa48("7204")) {
          {}
        } else {
          stryCov_9fa48("7204");
          const imprints = await ImprintRepository.getListImprint();
          if (stryMutAct_9fa48("7207") ? !imprints && imprints.length === 0 : stryMutAct_9fa48("7206") ? false : stryMutAct_9fa48("7205") ? true : (stryCov_9fa48("7205", "7206", "7207"), (stryMutAct_9fa48("7208") ? imprints : (stryCov_9fa48("7208"), !imprints)) || (stryMutAct_9fa48("7210") ? imprints.length !== 0 : stryMutAct_9fa48("7209") ? false : (stryCov_9fa48("7209", "7210"), imprints.length === 0)))) {
            if (stryMutAct_9fa48("7211")) {
              {}
            } else {
              stryCov_9fa48("7211");
              throw new ImprintNotFoundError();
            }
          }
          return imprints;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7212")) {
          {}
        } else {
          stryCov_9fa48("7212");
          if (stryMutAct_9fa48("7214") ? false : stryMutAct_9fa48("7213") ? true : (stryCov_9fa48("7213", "7214"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7215")) {
              {}
            } else {
              stryCov_9fa48("7215");
              throw error;
            }
          }
          throw new ListFetchError();
        }
      }
    }
  }
  async getVariablesForImprints(imprintId, isoCode, profilId) {
    if (stryMutAct_9fa48("7216")) {
      {}
    } else {
      stryCov_9fa48("7216");
      try {
        if (stryMutAct_9fa48("7217")) {
          {}
        } else {
          stryCov_9fa48("7217");
          const imprints = await ImprintRepository.getVariablesForImprints(imprintId, isoCode, profilId);
          if (stryMutAct_9fa48("7220") ? (!imprints || !imprints.variables) && imprints.variables.length === 0 : stryMutAct_9fa48("7219") ? false : stryMutAct_9fa48("7218") ? true : (stryCov_9fa48("7218", "7219", "7220"), (stryMutAct_9fa48("7222") ? !imprints && !imprints.variables : stryMutAct_9fa48("7221") ? false : (stryCov_9fa48("7221", "7222"), (stryMutAct_9fa48("7223") ? imprints : (stryCov_9fa48("7223"), !imprints)) || (stryMutAct_9fa48("7224") ? imprints.variables : (stryCov_9fa48("7224"), !imprints.variables)))) || (stryMutAct_9fa48("7226") ? imprints.variables.length !== 0 : stryMutAct_9fa48("7225") ? false : (stryCov_9fa48("7225", "7226"), imprints.variables.length === 0)))) {
            if (stryMutAct_9fa48("7227")) {
              {}
            } else {
              stryCov_9fa48("7227");
              throw new NoDataAvailableError(isoCode);
            }
          }
          return imprints;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7228")) {
          {}
        } else {
          stryCov_9fa48("7228");
          if (stryMutAct_9fa48("7230") ? false : stryMutAct_9fa48("7229") ? true : (stryCov_9fa48("7229", "7230"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7231")) {
              {}
            } else {
              stryCov_9fa48("7231");
              throw error; // Re-throw custom errors to propagate them
            }
          }
          throw new VariablesFetchError(isoCode); // Wrap other errors
        }
      }
    }
  }

  /**
   * Retrieve remaining variables for the imprints based on subcategoryId, isoCode, etc.
   * @param {string} subcategoryId
   * @param {string} isoCode
   * @param {string} profilId
   * @param {string} examId
   * @returns {Promise<Array>}
   */
  async getRemainingVariables(subcategoryId, isoCode, profilId, examId) {
    if (stryMutAct_9fa48("7232")) {
      {}
    } else {
      stryCov_9fa48("7232");
      try {
        if (stryMutAct_9fa48("7233")) {
          {}
        } else {
          stryCov_9fa48("7233");
          const remainingVariables = await ImprintRepository.getRemainingVariablesForImprints(subcategoryId, isoCode, profilId, examId);
          return remainingVariables;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7234")) {
          {}
        } else {
          stryCov_9fa48("7234");
          throw error;
        }
      }
    }
  }

  /**
   * Retrieves the complete structure of imprints for an exam,
   * including all variables and their questions, indicating for each one
   * whether it has already been evaluated. Additionally, a flat list of unevaluated variables is returned.
   *
   * @param {String} imprintId - ID imprints
   * @param {String} isoCode - Language code (e.g., 'fr', 'en') for label translation
   * @param {String} profilId - ID of the profile to filter questions
   * @param {String} examId - ID of the ongoing evaluation
   * @returns {Promise<Array>} - List of imprints with their complete tree and the list of remaining variables
   */
  async continueEvaluationFull(imprintId, isoCode, profilId, examId) {
    if (stryMutAct_9fa48("7235")) {
      {}
    } else {
      stryCov_9fa48("7235");
      try {
        if (stryMutAct_9fa48("7236")) {
          {}
        } else {
          stryCov_9fa48("7236");
          const evaluationData = await ImprintRepository.getVariablesWithEvaluationStatus(imprintId, isoCode, profilId, examId);
          return evaluationData;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7237")) {
          {}
        } else {
          stryCov_9fa48("7237");
          if (stryMutAct_9fa48("7239") ? false : stryMutAct_9fa48("7238") ? true : (stryCov_9fa48("7238", "7239"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7240")) {
              {}
            } else {
              stryCov_9fa48("7240");
              throw error;
            }
          }
          throw new VariablesFetchError(isoCode);
        }
      }
    }
  }

  /**
   * Check if an exam is complete.
   * @param {string} subcategoryId
   * @param {string} examId
   * @returns {Promise<boolean>}
   */
  async isExamComplete(subcategoryId, examId, isoCode) {
    if (stryMutAct_9fa48("7241")) {
      {}
    } else {
      stryCov_9fa48("7241");
      try {
        if (stryMutAct_9fa48("7242")) {
          {}
        } else {
          stryCov_9fa48("7242");
          const isExamComplete = await ImprintRepository.isExamComplete(subcategoryId, examId, isoCode);
          return isExamComplete;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7243")) {
          {}
        } else {
          stryCov_9fa48("7243");
          throw error;
        }
      }
    }
  }
  async getLastChildrenForOrphans(orphanVariables, languageId) {
    if (stryMutAct_9fa48("7244")) {
      {}
    } else {
      stryCov_9fa48("7244");
      try {
        if (stryMutAct_9fa48("7245")) {
          {}
        } else {
          stryCov_9fa48("7245");
          // Function recursive to find the last variables without children
          const findLastChildrenWithoutChildren = async variableId => {
            if (stryMutAct_9fa48("7246")) {
              {}
            } else {
              stryCov_9fa48("7246");
              const children = await Variable.find(stryMutAct_9fa48("7247") ? {} : (stryCov_9fa48("7247"), {
                parent: variableId
              }));
              if (stryMutAct_9fa48("7250") ? children.length !== 0 : stryMutAct_9fa48("7249") ? false : stryMutAct_9fa48("7248") ? true : (stryCov_9fa48("7248", "7249", "7250"), children.length === 0)) {
                if (stryMutAct_9fa48("7251")) {
                  {}
                } else {
                  stryCov_9fa48("7251");
                  const variable = await Variable.findById(variableId);
                  const translatedName = await getVariableTranslation(variable, languageId);
                  return stryMutAct_9fa48("7252") ? [] : (stryCov_9fa48("7252"), [stryMutAct_9fa48("7253") ? {} : (stryCov_9fa48("7253"), {
                    _id: variable._id,
                    name: translatedName
                  })]);
                }
              }
              const lastChildrenPromises = children.map(stryMutAct_9fa48("7254") ? () => undefined : (stryCov_9fa48("7254"), child => findLastChildrenWithoutChildren(child._id)));
              const lastChildrenArrays = await Promise.all(lastChildrenPromises);
              return lastChildrenArrays.flat();
            }
          };

          // Function to retrieve the translation of a variable
          const getVariableTranslation = async (variable, languageId) => {
            if (stryMutAct_9fa48("7255")) {
              {}
            } else {
              stryCov_9fa48("7255");
              const translation = await VariableTranslation.findOne(stryMutAct_9fa48("7256") ? {} : (stryCov_9fa48("7256"), {
                variableId: variable._id,
                languageId
              }));
              return translation ? translation.label : variable.name;
            }
          };

          // For each « orphan », we retrieve its last leaves
          const responsePromises = orphanVariables.map(async variable => {
            if (stryMutAct_9fa48("7257")) {
              {}
            } else {
              stryCov_9fa48("7257");
              const lastChildren = await findLastChildrenWithoutChildren(variable._id);
              const translatedName = await getVariableTranslation(variable, languageId);
              return stryMutAct_9fa48("7258") ? {} : (stryCov_9fa48("7258"), {
                _id: variable._id,
                name: translatedName,
                lastChildren
              });
            }
          });
          return await Promise.all(responsePromises);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7259")) {
          {}
        } else {
          stryCov_9fa48("7259");
          throw new Error("An error occurred while fetching the last children for orphans.");
        }
      }
    }
  }

  /**
   * Calculate the score for an imprint.
   * @param {string} imprintId
   * @param {string} examId (optional, if required by the repository)
   * @returns {Promise<number>}
   */
  async calculateImprintScore(imprintId, examId) {
    if (stryMutAct_9fa48("7261")) {
      {}
    } else {
      stryCov_9fa48("7261");
      try {
        if (stryMutAct_9fa48("7262")) {
          {}
        } else {
          stryCov_9fa48("7262");
          const score = await ImprintRepository.calculateImprintValue(imprintId, examId);
          return score;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7263")) {
          {}
        } else {
          stryCov_9fa48("7263");
          console.error(error);
          throw new Error("An error occurred while calculating the imprint score.");
        }
      }
    }
  }

  /**
   * Create a map of variables with default values.
   */
  createVariableMap(variables) {
    if (stryMutAct_9fa48("7265")) {
      {}
    } else {
      stryCov_9fa48("7265");
      return new Map(variables.map(stryMutAct_9fa48("7266") ? () => undefined : (stryCov_9fa48("7266"), variable => stryMutAct_9fa48("7267") ? [] : (stryCov_9fa48("7267"), [variable._id.toString(), stryMutAct_9fa48("7268") ? {} : (stryCov_9fa48("7268"), {
        ...variable,
        children: stryMutAct_9fa48("7269") ? ["Stryker was here"] : (stryCov_9fa48("7269"), []),
        weight: stryMutAct_9fa48("7272") ? variable.defaultWeight && 0 : stryMutAct_9fa48("7271") ? false : stryMutAct_9fa48("7270") ? true : (stryCov_9fa48("7270", "7271", "7272"), variable.defaultWeight || 0),
        value: 0
      })]))));
    }
  }

  /**
   * Calculate the weights and values for leaf variables based on answers and options.
   */
  calculateLeafVariableValues(leafVariables, questions, answers, optionMap) {
    if (stryMutAct_9fa48("7273")) {
      {}
    } else {
      stryCov_9fa48("7273");
      leafVariables.forEach(variable => {
        if (stryMutAct_9fa48("7274")) {
          {}
        } else {
          stryCov_9fa48("7274");
          const variableQuestions = stryMutAct_9fa48("7275") ? questions : (stryCov_9fa48("7275"), questions.filter(stryMutAct_9fa48("7276") ? () => undefined : (stryCov_9fa48("7276"), q => stryMutAct_9fa48("7279") ? q.variableId.toString() !== variable._id.toString() : stryMutAct_9fa48("7278") ? false : stryMutAct_9fa48("7277") ? true : (stryCov_9fa48("7277", "7278", "7279"), q.variableId.toString() === variable._id.toString()))));
          const variableAnswers = variableQuestions.map(stryMutAct_9fa48("7280") ? () => undefined : (stryCov_9fa48("7280"), q => answers.find(stryMutAct_9fa48("7281") ? () => undefined : (stryCov_9fa48("7281"), a => stryMutAct_9fa48("7284") ? a.questionId.toString() !== q._id.toString() : stryMutAct_9fa48("7283") ? false : stryMutAct_9fa48("7282") ? true : (stryCov_9fa48("7282", "7283", "7284"), a.questionId.toString() === q._id.toString())))));
          variableAnswers.forEach(answer => {
            if (stryMutAct_9fa48("7285")) {
              {}
            } else {
              stryCov_9fa48("7285");
              if (stryMutAct_9fa48("7287") ? false : stryMutAct_9fa48("7286") ? true : (stryCov_9fa48("7286", "7287"), answer)) {
                if (stryMutAct_9fa48("7288")) {
                  {}
                } else {
                  stryCov_9fa48("7288");
                  const option = optionMap.get(answer.optionId.toString());
                  if (stryMutAct_9fa48("7290") ? false : stryMutAct_9fa48("7289") ? true : (stryCov_9fa48("7289", "7290"), option)) {
                    if (stryMutAct_9fa48("7291")) {
                      {}
                    } else {
                      stryCov_9fa48("7291");
                      const question = questions.find(stryMutAct_9fa48("7292") ? () => undefined : (stryCov_9fa48("7292"), q => stryMutAct_9fa48("7295") ? q._id.toString() !== answer.questionId.toString() : stryMutAct_9fa48("7294") ? false : stryMutAct_9fa48("7293") ? true : (stryCov_9fa48("7293", "7294", "7295"), q._id.toString() === answer.questionId.toString())));
                      if (stryMutAct_9fa48("7297") ? false : stryMutAct_9fa48("7296") ? true : (stryCov_9fa48("7296", "7297"), question.weighting)) {
                        if (stryMutAct_9fa48("7298")) {
                          {}
                        } else {
                          stryCov_9fa48("7298");
                          variable.weight = option.value;
                        }
                      } else {
                        if (stryMutAct_9fa48("7299")) {
                          {}
                        } else {
                          stryCov_9fa48("7299");
                          variable.value = option.value;
                        }
                      }
                    }
                  }
                }
              }
            }
          });
        }
      });
    }
  }

  /**
   * Calculate the final score based on weights and values.
   */
  calculateFinalScore(leafVariables, totalWeight) {
    if (stryMutAct_9fa48("7300")) {
      {}
    } else {
      stryCov_9fa48("7300");
      if (stryMutAct_9fa48("7303") ? totalWeight !== 0 : stryMutAct_9fa48("7302") ? false : stryMutAct_9fa48("7301") ? true : (stryCov_9fa48("7301", "7302", "7303"), totalWeight === 0)) return 0; // Prevent division by zero

      const score = Math.ceil(stryMutAct_9fa48("7304") ? leafVariables.reduce((sum, variable) => sum + variable.weight / totalWeight * variable.value, 0) / 7 / 1216 : (stryCov_9fa48("7304"), (stryMutAct_9fa48("7305") ? leafVariables.reduce((sum, variable) => sum + variable.weight / totalWeight * variable.value, 0) * 7 : (stryCov_9fa48("7305"), leafVariables.reduce(stryMutAct_9fa48("7306") ? () => undefined : (stryCov_9fa48("7306"), (sum, variable) => stryMutAct_9fa48("7307") ? sum - variable.weight / totalWeight * variable.value : (stryCov_9fa48("7307"), sum + (stryMutAct_9fa48("7308") ? variable.weight / totalWeight / variable.value : (stryCov_9fa48("7308"), (stryMutAct_9fa48("7309") ? variable.weight * totalWeight : (stryCov_9fa48("7309"), variable.weight / totalWeight)) * variable.value)))), 0) / 7)) * 1216));
      return isNaN(score) ? 0 : score;
    }
  }

  /**
   * Build the variable tree (dashboard data) for a given exam.
   * @param {string} examId
   * @returns {Promise<Object>}
   */
  async buildDashboardData(examId, isoCode) {
    if (stryMutAct_9fa48("7310")) {
      {}
    } else {
      stryCov_9fa48("7310");
      try {
        if (stryMutAct_9fa48("7311")) {
          {}
        } else {
          stryCov_9fa48("7311");
          const dashboardData = await ImprintRepository.buildVariableTree(examId, isoCode);
          return dashboardData;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7312")) {
          {}
        } else {
          stryCov_9fa48("7312");
          throw error;
        }
      }
    }
  }

  /**
   * Generate and retrieve files (certificate, dashboard) for a given exam.
   * @param {string} examId
   * @returns {Promise<any>} - The structure depends on your repository's implementation
   */
  async getCertificateAndDashboard(examId, isoCode) {
    if (stryMutAct_9fa48("7313")) {
      {}
    } else {
      stryCov_9fa48("7313");
      try {
        if (stryMutAct_9fa48("7314")) {
          {}
        } else {
          stryCov_9fa48("7314");
          const files = await ImprintRepository.getFiles(examId, isoCode);
          return files;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7315")) {
          {}
        } else {
          stryCov_9fa48("7315");
          if (stryMutAct_9fa48("7317") ? false : stryMutAct_9fa48("7316") ? true : (stryCov_9fa48("7316", "7317"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7318")) {
              {}
            } else {
              stryCov_9fa48("7318");
              throw error; // Re-throw custom errors to propagate them
            }
          }
          throw FileGenerationError();
        }
      }
    }
  }

  /**
   * Get the confidence index (CCI) for a given exam.
   * @param {string} examId
   * @returns {Promise<number>}
   */
  async getConfidenceIndex(examId) {
    if (stryMutAct_9fa48("7319")) {
      {}
    } else {
      stryCov_9fa48("7319");
      try {
        if (stryMutAct_9fa48("7320")) {
          {}
        } else {
          stryCov_9fa48("7320");
          const score = await ImprintRepository.getConfidenceIndex(examId);
          return score;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7321")) {
          {}
        } else {
          stryCov_9fa48("7321");
          throw error;
        }
      }
    }
  }

  /**
   * Get statistics (min, max, average, etc.) for imprints across all exams.
   * @returns {Promise<Array>}
   */
  async getImprintStatistics() {
    if (stryMutAct_9fa48("7322")) {
      {}
    } else {
      stryCov_9fa48("7322");
      try {
        if (stryMutAct_9fa48("7323")) {
          {}
        } else {
          stryCov_9fa48("7323");
          const statistics = await ImprintRepository.calculateImprintStatisticsForAllExams();
          return statistics;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7324")) {
          {}
        } else {
          stryCov_9fa48("7324");
          throw error;
        }
      }
    }
  }

  /**
   * Get the values of all imprints for a specific exam.
   * @param {string} examId
   * @returns {Promise<Array>}
   */
  async getImprintsValues(examId) {
    if (stryMutAct_9fa48("7325")) {
      {}
    } else {
      stryCov_9fa48("7325");
      try {
        if (stryMutAct_9fa48("7326")) {
          {}
        } else {
          stryCov_9fa48("7326");
          const values = await ImprintRepository.getValueToEachImprint(examId);
          return values;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7327")) {
          {}
        } else {
          stryCov_9fa48("7327");
          throw error;
        }
      }
    }
  }

  /**
   * Get confidence index evolution for all exams of an institution for a given person.
   * @param {string} institutionId
   * @param {string} usagerId
   * @returns {Promise<Object>}
   */
  async getEvolutionForInstitution(institutionId, usagerId) {
    if (stryMutAct_9fa48("7328")) {
      {}
    } else {
      stryCov_9fa48("7328");
      try {
        if (stryMutAct_9fa48("7329")) {
          {}
        } else {
          stryCov_9fa48("7329");
          const data = await ImprintRepository.getDatasForEachExamOfInstitution(institutionId, usagerId);
          return data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7330")) {
          {}
        } else {
          stryCov_9fa48("7330");
          throw error;
        }
      }
    }
  }

  /**
   * Get confidence index evolution for all exams of a given person.
   * @param {string} usagerId
   * @returns {Promise<Object>}
   */
  async getEvolutionForUsager(usagerId, isoCode) {
    if (stryMutAct_9fa48("7331")) {
      {}
    } else {
      stryCov_9fa48("7331");
      try {
        if (stryMutAct_9fa48("7332")) {
          {}
        } else {
          stryCov_9fa48("7332");
          const data = await ImprintRepository.getDatasForEachExamOfUsager(usagerId, isoCode);
          return data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7333")) {
          {}
        } else {
          stryCov_9fa48("7333");
          throw error;
        }
      }
    }
  }
  async buildVariableTree(examId) {
    if (stryMutAct_9fa48("7334")) {
      {}
    } else {
      stryCov_9fa48("7334");
      try {
        if (stryMutAct_9fa48("7335")) {
          {}
        } else {
          stryCov_9fa48("7335");
          const imprints = await ImprintRepository.getAllImprints();
          return await Promise.all(imprints.map(async imprint => {
            if (stryMutAct_9fa48("7336")) {
              {}
            } else {
              stryCov_9fa48("7336");
              const {
                isAvailable,
                variables
              } = await ImprintRepository.buildVariableTreeForImprint(imprint._id, examId);
              return stryMutAct_9fa48("7337") ? {} : (stryCov_9fa48("7337"), {
                imprint,
                isAvailable,
                variables
              });
            }
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("7338")) {
          {}
        } else {
          stryCov_9fa48("7338");
          console.error(error);
          throw new Error("An error occurred while building the variable tree.");
        }
      }
    }
  }
  async getValuesForEachImprint(examId) {
    if (stryMutAct_9fa48("7340")) {
      {}
    } else {
      stryCov_9fa48("7340");
      try {
        if (stryMutAct_9fa48("7341")) {
          {}
        } else {
          stryCov_9fa48("7341");
          const imprints = await ImprintRepository.getAllImprints();
          const responses = await Promise.all(imprints.map(async imprint => {
            if (stryMutAct_9fa48("7342")) {
              {}
            } else {
              stryCov_9fa48("7342");
              const value = await ImprintRepository.calculateImprintValue(imprint._id, examId);
              return stryMutAct_9fa48("7343") ? {} : (stryCov_9fa48("7343"), {
                imprint,
                value
              });
            }
          }));
          return stryMutAct_9fa48("7344") ? responses.map(response => response.value) : (stryCov_9fa48("7344"), responses.sort(stryMutAct_9fa48("7345") ? () => undefined : (stryCov_9fa48("7345"), (a, b) => stryMutAct_9fa48("7346") ? a.imprint.number + b.imprint.number : (stryCov_9fa48("7346"), a.imprint.number - b.imprint.number))).map(stryMutAct_9fa48("7347") ? () => undefined : (stryCov_9fa48("7347"), response => response.value)));
        }
      } catch (error) {
        if (stryMutAct_9fa48("7348")) {
          {}
        } else {
          stryCov_9fa48("7348");
          console.error(error);
          throw new Error("An error occurred while calculating imprint values.");
        }
      }
    }
  }
  formatDate(date) {
    if (stryMutAct_9fa48("7350")) {
      {}
    } else {
      stryCov_9fa48("7350");
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(stryMutAct_9fa48("7352") ? date.getMonth() - 1 : (stryCov_9fa48("7352"), date.getMonth() + 1)).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
  }

  /**
   * Generate a certificate for a specific imprint
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language ISO code
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificate(examId, imprintId, isoCode) {
    if (stryMutAct_9fa48("7355")) {
      {}
    } else {
      stryCov_9fa48("7355");
      try {
        if (stryMutAct_9fa48("7356")) {
          {}
        } else {
          stryCov_9fa48("7356");
          return await ImprintRepository.generateImprintCertificate(examId, imprintId, isoCode);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7357")) {
          {}
        } else {
          stryCov_9fa48("7357");
          if (stryMutAct_9fa48("7359") ? false : stryMutAct_9fa48("7358") ? true : (stryCov_9fa48("7358", "7359"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7360")) {
              {}
            } else {
              stryCov_9fa48("7360");
              throw error;
            }
          }
          throw new FileGenerationError(isoCode);
        }
      }
    }
  }

  /**
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code (fr, en, etc.)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificateFromProgram(examId, imprintId, isoCode = "fr") {
    if (stryMutAct_9fa48("7362")) {
      {}
    } else {
      stryCov_9fa48("7362");
      try {
        if (stryMutAct_9fa48("7363")) {
          {}
        } else {
          stryCov_9fa48("7363");
          return await ImprintRepository.generateImprintCertificateFromProgram(examId, imprintId, isoCode);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7364")) {
          {}
        } else {
          stryCov_9fa48("7364");
          logger.error(`Error generating imprint certificate: ${error.message}`);
          if (stryMutAct_9fa48("7367") ? false : stryMutAct_9fa48("7366") ? true : (stryCov_9fa48("7366", "7367"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7368")) {
              {}
            } else {
              stryCov_9fa48("7368");
              throw error;
            }
          }
          throw new FileGenerationError(isoCode);
        }
      }
    }
  }

  /**
   * Generate a confidence inclusive index certificate for an exam
   * @param {String} examId - ID of the exam
   * @param {String} programId - ID of the program (optional)
   * @param {String} isoCode - Language code (fr, en, etc.)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateIndexCertificateFromProgram(examId, programId = null, isoCode = "fr") {
    if (stryMutAct_9fa48("7370")) {
      {}
    } else {
      stryCov_9fa48("7370");
      try {
        if (stryMutAct_9fa48("7371")) {
          {}
        } else {
          stryCov_9fa48("7371");
          return await ImprintRepository.generateIndexCertificateFromProgram(examId, programId, isoCode);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7372")) {
          {}
        } else {
          stryCov_9fa48("7372");
          logger.error(`Error generating index certificate: ${error.message}`);
          if (stryMutAct_9fa48("7375") ? false : stryMutAct_9fa48("7374") ? true : (stryCov_9fa48("7374", "7375"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7376")) {
              {}
            } else {
              stryCov_9fa48("7376");
              throw error;
            }
          }
          throw new FileGenerationError(isoCode);
        }
      }
    }
  }

  /**
   * Download certificates for all imprints of an exam
   * @param {String} examId - ID of the exam
   * @param {String} isoCode - Language code (default: 'en')
   * @returns {Promise<Object>} Generated PDF file paths and statistics
   */
  async downloadAllImprintCertificates(examId, isoCode = "en") {
    if (stryMutAct_9fa48("7378")) {
      {}
    } else {
      stryCov_9fa48("7378");
      try {
        if (stryMutAct_9fa48("7379")) {
          {}
        } else {
          stryCov_9fa48("7379");
          logger.info(`Starting certificate generation for exam ${examId}`);
          const result = await ImprintRepository.downloadAllImprintCertificates(examId, isoCode);
          logger.info(`Certificate generation completed for exam ${examId}. Generated: ${result.totalGenerated}, Failed: ${result.totalFailed}`);
          return stryMutAct_9fa48("7382") ? {} : (stryCov_9fa48("7382"), {
            success: stryMutAct_9fa48("7383") ? false : (stryCov_9fa48("7383"), true),
            data: result,
            message: `Successfully generated ${result.totalGenerated} certificates`
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("7385")) {
          {}
        } else {
          stryCov_9fa48("7385");
          logger.error(`Error in downloadAllImprintCertificates service: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Calculate population imprint for a specific exam
   * Verifies both imprint and exam existence before calculation
   *
   * @param {String} imprintId - ID of the imprint to calculate
   * @param {String} examId - ID of the exam
   * @param {String} isoCode - Language code (optional)
   * @returns {Promise<Object>} - Calculated imprint value and related data
   */
  async calculatePopulationImprintForExam(imprintId, examId, isoCode = "fr") {
    if (stryMutAct_9fa48("7388")) {
      {}
    } else {
      stryCov_9fa48("7388");
      try {
        if (stryMutAct_9fa48("7389")) {
          {}
        } else {
          stryCov_9fa48("7389");
          const result = await ImprintRepository.calculatePopulationImprintForExam(imprintId, examId);
          if (stryMutAct_9fa48("7392") ? false : stryMutAct_9fa48("7391") ? true : stryMutAct_9fa48("7390") ? result : (stryCov_9fa48("7390", "7391", "7392"), !result)) {
            if (stryMutAct_9fa48("7393")) {
              {}
            } else {
              stryCov_9fa48("7393");
              throw new ImprintCalculationFailedError(isoCode);
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7394")) {
          {}
        } else {
          stryCov_9fa48("7394");
          logger.error("Error calculating population imprint for exam:", error);
          throw error;
        }
      }
    }
  }

  /**
   * Calculate the index for the total population
   * @description Calculate the imprint index for a given exam using the population importance dictionary
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateGlobalPopulationIndex(examId, isoCode = "en") {
    if (stryMutAct_9fa48("7397")) {
      {}
    } else {
      stryCov_9fa48("7397");
      try {
        if (stryMutAct_9fa48("7398")) {
          {}
        } else {
          stryCov_9fa48("7398");
          const result = await ImprintRepository.calculateGlobalPopulationIndex(examId);
          if (stryMutAct_9fa48("7401") ? false : stryMutAct_9fa48("7400") ? true : stryMutAct_9fa48("7399") ? result : (stryCov_9fa48("7399", "7400", "7401"), !result)) {
            if (stryMutAct_9fa48("7402")) {
              {}
            } else {
              stryCov_9fa48("7402");
              throw new ImprintCalculationFailedError(isoCode);
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7403")) {
          {}
        } else {
          stryCov_9fa48("7403");
          logger.error("Error calculating global population index:", error);
          throw error;
        }
      }
    }
  }

  /**
   * Calculate the index for a specific program
   * @description Calculate the imprint index using only the exams of a specific program
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} programId - ID of the program to consider (optional)
   * @param {String} isoCode - Language code
   * @param {Boolean} forceInitialSave - save indiex inital with power
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateProgramPopulationIndex(examId, programId = null, isoCode = "en", forceInitialSave = stryMutAct_9fa48("7406") ? true : (stryCov_9fa48("7406"), false)) {
    if (stryMutAct_9fa48("7407")) {
      {}
    } else {
      stryCov_9fa48("7407");
      try {
        if (stryMutAct_9fa48("7408")) {
          {}
        } else {
          stryCov_9fa48("7408");
          const result = await ImprintRepository.calculateProgramPopulationIndex(examId, programId, forceInitialSave);
          if (stryMutAct_9fa48("7411") ? false : stryMutAct_9fa48("7410") ? true : stryMutAct_9fa48("7409") ? result : (stryCov_9fa48("7409", "7410", "7411"), !result)) {
            if (stryMutAct_9fa48("7412")) {
              {}
            } else {
              stryCov_9fa48("7412");
              throw new ImprintCalculationFailedError(isoCode);
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7413")) {
          {}
        } else {
          stryCov_9fa48("7413");
          if (stryMutAct_9fa48("7415") ? false : stryMutAct_9fa48("7414") ? true : (stryCov_9fa48("7414", "7415"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7416")) {
              {}
            } else {
              stryCov_9fa48("7416");
              throw error;
            }
          }
          logger.error("Error calculating program population index:", error);
          throw new ImprintCalculationFailedError(isoCode);
        }
      }
    }
  }

  /**
   * Calculate the index for the audited exams in a specific program
   * @description Calculate the imprint index using only the audited exams of a specific program
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} programId - ID of the program to consider
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateAuditedProgramPopulationIndex(examId, programId, isoCode = "en") {
    if (stryMutAct_9fa48("7419")) {
      {}
    } else {
      stryCov_9fa48("7419");
      try {
        if (stryMutAct_9fa48("7420")) {
          {}
        } else {
          stryCov_9fa48("7420");
          const result = await ImprintRepository.calculateAuditedProgramPopulationIndex(examId, programId);
          if (stryMutAct_9fa48("7423") ? false : stryMutAct_9fa48("7422") ? true : stryMutAct_9fa48("7421") ? result : (stryCov_9fa48("7421", "7422", "7423"), !result)) {
            if (stryMutAct_9fa48("7424")) {
              {}
            } else {
              stryCov_9fa48("7424");
              throw new ImprintCalculationFailedError(isoCode);
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7425")) {
          {}
        } else {
          stryCov_9fa48("7425");
          if (stryMutAct_9fa48("7427") ? false : stryMutAct_9fa48("7426") ? true : (stryCov_9fa48("7426", "7427"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7428")) {
              {}
            } else {
              stryCov_9fa48("7428");
              throw error;
            }
          }
          logger.error("Error calculating audited program population index:", error);
          throw new ImprintCalculationFailedError(isoCode);
        }
      }
    }
  }
}
module.exports = new ImprintService();