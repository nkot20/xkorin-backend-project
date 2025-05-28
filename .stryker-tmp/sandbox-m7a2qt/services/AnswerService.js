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
const {
  clearCache,
  deleteCache
} = require("../common/cache");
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
const {
  ExamStatus
} = require("../models/Exam");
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
    if (stryMutAct_9fa48("5033")) {
      {}
    } else {
      stryCov_9fa48("5033");
      try {
        if (stryMutAct_9fa48("5034")) {
          {}
        } else {
          stryCov_9fa48("5034");
          // Ensure the answers array is not empty and contains a valid examId
          if (stryMutAct_9fa48("5037") ? answers.length === 0 && !answers[0].examId : stryMutAct_9fa48("5036") ? false : stryMutAct_9fa48("5035") ? true : (stryCov_9fa48("5035", "5036", "5037"), (stryMutAct_9fa48("5039") ? answers.length !== 0 : stryMutAct_9fa48("5038") ? false : (stryCov_9fa48("5038", "5039"), answers.length === 0)) || (stryMutAct_9fa48("5040") ? answers[0].examId : (stryCov_9fa48("5040"), !answers[0].examId)))) {
            if (stryMutAct_9fa48("5041")) {
              {}
            } else {
              stryCov_9fa48("5041");
              throw new AnswersInvalidArrayError();
            }
          }

          // Verify the existence of the exam
          const exam = await AnswerRepository.findExamById(answers[0].examId);
          if (stryMutAct_9fa48("5044") ? false : stryMutAct_9fa48("5043") ? true : stryMutAct_9fa48("5042") ? exam : (stryCov_9fa48("5042", "5043", "5044"), !exam)) {
            if (stryMutAct_9fa48("5045")) {
              {}
            } else {
              stryCov_9fa48("5045");
              throw new ExamNotFoundError();
            }
          }

          // Process each answer to update the exam state
          await Promise.all(answers.map(async answer => {
            if (stryMutAct_9fa48("5046")) {
              {}
            } else {
              stryCov_9fa48("5046");
              // Find the question to obtain the variableId
              const question = await AnswerRepository.findQuestionById(Answer.questionId);
              if (stryMutAct_9fa48("5049") ? false : stryMutAct_9fa48("5048") ? true : stryMutAct_9fa48("5047") ? question : (stryCov_9fa48("5047", "5048", "5049"), !question)) {
                if (stryMutAct_9fa48("5050")) {
                  {}
                } else {
                  stryCov_9fa48("5050");
                  throw new QuestionNotFoundError();
                }
              }

              // Check if the exam state for this variable already exists
              const existingExamState = await AnswerRepository.findExamStateByVariableAndExam(question.variableId, Answer.examId);

              // If it doesn't exist, create a new exam state
              if (stryMutAct_9fa48("5053") ? false : stryMutAct_9fa48("5052") ? true : stryMutAct_9fa48("5051") ? existingExamState : (stryCov_9fa48("5051", "5052", "5053"), !existingExamState)) {
                if (stryMutAct_9fa48("5054")) {
                  {}
                } else {
                  stryCov_9fa48("5054");
                  const newExamState = new ExamState(stryMutAct_9fa48("5055") ? {} : (stryCov_9fa48("5055"), {
                    variableId: question.variableId,
                    examId: Answer.examId
                  }));
                  try {
                    if (stryMutAct_9fa48("5056")) {
                      {}
                    } else {
                      stryCov_9fa48("5056");
                      await AnswerRepository.saveExamState(newExamState);
                    }
                  } catch (err) {
                    if (stryMutAct_9fa48("5057")) {
                      {}
                    } else {
                      stryCov_9fa48("5057");
                      logger.error(`Error saving new exam state: ${err.message}`);
                      throw new ExamStateCreationFailedError();
                    }
                  }
                }
              }
            }
          }));

          // Insert all the answers
          try {
            if (stryMutAct_9fa48("5059")) {
              {}
            } else {
              stryCov_9fa48("5059");
              return await AnswerRepository.insertManyAnswers(answers);
            }
          } catch (err) {
            if (stryMutAct_9fa48("5060")) {
              {}
            } else {
              stryCov_9fa48("5060");
              logger.error(`Error inserting answers: ${err.message}`);
              throw new AnswerCreationFailedError();
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("5062")) {
          {}
        } else {
          stryCov_9fa48("5062");
          logger.error(`Error creating answers: ${error.message}`);
          throw error;
        }
      }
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
    if (stryMutAct_9fa48("5064")) {
      {}
    } else {
      stryCov_9fa48("5064");
      try {
        if (stryMutAct_9fa48("5065")) {
          {}
        } else {
          stryCov_9fa48("5065");
          const {
            questionId,
            optionId,
            examId,
            lastImprintQuestion
          } = answerData;

          // Data validation
          if (stryMutAct_9fa48("5068") ? (!questionId || !optionId) && !examId : stryMutAct_9fa48("5067") ? false : stryMutAct_9fa48("5066") ? true : (stryCov_9fa48("5066", "5067", "5068"), (stryMutAct_9fa48("5070") ? !questionId && !optionId : stryMutAct_9fa48("5069") ? false : (stryCov_9fa48("5069", "5070"), (stryMutAct_9fa48("5071") ? questionId : (stryCov_9fa48("5071"), !questionId)) || (stryMutAct_9fa48("5072") ? optionId : (stryCov_9fa48("5072"), !optionId)))) || (stryMutAct_9fa48("5073") ? examId : (stryCov_9fa48("5073"), !examId)))) {
            if (stryMutAct_9fa48("5074")) {
              {}
            } else {
              stryCov_9fa48("5074");
              throw new AnswerValidationFailedError();
            }
          }
          const exam = await ExamRepository.findById(examId);
          if (stryMutAct_9fa48("5077") ? false : stryMutAct_9fa48("5076") ? true : stryMutAct_9fa48("5075") ? exam : (stryCov_9fa48("5075", "5076", "5077"), !exam)) {
            if (stryMutAct_9fa48("5078")) {
              {}
            } else {
              stryCov_9fa48("5078");
              throw new ExamNotFoundError();
            }
          }
          const existingAnswers = await Answer.find(stryMutAct_9fa48("5079") ? {} : (stryCov_9fa48("5079"), {
            examId
          })).countDocuments();

          // If there are no answers yet, this is the first one - update the status
          if (stryMutAct_9fa48("5082") ? existingAnswers !== 0 : stryMutAct_9fa48("5081") ? false : stryMutAct_9fa48("5080") ? true : (stryCov_9fa48("5080", "5081", "5082"), existingAnswers === 0)) {
            if (stryMutAct_9fa48("5083")) {
              {}
            } else {
              stryCov_9fa48("5083");
              await ExamService.markExamAsInProgress(examId);
            }
          }
          const question = await AnswerRepository.findQuestionById(questionId);
          if (stryMutAct_9fa48("5086") ? false : stryMutAct_9fa48("5085") ? true : stryMutAct_9fa48("5084") ? question : (stryCov_9fa48("5084", "5085", "5086"), !question)) {
            if (stryMutAct_9fa48("5087")) {
              {}
            } else {
              stryCov_9fa48("5087");
              throw new QuestionNotFoundError();
            }
          }
          const variable = await AnswerRepository.findVariableById(question.variableId);
          if (stryMutAct_9fa48("5090") ? false : stryMutAct_9fa48("5089") ? true : stryMutAct_9fa48("5088") ? variable : (stryCov_9fa48("5088", "5089", "5090"), !variable)) {
            if (stryMutAct_9fa48("5091")) {
              {}
            } else {
              stryCov_9fa48("5091");
              throw new VariableNotFoundError();
            }
          }

          // Check if an answer already exists for this question in this exam
          const existingAnswer = await AnswerRepository.findAnswerByQuestionAndExam(questionId, examId);
          if (stryMutAct_9fa48("5093") ? false : stryMutAct_9fa48("5092") ? true : (stryCov_9fa48("5092", "5093"), existingAnswer)) {
            if (stryMutAct_9fa48("5094")) {
              {}
            } else {
              stryCov_9fa48("5094");
              logger.warn(`An answer already exists for question ${questionId} in exam ${examId}`);
              throw new AnswerAlreadyExistsError();
            }
          }
          const existingExamState = await AnswerRepository.findExamStateByVariableAndExam(question.variableId, examId);
          if (stryMutAct_9fa48("5098") ? false : stryMutAct_9fa48("5097") ? true : stryMutAct_9fa48("5096") ? existingExamState : (stryCov_9fa48("5096", "5097", "5098"), !existingExamState)) {
            if (stryMutAct_9fa48("5099")) {
              {}
            } else {
              stryCov_9fa48("5099");
              const newExamState = new ExamState(stryMutAct_9fa48("5100") ? {} : (stryCov_9fa48("5100"), {
                variableId: question.variableId,
                examId: examId
              }));
              try {
                if (stryMutAct_9fa48("5101")) {
                  {}
                } else {
                  stryCov_9fa48("5101");
                  await AnswerRepository.saveExamState(newExamState);
                }
              } catch (err) {
                if (stryMutAct_9fa48("5102")) {
                  {}
                } else {
                  stryCov_9fa48("5102");
                  logger.error(`Error saving new exam state: ${err.message}`);
                  throw new ExamStateCreationFailedError();
                }
              }
            }
          }

          //create the answer
          const newAnswer = await AnswerRepository.createAnswer(stryMutAct_9fa48("5104") ? {} : (stryCov_9fa48("5104"), {
            questionId,
            optionId,
            examId,
            lastImprintQuestion
          }));

          // Verify if all questions of the imprint have been answered
          await this.checkImprintCompletion(examId, variable.imprintId, isoCode);
          const cacheKey = `${examId}_${variable.imprintId}`;
          await deleteCache(cacheKey);
          return newAnswer;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5106")) {
          {}
        } else {
          stryCov_9fa48("5106");
          logger.error(`Error creating single answer: ${error.message}`);
          throw error;
        }
      }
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
    if (stryMutAct_9fa48("5109")) {
      {}
    } else {
      stryCov_9fa48("5109");
      try {
        if (stryMutAct_9fa48("5110")) {
          {}
        } else {
          stryCov_9fa48("5110");
          // Get all variables (leaves) for this imprint
          const variables = await Variable.find(stryMutAct_9fa48("5111") ? {} : (stryCov_9fa48("5111"), {
            imprintId,
            $or: stryMutAct_9fa48("5112") ? [] : (stryCov_9fa48("5112"), [stryMutAct_9fa48("5113") ? {} : (stryCov_9fa48("5113"), {
              children: stryMutAct_9fa48("5114") ? {} : (stryCov_9fa48("5114"), {
                $exists: stryMutAct_9fa48("5115") ? true : (stryCov_9fa48("5115"), false)
              })
            }), stryMutAct_9fa48("5116") ? {} : (stryCov_9fa48("5116"), {
              children: stryMutAct_9fa48("5117") ? {} : (stryCov_9fa48("5117"), {
                $size: 0
              })
            })])
          }));

          // Get all questions for these variables
          const variableIds = variables.map(stryMutAct_9fa48("5118") ? () => undefined : (stryCov_9fa48("5118"), v => v._id));
          const questions = await Question.find(stryMutAct_9fa48("5119") ? {} : (stryCov_9fa48("5119"), {
            variableId: stryMutAct_9fa48("5120") ? {} : (stryCov_9fa48("5120"), {
              $in: variableIds
            })
          }));

          // Get answers already provided for this exam
          const questionIds = questions.map(stryMutAct_9fa48("5121") ? () => undefined : (stryCov_9fa48("5121"), q => q._id));
          const answers = await Answer.find(stryMutAct_9fa48("5122") ? {} : (stryCov_9fa48("5122"), {
            examId,
            questionId: stryMutAct_9fa48("5123") ? {} : (stryCov_9fa48("5123"), {
              $in: questionIds
            })
          }));

          // Check if all questions have answers, regardless of weighting
          const answeredQuestionIds = new Set(answers.map(stryMutAct_9fa48("5124") ? () => undefined : (stryCov_9fa48("5124"), a => a.questionId.toString())));
          const allQuestionsAnswered = stryMutAct_9fa48("5125") ? questions.some(q => answeredQuestionIds.has(q._id.toString())) : (stryCov_9fa48("5125"), questions.every(stryMutAct_9fa48("5126") ? () => undefined : (stryCov_9fa48("5126"), q => answeredQuestionIds.has(q._id.toString()))));

          // If all questions are answered, mark the exam as completed
          if (stryMutAct_9fa48("5128") ? false : stryMutAct_9fa48("5127") ? true : (stryCov_9fa48("5127", "5128"), allQuestionsAnswered)) {
            if (stryMutAct_9fa48("5129")) {
              {}
            } else {
              stryCov_9fa48("5129");
              await ExamService.markExamAsCompleted(examId);
              return stryMutAct_9fa48("5130") ? false : (stryCov_9fa48("5130"), true);
            }
          }

          // Also check with the full exam completion method
          await this.checkExamCompletion(examId, isoCode);
          return stryMutAct_9fa48("5131") ? true : (stryCov_9fa48("5131"), false);
        }
      } catch (error) {
        if (stryMutAct_9fa48("5132")) {
          {}
        } else {
          stryCov_9fa48("5132");
          logger.error(`Error checking imprint completion: ${error.message}`);
          return stryMutAct_9fa48("5134") ? true : (stryCov_9fa48("5134"), false);
        }
      }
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
    if (stryMutAct_9fa48("5136")) {
      {}
    } else {
      stryCov_9fa48("5136");
      try {
        if (stryMutAct_9fa48("5137")) {
          {}
        } else {
          stryCov_9fa48("5137");
          // 1. Get the exam
          const exam = await ExamRepository.findById(examId);
          if (stryMutAct_9fa48("5140") ? false : stryMutAct_9fa48("5139") ? true : stryMutAct_9fa48("5138") ? exam : (stryCov_9fa48("5138", "5139", "5140"), !exam)) throw new ExamNotFoundError();

          // 2. Get the project associated with the exam
          const project = await mongoose.model("Project").findById(exam.projectId);
          if (stryMutAct_9fa48("5144") ? false : stryMutAct_9fa48("5143") ? true : stryMutAct_9fa48("5142") ? project : (stryCov_9fa48("5142", "5143", "5144"), !project)) {
            if (stryMutAct_9fa48("5145")) {
              {}
            } else {
              stryCov_9fa48("5145");
              logger.error(`Project not found for exam ${examId}`);
              return stryMutAct_9fa48("5147") ? true : (stryCov_9fa48("5147"), false);
            }
          }

          // 3. Get the program associated with the project
          const program = await programService.getById(project.programId);
          if (stryMutAct_9fa48("5150") ? false : stryMutAct_9fa48("5149") ? true : stryMutAct_9fa48("5148") ? program : (stryCov_9fa48("5148", "5149", "5150"), !program)) {
            if (stryMutAct_9fa48("5151")) {
              {}
            } else {
              stryCov_9fa48("5151");
              logger.error(`Program not found for project ${project._id}`);
              return stryMutAct_9fa48("5153") ? true : (stryCov_9fa48("5153"), false);
            }
          }

          // 4. Get the institution associated with the program
          const institution = await institutionService.getInstitutionById(program.institutionId);
          if (stryMutAct_9fa48("5156") ? false : stryMutAct_9fa48("5155") ? true : stryMutAct_9fa48("5154") ? institution : (stryCov_9fa48("5154", "5155", "5156"), !institution)) {
            if (stryMutAct_9fa48("5157")) {
              {}
            } else {
              stryCov_9fa48("5157");
              logger.error(`Institution not found for program ${program._id}`);
              return stryMutAct_9fa48("5159") ? true : (stryCov_9fa48("5159"), false);
            }
          }

          // 5. Get the subcategory associated with the institution
          const subcategoryId = institution.subCategoryId;

          // 6. Get all imprints regardless of subcategory
          let imprints = stryMutAct_9fa48("5160") ? ["Stryker was here"] : (stryCov_9fa48("5160"), []);
          if (stryMutAct_9fa48("5162") ? false : stryMutAct_9fa48("5161") ? true : (stryCov_9fa48("5161", "5162"), subcategoryId)) {
            if (stryMutAct_9fa48("5163")) {
              {}
            } else {
              stryCov_9fa48("5163");
              // Get all imprints for this subcategory
              const imprintIds = await subcategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
              imprints = await (stryMutAct_9fa48("5164") ? imprint.find({
                _id: {
                  $in: imprintIds
                }
              }).lean() : (stryCov_9fa48("5164"), imprint.find(stryMutAct_9fa48("5165") ? {} : (stryCov_9fa48("5165"), {
                _id: stryMutAct_9fa48("5166") ? {} : (stryCov_9fa48("5166"), {
                  $in: imprintIds
                })
              })).sort(stryMutAct_9fa48("5167") ? {} : (stryCov_9fa48("5167"), {
                number: 1
              })).lean()));
            }
          } else {
            if (stryMutAct_9fa48("5168")) {
              {}
            } else {
              stryCov_9fa48("5168");
              // If no subcategory, get the imprint for this exam
              const imprintId = await this.getImprintIdForExam(examId);
              const foundImprint = await imprint.findById(imprintId).lean();
              if (stryMutAct_9fa48("5170") ? false : stryMutAct_9fa48("5169") ? true : (stryCov_9fa48("5169", "5170"), foundImprint)) {
                if (stryMutAct_9fa48("5171")) {
                  {}
                } else {
                  stryCov_9fa48("5171");
                  imprints = stryMutAct_9fa48("5172") ? [] : (stryCov_9fa48("5172"), [foundImprint]);
                }
              }
            }
          }
          if (stryMutAct_9fa48("5175") ? imprints.length !== 0 : stryMutAct_9fa48("5174") ? false : stryMutAct_9fa48("5173") ? true : (stryCov_9fa48("5173", "5174", "5175"), imprints.length === 0)) {
            if (stryMutAct_9fa48("5176")) {
              {}
            } else {
              stryCov_9fa48("5176");
              logger.warn(`No imprints found for exam ${examId}`);
              return stryMutAct_9fa48("5178") ? true : (stryCov_9fa48("5178"), false);
            }
          }

          // This array will contain all variable IDs (leaf nodes) that must be answered
          let allVariableIds = stryMutAct_9fa48("5179") ? ["Stryker was here"] : (stryCov_9fa48("5179"), []);

          // For each imprint, get all leaf variables (variables without children)
          await Promise.all(imprints.map(async imp => {
            if (stryMutAct_9fa48("5180")) {
              {}
            } else {
              stryCov_9fa48("5180");
              // Get all leaf variables (without children) for this imprint
              const leafVariables = await Variable.find(stryMutAct_9fa48("5181") ? {} : (stryCov_9fa48("5181"), {
                imprintId: imp._id,
                $or: stryMutAct_9fa48("5182") ? [] : (stryCov_9fa48("5182"), [stryMutAct_9fa48("5183") ? {} : (stryCov_9fa48("5183"), {
                  children: stryMutAct_9fa48("5184") ? {} : (stryCov_9fa48("5184"), {
                    $exists: stryMutAct_9fa48("5185") ? true : (stryCov_9fa48("5185"), false)
                  })
                }), stryMutAct_9fa48("5186") ? {} : (stryCov_9fa48("5186"), {
                  children: stryMutAct_9fa48("5187") ? {} : (stryCov_9fa48("5187"), {
                    $size: 0
                  })
                })])
              })).lean();

              // Add all leaf variable IDs to our collection
              leafVariables.forEach(variable => {
                if (stryMutAct_9fa48("5188")) {
                  {}
                } else {
                  stryCov_9fa48("5188");
                  if (stryMutAct_9fa48("5191") ? variable || variable._id : stryMutAct_9fa48("5190") ? false : stryMutAct_9fa48("5189") ? true : (stryCov_9fa48("5189", "5190", "5191"), variable && variable._id)) {
                    if (stryMutAct_9fa48("5192")) {
                      {}
                    } else {
                      stryCov_9fa48("5192");
                      allVariableIds.push(variable._id.toString());
                    }
                  }
                }
              });
            }
          }));

          // Get IDs of all variables that have already been answered
          const answeredVariableIds = await ExamState.find(stryMutAct_9fa48("5193") ? {} : (stryCov_9fa48("5193"), {
            examId
          })).distinct("variableId");

          // Check if each required variable ID is in the list of answered variable IDs
          const isComplete = stryMutAct_9fa48("5195") ? allVariableIds.some(variableId => answeredVariableIds.some(answeredId => answeredId.toString() === variableId)) : (stryCov_9fa48("5195"), allVariableIds.every(stryMutAct_9fa48("5196") ? () => undefined : (stryCov_9fa48("5196"), variableId => stryMutAct_9fa48("5197") ? answeredVariableIds.every(answeredId => answeredId.toString() === variableId) : (stryCov_9fa48("5197"), answeredVariableIds.some(stryMutAct_9fa48("5198") ? () => undefined : (stryCov_9fa48("5198"), answeredId => stryMutAct_9fa48("5201") ? answeredId.toString() !== variableId : stryMutAct_9fa48("5200") ? false : stryMutAct_9fa48("5199") ? true : (stryCov_9fa48("5199", "5200", "5201"), answeredId.toString() === variableId)))))));

          // If the exam is complete, mark it as such
          if (stryMutAct_9fa48("5203") ? false : stryMutAct_9fa48("5202") ? true : (stryCov_9fa48("5202", "5203"), isComplete)) {
            if (stryMutAct_9fa48("5204")) {
              {}
            } else {
              stryCov_9fa48("5204");
              await ExamService.markExamAsCompleted(examId);
              return stryMutAct_9fa48("5205") ? false : (stryCov_9fa48("5205"), true);
            }
          }
          return stryMutAct_9fa48("5206") ? true : (stryCov_9fa48("5206"), false);
        }
      } catch (error) {
        if (stryMutAct_9fa48("5207")) {
          {}
        } else {
          stryCov_9fa48("5207");
          logger.error(`Error checking exam completion: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Formats a date to DD/MM/YYYY format
   * @param {Date} date - Date to format
   * @returns {string} Formatted date string
   */
  formatDate(date) {
    if (stryMutAct_9fa48("5209")) {
      {}
    } else {
      stryCov_9fa48("5209");
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(stryMutAct_9fa48("5211") ? date.getMonth() - 1 : (stryCov_9fa48("5211"), date.getMonth() + 1)).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
  }

  /**
   * Adds a specified number of years to a date
   * @param {Date} date - Base date
   * @param {number} yearsToAdd - Number of years to add
   * @returns {Date} New date with added years
   */
  addYearsToDate(date, yearsToAdd) {
    if (stryMutAct_9fa48("5214")) {
      {}
    } else {
      stryCov_9fa48("5214");
      const newDate = new Date(date); // Create a copy of the original date
      stryMutAct_9fa48("5215") ? newDate.setMonth(newDate.getFullYear() + yearsToAdd) : (stryCov_9fa48("5215"), newDate.setFullYear(stryMutAct_9fa48("5216") ? newDate.getFullYear() - yearsToAdd : (stryCov_9fa48("5216"), newDate.getFullYear() + yearsToAdd))); // Add the specified number of years
      return newDate;
    }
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
    if (stryMutAct_9fa48("5217")) {
      {}
    } else {
      stryCov_9fa48("5217");
      try {
        if (stryMutAct_9fa48("5218")) {
          {}
        } else {
          stryCov_9fa48("5218");
          // 1. Get the exam
          const exam = await ExamRepository.findById(examId);
          if (stryMutAct_9fa48("5221") ? false : stryMutAct_9fa48("5220") ? true : stryMutAct_9fa48("5219") ? exam : (stryCov_9fa48("5219", "5220", "5221"), !exam)) throw new ExamNotFoundError();

          // 2. Get the program associated with the exam
          const program = await programService.getById(exam.programId);
          if (stryMutAct_9fa48("5224") ? false : stryMutAct_9fa48("5223") ? true : stryMutAct_9fa48("5222") ? program : (stryCov_9fa48("5222", "5223", "5224"), !program)) throw new ProgramNotFoundError();

          // 3. Get the imprints associated with the program
          // If your data model directly associates a program with a specific imprint
          if (stryMutAct_9fa48("5226") ? false : stryMutAct_9fa48("5225") ? true : (stryCov_9fa48("5225", "5226"), program.imprintId)) {
            if (stryMutAct_9fa48("5227")) {
              {}
            } else {
              stryCov_9fa48("5227");
              return program.imprintId;
            }
          }

          // 4. If the program doesn't have a directly associated imprint,
          // you can get all imprints and choose a default one
          const imprints = await imprint.find();
          if (stryMutAct_9fa48("5230") ? !imprints && imprints.length === 0 : stryMutAct_9fa48("5229") ? false : stryMutAct_9fa48("5228") ? true : (stryCov_9fa48("5228", "5229", "5230"), (stryMutAct_9fa48("5231") ? imprints : (stryCov_9fa48("5231"), !imprints)) || (stryMutAct_9fa48("5233") ? imprints.length !== 0 : stryMutAct_9fa48("5232") ? false : (stryCov_9fa48("5232", "5233"), imprints.length === 0)))) {
            if (stryMutAct_9fa48("5234")) {
              {}
            } else {
              stryCov_9fa48("5234");
              throw new Error("No imprint found for this exam");
            }
          }

          // Return the first imprint (or a more specific logic depending on your use case)
          return imprints[0]._id;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5236")) {
          {}
        } else {
          stryCov_9fa48("5236");
          logger.error(`Error in getImprintIdForExam: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new AnswerService();