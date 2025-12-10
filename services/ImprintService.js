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
const NoDataAvailableError = require("../exceptions/imprints/NoDataAvailableError");
const VariablesFetchError = require("../exceptions/imprints/VariablesFetchError");
class ImprintService {
  async getListImprint() {
    try {
      const imprints = await ImprintRepository.getListImprint();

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
      const imprints = await ImprintRepository.getVariablesForImprints(
        imprintId,
        isoCode,
        profilId
      );

      if (!imprints || !imprints.variables || imprints.variables.length === 0) {
        throw new NoDataAvailableError(isoCode);
      }

      return imprints;
    } catch (error) {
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
      const remainingVariables =
        await ImprintRepository.getRemainingVariablesForImprints(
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
    try {
      const evaluationData =
        await ImprintRepository.getVariablesWithEvaluationStatus(
          imprintId,
          isoCode,
          profilId,
          examId
        );
      return evaluationData;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new VariablesFetchError(isoCode);
    }
  }

  /**
   * Check if an exam is complete.
   * @param {string} subcategoryId
   * @param {string} examId
   * @returns {Promise<boolean>}
   */
  async isExamComplete(subcategoryId, examId, isoCode) {
    try {
      const isExamComplete = await ImprintRepository.isExamComplete(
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
      // Function recursive to find the last variables without children
      const findLastChildrenWithoutChildren = async (variableId) => {
        const children = await Variable.find({ parent: variableId });
        if (children.length === 0) {
          const variable = await Variable.findById(variableId);
          const translatedName = await getVariableTranslation(
            variable,
            languageId
          );
          return [
            {
              _id: variable._id,
              name: translatedName,
            },
          ];
        }

        const lastChildrenPromises = children.map((child) =>
          findLastChildrenWithoutChildren(child._id)
        );
        const lastChildrenArrays = await Promise.all(lastChildrenPromises);
        return lastChildrenArrays.flat();
      };

      // Function to retrieve the translation of a variable
      const getVariableTranslation = async (variable, languageId) => {
        const translation = await VariableTranslation.findOne({
          variableId: variable._id,
          languageId,
        });
        return translation ? translation.label : variable.name;
      };

      // For each « orphan », we retrieve its last leaves
      const responsePromises = orphanVariables.map(async (variable) => {
        const lastChildren = await findLastChildrenWithoutChildren(
          variable._id
        );
        const translatedName = await getVariableTranslation(
          variable,
          languageId
        );

        return {
          _id: variable._id,
          name: translatedName,
          lastChildren,
        };
      });

      return await Promise.all(responsePromises);
    } catch (error) {
      throw new Error(
        "An error occurred while fetching the last children for orphans."
      );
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
      const score = await ImprintRepository.calculateImprintValue(
        imprintId,
        examId
      );
      return score;
    } catch (error) {
      console.error(error);
      throw new Error("An error occurred while calculating the imprint score.");
    }
  }

  /**
   * Create a map of variables with default values.
   */
  createVariableMap(variables) {
    return new Map(
      variables.map((variable) => [
        variable._id.toString(),
        {
          ...variable,
          children: [],
          weight: variable.defaultWeight || 0,
          value: 0,
        },
      ])
    );
  }

  /**
   * Calculate the weights and values for leaf variables based on answers and options.
   */
  calculateLeafVariableValues(leafVariables, questions, answers, optionMap) {
    leafVariables.forEach((variable) => {
      const variableQuestions = questions.filter(
        (q) => q.variableId.toString() === variable._id.toString()
      );
      const variableAnswers = variableQuestions.map((q) =>
        answers.find((a) => a.questionId.toString() === q._id.toString())
      );

      variableAnswers.forEach((answer) => {
        if (answer) {
          const option = optionMap.get(answer.optionId.toString());
          if (option) {
            const question = questions.find(
              (q) => q._id.toString() === answer.questionId.toString()
            );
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
        (sum, variable) =>
          sum + (variable.weight / totalWeight) * variable.value,
        0
      ) /
        7) *
        1216
    );

    return isNaN(score) ? 0 : score;
  }

  /**
   * Build the variable tree (dashboard data) for a given exam.
   * @param {string} examId
   * @returns {Promise<Object>}
   */
  async buildDashboardData(examId, isoCode) {
    try {
      const dashboardData = await ImprintRepository.buildVariableTree(
        examId,
        isoCode
      );
      return dashboardData;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate and retrieve files (certificate, dashboard) for a given exam.
   * @param {string} examId
   * @returns {Promise<any>} - The structure depends on your repository's implementation
   */
  async getCertificateAndDashboard(examId, isoCode) {
    try {
      const files = await ImprintRepository.getFiles(examId, isoCode);
      return files;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error; // Re-throw custom errors to propagate them
      }
      throw FileGenerationError();
    }
  }

  /**
   * Get the confidence index (CCI) for a given exam.
   * @param {string} examId
   * @returns {Promise<number>}
   */
  async getConfidenceIndex(examId) {
    try {
      const score = await ImprintRepository.getConfidenceIndex(examId);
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
      const statistics =
        await ImprintRepository.calculateImprintStatisticsForAllExams();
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
      const values = await ImprintRepository.getValueToEachImprint(examId);
      return values;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of an institution for a given person.
   * @param {string} institutionId
   * @param {string} usagerId
   * @returns {Promise<Object>}
   */
  async getEvolutionForInstitution(institutionId, usagerId) {
    try {
      const data = await ImprintRepository.getDatasForEachExamOfInstitution(
        institutionId,
        usagerId
      );
      return data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get confidence index evolution for all exams of a given person.
   * @param {string} usagerId
   * @returns {Promise<Object>}
   */
  async getEvolutionForUsager(usagerId, isoCode) {
    try {
      const data = await ImprintRepository.getDatasForEachExamOfUsager(
        usagerId,
        isoCode
      );
      return data;
    } catch (error) {
      throw error;
    }
  }

  async buildVariableTree(examId) {
    try {
      const imprints = await ImprintRepository.getAllImprints();
      return await Promise.all(
        imprints.map(async (imprint) => {
          const { isAvailable, variables } =
            await ImprintRepository.buildVariableTreeForImprint(
              imprint._id,
              examId
            );
          return { imprint, isAvailable, variables };
        })
      );
    } catch (error) {
      console.error(error);
      throw new Error("An error occurred while building the variable tree.");
    }
  }

  async getValuesForEachImprint(examId) {
    try {
      const imprints = await ImprintRepository.getAllImprints();
      const responses = await Promise.all(
        imprints.map(async (imprint) => {
          const value = await ImprintRepository.calculateImprintValue(
            imprint._id,
            examId
          );
          return { imprint, value };
        })
      );

      return responses
        .sort((a, b) => a.imprint.number - b.imprint.number)
        .map((response) => response.value);
    } catch (error) {
      console.error(error);
      throw new Error("An error occurred while calculating imprint values.");
    }
  }

  formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Generate a certificate for a specific imprint
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language ISO code
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificate(examId, imprintId, isoCode) {
    try {
      return await ImprintRepository.generateImprintCertificate(
        examId,
        imprintId,
        isoCode
      );
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      throw new FileGenerationError(isoCode);
    }
  }

  /**
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code (fr, en, etc.)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificateFromProgram(
    examId,
    imprintId,
    isoCode = "fr"
  ) {
    try {
      return await ImprintRepository.generateImprintCertificateFromProgram(
        examId,
        imprintId,
        isoCode
      );
    } catch (error) {
      logger.error(`Error generating imprint certificate: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new FileGenerationError(isoCode);
    }
  }

  /**
   * Generate a confidence inclusive index certificate for an exam
   * @param {String} examId - ID of the exam
   * @param {String} programId - ID of the program (optional)
   * @param {String} isoCode - Language code (fr, en, etc.)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateIndexCertificateFromProgram(
    examId,
    programId = null,
    isoCode = "fr"
  ) {
    try {
      return await ImprintRepository.generateIndexCertificateFromProgram(
        examId,
        programId,
        isoCode
      );
    } catch (error) {
      logger.error(`Error generating index certificate: ${error.message}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new FileGenerationError(isoCode);
    }
  }

  /**
   * Download certificates for all imprints of an exam
   * @param {String} examId - ID of the exam
   * @param {String} isoCode - Language code (default: 'en')
   * @returns {Promise<Object>} Generated PDF file paths and statistics
   */
  async downloadAllImprintCertificates(examId, isoCode = "en") {
    try {
      logger.info(`Starting certificate generation for exam ${examId}`);

      const result = await ImprintRepository.downloadAllImprintCertificates(
        examId,
        isoCode
      );

      logger.info(
        `Certificate generation completed for exam ${examId}. Generated: ${result.totalGenerated}, Failed: ${result.totalFailed}`
      );

      return {
        success: true,
        data: result,
        message: `Successfully generated ${result.totalGenerated} certificates`,
      };
    } catch (error) {
      logger.error(
        `Error in downloadAllImprintCertificates service: ${error.message}`
      );
      throw error;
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
    try {
      const result = await ImprintRepository.calculatePopulationImprintForExam(
        imprintId,
        examId
      );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return result;
    } catch (error) {
      logger.error("Error calculating population imprint for exam:", error);
      throw error;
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
    try {
      const result = await ImprintRepository.calculateGlobalPopulationIndex(
        examId
      );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return result;
    } catch (error) {
      logger.error("Error calculating global population index:", error);
      throw error;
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
  async calculateProgramPopulationIndex(
    examId,
    programId = null,
    isoCode = "en",
    forceInitialSave = false
  ) {
    try {
      const result = await ImprintRepository.calculateProgramPopulationIndex(
        examId,
        programId,
        forceInitialSave
      );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error calculating program population index:", error);
      throw new ImprintCalculationFailedError(isoCode);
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
  async calculateAuditedProgramPopulationIndex(
    examId,
    programId,
    isoCode = "en"
  ) {
    try {
      const result =
        await ImprintRepository.calculateAuditedProgramPopulationIndex(
          examId,
          programId
        );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        "Error calculating audited program population index:",
        error
      );
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Calculate program population index for a single specific imprint
   * @description Calculate the imprint index for a specific imprint using only the exams of a specific program
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} imprintId - ID of the specific imprint to calculate
   * @param {String} programId - ID of the program to consider (optional, will be derived from exam if not provided)
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>} Calculated index for the specific imprint
   */
  async calculateProgramPopulationIndexForSingleImprint(
    examId,
    imprintId,
    programId = null,
    isoCode = "en"
  ) {
    try {
      const result =
        await ImprintRepository.calculateProgramPopulationIndexForSingleImprint(
          examId,
          imprintId,
          programId
        );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(
        "Error calculating program population index for single imprint:",
        error
      );
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Generate an index certificate for a specific imprint (without program context)
   * @description Generate a certificate showing the index/score for a single imprint
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated PDF certificate
   */
  async generateImprintIndexCertificate(examId, imprintId, isoCode = "fr") {
    try {
      const certificatePath =
        await ImprintRepository.generateImprintIndexCertificate(
          examId,
          imprintId,
          isoCode
        );

      if (!certificatePath) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return certificatePath;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error generating imprint index certificate:", error);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Generate an index certificate from exam data (without program context)
   * @description Generate a certificate showing the global index for an exam
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated PDF certificate
   */
  async generateIndexCertificateFromExam(examId, isoCode = "fr") {
    try {
      const certificatePath =
        await ImprintRepository.generateIndexCertificateFromExam(
          examId,
          isoCode
        );

      if (!certificatePath) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      return certificatePath;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error generating exam index certificate:", error);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Calculate population index for a single imprint and exam
   * @description Uses population-based importance calculation (weighting questions + important options)
   * to calculate the index for one specific imprint. This is similar to calculateGlobalPopulationIndex
   * but returns results for only ONE imprint instead of all imprints.
   *
   * @param {String} imprintId - ID of the imprint to calculate
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} isoCode - Language code (default: 'en')
   * @returns {Promise<Object>} Calculated imprint index value and related data
   * @example
   * const result = await calculateSingleImprintPopulationIndex(
   *   "663a05d5c986d59858066ea9",
   *   "68dd1ed28cbdc2ba4bda3218",
   *   "fr"
   * );
   * // Returns:
   * // {
   * //   imprintId: "663a05d5c986d59858066ea9",
   * //   examId: "68dd1ed28cbdc2ba4bda3218",
   * //   imprintValue: 850,
   * //   value: 850,
   * //   category: "Architect",
   * //   calculationDetails: { ... }
   * // }
   */
  async calculateSingleImprintPopulationIndex(
    imprintId,
    examId,
    isoCode = "en"
  ) {
    try {
      logger.info(
        `Service: Calculating single imprint population index for imprint ${imprintId} and exam ${examId}`
      );

      const result =
        await ImprintRepository.calculateSingleImprintPopulationIndex(
          imprintId,
          examId
        );

      if (!result) {
        throw new ImprintCalculationFailedError(isoCode);
      }

      logger.info(
        `Service: Successfully calculated imprint index: ${result.imprintValue}`
      );

      return result;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error calculating single imprint population index:", error);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Calculate and save initial indices for a project in a program
   * This handles both scenarios:
   * A. Project already evaluated: uses existing exam score
   * B. Project not evaluated: calculates scores after evaluation
   *
   * @param {String} examId - ID of the exam (evaluation)
   * @param {String} programProjectId - ID of the ProgramProject to update
   * @param {String} programId - ID of the program
   * @param {String} isoCode - Language code for error messages
   * @returns {Promise<Object>} Object containing both global and program indices
   */
  async calculateAndSaveInitialIndices(examId, programProjectId, programId, isoCode = "en") {
    try {
      const ProgramProject = require("../models/ProgramProject");
      const Exam = require("../models/Exam");

      logger.info(`Calculating initial indices for exam ${examId}, programProject ${programProjectId}, program ${programId}`);

      // 1. Calculate program-specific index (for initial index)
      const programIndexResult = await this.calculateProgramPopulationIndex(
        examId,
        programId,
        isoCode,
        false // Don't force save yet
      );

      // 2. Calculate global population index (for exam score)
      const globalIndexResult = await this.calculateGlobalPopulationIndex(
        examId,
        isoCode
      );

      // Extract the main score from global index
      const globalScore = globalIndexResult?.globalIndex || globalIndexResult?.score || 0;
      const programScore = programIndexResult?.globalIndex || programIndexResult?.score || 0;

      logger.info(`Calculated scores - Global: ${globalScore}, Program: ${programScore}`);

      // 3. Update the Exam with global score
      await Exam.findByIdAndUpdate(examId, {
        score: globalScore,
        status: "completed"
      });

      logger.info(`Updated exam ${examId} with global score: ${globalScore}`);

      // 4. Update ProgramProject with initial index (program-specific score)
      const programProject = await ProgramProject.findByIdAndUpdate(
        programProjectId,
        {
          initialIndex: {
            examId: examId,
            score: programScore
          }
        },
        { new: true }
      );

      logger.info(`Updated programProject ${programProjectId} with initial index: ${programScore}`);

      return {
        success: true,
        examId,
        programProjectId,
        globalScore,
        programScore,
        programProject,
        globalIndexResult,
        programIndexResult
      };

    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error calculating and saving initial indices:", error);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }
}

module.exports = new ImprintService();
