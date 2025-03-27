require("dotenv").config();
const AnswerRepository = require("../repositories/AnswerRepository");
const ExamState = require("../models/ExamState");
const logger = require("../logger");
const AnswersInvalidArrayError = require("../exceptions/answers/AnswersInvalidArrayError");
const ExamNotFoundError = require("../exceptions/exam/ExamNotFoundError");
const QuestionNotFoundError = require("../exceptions/question/QuestionNotFoundError");
const ExamStateError = require("../exceptions/exam/ExamStateError");
const AnswerCreationFailedError = require("../exceptions/answers/AnswerCreationFailedError");
const AnswerAlreadyExistsError = require("../exceptions/answers/AnswerAlreadyExistsError");
const VariableNotFoundError = require("../exceptions/answers/VariableNotFoundError");
const ExamStateCreationFailedError = require("../exceptions/answers/ExamStateCreationFailedError");
const AnswerValidationFailedError = require("../exceptions/answers/AnswerValidationFailedError");
const ImprintRepository = require("../repositories/ImprintRepository");
const { clearCache, deleteCache } = require("../common/cache");
const ExamService = require("./ExamService");
const Answer = require("../models/Answer");
const mongoose = require("mongoose");
const programService = require("./ProgramService");
const subcategoryImprintRepository = require("../repositories/SubCategoryImprintRepository");
const imprint = require("../models/Imprint");
const Variable = require("../models/Variable");
const Question = require("../models/Question");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const institutionService = require("./InstitutionService");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const ExamRepository = require("../repositories/ExamRepository");
const { ExamStatus } = require("../models/Exam");

class AnswerService {
  /**
   * Creates multiple answers for an exam
   * @param {Array} answers - Array of answer objects to be created
   * @throws {AnswersInvalidArrayError} If the answers array is empty or missing examId
   * @throws {ExamNotFoundError} If the exam is not found
   * @throws {QuestionNotFoundError} If a question is not found
   * @throws {ExamStateCreationFailedError} If exam state creation fails
   * @throws {AnswerCreationFailedError} If answer creation fails
   * @returns {Promise<Array>} Created answers
   */
  async create(answers) {
    try {
      // Ensure the answers array is not empty and contains a valid examId
      if (answers.length === 0 || !answers[0].examId) {
        throw new AnswersInvalidArrayError();
      }

      // Verify the existence of the exam
      const exam = await AnswerRepository.findExamById(answers[0].examId);
      if (!exam) {
        throw new ExamNotFoundError();
      }

      // Process each answer to update the exam state
      await Promise.all(
        answers.map(async (answer) => {
          // Find the question to obtain the variableId
          const question = await AnswerRepository.findQuestionById(
            Answer.questionId
          );
          if (!question) {
            throw new QuestionNotFoundError();
          }

          // Check if the exam state for this variable already exists
          const existingExamState =
            await AnswerRepository.findExamStateByVariableAndExam(
              question.variableId,
              Answer.examId
            );

          // If it doesn't exist, create a new exam state
          if (!existingExamState) {
            const newExamState = new ExamState({
              variableId: question.variableId,
              examId: Answer.examId,
            });
            try {
              await AnswerRepository.saveExamState(newExamState);
            } catch (err) {
              logger.error(`Error saving new exam state: ${err.message}`);
              throw new ExamStateCreationFailedError();
            }
          }
        })
      );

      // Insert all the answers
      try {
        return await AnswerRepository.insertManyAnswers(answers);
      } catch (err) {
        logger.error(`Error inserting answers: ${err.message}`);
        throw new AnswerCreationFailedError();
      }
    } catch (error) {
      logger.error(`Error creating answers: ${error.message}`);
      throw error;
    }
  }

