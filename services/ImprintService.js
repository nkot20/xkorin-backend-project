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

// Models for individual/group evaluation
const Exam = require("../models/Exam");
const ImprintExam = require("../models/Imprint_Exam");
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
    isoCode = "en"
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
    isoCode = "en"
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
  async calculatePopulationImprintForExam(imprintId, examId, isoCode = "en") {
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
  async generateImprintIndexCertificate(examId, imprintId, isoCode = "en") {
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
  async generateIndexCertificateFromExam(examId, isoCode = "en") {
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
   * IMPORTANT: If an individual exam ID is passed, it automatically redirects
   * to use the group exam (parentExamId) for program calculations.
   *
   * @param {String} examId - ID of the exam (evaluation)
   * @param {String} programProjectId - ID of the ProgramProject to update
   * @param {String} programId - ID of the program
   * @param {String} isoCode - Language code for error messages
   * @returns {Promise<Object>} Object containing both global and program indices
   */
  async calculateAndSaveInitialIndices(
    examId,
    programProjectId,
    programId,
    isoCode = "en"
  ) {
    try {
      const ProgramProject = require("../models/ProgramProject");

      logger.info(
        `Calculating initial indices for exam ${examId}, programProject ${programProjectId}, program ${programId}`
      );

      // ===== AUTO-REDIRECT: If individual exam, use group exam =====
      const exam = await Exam.findById(examId).lean();
      if (!exam) {
        throw new ExamNotFoundError();
      }

      let isGroupExam = !exam.parentExamId;

      if (exam.parentExamId) {
        // This is an individual exam → use the group exam parent
        logger.info(
          `Exam ${examId} is individual, redirecting to group exam ${exam.parentExamId}`
        );
        examId = exam.parentExamId.toString();
        isGroupExam = false;
      }

      // Always recalculate group score to ensure status is up to date
      // This will set status to "completed" only if all members have finished
      await this.recalculateGroupScore(examId);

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
      const globalScore =
        globalIndexResult?.globalIndex || globalIndexResult?.score || 0;
      const programScore =
        programIndexResult?.globalIndex || programIndexResult?.score || 0;

      logger.info(
        `Calculated scores - Global: ${globalScore}, Program: ${programScore}`
      );

      // 3. Update the Exam with global score
      // Note: We only update the score here. The status is managed by recalculateGroupScore()
      // which intelligently sets it to "completed" only when all members have finished.
      await Exam.findByIdAndUpdate(examId, {
        score: globalScore,
        // Don't set status here - let recalculateGroupScore handle it
      });

      logger.info(`Updated exam ${examId} with global score: ${globalScore}`);

      // 4. Update ProgramProject with initial index (program-specific score)
      const programProject = await ProgramProject.findByIdAndUpdate(
        programProjectId,
        {
          initialIndex: {
            examId: examId,
            score: programScore,
          },
        },
        { new: true }
      );

      logger.info(
        `Updated programProject ${programProjectId} with initial index: ${programScore}`
      );

      return {
        success: true,
        examId,
        programProjectId,
        globalScore,
        programScore,
        programProject,
        globalIndexResult,
        programIndexResult,
      };
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error("Error calculating and saving initial indices:", error);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  // ===================================================================
  // INDIVIDUAL / GROUP EVALUATION METHODS
  // ===================================================================

  /**
   * Recalculate group exam score as the average of all completed individual exams
   * This is called automatically after each individual exam score is calculated.
   * Also updates the group exam status to "completed" when all members have finished.
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<Object>} Updated group exam with new average score
   */
  async recalculateGroupScore(groupExamId) {
    try {
      const CorporateProject = require("../models/CorporateProject");

      logger.info(`Recalculating group score for exam ${groupExamId}`);

      // Get the group exam to find the project
      const groupExam = await Exam.findById(groupExamId)
        .populate("corporateProjectId")
        .lean();

      if (!groupExam || !groupExam.corporateProjectId) {
        logger.warn(
          `Group exam ${groupExamId} not found or has no corporate project`
        );
        return null;
      }

      // Get project ID
      const projectId = Array.isArray(groupExam.corporateProjectId.projectId)
        ? groupExam.corporateProjectId.projectId[0]
        : groupExam.corporateProjectId.projectId;

      // Count total number of members in the project
      const totalMembers = await CorporateProject.countDocuments({
        projectId: projectId,
      });

      // Find all completed individual exams for this group
      const individualExams = await Exam.find({
        parentExamId: groupExamId,
        status: "completed",
        score: { $ne: null },
      }).lean();

      if (individualExams.length === 0) {
        logger.info(
          `No completed individual exams found for group ${groupExamId}`
        );
        return null;
      }

      // Calculate average score
      const totalScore = individualExams.reduce(
        (sum, exam) => sum + (exam.score || 0),
        0
      );
      const avgScore = Math.round(totalScore / individualExams.length);

      // Determine if all members have completed their evaluations
      const allMembersCompleted = individualExams.length === totalMembers;
      const groupStatus = allMembersCompleted ? "completed" : groupExam.status;

      // Update group exam score and status
      const updatedGroupExam = await Exam.findByIdAndUpdate(
        groupExamId,
        {
          score: avgScore,
          status: groupStatus,
        },
        { new: true }
      );

      logger.info(
        `Recalculated group exam ${groupExamId} score: ${avgScore} (from ${individualExams.length}/${totalMembers} members). Status: ${groupStatus}`
      );

      // Also recalculate ImprintExam scores for the group
      await this.recalculateGroupImprintScores(groupExamId);

      return updatedGroupExam;
    } catch (error) {
      logger.error(`Error recalculating group score: ${error.message}`);
      throw error;
    }
  }

  /**
   * Recalculate all ImprintExam scores for a group exam
   * Each group ImprintExam score becomes the average of individual ImprintExam scores
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<void>}
   */
  async recalculateGroupImprintScores(groupExamId) {
    try {
      logger.info(
        `Recalculating group ImprintExam scores for exam ${groupExamId}`
      );

      // Get all group-level ImprintExams (parentImprintExamId = null)
      const groupImprintExams = await ImprintExam.find({
        examId: groupExamId,
        parentImprintExamId: null,
      }).lean();

      if (groupImprintExams.length === 0) {
        logger.info(`No group ImprintExams found for exam ${groupExamId}`);
        return;
      }

      for (const groupIE of groupImprintExams) {
        // Find all individual ImprintExams that reference this group ImprintExam
        const individualIEs = await ImprintExam.find({
          parentImprintExamId: groupIE._id,
          score: { $ne: null },
        }).lean();

        if (individualIEs.length > 0) {
          // Calculate average score
          const totalScore = individualIEs.reduce(
            (sum, ie) => sum + (ie.score || 0),
            0
          );
          const avgScore = Math.round(totalScore / individualIEs.length);

          // Update group ImprintExam score
          await ImprintExam.findByIdAndUpdate(groupIE._id, {
            score: avgScore,
          });

          logger.info(
            `Updated group ImprintExam ${groupIE._id} (imprint: ${groupIE.imprintId}) score: ${avgScore}`
          );
        }
      }

      logger.info(
        `Completed recalculating ${groupImprintExams.length} group ImprintExam scores`
      );
    } catch (error) {
      logger.error(
        `Error recalculating group ImprintExam scores: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Called after an individual exam score is calculated
   * Updates the individual exam, recalculates group score, and optionally updates program indices
   *
   * @param {String} examId - ID of the individual exam
   * @param {Number} calculatedScore - The calculated score for this exam
   * @param {Boolean} updateProgramIndices - Whether to update program indices automatically
   * @returns {Promise<Object>} Updated exam with recalculated group
   */
  async afterIndividualScoreCalculation(
    examId,
    calculatedScore,
    updateProgramIndices = false
  ) {
    try {
      logger.info(
        `After score calculation for exam ${examId}: score=${calculatedScore}`
      );

      // Update the individual exam score and status
      const exam = await Exam.findByIdAndUpdate(
        examId,
        {
          score: calculatedScore,
          status: "completed",
        },
        { new: true }
      );

      if (!exam) {
        throw new ExamNotFoundError();
      }

      // If this is an individual exam, recalculate the group score
      if (exam.parentExamId) {
        logger.info(
          `Exam ${examId} is individual, recalculating group ${exam.parentExamId}`
        );
        await this.recalculateGroupScore(exam.parentExamId);

        // Optionally update program indices
        if (updateProgramIndices) {
          await this.updateProgramIndicesAfterEvaluation(exam.parentExamId);
        }
      }

      return exam;
    } catch (error) {
      logger.error(
        `Error in afterIndividualScoreCalculation: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Update program indices after an evaluation is completed
   * Finds the ProgramProject and recalculates initial indices
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<Object|null>} Updated program indices or null
   */
  async updateProgramIndicesAfterEvaluation(groupExamId) {
    try {
      const CorporateProject = require("../models/CorporateProject");
      const ProgramProject = require("../models/ProgramProject");

      // Get the group exam and its CorporateProject
      const groupExam = await Exam.findById(groupExamId)
        .populate("corporateProjectId")
        .lean();

      if (!groupExam || !groupExam.corporateProjectId) {
        logger.warn(
          `Could not find group exam or CorporateProject for ${groupExamId}`
        );
        return null;
      }

      // Get the project ID
      const projectId = Array.isArray(groupExam.corporateProjectId.projectId)
        ? groupExam.corporateProjectId.projectId[0]
        : groupExam.corporateProjectId.projectId;

      // Find the ProgramProject
      const programProject = await ProgramProject.findOne({
        projectId: projectId,
      }).lean();

      if (!programProject) {
        logger.info(
          `No ProgramProject found for project ${projectId} - skipping program index update`
        );
        return null;
      }

      // Recalculate and save initial indices
      const result = await this.calculateAndSaveInitialIndices(
        groupExamId,
        programProject._id.toString(),
        programProject.programId.toString()
      );

      logger.info(
        `Auto-updated program indices after individual evaluation. Global: ${result.globalScore}, Program: ${result.programScore}`
      );

      return result;
    } catch (error) {
      logger.error(
        `Error updating program indices after evaluation: ${error.message}`
      );
      // Don't throw - this is an optional operation
      return null;
    }
  }

  /**
   * Create or link ImprintExam for an individual exam
   * Links individual ImprintExam to the group ImprintExam
   *
   * @param {String} examId - ID of the individual exam
   * @param {String} imprintId - ID of the imprint
   * @param {Number} score - Calculated score for this imprint
   * @returns {Promise<Object>} Created or updated ImprintExam
   */
  async createImprintExamForIndividual(examId, imprintId, score) {
    try {
      const exam = await Exam.findById(examId).lean();

      if (!exam) {
        throw new ExamNotFoundError();
      }

      let parentImprintExamId = null;

      // If this is an individual exam, find or create the parent group ImprintExam
      if (exam.parentExamId) {
        // Find the group ImprintExam
        let groupImprintExam = await ImprintExam.findOne({
          examId: exam.parentExamId,
          imprintId: imprintId,
          parentImprintExamId: null,
        }).lean();

        // Create group ImprintExam if it doesn't exist
        if (!groupImprintExam) {
          groupImprintExam = await ImprintExam.create({
            examId: exam.parentExamId,
            imprintId: imprintId,
            parentImprintExamId: null,
            score: null, // Will be calculated as average later
            status: "Active",
          });
          logger.info(
            `Created group ImprintExam for imprint ${imprintId} and group exam ${exam.parentExamId}`
          );
        }

        parentImprintExamId = groupImprintExam._id;
      }

      // Create or update the ImprintExam for this exam
      const imprintExam = await ImprintExam.findOneAndUpdate(
        {
          examId: examId,
          imprintId: imprintId,
        },
        {
          examId: examId,
          imprintId: imprintId,
          parentImprintExamId: parentImprintExamId,
          score: score,
          status: "Completed",
        },
        { upsert: true, new: true }
      );

      logger.info(
        `Created/updated ImprintExam for exam ${examId}, imprint ${imprintId}, score: ${score}`
      );

      // If this is an individual exam, trigger recalculation of group ImprintExam score
      if (parentImprintExamId) {
        await this.recalculateSingleGroupImprintScore(parentImprintExamId);
      }

      return imprintExam;
    } catch (error) {
      logger.error(
        `Error creating ImprintExam for individual: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Recalculate a single group ImprintExam score
   *
   * @param {String} groupImprintExamId - ID of the group ImprintExam
   * @returns {Promise<Object>} Updated group ImprintExam
   */
  async recalculateSingleGroupImprintScore(groupImprintExamId) {
    try {
      // Find all individual ImprintExams
      const individualIEs = await ImprintExam.find({
        parentImprintExamId: groupImprintExamId,
        score: { $ne: null },
      }).lean();

      if (individualIEs.length === 0) {
        return null;
      }

      // Calculate average
      const totalScore = individualIEs.reduce(
        (sum, ie) => sum + (ie.score || 0),
        0
      );
      const avgScore = Math.round(totalScore / individualIEs.length);

      // Update
      const updated = await ImprintExam.findByIdAndUpdate(
        groupImprintExamId,
        { score: avgScore },
        { new: true }
      );

      logger.info(
        `Recalculated single group ImprintExam ${groupImprintExamId} score: ${avgScore}`
      );

      return updated;
    } catch (error) {
      logger.error(
        `Error recalculating single group ImprintExam score: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Get evaluation status for a group (completion rate and scores)
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<Object>} Evaluation status with details
   */
  async getGroupEvaluationStatus(groupExamId) {
    try {
      const CorporateProject = require("../models/CorporateProject");

      const groupExam = await Exam.findById(groupExamId)
        .populate("corporateProjectId")
        .lean();

      if (!groupExam) {
        throw new ExamNotFoundError();
      }

      // Get project ID
      const projectId = Array.isArray(groupExam.corporateProjectId?.projectId)
        ? groupExam.corporateProjectId.projectId[0]
        : groupExam.corporateProjectId?.projectId;

      // Get all members (CorporateProjects) for this project
      const allMembers = await CorporateProject.find({
        projectId: projectId,
      }).lean();

      // Get all individual exams
      const individualExams = await Exam.find({
        parentExamId: groupExamId,
      }).lean();

      const completedExams = individualExams.filter(
        (e) => e.status === "completed"
      );

      return {
        groupExamId,
        groupScore: groupExam.score,
        groupStatus: groupExam.status,
        totalMembers: allMembers.length,
        evaluatedMembers: individualExams.length,
        completedEvaluations: completedExams.length,
        completionRate:
          allMembers.length > 0
            ? Math.round((completedExams.length / allMembers.length) * 100)
            : 0,
        averageIndividualScore:
          completedExams.length > 0
            ? Math.round(
                completedExams.reduce((sum, e) => sum + (e.score || 0), 0) /
                  completedExams.length
              )
            : null,
      };
    } catch (error) {
      logger.error(`Error getting group evaluation status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get the score of a specific imprint for an exam in a program
   * Handles both group exams and individual exams
   * Auto-calculates scores if they don't exist yet when in a program context
   * @param {String} examId - ID of the exam (can be group or individual exam)
   * @param {String} imprintId - ID of the imprint
   * @param {String} programId - ID of the program (optional)
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>} Imprint score information
   */
  async getImprintProgramScore(
    examId,
    imprintId,
    programId = null,
    isoCode = "en"
  ) {
    try {
      const CorporateProject = require("../models/CorporateProject");
      const ProgramProject = require("../models/ProgramProject");

      logger.info(
        `Getting imprint program score for exam ${examId}, imprint ${imprintId}, program ${programId}`
      );

      // 1. Get the exam to determine if it's a group or individual exam
      const exam = await Exam.findById(examId).lean();
      if (!exam) {
        throw new ExamNotFoundError(isoCode);
      }

      // 2. Determine the actual exam to use for score retrieval
      let targetExamId = examId;
      let isIndividualExam = false;

      if (exam.parentExamId) {
        // This is an individual exam - we may want to get either:
        // - The individual score (from this exam)
        // - Or the group score (from parent exam)
        // For now, we'll get the individual score
        isIndividualExam = true;
        targetExamId = examId; // Use the individual exam
      } else {
        // This is a group exam
        targetExamId = examId;
      }

      // 3. Get program info if not provided (we need it for auto-calculation)
      if (!programId) {
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        ).lean();

        if (
          corporateProject &&
          corporateProject.projectId &&
          corporateProject.projectId.length > 0
        ) {
          const projectId = corporateProject.projectId[0];
          const programProject = await ProgramProject.findOne({
            projectId: projectId,
          }).lean();

          if (programProject) {
            programId = programProject.programId.toString();
          }
        }
      }

      // 4. Get the Imprint_Exam score
      let imprintExam = await ImprintExam.findOne({
        examId: targetExamId,
        imprintId: imprintId,
      })
        .populate("imprintId", "name")
        .lean();

      // 5. AUTO-CALCULATION: If ImprintExam doesn't exist and we're in a program, calculate it
      if (!imprintExam && programId) {
        logger.info(
          `No ImprintExam found for exam ${targetExamId}. Auto-calculating scores in program context...`
        );

        try {
          // Calculate the program population index (this creates all ImprintExam records)
          await this.calculateProgramPopulationIndex(
            targetExamId,
            programId,
            isoCode,
            true
          );

          logger.info(
            `Successfully calculated program population index for exam ${targetExamId}`
          );

          // Now try to get the ImprintExam again
          imprintExam = await ImprintExam.findOne({
            examId: targetExamId,
            imprintId: imprintId,
          })
            .populate("imprintId", "name")
            .lean();

          if (!imprintExam) {
            logger.error(
              `ImprintExam still not found after calculation for exam ${targetExamId} and imprint ${imprintId}`
            );
            throw new NoDataAvailableError(isoCode);
          }
        } catch (calcError) {
          logger.error(
            `Error during auto-calculation for exam ${targetExamId}: ${calcError.message}`
          );
          if (calcError instanceof CustomError) {
            throw calcError;
          }
          throw new ImprintCalculationFailedError(isoCode);
        }
      } else if (!imprintExam) {
        // No ImprintExam and no program context - cannot auto-calculate
        logger.warn(
          `No Imprint_Exam found for exam ${targetExamId} and imprint ${imprintId}, and no program context for auto-calculation`
        );
        throw new NoDataAvailableError(isoCode);
      }

      // 6. Determine category based on score using the same logic as repository
      const score = imprintExam.score || 0;
      const category = ImprintRepository.determineCategory(score);

      // 7. Prepare result in the same format as calculateProgramPopulationIndexForSingleImprint
      const imprintResult = {
        imprintId: imprintExam.imprintId._id,
        imprintName: imprintExam.imprintId.name,
        indexValue: imprintExam.score,
        category: category,
      };

      const resultData = {
        examId: targetExamId,
        programId: programId,
        imprintId: imprintId,
        imprintResult: imprintResult,
        isIndividualExam: isIndividualExam,
        parentExamId: exam.parentExamId || null,
        status: imprintExam.status,
      };

      logger.info(
        `Successfully retrieved imprint score: ${imprintExam.score} for imprint ${imprintId}`
      );

      return resultData;
    } catch (error) {
      if (error instanceof CustomError) {
        throw error;
      }
      logger.error(`Error getting imprint program score: ${error.message}`);
      throw new ImprintCalculationFailedError(isoCode);
    }
  }

  /**
   * Generate certificates for all projects in a program (ZIP)
   * @param {String} programId - ID of the program
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated ZIP file
   */
  async generateAllProgramCertificates(programId, isoCode = "en") {
    const archiver = require("archiver");
    const fs = require("fs").promises;
    const fsSync = require("fs");
    const path = require("path");
    const ProgramProject = require("../models/ProgramProject");
    const CorporateProject = require("../models/CorporateProject");
    const Exam = require("../models/Exam");
    const Project = require("../models/Project");
    const Program = require("../models/Program");

    let tempDir = null;
    const certificatePaths = [];

    try {
      logger.info(`Generating all certificates for program ${programId}`);

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Get all projects in the program
      const programProjects = await ProgramProject.find({ programId }).lean();
      if (programProjects.length === 0) {
        throw new Error("No projects found in this program");
      }

      const projectIds = programProjects.map((pp) => pp.projectId);

      // 3. Find all group exams for these projects (optimized with single query)
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
        isOwner: true, // Only owner's corporate project (for group exam)
      }).lean();

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      const groupExams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        parentExamId: null, // Only group exams
        status: "completed",
      }).lean();

      if (groupExams.length === 0) {
        throw new Error("No completed group exams found for this program");
      }

      // 4. Create temp directory for ZIP
      tempDir = path.join(
        __dirname,
        "../temp",
        `program_${programId}_${Date.now()}`
      );
      await fs.mkdir(tempDir, { recursive: true });

      // 5. Generate all certificates in parallel
      logger.info(
        `Generating ${groupExams.length} certificates in parallel...`
      );

      const certificatePromises = groupExams.map(async (exam) => {
        try {
          const certificatePath =
            await ImprintRepository.generateIndexCertificateFromExam(
              exam._id.toString(),
              isoCode
            );

          // Find project name
          const corporateProject = corporateProjects.find(
            (cp) => cp._id.toString() === exam.corporateProjectId.toString()
          );

          let projectName = `project_${exam._id}`;
          if (corporateProject) {
            const projectId = Array.isArray(corporateProject.projectId)
              ? corporateProject.projectId[0]
              : corporateProject.projectId;
            const project = await Project.findById(projectId).lean();
            projectName = project?.title || projectName;
          }

          return {
            path: certificatePath,
            name: `${projectName.replace(
              /[/\\?%*:|"<>]/g,
              "_"
            )}_certificate.pdf`, // Sanitize filename
          };
        } catch (certError) {
          logger.error(
            `Error generating certificate for exam ${exam._id}: ${certError.message}`
          );
          return null;
        }
      });

      const certificateResults = await Promise.all(certificatePromises);
      const validCertificates = certificateResults.filter(
        (cert) => cert !== null
      );

      if (validCertificates.length === 0) {
        throw new Error("Failed to generate any certificates");
      }

      logger.info(
        `Successfully generated ${validCertificates.length}/${groupExams.length} certificates`
      );

      // 6. Create ZIP
      const zipPath = path.join(tempDir, `certificates.zip`);
      const output = fsSync.createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipPromise = new Promise((resolve, reject) => {
        output.on("close", () => {
          logger.info(`ZIP created: ${archive.pointer()} bytes`);
          resolve(zipPath);
        });
        archive.on("error", reject);
        output.on("error", reject);
      });

      archive.pipe(output);

      // Add all certificates to ZIP
      validCertificates.forEach(({ path: certPath, name }) => {
        archive.file(certPath, { name });
        certificatePaths.push(certPath);
      });

      await archive.finalize();
      const finalZipPath = await zipPromise;

      // 7. Cleanup individual certificate files
      await Promise.all(
        certificatePaths.map((certPath) =>
          fs
            .unlink(certPath)
            .catch((err) =>
              logger.warn(
                `Failed to delete temp certificate ${certPath}: ${err.message}`
              )
            )
        )
      );

      return finalZipPath;
    } catch (error) {
      logger.error(
        `Error generating all program certificates: ${error.message}`
      );

      // Cleanup on error
      if (tempDir) {
        await fs
          .rm(tempDir, { recursive: true, force: true })
          .catch((err) =>
            logger.warn(`Failed to cleanup temp dir ${tempDir}: ${err.message}`)
          );
      }

      throw error;
    }
  }

  /**
   * Generate certificate for one project in a program (group exam)
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated certificate
   */
  async generateProjectCertificate(programId, projectId, isoCode = "en") {
    try {
      const ProgramProject = require("../models/ProgramProject");
      const CorporateProject = require("../models/CorporateProject");
      const Exam = require("../models/Exam");
      const Program = require("../models/Program");

      logger.info(
        `Generating certificate for project ${projectId} in program ${programId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 3. Find the group exam (owner's corporate project)
      const corporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!corporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: corporateProject._id,
        parentExamId: null, // Group exam
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found for this project");
      }

      if (groupExam.status !== "completed") {
        throw new Error("Group exam is not completed yet");
      }

      // 4. Generate the certificate
      logger.info(`Generating certificate for group exam ${groupExam._id}`);
      const certificatePath =
        await ImprintRepository.generateIndexCertificateFromExam(
          groupExam._id.toString(),
          isoCode
        );

      logger.info(`Certificate generated successfully at ${certificatePath}`);
      return certificatePath;
    } catch (error) {
      logger.error(`Error generating project certificate: ${error.message}`, {
        programId,
        projectId,
        error: error.stack,
      });
      throw error;
    }
  }

  /**
   * Generate certificates for all team members of a project (ZIP)
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated ZIP file
   */
  async generateTeamCertificates(programId, projectId, isoCode = "en") {
    const archiver = require("archiver");
    const fs = require("fs").promises;
    const fsSync = require("fs");
    const path = require("path");
    const ProgramProject = require("../models/ProgramProject");
    const CorporateProject = require("../models/CorporateProject");
    const Exam = require("../models/Exam");
    const UserOrganisation = require("../models/UserOrganisation");
    const Program = require("../models/Program");

    let tempDir = null;
    const certificatePaths = [];

    try {
      logger.info(
        `Generating team certificates for project ${projectId} in program ${programId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 3. Find the group exam
      const ownerCorporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!ownerCorporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: ownerCorporateProject._id,
        parentExamId: null,
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found");
      }

      // 4. Find all individual exams for this group
      const individualExams = await Exam.find({
        parentExamId: groupExam._id,
        status: "completed",
      })
        .populate("corporateProjectId")
        .lean();

      if (individualExams.length === 0) {
        throw new Error("No completed individual exams found for this project");
      }

      logger.info(`Found ${individualExams.length} completed individual exams`);

      // 5. Create temp directory for ZIP
      tempDir = path.join(
        __dirname,
        "../temp",
        `project_${projectId}_${Date.now()}`
      );
      await fs.mkdir(tempDir, { recursive: true });

      // 6. Generate all certificates in parallel
      logger.info(
        `Generating ${individualExams.length} certificates in parallel...`
      );

      const certificatePromises = individualExams.map(async (exam) => {
        try {
          const certificatePath =
            await ImprintRepository.generateIndexCertificateFromExam(
              exam._id.toString(),
              isoCode
            );

          // Get member name
          const corporateProject = exam.corporateProjectId;
          const userOrgId =
            corporateProject.userOrganisationId?.[0] ||
            corporateProject.userOrganisationId;

          const userOrg = await UserOrganisation.findById(userOrgId)
            .populate("user_id")
            .lean();
          const userName =
            userOrg?.user_id?.[0]?.name ||
            userOrg?.user_id?.name ||
            `member_${exam._id}`;

          return {
            path: certificatePath,
            name: `${userName.replace(/[/\\?%*:|"<>]/g, "_")}_certificate.pdf`, // Sanitize filename
          };
        } catch (certError) {
          logger.error(
            `Error generating certificate for exam ${exam._id}: ${certError.message}`
          );
          return null;
        }
      });

      const certificateResults = await Promise.all(certificatePromises);
      const validCertificates = certificateResults.filter(
        (cert) => cert !== null
      );

      if (validCertificates.length === 0) {
        throw new Error("Failed to generate any team member certificates");
      }

      logger.info(
        `Successfully generated ${validCertificates.length}/${individualExams.length} certificates`
      );

      // 7. Create ZIP
      const zipPath = path.join(tempDir, `team_certificates.zip`);
      const output = fsSync.createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipPromise = new Promise((resolve, reject) => {
        output.on("close", () => {
          logger.info(`ZIP created: ${archive.pointer()} bytes`);
          resolve(zipPath);
        });
        archive.on("error", reject);
        output.on("error", reject);
      });

      archive.pipe(output);

      // Add all certificates to ZIP
      validCertificates.forEach(({ path: certPath, name }) => {
        archive.file(certPath, { name });
        certificatePaths.push(certPath);
      });

      await archive.finalize();
      const finalZipPath = await zipPromise;

      // 8. Cleanup individual certificate files
      await Promise.all(
        certificatePaths.map((certPath) =>
          fs
            .unlink(certPath)
            .catch((err) =>
              logger.warn(
                `Failed to delete temp certificate ${certPath}: ${err.message}`
              )
            )
        )
      );

      return finalZipPath;
    } catch (error) {
      logger.error(`Error generating team certificates: ${error.message}`, {
        programId,
        projectId,
        error: error.stack,
      });

      // Cleanup on error
      if (tempDir) {
        await fs
          .rm(tempDir, { recursive: true, force: true })
          .catch((err) =>
            logger.warn(`Failed to cleanup temp dir ${tempDir}: ${err.message}`)
          );
      }

      throw error;
    }
  }

  /**
   * Generate an imprint certificate for a project (group exam)
   * Uses the ImprintExam parent score which is the average of all team members' scores for that imprint
   *
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated certificate
   */
  async generateProjectImprintCertificate(
    programId,
    projectId,
    imprintId,
    isoCode = "en"
  ) {
    try {
      const ProgramProject = require("../models/ProgramProject");
      const CorporateProject = require("../models/CorporateProject");
      const Program = require("../models/Program");

      logger.info(
        `Generating imprint certificate for project ${projectId}, imprint ${imprintId} in program ${programId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 3. Find the group exam (owner's corporate project)
      const corporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!corporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: corporateProject._id,
        parentExamId: null, // Group exam
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found for this project");
      }

      // 4. Check if we have the ImprintExam parent (group) score
      const groupImprintExam = await ImprintExam.findOne({
        examId: groupExam._id,
        imprintId: imprintId,
        parentImprintExamId: null, // This is the parent (group) ImprintExam
      }).lean();

      if (!groupImprintExam || groupImprintExam.score === null) {
        // If no score yet, try to recalculate it
        await this.recalculateGroupImprintScores(groupExam._id);

        // Fetch again after recalculation
        const updatedGroupImprintExam = await ImprintExam.findOne({
          examId: groupExam._id,
          imprintId: imprintId,
          parentImprintExamId: null,
        }).lean();

        if (
          !updatedGroupImprintExam ||
          updatedGroupImprintExam.score === null
        ) {
          throw new Error(
            "No imprint score available for this project. Team members need to complete evaluations first."
          );
        }
        // Use the updated score
        groupImprintExam.score = updatedGroupImprintExam.score;
      }

      // 5. Generate the certificate using the repository
      // Use generateImprintCertificateFromProgram for program context
      logger.info(
        `Generating imprint certificate for group exam ${groupExam._id}, imprint ${imprintId}`
      );
      const certificatePath =
        await ImprintRepository.generateImprintCertificateFromProgram(
          groupExam._id.toString(),
          imprintId,
          isoCode,
          groupImprintExam.score // Pass the precomputed score
        );

      logger.info(
        `Imprint certificate generated successfully at ${certificatePath}`
      );
      return certificatePath;
    } catch (error) {
      logger.error(
        `Error generating project imprint certificate: ${error.message}`,
        {
          programId,
          projectId,
          imprintId,
          error: error.stack,
        }
      );
      throw error;
    }
  }

  /**
   * Generate imprint certificates for all team members of a project (ZIP)
   * Each certificate shows the member's individual score for the specific imprint
   *
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated ZIP file
   */
  async generateTeamImprintCertificates(
    programId,
    projectId,
    imprintId,
    isoCode = "en"
  ) {
    const archiver = require("archiver");
    const fs = require("fs").promises;
    const fsSync = require("fs");
    const path = require("path");
    const ProgramProject = require("../models/ProgramProject");
    const CorporateProject = require("../models/CorporateProject");
    const UserOrganisation = require("../models/UserOrganisation");
    const Program = require("../models/Program");
    const Imprint = require("../models/Imprint");

    let tempDir = null;
    const certificatePaths = [];

    try {
      logger.info(
        `Generating team imprint certificates for project ${projectId}, imprint ${imprintId} in program ${programId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Get imprint name for file naming
      const imprint = await Imprint.findById(imprintId).lean();
      if (!imprint) {
        throw new Error("Imprint not found");
      }

      let imprintName = imprint.name;
      if (typeof imprintName === "object" && imprintName !== null) {
        imprintName =
          imprintName[isoCode] || imprintName.en || imprintName.fr || "Unknown";
      }

      // 3. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 4. Find the group exam
      const ownerCorporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!ownerCorporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: ownerCorporateProject._id,
        parentExamId: null,
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found");
      }

      // 5. Find all individual exams for this group with completed status
      const individualExams = await Exam.find({
        parentExamId: groupExam._id,
        status: "completed",
      })
        .populate("corporateProjectId")
        .lean();

      if (individualExams.length === 0) {
        throw new Error("No completed individual exams found for this project");
      }

      // 6. Filter to only those with ImprintExam scores for the specific imprint
      const examsWithImprintScores = [];
      for (const exam of individualExams) {
        const imprintExam = await ImprintExam.findOne({
          examId: exam._id,
          imprintId: imprintId,
          score: { $ne: null },
        }).lean();

        if (imprintExam) {
          examsWithImprintScores.push({ exam, imprintExam });
        }
      }

      if (examsWithImprintScores.length === 0) {
        throw new Error(
          "No completed imprint evaluations found for this project"
        );
      }

      logger.info(
        `Found ${examsWithImprintScores.length} exams with imprint scores`
      );

      // 7. Create temp directory for ZIP
      tempDir = path.join(
        __dirname,
        "../temp",
        `project_${projectId}_imprint_${imprintId}_${Date.now()}`
      );
      await fs.mkdir(tempDir, { recursive: true });

      // 8. Generate all certificates in parallel
      logger.info(
        `Generating ${examsWithImprintScores.length} imprint certificates in parallel...`
      );

      const certificatePromises = examsWithImprintScores.map(
        async ({ exam, imprintExam }) => {
          try {
            const certificatePath =
              await ImprintRepository.generateImprintCertificateFromProgram(
                exam._id.toString(),
                imprintId,
                isoCode,
                imprintExam.score // Pass the precomputed score
              );

            // Get member name
            const corporateProject = exam.corporateProjectId;
            const userOrgId =
              corporateProject.userOrganisationId?.[0] ||
              corporateProject.userOrganisationId;

            const userOrg = await UserOrganisation.findById(userOrgId)
              .populate("user_id")
              .lean();
            const userName =
              userOrg?.user_id?.[0]?.name ||
              userOrg?.user_id?.name ||
              `member_${exam._id}`;

            return {
              path: certificatePath,
              name: `${userName.replace(
                /[/\\?%*:|"<>]/g,
                "_"
              )}_${imprintName.replace(/[/\\?%*:|"<>]/g, "_")}_certificate.pdf`,
            };
          } catch (certError) {
            logger.error(
              `Error generating imprint certificate for exam ${exam._id}: ${certError.message}`
            );
            return null;
          }
        }
      );

      const certificateResults = await Promise.all(certificatePromises);
      const validCertificates = certificateResults.filter(
        (cert) => cert !== null
      );

      if (validCertificates.length === 0) {
        throw new Error(
          "Failed to generate any team member imprint certificates"
        );
      }

      logger.info(
        `Successfully generated ${validCertificates.length}/${examsWithImprintScores.length} certificates`
      );

      // 9. Create ZIP
      const zipPath = path.join(tempDir, `team_imprint_certificates.zip`);
      const output = fsSync.createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipPromise = new Promise((resolve, reject) => {
        output.on("close", () => {
          logger.info(`ZIP created: ${archive.pointer()} bytes`);
          resolve(zipPath);
        });
        archive.on("error", reject);
        output.on("error", reject);
      });

      archive.pipe(output);

      // Add all certificates to ZIP
      validCertificates.forEach(({ path: certPath, name }) => {
        archive.file(certPath, { name });
        certificatePaths.push(certPath);
      });

      await archive.finalize();
      const finalZipPath = await zipPromise;

      // 10. Cleanup individual certificate files
      await Promise.all(
        certificatePaths.map((certPath) =>
          fs
            .unlink(certPath)
            .catch((err) =>
              logger.warn(
                `Failed to delete temp certificate ${certPath}: ${err.message}`
              )
            )
        )
      );

      return finalZipPath;
    } catch (error) {
      logger.error(
        `Error generating team imprint certificates: ${error.message}`,
        {
          programId,
          projectId,
          imprintId,
          error: error.stack,
        }
      );

      // Cleanup on error
      if (tempDir) {
        await fs
          .rm(tempDir, { recursive: true, force: true })
          .catch((err) =>
            logger.warn(`Failed to cleanup temp dir ${tempDir}: ${err.message}`)
          );
      }

      throw error;
    }
  }

  /**
   * Generate an imprint certificate for a specific member of a project
   * Uses the ImprintExam score for the individual exam
   *
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} memberId - ID of the team member (User or UserOrganisation)
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated certificate
   */
  async generateMemberImprintCertificate(
    programId,
    projectId,
    memberId,
    imprintId,
    isoCode = "en"
  ) {
    try {
      const ProgramProject = require("../models/ProgramProject");
      const CorporateProject = require("../models/CorporateProject");
      const Program = require("../models/Program");
      const User = require("../models/User");

      logger.info(
        `Generating imprint certificate for member ${memberId}, project ${projectId}, imprint ${imprintId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 3. Find the group exam
      const ownerCorporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!ownerCorporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: ownerCorporateProject._id,
        parentExamId: null,
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found");
      }

      // 4. Find the member's individual exam
      // First, try to find by User ID
      let memberExam = null;

      // Get all individual exams for this group
      const individualExams = await Exam.find({
        parentExamId: groupExam._id,
      })
        .populate({
          path: "corporateProjectId",
          populate: {
            path: "userOrganisationId",
            populate: {
              path: "user_id",
            },
          },
        })
        .lean();

      for (const exam of individualExams) {
        const corpProject = exam.corporateProjectId;
        if (!corpProject) continue;

        const userOrgIds = Array.isArray(corpProject.userOrganisationId)
          ? corpProject.userOrganisationId
          : [corpProject.userOrganisationId];

        for (const userOrg of userOrgIds) {
          if (!userOrg) continue;

          const userIds = Array.isArray(userOrg.user_id)
            ? userOrg.user_id
            : [userOrg.user_id];

          for (const user of userIds) {
            if (!user) continue;
            const userId = user._id?.toString() || user.toString();

            if (userId === memberId || userOrg._id?.toString() === memberId) {
              memberExam = exam;
              break;
            }
          }
          if (memberExam) break;
        }
        if (memberExam) break;
      }

      if (!memberExam) {
        throw new Error("Member exam not found in this project");
      }

      // 5. Check if the member has an ImprintExam score for this imprint
      const imprintExam = await ImprintExam.findOne({
        examId: memberExam._id,
        imprintId: imprintId,
        score: { $ne: null },
      }).lean();

      if (!imprintExam) {
        throw new Error("Member has not completed evaluation for this imprint");
      }

      // 6. Generate the certificate
      // Use generateImprintCertificateFromProgram for program context
      logger.info(
        `Generating imprint certificate for member exam ${memberExam._id}, imprint ${imprintId}`
      );
      const certificatePath =
        await ImprintRepository.generateImprintCertificateFromProgram(
          memberExam._id.toString(),
          imprintId,
          isoCode,
          imprintExam.score // Pass the precomputed score
        );

      logger.info(
        `Member imprint certificate generated successfully at ${certificatePath}`
      );
      return certificatePath;
    } catch (error) {
      logger.error(
        `Error generating member imprint certificate: ${error.message}`,
        {
          programId,
          projectId,
          memberId,
          imprintId,
          error: error.stack,
        }
      );
      throw error;
    }
  }

  /**
   * Generate all imprint certificates for a project (ZIP with one certificate per imprint)
   * Uses the ImprintExam parent scores which are averages of team members
   *
   * @param {String} programId - ID of the program
   * @param {String} projectId - ID of the project
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated ZIP file
   */
  async generateAllProjectImprintCertificates(
    programId,
    projectId,
    isoCode = "en"
  ) {
    const archiver = require("archiver");
    const fs = require("fs").promises;
    const fsSync = require("fs");
    const path = require("path");
    const ProgramProject = require("../models/ProgramProject");
    const CorporateProject = require("../models/CorporateProject");
    const Program = require("../models/Program");
    const Imprint = require("../models/Imprint");
    const Project = require("../models/Project");

    let tempDir = null;
    const certificatePaths = [];

    try {
      logger.info(
        `Generating all imprint certificates for project ${projectId} in program ${programId}`
      );

      // 1. Validate program exists
      const program = await Program.findById(programId).lean();
      if (!program) {
        throw new Error("Program not found");
      }

      // 2. Get project name
      const project = await Project.findById(projectId).lean();
      if (!project) {
        throw new Error("Project not found");
      }
      const projectName =
        project.title || project.name || `Project ${projectId}`;

      // 3. Verify project is in program
      const programProject = await ProgramProject.findOne({
        programId,
        projectId,
      }).lean();

      if (!programProject) {
        throw new Error("Project not found in this program");
      }

      // 4. Find the group exam
      const corporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!corporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: corporateProject._id,
        parentExamId: null,
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found for this project");
      }

      // 5. Get all ImprintExams (parent/group level) for this project
      const groupImprintExams = await ImprintExam.find({
        examId: groupExam._id,
        parentImprintExamId: null,
        score: { $ne: null },
      }).lean();

      if (groupImprintExams.length === 0) {
        throw new Error(
          "No imprint scores available for this project. Team members need to complete evaluations first."
        );
      }

      logger.info(
        `Found ${groupImprintExams.length} imprints with scores for project ${projectId}`
      );

      // 6. Create temp directory for ZIP
      tempDir = path.join(
        __dirname,
        "../temp",
        `project_${projectId}_imprints_${Date.now()}`
      );
      await fs.mkdir(tempDir, { recursive: true });

      // 7. Generate all certificates in parallel
      logger.info(
        `Generating ${groupImprintExams.length} imprint certificates in parallel...`
      );

      const certificatePromises = groupImprintExams.map(
        async (groupImprintExam) => {
          try {
            const imprintId = groupImprintExam.imprintId.toString();

            const certificatePath =
              await ImprintRepository.generateImprintCertificateFromProgram(
                groupExam._id.toString(),
                imprintId,
                isoCode,
                groupImprintExam.score, // Pass the precomputed score
                projectName // Pass the project name as recipientName
              );

            // Get imprint name for file naming
            const imprint = await Imprint.findById(imprintId).lean();
            let imprintName = imprint?.name || `imprint_${imprintId}`;
            if (typeof imprintName === "object" && imprintName !== null) {
              imprintName =
                imprintName[isoCode] ||
                imprintName.en ||
                imprintName.fr ||
                "Unknown";
            }

            return {
              path: certificatePath,
              name: `${imprintName.replace(
                /[/\\?%*:|"<>]/g,
                "_"
              )}_certificate.pdf`,
            };
          } catch (certError) {
            logger.error(
              `Error generating certificate for imprint ${groupImprintExam.imprintId}: ${certError.message}`
            );
            return null;
          }
        }
      );

      const certificateResults = await Promise.all(certificatePromises);
      const validCertificates = certificateResults.filter(
        (cert) => cert !== null
      );

      if (validCertificates.length === 0) {
        throw new Error("Failed to generate any imprint certificates");
      }

      logger.info(
        `Successfully generated ${validCertificates.length}/${groupImprintExams.length} certificates`
      );

      // 7. Create ZIP
      const zipPath = path.join(tempDir, `project_imprint_certificates.zip`);
      const output = fsSync.createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipPromise = new Promise((resolve, reject) => {
        output.on("close", () => {
          logger.info(`ZIP created: ${archive.pointer()} bytes`);
          resolve(zipPath);
        });
        archive.on("error", reject);
        output.on("error", reject);
      });

      archive.pipe(output);

      // Add all certificates to ZIP
      validCertificates.forEach(({ path: certPath, name }) => {
        archive.file(certPath, { name });
        certificatePaths.push(certPath);
      });

      await archive.finalize();
      const finalZipPath = await zipPromise;

      // 8. Cleanup individual certificate files
      await Promise.all(
        certificatePaths.map((certPath) =>
          fs
            .unlink(certPath)
            .catch((err) =>
              logger.warn(
                `Failed to delete temp certificate ${certPath}: ${err.message}`
              )
            )
        )
      );

      return finalZipPath;
    } catch (error) {
      logger.error(
        `Error generating all project imprint certificates: ${error.message}`,
        {
          programId,
          projectId,
          error: error.stack,
        }
      );

      // Cleanup on error
      if (tempDir) {
        await fs
          .rm(tempDir, { recursive: true, force: true })
          .catch((err) =>
            logger.warn(`Failed to cleanup temp dir ${tempDir}: ${err.message}`)
          );
      }

      throw error;
    }
  }

  /**
   * Generate an imprint certificate for a project group (without program context)
   * Uses the ImprintExam parent score which is the average of all team members' scores for that imprint
   *
   * @param {String} projectId - ID of the project
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated certificate
   */
  async generateGroupImprintCertificate(projectId, imprintId, isoCode = "en") {
    try {
      const CorporateProject = require("../models/CorporateProject");
      const Project = require("../models/Project");

      logger.info(
        `Generating imprint certificate for project group ${projectId}, imprint ${imprintId} (no program context)`
      );

      // 1. Get project name
      const project = await Project.findById(projectId).lean();
      if (!project) {
        throw new Error("Project not found");
      }
      const projectName =
        project.title || project.name || `Project ${projectId}`;

      // 2. Find the group exam (owner's corporate project)
      const corporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!corporateProject) {
        throw new Error("Corporate project not found for this project");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: corporateProject._id,
        parentExamId: null, // Group exam
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found for this project");
      }

      // 3. Check if we have the ImprintExam parent (group) score
      let groupImprintExam = await ImprintExam.findOne({
        examId: groupExam._id,
        imprintId: imprintId,
        parentImprintExamId: null, // This is the parent (group) ImprintExam
      }).lean();

      if (!groupImprintExam || groupImprintExam.score === null) {
        // If no score yet, try to recalculate it
        await this.recalculateGroupImprintScores(groupExam._id);

        // Fetch again after recalculation
        groupImprintExam = await ImprintExam.findOne({
          examId: groupExam._id,
          imprintId: imprintId,
          parentImprintExamId: null,
        }).lean();

        if (!groupImprintExam || groupImprintExam.score === null) {
          throw new Error(
            "No imprint score available for this project. Team members need to complete evaluations first."
          );
        }
      }

      logger.info(
        `Found group ImprintExam with score: ${groupImprintExam.score}`
      );

      // 4. Generate the certificate using the repository
      // Use generateImprintCertificate with the precomputed score from ImprintExam
      // Pass the project name as recipientName for group certificates
      logger.info(
        `Generating imprint certificate for group exam ${groupExam._id}, imprint ${imprintId}, recipient: ${projectName}`
      );
      const certificatePath =
        await ImprintRepository.generateImprintCertificate(
          groupExam._id.toString(),
          imprintId,
          isoCode,
          groupImprintExam.score, // Pass the precomputed score
          projectName // Pass the project name as recipientName
        );

      logger.info(
        `Group imprint certificate generated successfully at ${certificatePath}`
      );
      return certificatePath;
    } catch (error) {
      logger.error(
        `Error generating group imprint certificate: ${error.message}`,
        {
          projectId,
          imprintId,
          error: error.stack,
        }
      );
      throw error;
    }
  }

  /**
   * Generate all imprint certificates for a project group (without program context) - ZIP
   * Uses the ImprintExam parent scores which are averages of team members
   *
   * @param {String} projectId - ID of the project
   * @param {String} isoCode - Language code
   * @returns {Promise<String>} Path to the generated ZIP file
   */
  async generateAllGroupImprintCertificates(projectId, isoCode = "en") {
    const archiver = require("archiver");
    const fs = require("fs").promises;
    const fsSync = require("fs");
    const path = require("path");
    const CorporateProject = require("../models/CorporateProject");
    const Imprint = require("../models/Imprint");

    let tempDir = null;
    const certificatePaths = [];

    try {
      logger.info(
        `Generating all imprint certificates for project group ${projectId} (no program context)`
      );

      // 1. Get project name
      const Project = require("../models/Project");
      const project = await Project.findById(projectId).lean();
      if (!project) {
        throw new Error("Project not found");
      }
      const projectName =
        project.title || project.name || `Project ${projectId}`;

      // 2. Find the group exam
      const corporateProject = await CorporateProject.findOne({
        projectId: projectId,
        isOwner: true,
      }).lean();

      if (!corporateProject) {
        throw new Error("Corporate project not found");
      }

      const groupExam = await Exam.findOne({
        corporateProjectId: corporateProject._id,
        parentExamId: null,
      }).lean();

      if (!groupExam) {
        throw new Error("Group exam not found for this project");
      }

      // 3. Get all ImprintExams (parent/group level) for this project
      const groupImprintExams = await ImprintExam.find({
        examId: groupExam._id,
        parentImprintExamId: null,
        score: { $ne: null },
      }).lean();

      if (groupImprintExams.length === 0) {
        throw new Error(
          "No imprint scores available for this project. Team members need to complete evaluations first."
        );
      }

      logger.info(
        `Found ${groupImprintExams.length} imprints with scores for project ${projectId}`
      );

      // 4. Create temp directory for ZIP
      tempDir = path.join(
        __dirname,
        "../temp",
        `project_${projectId}_imprints_${Date.now()}`
      );
      await fs.mkdir(tempDir, { recursive: true });

      // 5. Generate all certificates in parallel
      logger.info(
        `Generating ${groupImprintExams.length} imprint certificates in parallel...`
      );

      const certificatePromises = groupImprintExams.map(
        async (groupImprintExam) => {
          try {
            const imprintId = groupImprintExam.imprintId.toString();

            const certificatePath =
              await ImprintRepository.generateImprintCertificate(
                groupExam._id.toString(),
                imprintId,
                isoCode,
                groupImprintExam.score, // Pass the precomputed score
                projectName // Pass the project name as recipientName
              );

            // Get imprint name for file naming
            const imprint = await Imprint.findById(imprintId).lean();
            let imprintName = imprint?.name || `imprint_${imprintId}`;
            if (typeof imprintName === "object" && imprintName !== null) {
              imprintName =
                imprintName[isoCode] ||
                imprintName.en ||
                imprintName.fr ||
                "Unknown";
            }

            return {
              path: certificatePath,
              name: `${imprintName.replace(
                /[/\\?%*:|"<>]/g,
                "_"
              )}_certificate.pdf`,
            };
          } catch (certError) {
            logger.error(
              `Error generating certificate for imprint ${groupImprintExam.imprintId}: ${certError.message}`
            );
            return null;
          }
        }
      );

      const certificateResults = await Promise.all(certificatePromises);
      const validCertificates = certificateResults.filter(
        (cert) => cert !== null
      );

      if (validCertificates.length === 0) {
        throw new Error("Failed to generate any imprint certificates");
      }

      logger.info(
        `Successfully generated ${validCertificates.length}/${groupImprintExams.length} certificates`
      );

      // 5. Create ZIP
      const zipPath = path.join(tempDir, `group_imprint_certificates.zip`);
      const output = fsSync.createWriteStream(zipPath);
      const archive = archiver("zip", { zlib: { level: 9 } });

      const zipPromise = new Promise((resolve, reject) => {
        output.on("close", () => {
          logger.info(`ZIP created: ${archive.pointer()} bytes`);
          resolve(zipPath);
        });
        archive.on("error", reject);
        output.on("error", reject);
      });

      archive.pipe(output);

      // Add all certificates to ZIP
      validCertificates.forEach(({ path: certPath, name }) => {
        archive.file(certPath, { name });
        certificatePaths.push(certPath);
      });

      await archive.finalize();
      const finalZipPath = await zipPromise;

      // 6. Cleanup individual certificate files
      await Promise.all(
        certificatePaths.map((certPath) =>
          fs
            .unlink(certPath)
            .catch((err) =>
              logger.warn(
                `Failed to delete temp certificate ${certPath}: ${err.message}`
              )
            )
        )
      );

      return finalZipPath;
    } catch (error) {
      logger.error(
        `Error generating all group imprint certificates: ${error.message}`,
        {
          projectId,
          error: error.stack,
        }
      );

      // Cleanup on error
      if (tempDir) {
        await fs
          .rm(tempDir, { recursive: true, force: true })
          .catch((err) =>
            logger.warn(`Failed to cleanup temp dir ${tempDir}: ${err.message}`)
          );
      }

      throw error;
    }
  }
}

module.exports = new ImprintService();
