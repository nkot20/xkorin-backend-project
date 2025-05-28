// @ts-nocheck
const AssessmentAnswer = {
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  findOne: jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  findById: jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  create: jest.fn(),
  updateOne: jest.fn(),
  deleteOne: jest.fn(),
  save: jest.fn(),
  toObject: jest.fn().mockReturnValue({}),
};

module.exports = AssessmentAnswer;
