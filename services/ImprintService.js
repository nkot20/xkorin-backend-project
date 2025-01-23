const imprintRepository = require('../repositories/ImprintRepository');
const VariableTranslation = require("../models/VariableTranslation");
const Variable = require('../models/Variable');
const FileGenerationError = require('../exceptions/imprints/FileGenerationError');
const CustomError = require('../exceptions/CustomError');
class ImprintService {

  async getListImprint() {
    try {
        const imprints = await imprintRepository.getListImprint();

        if (!imprints || imprints.length === 0) {
            throw new ImprintNotFoundError(); 
        }

        return imprints;
    } catch (error) {
        if (error instanceof CustomError) {
            throw error;
        }
        throw new ListFetchError();
    }
}

async getVariablesForImprints(imprintId, isoCode, profilId) {
  try {
      const imprints = await imprintRepository.getVariablesForImprints(imprintId, isoCode, profilId);

      if (!imprints || !imprints.variables || imprints.variables.length === 0) {
          throw new NoDataAvailableError(isoCode);
      }

      return imprints;
  } catch (error) {
    console.log("Error",error)
      if (error instanceof CustomError) {
          throw error; // Re-throw custom errors to propagate them
      }
      throw new VariablesFetchError(isoCode); // Wrap other errors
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
    try {
      const remainingVariables = await imprintRepository.getRemainingVariablesForImprints(
        subcategoryId,
        isoCode,
        profilId,
        examId
      );
      return remainingVariables;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Check if an exam is complete.
   * @param {string} subcategoryId 
   * @param {string} examId 
   * @returns {Promise<boolean>}
   */
  async isExamComplete(subcategoryId, examId,isoCode) {
    try {
        const isExamComplete = await imprintRepository.isExamComplete(
          subcategoryId,
          examId,
          isoCode
        );
        return isExamComplete;
      } catch (error) {
        throw error;
      }
  }

  async getLastChildrenForOrphans(orphanVariables, languageId) {
    try {
        // Fonction récursive pour trouver les dernières variables sans enfants
        const findLastChildrenWithoutChildren = async (variableId) => {
            const children = await Variable.find({ parent: variableId });
            if (children.length === 0) {
                // Variable « feuille »
                const variable = await Variable.findById(variableId);
                const translatedName = await getVariableTranslation(variable, languageId);
                return [{
                    _id: variable._id,
                    name: translatedName,
                }];
            }

            const lastChildrenPromises = children.map(child => findLastChildrenWithoutChildren(child._id));
            const lastChildrenArrays = await Promise.all(lastChildrenPromises);
            return lastChildrenArrays.flat();
        };

        // Fonction pour récupérer la traduction d'une variable
        const getVariableTranslation = async (variable, languageId) => {
            const translation = await VariableTranslation.findOne({
                variableId: variable._id,
                languageId
            });
            return translation ? translation.label : variable.name;
        };

        // Pour chaque « orphelin », on récupère ses dernières feuilles
        const responsePromises = orphanVariables.map(async (variable) => {
            const lastChildren = await findLastChildrenWithoutChildren(variable._id);
            const translatedName = await getVariableTranslation(variable, languageId);

            return {
                _id: variable._id,
                name: translatedName,
                lastChildren
            };
        });

        return await Promise.all(responsePromises);
    } catch (error) {
        console.error(error);
        throw new Error('An error occurred while fetching the last children for orphans.');
    }
}

  /**
   * Calculate the score for an imprint.
   * @param {string} imprintId 
   * @param {string} examId (optional, if required by the repository)
   * @returns {Promise<number>}
   */
  async calculateImprintScore(imprintId, examId) {
    try {
        const cacheKey = `${examId}_${imprintId}`;

        // Check if the result is already cached
        const cachedScore = await imprintRepository.getCachedData(cacheKey);
        if (cachedScore) {
            return cachedScore;
        }

        // 1. Fetch all variables associated with the imprint
        const variables = await imprintRepository.findVariablesByImprintId(imprintId);
        const variableMap = this.createVariableMap(variables);

        // 2. Identify leaf variables (those without children)
        const leafVariables = variables.filter(variable => variable.children.length === 0);
        const leafVariableIds = leafVariables.map(v => v._id.toString());

        // 3. Fetch questions, answers, and options
        const questions = await imprintRepository.findQuestionsByVariableIds(leafVariableIds);
        const questionIds = questions.map(q => q._id.toString());

        const answers = await imprintRepository.findAnswersByQuestionIdsAndExamId(questionIds, examId);
        const optionIds = answers.map(a => a.optionId.toString());

        const options = await imprintRepository.findOptionsByIds(optionIds);
        const optionMap = new Map(options.map(option => [option._id.toString(), option]));

        // 4. Calculate weights and values for leaf variables
        this.calculateLeafVariableValues(leafVariables, questions, answers, optionMap);

        // 5. Calculate the total score
        const totalWeight = leafVariables.reduce((sum, variable) => sum + variable.weight, 0);
        let score = this.calculateFinalScore(leafVariables, totalWeight);

        // 6. Cache the score for future use
        await this.imprintRepository.setCachedData(cacheKey, score);

        return score;
    } catch (error) {
        console.error(error);
        throw new Error('An error occurred while calculating the imprint score.');
    }
}

/**
 * Create a map of variables with default values.
 */
createVariableMap(variables) {
    return new Map(
        variables.map(variable => [
            variable._id.toString(),
            {
                ...variable,
                children: [],
                weight: variable.defaultWeight || 0,
                value: 0
            }
        ])
    );
}

/**
 * Calculate the weights and values for leaf variables based on answers and options.
 */
calculateLeafVariableValues(leafVariables, questions, answers, optionMap) {
    leafVariables.forEach(variable => {
        const variableQuestions = questions.filter(q => q.variableId.toString() === variable._id.toString());
        const variableAnswers = variableQuestions.map(q => answers.find(a => a.questionId.toString() === q._id.toString()));

        variableAnswers.forEach(answer => {
            if (answer) {
                const option = optionMap.get(answer.optionId.toString());
                if (option) {
                    const question = questions.find(q => q._id.toString() === answer.questionId.toString());
                    if (question.weighting) {
                        variable.weight = option.value;
                    } else {
                        variable.value = option.value;
                    }
                }
            }
        });
    });
}

/**
 * Calculate the final score based on weights and values.
 */
calculateFinalScore(leafVariables, totalWeight) {
    if (totalWeight === 0) return 0; // Prevent division by zero

    const score = Math.ceil(
        (leafVariables.reduce(
            (sum, variable) => sum + (variable.weight / totalWeight) * variable.value,
            0
        ) / 7) * 1216
    );

    return isNaN(score) ? 0 : score;
}




  /**
   * Build the variable tree (dashboard data) for a given exam.
   * @param {string} examId 
   * @returns {Promise<Object>}
   */
  async buildDashboardData(examId,isoCode) {
    try {
      const dashboardData = await imprintRepository.buildVariableTree(examId,isoCode);
      return dashboardData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate and retrieve files (certificate, dashboard) for a given exam.
   * @param {string} examId 
   * @returns {Promise<any>} - The structure depends on your repository’s implementation
   */
  async getCertificateAndDashboard(examId,isoCode) {
    try {
      const files = await imprintRepository.getFiles(examId,isoCode);
      return files;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error; // Re-throw custom errors to propagate them
    }
    throw FileGenerationError()
    }
  }

  /**
   * Get the confidence index (CCI) for a given exam.
   * @param {string} examId 
   * @returns {Promise<number>}
   */
  async getConfidenceIndex(examId) {
    try {
      const score = await imprintRepository.getConfidenceIndex(examId);
      return score;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get statistics (min, max, average, etc.) for imprints across all exams.
   * @returns {Promise<Array>}
   */
  async getImprintStatistics() {
    try {
      const statistics = await imprintRepository.calculateImprintStatisticsForAllExams();
      return statistics;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get the values of all imprints for a specific exam.
   * @param {string} examId 
   * @returns {Promise<Array>}
   */
  async getImprintsValues(examId) {
    try {
      const values = await imprintRepository.getValueToEachImprint(examId);
      return values;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of an institution for a given person.
   * @param {string} institutionId 
   * @param {string} personId 
   * @returns {Promise<Object>}
   */
  async getEvolutionForInstitution(institutionId, personId) {
    try {
      const data = await imprintRepository.getDatasForEachExamOfInstitution(institutionId, personId);
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of a given person.
   * @param {string} personId 
   * @returns {Promise<Object>}
   */
  async getEvolutionForPerson(personId) {
    try {
      const data = await imprintRepository.getDatasForEachExamOfPerson(personId);
      return data;
    } catch (error) {
      throw error;
    }
  }



async buildVariableTree(examId) {
    try {
        const imprints = await imprintRepository.getAllImprints();
        return await Promise.all(
            imprints.map(async (imprint) => {
                const { isAvailable, variables } = await imprintRepository.buildVariableTreeForImprint(imprint._id, examId);
                return { imprint, isAvailable, variables };
            })
        );
    } catch (error) {
        console.error(error);
        throw new Error('An error occurred while building the variable tree.');
    }
}

async getValuesForEachImprint(examId) {
    try {
        const imprints = await imprintRepository.getAllImprints();
        const responses = await Promise.all(
            imprints.map(async (imprint) => {
                const value = await imprintRepository.calculateImprintValue(imprint._id, examId);
                return { imprint, value };
            })
        );

        return responses.sort((a, b) => a.imprint.number - b.imprint.number).map(response => response.value);
    } catch (error) {
        console.error(error);
        throw new Error('An error occurred while calculating imprint values.');
    }
}

formatDate(date) {
    return new Date(date).toISOString().split('T')[0]; // Format: YYYY-MM-DD
}
  
}

module.exports = new ImprintService();