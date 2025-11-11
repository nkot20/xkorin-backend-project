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
const CorporateProject = require("../models/CorporateProject");
const UserOrganisation = require("../models/UserOrganisation");
const Project = require("../models/Project");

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
            answer.questionId
          );
          if (!question) {
            throw new QuestionNotFoundError();
          }

          // Check if the exam state for this variable already exists
          const existingExamState =
            await AnswerRepository.findExamStateByVariableAndExam(
              question.variableId,
              answer.examId
            );

          // If it doesn't exist, create a new exam state
          if (!existingExamState) {
            const newExamState = new ExamState({
              variableId: question.variableId,
              examId: answer.examId,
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

      //create the answer
      const newAnswer = await AnswerRepository.createAnswer({
        questionId,
        optionId,
        examId,
        lastImprintQuestion,
      });

      // Verify if all questions of the imprint have been answered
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
   * Checks if all questions for an imprint are answered
   * @param {string} examId - ID of the exam to verify
   * @param {string} imprintId - ID of the imprint to verify
   * @param {string} [isoCode="fr"] - ISO language code
   * @returns {Promise<boolean>} True if all questions have been answered, false otherwise
   */
  async checkImprintCompletion(examId, imprintId, isoCode = "fr") {
    try {
      logger.info(`[DEBUG] checkImprintCompletion called for exam ${examId}, imprint ${imprintId}`);

      // Get the exam
      const exam = await ExamRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      // Define the wellbeing imprint ID
      const WELLBEING_IMPRINT_ID = "68f63fe41ed06f37fa6247f3";

      // Only use profilId filter if this is the wellbeing imprint
      const shouldFilterByProfil = imprintId === WELLBEING_IMPRINT_ID;

      let profilId = null;

      if (shouldFilterByProfil) {
        // Get the profilId from the exam's usager
        const profilResult = await ExamRepository.aggregateUsagerProfile(examId);

        if (
          !profilResult ||
          profilResult.length === 0 ||
          !profilResult[0].usagerProfile ||
          !profilResult[0].usagerProfile.profil_id ||
          profilResult[0].usagerProfile.profil_id.length === 0
        ) {
          logger.warn(`No profile found for exam ${examId}`);
          return false;
        }

        // Extract the first profil_id from the usager
        profilId = profilResult[0].usagerProfile.profil_id[0];
        logger.info(`[DEBUG] Found profilId: ${profilId} for imprint check`);
      }

      // Get all variables (leaves) for this imprint
      const variables = await Variable.find({
        imprintId,
        $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
      });

      // Get all questions for these variables
      const variableIds = variables.map((v) => v._id);
      const questionFilter = { variableId: { $in: variableIds } };

      // Only add profilId filter for wellbeing imprint
      if (shouldFilterByProfil && profilId) {
        questionFilter.profilId = profilId;
      }

      const questions = await Question.find(questionFilter);

      // Get answers already provided for this exam
      const questionIds = questions.map((q) => q._id);
      const answers = await Answer.find({
        examId,
        questionId: { $in: questionIds },
      });

      // Check if all questions have answers, regardless of weighting
      const answeredQuestionIds = new Set(
        answers.map((a) => a.questionId.toString())
      );

      const allQuestionsAnswered = questions.every((q) =>
        answeredQuestionIds.has(q._id.toString())
      );

      const filterInfo = shouldFilterByProfil ? `with profilId: ${profilId}` : 'without profilId filter';
      logger.info(`[DEBUG] Imprint ${imprintId}: ${answers.length}/${questions.length} questions answered (${filterInfo})`);

      // IMPORTANT: Don't mark exam as completed here, only check if THIS imprint is complete
      // The exam should only be completed when ALL imprints are complete
      if (allQuestionsAnswered) {
        logger.info(`Imprint ${imprintId} is complete for exam ${examId}`);
        // Check if ALL imprints are now complete
        await this.checkExamCompletion(examId, isoCode);
        return true;
      } else {
        const unansweredQuestions = questions.filter(q => !answeredQuestionIds.has(q._id.toString()));
        logger.info(`[DEBUG] Imprint ${imprintId} not complete. Missing ${unansweredQuestions.length} answers`);
      }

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
   * @returns {Promise<boolean>} True if exam is complete, false otherwise
   */
  async checkExamCompletion(examId, isoCode = "fr") {
    try {
      logger.info(`[DEBUG] checkExamCompletion called for exam ${examId}`);

      // 1. Get the exam
      const exam = await ExamRepository.findById(examId);
      if (!exam) throw new ExamNotFoundError();

      // Get the profilId from the exam's usager (needed for wellbeing imprint)
      let profilId = null;
      const profilResult = await ExamRepository.aggregateUsagerProfile(examId);

      if (
        profilResult &&
        profilResult.length > 0 &&
        profilResult[0].usagerProfile &&
        profilResult[0].usagerProfile.profil_id &&
        profilResult[0].usagerProfile.profil_id.length > 0
      ) {
        // Extract the first profil_id from the usager
        profilId = profilResult[0].usagerProfile.profil_id[0];
        logger.info(`[DEBUG] Found profilId: ${profilId} for exam ${examId}`);
      } else {
        logger.warn(`No profile found for exam ${examId}, will check without profilId filter for non-wellbeing imprints`);
      }

      // 2. Get the project associated with the exam via CorporateProject
      const corporateProject = await CorporateProject.findById(exam.corporateProjectId).lean();
      if (!corporateProject) {
        logger.error(`CorporateProject not found for exam ${examId}`);
        return false;
      }

      const projectId = corporateProject.projectId && corporateProject.projectId[0];
      if (!projectId) {
        logger.error(`Project not found for exam ${examId}`);
        return false;
      }

      const project = await Project.findById(projectId).lean();
      if (!project) {
        logger.error(`Project not found for exam ${examId}`);
        return false;
      }

      // 3. Get all imprints - handle case where exam is not in a program
      let imprints = [];
      let subcategoryId = null;

      if (project.programId) {
        // Exam is in a program - get imprints via program → institution → subcategory
        try {
          const program = await programService.getById(project.programId);
          if (!program) {
            logger.warn(`Program not found for project ${project._id}, will try to get all imprints`);
          } else {
            const institution = await institutionService.getInstitutionById(
              program.institutionId
            );
            if (!institution) {
              logger.warn(`Institution not found for program ${program._id}, will try to get all imprints`);
            } else {
              subcategoryId = institution.subCategoryId;

              if (subcategoryId) {
                // Get all imprints for this subcategory
                const imprintIds =
                  await subcategoryImprintRepository.findImprintIdsBySubcategoryId(
                    subcategoryId
                  );
                imprints = await imprint
                  .find({ _id: { $in: imprintIds } })
                  .sort({ number: 1 })
                  .lean();
              }
            }
          }
        } catch (error) {
          logger.warn(`Error fetching program/institution: ${error.message}, will try to get all imprints`);
        }
      } else {
        logger.warn(`Exam ${examId} is not associated with a program, will try to get all imprints`);
      }

      // If no imprints found via subcategory or no program, get all available imprints
      if (imprints.length === 0) {
        logger.warn(`No imprints found via subcategory for exam ${examId}, retrieving all available imprints`);
        imprints = await imprint.find().sort({ number: 1 }).lean();
      }

      if (imprints.length === 0) {
        logger.warn(`No imprints found for exam ${examId}`);
        return false;
      }

      // Check completion for each imprint individually
      let allImprintsComplete = true;

      // Define the wellbeing imprint ID
      const WELLBEING_IMPRINT_ID = "68f63fe41ed06f37fa6247f3";

      const profilInfo = profilId ? `with profilId ${profilId}` : 'without profilId';
      logger.info(`Checking completion for ${imprints.length} imprints for exam ${examId} ${profilInfo}`);

      for (const imp of imprints) {
        // Get all leaf variables (without children) for this imprint
        const leafVariables = await Variable.find({
          imprintId: imp._id,
          $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
        }).lean();

        // Only use profilId filter if this is the wellbeing imprint
        const shouldFilterByProfil = imp._id.toString() === WELLBEING_IMPRINT_ID;

        // Get all questions for these variables
        const variableIds = leafVariables.map((v) => v._id);
        const questionFilter = { variableId: { $in: variableIds } };

        // Only add profilId filter for wellbeing imprint
        if (shouldFilterByProfil && profilId) {
          questionFilter.profilId = profilId;
        }

        const questions = await Question.find(questionFilter);

        // Get answers already provided for this exam for these questions
        const questionIds = questions.map((q) => q._id);
        const answers = await Answer.find({
          examId,
          questionId: { $in: questionIds },
        });

        // Check if all questions for this imprint have answers
        const answeredQuestionIds = new Set(
          answers.map((a) => a.questionId.toString())
        );

        const imprintComplete = questions.every((q) =>
          answeredQuestionIds.has(q._id.toString())
        );

        const filterApplied = shouldFilterByProfil ? ` (filtered by profilId: ${profilId})` : ' (no profilId filter)';
        logger.info(`Imprint ${imp.name || imp._id}: ${answers.length}/${questions.length} questions answered${filterApplied} - Complete: ${imprintComplete}`);

        if (!imprintComplete) {
          const unansweredQuestions = questions.filter(q => !answeredQuestionIds.has(q._id.toString()));
          logger.warn(`Imprint ${imp.name || imp._id} incomplete. Missing ${unansweredQuestions.length} answers for questions: ${unansweredQuestions.map(q => q._id).join(', ')}`);
          allImprintsComplete = false;
          break; // No need to check other imprints
        }
      }

      // If all imprints are complete, mark the exam as completed
      if (allImprintsComplete) {
        await ExamService.markExamAsCompleted(examId);
        logger.info(`Exam ${examId} marked as completed`);
        return true;
      }

      return false;
    } catch (error) {
      logger.error(`Error checking exam completion: ${error.message}`);
      throw error;
    }
  }

  /**
   * Debug endpoint to analyze exam completion status
   * @param {string} examId - ID of the exam to debug
   * @param {string} [isoCode="fr"] - Language ISO code
   * @returns {Promise<Object>} Detailed completion status
   */
  async debugExamCompletion(examId, isoCode = "fr") {
    try {
      const result = {
        examId,
        examStatus: null,
        profilId: null,
        usagerInfo: null,
        corporateProjectInfo: null,
        projectInfo: null,
        programInfo: null,
        institutionInfo: null,
        subcategoryId: null,
        imprints: [],
        summary: {
          totalImprints: 0,
          completeImprints: 0,
          incompleteImprints: 0,
          isExamComplete: false,
        },
        config: {
          WELLBEING_IMPRINT_ID: "68f63fe41ed06f37fa6247f3",
          profilFilterApplied: [],
        },
        errors: [],
        warnings: [],
      };

      // Define the wellbeing imprint ID
      const WELLBEING_IMPRINT_ID = "68f63fe41ed06f37fa6247f3";

      // 1. Get the exam
      const exam = await ExamRepository.findById(examId);
      if (!exam) {
        result.errors.push("❌ Exam not found");
        return result;
      }
      result.examStatus = exam.status;

      // Get the profilId from the exam's usager
      let profilId = null;
      const profilResult = await ExamRepository.aggregateUsagerProfile(examId);

      if (
        profilResult &&
        profilResult.length > 0 &&
        profilResult[0].usagerProfile &&
        profilResult[0].usagerProfile.profil_id &&
        profilResult[0].usagerProfile.profil_id.length > 0
      ) {
        profilId = profilResult[0].usagerProfile.profil_id[0];
        result.profilId = profilId;
        result.usagerInfo = {
          usagerId: profilResult[0].usagerProfile._id,
          name: profilResult[0].usagerProfile.name,
          email: profilResult[0].usagerProfile.email,
          profilId: profilId,
        };
      } else {
        result.warnings.push("⚠️ No profile found for this exam. Will check without profilId filter for non-wellbeing imprints.");
      }

      // Get CorporateProject info
      const corporateProject = await CorporateProject.findById(exam.corporateProjectId).lean();
      if (!corporateProject) {
        result.errors.push("❌ No CorporateProject found for this exam");
        return result;
      }

      result.corporateProjectInfo = {
        corporateProjectId: corporateProject._id,
        userOrganisationIds: corporateProject.userOrganisationId,
        projectIds: corporateProject.projectId,
      };

      // 2. Get the project and program
      const projectId = corporateProject.projectId && corporateProject.projectId[0];
      if (!projectId) {
        result.errors.push("❌ Project not found");
        return result;
      }

      const project = await Project.findById(projectId).lean();
      if (!project) {
        result.errors.push("❌ Project not found");
        return result;
      }

      result.projectInfo = {
        projectId: project._id,
        projectName: project.name || project.title,
        programId: project.programId || null,
      };

      // 3. Get all imprints - handle case where exam is not in a program
      let imprints = [];
      let subcategoryId = null;

      if (project.programId) {
        // Exam is in a program - get imprints via program → institution → subcategory
        try {
          const program = await programService.getById(project.programId);
          if (program) {
            result.programInfo = {
              programId: program._id,
              programName: program.name || program.title,
              institutionId: program.institutionId,
            };

            const institution = await institutionService.getInstitutionById(program.institutionId);
            if (institution) {
              result.institutionInfo = {
                institutionId: institution._id,
                institutionName: institution.name,
                subCategoryId: institution.subCategoryId,
              };

              subcategoryId = institution.subCategoryId;
              result.subcategoryId = subcategoryId;

              if (subcategoryId) {
                const imprintIds = await subcategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
                imprints = await imprint.find({ _id: { $in: imprintIds } }).sort({ number: 1 }).lean();
              }
            } else {
              result.warnings.push("⚠️ Institution not found for this program");
            }
          } else {
            result.warnings.push("⚠️ Program not found for this project");
          }
        } catch (error) {
          result.warnings.push(`⚠️ Error fetching program/institution: ${error.message}`);
        }
      } else {
        result.warnings.push("⚠️ Exam is not associated with a program - will try to get all imprints");
      }

      // If no imprints found via subcategory or no program, get all available imprints
      if (imprints.length === 0) {
        result.warnings.push("⚠️ No imprints found via subcategory, retrieving all available imprints");
        imprints = await imprint.find().sort({ number: 1 }).lean();
      }

      if (imprints.length === 0) {
        result.errors.push("❌ No imprints found");
        return result;
      }

      result.summary.totalImprints = imprints.length;

      // 4. Check completion for each imprint
      for (const imp of imprints) {
        // Only use profilId filter if this is the wellbeing imprint
        const shouldFilterByProfil = imp._id.toString() === WELLBEING_IMPRINT_ID;

        const imprintInfo = {
          imprintId: imp._id,
          imprintName: imp.name,
          imprintSlug: imp.slug,
          imprintNumber: imp.number,
          isWellbeingImprint: shouldFilterByProfil,
          profilFilterApplied: shouldFilterByProfil && profilId !== null,
          totalLeafVariables: 0,
          totalQuestions: 0,
          answeredQuestions: 0,
          isComplete: false,
          missingQuestions: [],
          leafVariables: [],
        };

        if (shouldFilterByProfil) {
          result.config.profilFilterApplied.push(imp.name);
        }

        // Get leaf variables for this imprint
        const leafVariables = await Variable.find({
          imprintId: imp._id,
          $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
        }).lean();

        imprintInfo.totalLeafVariables = leafVariables.length;

        // Get questions for these variables
        const variableIds = leafVariables.map((v) => v._id);
        const questionFilter = { variableId: { $in: variableIds } };

        // Only add profilId filter for wellbeing imprint
        if (shouldFilterByProfil && profilId) {
          questionFilter.profilId = profilId;
        }

        const questions = await Question.find(questionFilter).lean();

        imprintInfo.totalQuestions = questions.length;

        // Add info about leaf variables and their questions
        for (const variable of leafVariables) {
          const varQuestions = questions.filter((q) => q.variableId.toString() === variable._id.toString());
          imprintInfo.leafVariables.push({
            variableId: variable._id,
            variableName: variable.name,
            questionsCount: varQuestions.length,
          });
        }

        // Get answers for this exam
        const questionIds = questions.map((q) => q._id);
        const answers = await Answer.find({
          examId,
          questionId: { $in: questionIds },
        }).lean();

        imprintInfo.answeredQuestions = answers.length;

        const answeredQuestionIds = new Set(answers.map((a) => a.questionId.toString()));

        const unansweredQuestions = questions.filter(
          (q) => !answeredQuestionIds.has(q._id.toString())
        );

        imprintInfo.isComplete = unansweredQuestions.length === 0;

        if (!imprintInfo.isComplete) {
          imprintInfo.missingQuestions = unansweredQuestions.map((q) => {
            // Find the variable for this question
            const variable = leafVariables.find((v) => v._id.toString() === q.variableId.toString());
            return {
              questionId: q._id,
              questionLabel: q.label,
              variableId: q.variableId,
              variableName: variable ? variable.name : 'Unknown',
              profilId: q.profilId || null,
            };
          });
          result.summary.incompleteImprints++;
        } else {
          result.summary.completeImprints++;
        }

        result.imprints.push(imprintInfo);
      }

      result.summary.isExamComplete =
        result.summary.incompleteImprints === 0 &&
        result.summary.completeImprints === result.summary.totalImprints;

      return result;
    } catch (error) {
      logger.error(`Error in debugExamCompletion: ${error.message}`);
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
