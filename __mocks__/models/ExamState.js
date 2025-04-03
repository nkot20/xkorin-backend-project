const ExamState = {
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
  save: jest.fn().mockResolvedValue({}),
  toObject: jest.fn().mockReturnValue({}),
};

// Ajouter un constructeur mock
function ExamStateConstructor(data) {
  return {
    ...data,
    save: jest.fn().mockResolvedValue(data),
    toObject: jest.fn().mockReturnValue(data),
  };
}

// Combiner les deux
module.exports = Object.assign(ExamState, ExamStateConstructor);
