// @ts-nocheck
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
  plugin: jest.fn(),
  index: jest.fn(),
  methods: {},
  statics: {},
  Types: mockSchemaType,
};

function Schema(definition, options) {
  // Clone the mock schema to avoid shared references
  const schema = {
    ...mockSchema,
    methods: { ...mockSchema.methods },
    statics: { ...mockSchema.statics },
    // Added for schemas with discriminators
    discriminator: jest.fn().mockReturnThis(),
  };

  // Store any definition passed to the constructor
  schema.definition = definition;
  schema.options = options;

  return schema;
}

Schema.Types = mockSchemaType;

const modelMocks = {};

module.exports = {
  startSession: jest.fn().mockResolvedValue(mockSession),
  Types: {
    ObjectId: jest.fn((id) => id || "mock-object-id"),
  },
  model: jest.fn().mockImplementation((name) => {
    // Create the model if it doesn't exist yet
    if (!modelMocks[name]) {
      modelMocks[name] = {
        name,
        findOne: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn(),
        }),
        find: jest.fn().mockReturnValue({
          sort: jest.fn().mockReturnThis(),
          populate: jest.fn().mockReturnThis(),
          limit: jest.fn().mockReturnThis(),
          skip: jest.fn().mockReturnThis(),
          lean: jest.fn().mockReturnThis(),
          exec: jest.fn(),
        }),
        findById: jest.fn().mockReturnValue({
          populate: jest.fn().mockReturnThis(),
          exec: jest.fn(),
        }),
        create: jest.fn(),
        save: jest.fn(),
        updateOne: jest.fn(),
        updateMany: jest.fn(),
        deleteOne: jest.fn(),
        deleteMany: jest.fn(),
        countDocuments: jest.fn().mockResolvedValue(0),
        aggregate: jest.fn().mockReturnValue({
          match: jest.fn().mockReturnThis(),
          group: jest.fn().mockReturnThis(),
          sort: jest.fn().mockReturnThis(),
          project: jest.fn().mockReturnThis(),
          exec: jest.fn(),
        }),
        // Support for discriminators
        discriminator: jest
          .fn()
          .mockImplementation((discriminatorName, schema) => {
            // Store the discriminator model too
            modelMocks[discriminatorName] = modelMocks[name];
            return modelMocks[name];
          }),
      };
    }
    return modelMocks[name];
  }),
  Schema: Schema,
};
