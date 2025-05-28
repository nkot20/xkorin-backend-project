// @ts-nocheck
const mongoose = require("mongoose");
const CriteriaEligibility = require("../CriteriaEligibility");

describe("CriteriaEligibility Model Test", () => {
  beforeAll(async () => {
    await mongoose.connect(global.__MONGO_URI__, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it("should create & save criteria eligibility successfully", async () => {
    const validCriteria = {
      programId: new mongoose.Types.ObjectId(),
      standardFieldId: new mongoose.Types.ObjectId(),
      optionId: new mongoose.Types.ObjectId(),
      name: "Test Criteria",
      description: "Test Description",
      validationRules: [
        {
          type: "REQUIRED",
          errorMessage: "This field is required",
        },
      ],
    };

    const criteria = new CriteriaEligibility(validCriteria);
    const savedCriteria = await criteria.save();

    expect(savedCriteria._id).toBeDefined();
    expect(savedCriteria.name).toBe(validCriteria.name);
    expect(savedCriteria.description).toBe(validCriteria.description);
    expect(savedCriteria.validationRules).toHaveLength(1);
    expect(savedCriteria.isActive).toBe(true);
  });

  it("should fail to save criteria without required fields", async () => {
    const criteriaWithoutRequired = new CriteriaEligibility({
      name: "Test Criteria",
    });

    let err;
    try {
      await criteriaWithoutRequired.save();
    } catch (error) {
      err = error;
    }

    expect(err).toBeInstanceOf(mongoose.Error.ValidationError);
  });

  it("should validate validation rule types correctly", async () => {
    const criteriaWithInvalidRule = {
      programId: new mongoose.Types.ObjectId(),
      standardFieldId: new mongoose.Types.ObjectId(),
      optionId: new mongoose.Types.ObjectId(),
      validationRules: [
        {
          type: "INVALID_TYPE",
          errorMessage: "Test error",
        },
      ],
    };

    const criteria = new CriteriaEligibility(criteriaWithInvalidRule);
    let err;
    try {
      await criteria.save();
    } catch (error) {
      err = error;
    }

    expect(err).toBeDefined();
    expect(err.errors["validationRules.0.type"]).toBeDefined();
  });
});