  /**
   * Creates a single answer for an exam
   * @param {Object} answerData - Data for the answer to be created
   * @param {string} answerData.questionId - ID of the question being answered
   * @param {string} answerData.optionId - ID of the selected option
   * @param {string} answerData.examId - ID of the exam
   * @param {boolean} answerData.lastImprintQuestion - Whether this is the last question of an imprint
   * @param {string} isoCode - Language ISO code
   * @throws {AnswerValidationFailedError} If required data is missing
   * @throws {ExamNotFoundError} If the exam is not found
   * @throws {QuestionNotFoundError} If the question is not found
   * @throws {VariableNotFoundError} If the variable is not found
   * @throws {AnswerAlreadyExistsError} If an answer already exists
   * @throws {ExamStateCreationFailedError} If exam state creation fails
   * @returns {Promise<Object>} Created answer
   */
  async createSingleAnswer(answerData, isoCode) {
    try {
      const { questionId, optionId, examId, lastImprintQuestion } = answerData;

      // Data validation
      if (!questionId || !optionId || !examId) {
        throw new AnswerValidationFailedError();
      }

      const exam = await ExamRepository.findById(examId);
      if (!exam) {
        throw new ExamNotFoundError();
      }

      const existingAnswers = await Answer.find({ examId }).countDocuments();

      // If there are no answers yet, this is the first one - update the status
      if (existingAnswers === 0) {
        await ExamService.markExamAsInProgress(examId);
      }

      const question = await AnswerRepository.findQuestionById(questionId);
      if (!question) {
        throw new QuestionNotFoundError();
      }

      const variable = await AnswerRepository.findVariableById(
        question.variableId
      );
      if (!variable) {
        throw new VariableNotFoundError();
      }

      // Check if an answer already exists for this question in this exam
      const existingAnswer = await AnswerRepository.findAnswerByQuestionAndExam(
        questionId,
        examId
      );

      if (existingAnswer) {
        logger.warn(
          `An answer already exists for question ${questionId} in exam ${examId}`
        );
        throw new AnswerAlreadyExistsError();
      }

      const existingExamState =
        await AnswerRepository.findExamStateByVariableAndExam(
          question.variableId,
          examId
        );

      if (!existingExamState) {
        const newExamState = new ExamState({
          variableId: question.variableId,
          examId: examId,
        });
        try {
          await AnswerRepository.saveExamState(newExamState);
        } catch (err) {
          logger.error(`Error saving new exam state: ${err.message}`);
          throw new ExamStateCreationFailedError();
        }
      }

      // Créer la nouvelle réponse
      const newAnswer = await AnswerRepository.createAnswer({
        questionId,
        optionId,
        examId,
        lastImprintQuestion,
      });

      // Vérifier si toutes les questions de l'empreinte ont été répondues
      // et marquer l'examen comme complété si c'est le cas
      await this.checkImprintCompletion(examId, variable.imprintId, isoCode);

      const cacheKey = `${examId}_${variable.imprintId}`;
      await deleteCache(cacheKey);

      return newAnswer;
    } catch (error) {
      logger.error(`Error creating single answer: ${error.message}`);
      throw error;
    }
  }

  /**
   * Vérifie si toutes les questions d'une empreinte spécifique ont été répondues
   * @param {string} examId - ID de l'examen à vérifier
   * @param {string} imprintId - ID de l'empreinte à vérifier
   * @param {string} [isoCode="fr"] - Code ISO de la langue
   * @returns {Promise<boolean>} True si toutes les questions ont été répondues, false sinon
   */
  async checkImprintCompletion(examId, imprintId, isoCode = "fr") {
    try {
      // Obtenir toutes les variables (feuilles) pour cette empreinte
      const variables = await Variable.find({
        imprintId,
        $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
      });

      // Obtenir toutes les questions pour ces variables
      const variableIds = variables.map((v) => v._id);
      const questions = await Question.find({
        variableId: { $in: variableIds },
      });

      // Obtenir les réponses déjà fournies pour cet examen
      const questionIds = questions.map((q) => q._id);
      const answers = await Answer.find({
        examId,
        questionId: { $in: questionIds },
      });

      // Vérifier si toutes les questions importantes ont des réponses
      const answeredQuestionIds = new Set(
        answers.map((a) => a.questionId.toString())
      );

      const mandatoryQuestions = questions.filter((q) => q.weighting);
      const allMandatoryQuestionsAnswered = mandatoryQuestions.every((q) =>
        answeredQuestionIds.has(q._id.toString())
      );

      // Si toutes les questions importantes sont répondues, marquer l'examen comme complété
      if (allMandatoryQuestionsAnswered) {
        await ExamService.markExamAsCompleted(examId);
        return true;
      }

      // Vérifier également avec la méthode complète d'examen
      await this.checkExamCompletion(examId, isoCode);

      return false;
    } catch (error) {
      logger.error(`Error checking imprint completion: ${error.message}`);
      return false;
    }
  }

