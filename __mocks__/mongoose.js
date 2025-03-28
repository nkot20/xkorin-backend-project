const mockSession = {
  startTransaction: jest.fn(),
  commitTransaction: jest.fn(),
  abortTransaction: jest.fn(),
  endSession: jest.fn(),
};

const mockSchemaType = {
  ObjectId: jest.fn().mockReturnValue("mock-object-id"),
};

const mockSchema = {
  pre: jest.fn(),
  post: jest.fn(),
  virtual: jest.fn().mockReturnThis(),
  set: jest.fn(),
  get: jest.fn(),
  Types: mockSchemaType,
};

function Schema() {
  return mockSchema;
}
Schema.Types = mockSchemaType;

module.exports = {
  startSession: jest.fn().mockResolvedValue(mockSession),
  Types: {
    ObjectId: jest.fn((id) => id || "mock-object-id"),
  },
  model: jest.fn().mockImplementation(() => {
    return {
      findOne: jest.fn(),
      find: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
      countDocuments: jest.fn().mockResolvedValue(0),
    };
  }),
  Schema: Schema,
};
