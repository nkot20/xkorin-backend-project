const Answer = require('../models/Answer');
const Exam = require('../models/Exam');
const ExamState = require('../models/ExamState');
const Question = require('../models/Question');
const variable = require('../models/Variable');
const logger = require('../logger');

class AnswerRepository {
    async findExamById(examId) {
        try {
            return await Exam.findById(examId);
        } catch (error) {
            throw error;
        }
    }

    async findQuestionById(questionId) {
        try {
            return await Question.findById(questionId);
        } catch (error) {
            throw error;
        }
    }

    async findExamStateByVariableAndExam(variableId, examId) {
        try {
            return await ExamState.findOne({
                variableId,
                examId,
            });
        } catch (error) {
            throw error;
        }
    }

    async saveExamState(examState) {
        try {
            return await examState.save();
        } catch (error) {
            throw error;
        }
    }

    async insertManyAnswers(answers) {
        try {
            return await Answer.insertMany(answers);
        } catch (error) {
            throw error;
        }
    }

     async createAnswer(answerData) {
        const answer = new Answer(answerData);
        return await answer.save();
    }

    async findVariableById(variableId) {
        return await variable.findById(variableId).exec();
    }

    async findAnswerByQuestionAndExam(questionId, examId) {
        try {
            return await Answer.findOne({
                questionId,
                examId
            });
        } catch (error) {
            logger.error(`Errror During Search Answer for question ${questionId} in exam ${examId}: ${error.message}`);
            throw error;
        }
    }
}

module.exports = new AnswerRepository();
