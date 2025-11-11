const createChainableQuery = (defaultValue) => {
  const chain = {
    __result: defaultValue,
  };

  const chainMethods = [
    "populate",
    "sort",
    "limit",
    "skip",
    "select",
    "where",
    "eq",
    "ne",
    "gte",
    "lte",
    "in",
  ];

  chainMethods.forEach((method) => {
    chain[method] = jest.fn().mockImplementation(() => chain);
  });

  chain.lean = jest.fn().mockResolvedValue(defaultValue ?? []);
  chain.exec = jest.fn().mockResolvedValue(defaultValue);

  chain.then = (resolve, reject) =>
    Promise.resolve(chain.__result).then(resolve, reject);
  chain.catch = (reject) => Promise.resolve(chain.__result).catch(reject);

  return chain;
};

const createAggregateChain = () => {
  const chain = {};
  const aggregateMethods = [
    "match",
    "group",
    "sort",
    "project",
    "lookup",
    "unwind",
    "addFields",
    "limit",
    "skip",
  ];

  aggregateMethods.forEach((method) => {
    chain[method] = jest.fn().mockImplementation(() => chain);
  });

  chain.exec = jest.fn().mockResolvedValue([]);
  return chain;
};

const mockSession = {
  startTransaction: jest.fn(),
  commitTransaction: jest.fn(),
  abortTransaction: jest.fn(),
  endSession: jest.fn(),
};

const mockObjectId = jest.fn((id) => id || "mock-object-id");
mockObjectId.isValid = jest.fn().mockReturnValue(true);

const mockSchemaType = {
  ObjectId: mockObjectId,
};

function Schema(definition = {}, options = {}) {
  const schema = {
    definition: { ...definition },
    options,
    methods: {},
    statics: {
      aggregatePaginate: jest
        .fn()
        .mockResolvedValue({ docs: [], totalDocs: 0 }),
    },
    pre: jest.fn(),
    post: jest.fn(),
    virtual: jest.fn().mockReturnValue({
      get: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis(),
    }),
    set: jest.fn(),
    get: jest.fn(),
    index: jest.fn(),
    Types: mockSchemaType,
    discriminator: jest.fn().mockReturnThis(),
  };

  schema.add = jest.fn().mockImplementation((fields = {}) => {
    schema.definition = { ...schema.definition, ...fields };
    return schema;
  });

  schema.plugin = jest.fn().mockImplementation((pluginFn, opts) => {
    if (typeof pluginFn === "function") {
      try {
        pluginFn(schema, opts);
      } catch (error) {
        // Swallow plugin errors in the mock environment but ensure aggregatePaginate exists
        if (!schema.statics.aggregatePaginate) {
          schema.statics.aggregatePaginate = jest
            .fn()
            .mockResolvedValue({ docs: [], totalDocs: 0 });
        }
      }
    }
    return schema;
  });

  return schema;
}

Schema.Types = mockSchemaType;

const modelMocks = {};

const createModel = (name, schema) => {
  const Model = jest.fn().mockImplementation((doc = {}) => ({
    ...doc,
    save: jest.fn().mockResolvedValue(doc),
    toObject: jest.fn().mockReturnValue(doc),
  }));

  Model.modelName = name;
  Model.schema = schema || {};
  Model.find = jest.fn().mockImplementation(() => createChainableQuery([]));
  Model.findOne = jest.fn().mockImplementation(() => createChainableQuery(null));
  Model.findById = jest.fn().mockImplementation(() => createChainableQuery(null));
  Model.findByIdAndUpdate = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.findOneAndUpdate = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.findByIdAndDelete = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.countDocuments = jest.fn().mockResolvedValue(0);
  Model.create = jest.fn().mockResolvedValue(null);
  Model.insertMany = jest.fn();
  Model.updateOne = jest.fn();
  Model.updateMany = jest.fn();
  Model.deleteOne = jest.fn();
  Model.deleteMany = jest.fn();
  Model.distinct = jest.fn().mockResolvedValue([]);
  Model.aggregate = jest.fn().mockImplementation(() => createAggregateChain());
  Model.aggregatePaginate = jest
    .fn()
    .mockResolvedValue({ docs: [], totalDocs: 0 });
  Model.populate = jest.fn();
  Model.discriminator = jest.fn().mockReturnValue(Model);

  if (schema && schema.statics) {
    Object.assign(Model, schema.statics);
  }

  return Model;
};

module.exports = {
  startSession: jest.fn().mockResolvedValue(mockSession),
  Types: {
    ObjectId: mockObjectId,
  },
  Schema,
  model: jest.fn().mockImplementation((name, schema) => {
    if (!modelMocks[name]) {
      modelMocks[name] = createModel(name, schema);
    } else if (schema && schema.statics) {
      Object.assign(modelMocks[name], schema.statics);
    }
    return modelMocks[name];
  }),
};
