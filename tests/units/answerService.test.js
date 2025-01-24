const AnswerService = require('../../services/AnswerService');
const AnswerRepository = require('../../repositories/AnswerRepository');
const ExamState = require('../../models/ExamState');
const AnswersInvalidArrayError = require('../../exceptions/answer/AnswersInvalidArrayError');
const ExamNotFoundError = require('../../exceptions/exam/ExamNotFoundError');
const QuestionNotFoundError = require('../../exceptions/question/QuestionNotFoundError');
const ExamStateError = require('../../exceptions/exam/ExamStateError');
const AnswerCreationFailedError = require('../../exceptions/answer/AnswerCreationFailedError');

jest.mock('../../repositories/AnswerRepository');

const logger = {
    error: jest.fn()
};

global.logger = logger;

describe('AnswerService', () => {
    describe('create', () => {
        it('should throw AnswersInvalidArrayError if answers array is empty', async () => {
            await expect(AnswerService.create([])).rejects.toThrow(AnswersInvalidArrayError);
        });

        it('should throw AnswersInvalidArrayError if answers array does not have examId', async () => {
            const answers = [{ questionId: 1 }];
            await expect(AnswerService.create(answers)).rejects.toThrow(AnswersInvalidArrayError);
        });

        it('should throw ExamNotFoundError if exam is not found', async () => {
            const answers = [{ examId: 1, questionId: 1 }];
            AnswerRepository.findExamById.mockResolvedValue(null);

            await expect(AnswerService.create(answers)).rejects.toThrow(ExamNotFoundError);
        });

        it('should throw QuestionNotFoundError if question is not found', async () => {
            const answers = [{ examId: 1, questionId: 1 }];
            AnswerRepository.findExamById.mockResolvedValue({ id: 1 });
            AnswerRepository.findQuestionById.mockResolvedValue(null);

            await expect(AnswerService.create(answers)).rejects.toThrow(QuestionNotFoundError);
        });

        it('should create answers successfully', async () => {
            const answers = [{ examId: 1, questionId: 1 }];
            AnswerRepository.findExamById.mockResolvedValue({ id: 1 });
            AnswerRepository.findQuestionById.mockResolvedValue({ variableId: 1 });
            AnswerRepository.findExamStateByVariableAndExam.mockResolvedValue(null);
            AnswerRepository.saveExamState.mockResolvedValue({});
            AnswerRepository.insertManyAnswers.mockResolvedValue(answers);

            const result = await AnswerService.create(answers);

            expect(result).toEqual(answers);
            expect(AnswerRepository.findExamById).toHaveBeenCalledWith(1);
            expect(AnswerRepository.findQuestionById).toHaveBeenCalledWith(1);
            expect(AnswerRepository.saveExamState).toHaveBeenCalledWith(expect.any(ExamState));
            expect(AnswerRepository.insertManyAnswers).toHaveBeenCalledWith(answers);
        });
    });

    describe('formatDate', () => {
        it('should format the date correctly', () => {
            const date = new Date('2025-01-01');
            const formattedDate = AnswerService.formatDate(date);

            expect(formattedDate).toBe('01/01/2025');
        });
    });

    describe('addYearsToDate', () => {
        it('should add years to the date correctly', () => {
            const date = new Date('2025-01-01');
            const newDate = AnswerService.addYearsToDate(date, 5);

            expect(newDate.getFullYear()).toBe(2030);
            expect(newDate.getMonth()).toBe(0);
            expect(newDate.getDate()).toBe(1);
        });
    });
});
