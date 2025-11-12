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
const mockIsValidObjectId = jest.fn().mockReturnValue(true);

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

const mockConnection = {
  readyState: 0,
  close: jest.fn().mockImplementation(async () => {
    mockConnection.readyState = 0;
  }),
};

const connect = jest.fn().mockImplementation(async () => {
  mockConnection.readyState = 1;
  return { connection: mockConnection };
});

const disconnect = jest.fn().mockImplementation(async () => {
  mockConnection.readyState = 0;
});

const matchesQuery = (doc, query = {}) => {
  return Object.entries(query).every(([key, value]) => {
    if (value && typeof value === "object") {
      if (value.$in && Array.isArray(value.$in)) {
        return value.$in.some((val) =>
          doc[key]?.toString ? doc[key].toString() === val.toString() : doc[key] === val
        );
      }
    }
    if (doc[key] && typeof doc[key].toString === "function") {
      return doc[key].toString() === (value && value.toString ? value.toString() : value);
    }
    return doc[key] === value;
  });
};

const createModel = (name, schema, discriminatorValue = null) => {
  const Model = jest.fn().mockImplementation(function (doc = {}) {
    console.log("MOCK MODEL INSTANTIATE", name);
    Object.assign(this, doc);

    if (discriminatorValue && !this.answerType) {
      this.answerType = discriminatorValue;
    }

    this.save = jest.fn().mockImplementation(async () => {
      Model.__documents.push(this);
      return this;
    });

    this.toObject = jest.fn().mockReturnValue({ ...this });
  });

  Model.modelName = name;
  Model.schema = schema || {};
  Model.__documents = [];
  Model.find = jest.fn().mockImplementation((query = {}) => {
    const result = Model.__documents.filter((doc) => matchesQuery(doc, query));
    return createChainableQuery(result);
  });
  Model.findOne = jest.fn().mockImplementation((query = {}) => {
    const result = Model.__documents.find((doc) => matchesQuery(doc, query)) || null;
    return createChainableQuery(result);
  });
  Model.findById = jest.fn().mockImplementation((id) => {
    const result =
      Model.__documents.find(
        (doc) =>
          (doc._id && doc._id.toString()) ===
          (id && id.toString ? id.toString() : id)
      ) || null;
    return createChainableQuery(result);
  });
  Model.findByIdAndUpdate = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.findOneAndUpdate = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.findByIdAndDelete = jest
    .fn()
    .mockImplementation(() => createChainableQuery(null));
  Model.countDocuments = jest.fn().mockImplementation(async (query = {}) => {
    return Model.__documents.filter((doc) => matchesQuery(doc, query)).length;
  });
  Model.create = jest.fn().mockImplementation(async (doc = {}) => {
    const document = { ...doc };
    Model.__documents.push(document);
    return document;
  });
  Model.insertMany = jest.fn().mockImplementation(async (docs = []) => {
    Model.__documents.push(...docs);
    return docs;
  });
  Model.updateOne = jest.fn();
  Model.updateMany = jest.fn();
  Model.deleteOne = jest.fn();
  Model.deleteMany = jest.fn().mockImplementation(async (query = {}) => {
    if (Object.keys(query).length === 0) {
      Model.__documents = [];
    } else {
      Model.__documents = Model.__documents.filter(
        (doc) => !matchesQuery(doc, query)
      );
    }
  });
  Model.distinct = jest.fn().mockResolvedValue([]);
  Model.aggregate = jest.fn().mockImplementation(() => createAggregateChain());
  Model.aggregatePaginate = jest
    .fn()
    .mockResolvedValue({ docs: [], totalDocs: 0 });
  Model.populate = jest.fn();
  Model.discriminator = jest
    .fn()
    .mockImplementation((discName, discSchema) => {
      if (!modelMocks[discName]) {
        modelMocks[discName] = createModel(
          discName,
          discSchema,
          discName
        );
      }
      return modelMocks[discName];
    });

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
  connect,
  disconnect,
  connection: mockConnection,
  isValidObjectId: mockIsValidObjectId,
};
