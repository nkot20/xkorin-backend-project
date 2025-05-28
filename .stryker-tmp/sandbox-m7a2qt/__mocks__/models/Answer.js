// @ts-nocheck
// Mock for Answer model
const AnswerTypes = {
  AUDITED: "audited",
  ASSESSMENT: "assessment",
  UPDATED: "updated",
};

const Answer = {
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
  lean: jest.fn().mockReturnThis(),
  toObject: jest.fn().mockReturnValue({}),
  discriminator: jest.fn().mockReturnThis(),
  // Mock for clone method
  clone: jest.fn().mockResolvedValue({}),
  // Mock for cloneMultiple static method
  cloneMultiple: jest.fn().mockResolvedValue([]),
};

module.exports = Answer;
module.exports.AnswerTypes = AnswerTypes;