  /**
   * Checks if an exam is complete based on answered questions
   * @param {string} examId - ID of the exam to check
   * @param {string} [isoCode="fr"] - Language ISO code
   * @throws {ExamNotFoundError} If the exam is not found
   * @throws {ProgramNotFoundError} If the program is not found
   * @throws {InstitutionNotFoundError} If the institution is not found
   * @returns {Promise<boolean>} True if exam is complete, false otherwise
   */
  async checkExamCompletion(examId, isoCode = "fr") {
    try {
      // 1. Get the exam and its associated information
      const exam = await ExamRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      // 2. Get the program associated with the exam
      const program = await programService.getById(exam.programId);
      if (!program) throw new ProgramNotFoundError();

      // 3. Get the institution associated with the program
      const institution = await institutionService.getInstitutionById(
        program.institutionId
      );
      if (!institution) throw new InstitutionNotFoundError();

      // 4. Get the subcategory associated with the institution
      const subcategoryId = institution.subCategoryId;

      // 5. If we have a subcategory, use an approach similar to isExamComplete
      if (subcategoryId) {
        // Use the isoCode passed as parameter (French by default)

        // Get all imprints for this subcategory
        const imprintIds =
          await subcategoryImprintRepository.findImprintIdsBySubcategoryId(
            subcategoryId
          );
        const imprints = await imprint
          .find({ _id: { $in: imprintIds } })
          .sort({ number: 1 })
          .lean();

        // This array will contain all variable IDs (leaf nodes) that must be answered
        let allVariableIds = [];

        // For each imprint, get the root variables (without parent)
        await Promise.all(
          imprints.map(async (imprint) => {
            const rootVariables = await Variable.find({
              imprintId: imprint._id,
              parent: null,
            }).lean();

            // For each root variable, get first-level children
            await Promise.all(
              rootVariables.map(async (variable) => {
                const firstLevelChildren = await Variable.find({
                  parent: mongoose.Types.ObjectId(variable._id),
                }).lean();

                // Get the last children for orphan variables
                const orphanVariables =
                  await ImprintRepository.getLastChildrenForOrphans(
                    firstLevelChildren,
                    isoCode
                  );

                // Ensure orphanVariables is an array and has _id
                if (Array.isArray(orphanVariables)) {
                  orphanVariables.forEach((child) => {
                    if (child && child._id) {
                      allVariableIds.push(child._id.toString());
                    }
                  });
                }
              })
            );
          })
        );

        // Get IDs of all variables that have already been answered
        const answeredVariableIds = await ExamState.find({ examId }).distinct(
          "variableId"
        );

        // Check if each required variable ID is in the list of answered variable IDs
        const isComplete = allVariableIds.every((variableId) =>
          answeredVariableIds.includes(variableId)
        );

        // If the exam is complete, mark it as such
        if (isComplete) {
          await ExamService.markExamAsCompleted(examId);
          return true;
        }

        return false;
      }
      // If no subcategory, use the approach based on questions with weight
      else {
        const imprintId = await this.getImprintIdForExam(examId);

        // Get all variables (questions) for this exam (leaf nodes)
        const variables = await Variable.find({
          imprintId,
          $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
        });

        // Get all questions for these variables
        const variableIds = variables.map((v) => v._id);
        const questions = await Question.find({
          variableId: { $in: variableIds },
        });

        // Get the answers already provided
        const questionIds = questions.map((q) => q._id);
        const answers = await Answer.find({
          examId,
          questionId: { $in: questionIds },
        });

        // Check if all mandatory questions have answers
        const answeredQuestionIds = new Set(
          answers.map((a) => a.questionId.toString())
        );

        const allMandatoryQuestionsAnswered = questions
          .filter((q) => q.weighting) // important questions (with weight)
          .every((q) => answeredQuestionIds.has(q._id.toString()));

        // If all mandatory questions are answered, mark as completed
        if (allMandatoryQuestionsAnswered) {
          await ExamService.markExamAsCompleted(examId);
          return true;
        }

        return false;
      }
    } catch (error) {
      logger.error(`Error checking exam completion: ${error.message}`);
      throw error;
    }
  }

  /**
   * Formats a date to DD/MM/YYYY format
   * @param {Date} date - Date to format
   * @returns {string} Formatted date string
   */
  formatDate(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /**
   * Adds a specified number of years to a date
   * @param {Date} date - Base date
   * @param {number} yearsToAdd - Number of years to add
   * @returns {Date} New date with added years
   */
  addYearsToDate(date, yearsToAdd) {
    const newDate = new Date(date); // Create a copy of the original date
    newDate.setFullYear(newDate.getFullYear() + yearsToAdd); // Add the specified number of years
    return newDate;
  }

  /**
   * Gets the imprint ID associated with an exam
   * @param {string} examId - ID of the exam
   * @throws {ExamNotFoundError} If the exam is not found
   * @throws {ProgramNotFoundError} If the program is not found
   * @throws {Error} If no imprint is found
   * @returns {Promise<string>} Imprint ID
   */
  async getImprintIdForExam(examId) {
    try {
      // 1. Get the exam
      const exam = await ExamRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      // 2. Get the program associated with the exam
      const program = await programService.getById(exam.programId);
      if (!program) throw new ProgramNotFoundError();

      // 3. Get the imprints associated with the program
      // If your data model directly associates a program with a specific imprint
      if (program.imprintId) {
        return program.imprintId;
      }

      // 4. If the program doesn't have a directly associated imprint,
      // you can get all imprints and choose a default one
      const imprints = await imprint.find();
      if (!imprints || imprints.length === 0) {
        throw new Error("No imprint found for this exam");
      }

      // Return the first imprint (or a more specific logic depending on your use case)
      return imprints[0]._id;
    } catch (error) {
      logger.error(`Error in getImprintIdForExam: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new AnswerService();
