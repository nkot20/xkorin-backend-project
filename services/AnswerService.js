require('dotenv').config();
const AnswerRepository = require('../repositories/AnswerRepository');
const ExamState = require('../models/ExamState');
const logger = require('../logger');
const AnswersInvalidArrayError = require('../exceptions/answer/AnswersInvalidArrayError');
const ExamNotFoundError = require('../exceptions/exam/ExamNotFoundError');
const QuestionNotFoundError = require('../exceptions/question/QuestionNotFoundError');
const ExamStateError = require('../exceptions/exam/ExamStateError');
const AnswerCreationFailedError = require('../exceptions/answer/AnswerCreationFailedError');
const AnswerAlreadyExistsError = require('../exceptions/answer/AnswerAlreadyExistsError');
const ImprintRepository = require('../repositories/ImprintRepository');
const { clearCache, deleteCache } = require('../common/cache');

class AnswerService {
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
            await Promise.all(answers.map(async (answer) => {
                // Find the question to obtain the variableId
                const question = await AnswerRepository.findQuestionById(answer.questionId);
                if (!question) {
                    throw new QuestionNotFoundError();
                }

                // Check if the exam state for this variable already exists
                const existingExamState = await AnswerRepository.findExamStateByVariableAndExam(question.variableId, answer.examId);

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
                        throw new ExamStateError();
                      }
                }
            }));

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

    async createSingleAnswer(answerData) {
        try {
            const { questionId, optionId, examId, lastImprintQuestion } = answerData;
    
            const exam = await AnswerRepository.findExamById(examId);
            if (!exam) {
                throw new ExamNotFoundError();
            }
    
            const question = await AnswerRepository.findQuestionById(questionId);
            if (!question) {
                throw new QuestionNotFoundError();
            }
    
            const variable = await AnswerRepository.findVariableById(question.variableId);
            if (!variable) {
                throw new Error("Variable associée à la question non trouvée");
            }
    
            // Vérifier si une réponse existe déjà pour cette question dans cette évaluation
            const existingAnswer = await AnswerRepository.findAnswerByQuestionAndExam(questionId, examId);
    
            if (existingAnswer) {
                logger.warn(`Une réponse existe déjà pour la question ${questionId} dans l'évaluation ${examId}`);
                throw new AnswerAlreadyExistsError();
            }
    
            const existingExamState = await AnswerRepository.findExamStateByVariableAndExam(question.variableId, examId);
    
            if (!existingExamState) {
                const newExamState = new ExamState({
                    variableId: question.variableId,
                    examId: examId,
                });
                await AnswerRepository.saveExamState(newExamState);
            }
    
            const newAnswer = await AnswerRepository.createAnswer({
                questionId,
                optionId,
                examId,
                lastImprintQuestion,
            });
    
            const cacheKey = `${examId}_${variable.imprintId}`;
            await deleteCache(cacheKey);
    
            return newAnswer;
        } catch (error) {
            logger.error(`Error creating single answer: ${error.message}`);
            throw error;
        }
    }


    formatDate(date) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    }

    addYearsToDate(date, yearsToAdd) {
        const newDate = new Date(date); // Create a copy of the original date
        newDate.setFullYear(newDate.getFullYear() + yearsToAdd); // Add the specified number of years
        return newDate;
    }
}

module.exports = new AnswerService();
