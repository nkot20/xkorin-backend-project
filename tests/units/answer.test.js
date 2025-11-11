process.env.JEST_USE_REAL_MONGOOSE = "true";
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const Answer = require("../../models/Answer");
const { AnswerTypes } = require("../../models/Answer");
const AuditedAnswer = require("../../models/AuditedAnswer");
const AssessmentAnswer = require("../../models/AssessmentAnswer");
const UpdatedAnswer = require("../../models/UpdatedAnswer");
const logger = require("../../logger");

let mongoServer;
let mongoConnection;

// Configure MongoDB Memory Server
beforeAll(async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    mongoConnection = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  } catch (error) {
    logger.error(
      "Failed to start or connect to the in-memory database:",
      error
    );
    throw error;
  }
});

// Clear all data between tests
beforeEach(async () => {
  try {
    if (mongoConnection && mongoose.connection.readyState === 1) {
      await Answer.deleteMany({});
    }
  } catch (error) {
    logger.error("Failed to clean up the database:", error);
  }
});

// Disconnect and close MongoDB server
afterAll(async () => {
  try {
    if (mongoConnection) {
      await mongoose.connection.close();
    }
    if (mongoServer) {
      await mongoServer.stop();
    }
  } catch (error) {
    logger.error("Failed to stop the in-memory database:", error);
  } finally {
    delete process.env.JEST_USE_REAL_MONGOOSE;
  }
});

describe("Answer Model Prototype Pattern", () => {
  describe("Creating different answer types", () => {
    test("should create an AuditedAnswer with correct type", async () => {
      const auditedAnswer = new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
        // Other required fields
      });

      const savedAnswer = await auditedAnswer.save();
      expect(savedAnswer).toBeDefined();
      expect(savedAnswer.answerType).toBe(AnswerTypes.AUDITED);
    });

    test("should create an AssessmentAnswer with correct type", async () => {
      const assessmentAnswer = new AssessmentAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
        // Other required fields
      });

      const savedAnswer = await assessmentAnswer.save();
      expect(savedAnswer).toBeDefined();
      expect(savedAnswer.answerType).toBe(AnswerTypes.ASSESSMENT);
    });

    test("should create an UpdatedAnswer with correct type", async () => {
      const updatedAnswer = new UpdatedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
        // Other required fields
      });

      const savedAnswer = await updatedAnswer.save();
      expect(savedAnswer).toBeDefined();
      expect(savedAnswer.answerType).toBe(AnswerTypes.UPDATED);
    });
  });

  describe("Clone method", () => {
    test("should clone an AuditedAnswer to an AssessmentAnswer", async () => {
      // Create source answer
      const sourceAnswer = new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
        optionId: new mongoose.Types.ObjectId(),
        lastImprintQuestion: true,
      });
      await sourceAnswer.save();

      // Clone to assessment answer
      const clonedAnswer = await sourceAnswer.clone(AnswerTypes.ASSESSMENT, {
        // Additional data specific to assessment
      });

      // Verify cloned answer
      expect(clonedAnswer).toBeDefined();
      expect(clonedAnswer.answerType).toBe(AnswerTypes.ASSESSMENT);
      expect(clonedAnswer.questionId.toString()).toBe(
        sourceAnswer.questionId.toString()
      );
      expect(clonedAnswer.examId.toString()).toBe(
        sourceAnswer.examId.toString()
      );
      expect(clonedAnswer.optionId.toString()).toBe(
        sourceAnswer.optionId.toString()
      );
      expect(clonedAnswer.lastImprintQuestion).toBe(
        sourceAnswer.lastImprintQuestion
      );
    });

    test("should clone an AssessmentAnswer to an UpdatedAnswer", async () => {
      // Create source answer
      const sourceAnswer = new AssessmentAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });
      await sourceAnswer.save();

      // Clone to updated answer
      const clonedAnswer = await sourceAnswer.clone(AnswerTypes.UPDATED);

      // Verify cloned answer
      expect(clonedAnswer).toBeDefined();
      expect(clonedAnswer.answerType).toBe(AnswerTypes.UPDATED);
      expect(clonedAnswer.questionId.toString()).toBe(
        sourceAnswer.questionId.toString()
      );
      expect(clonedAnswer.examId.toString()).toBe(
        sourceAnswer.examId.toString()
      );
    });

    test("should throw error when cloning with invalid type", async () => {
      const sourceAnswer = new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });
      await sourceAnswer.save();

      await expect(sourceAnswer.clone("invalid_type")).rejects.toThrow();
    });

    test("should accept additional data when cloning", async () => {
      const sourceAnswer = new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });
      await sourceAnswer.save();

      const additionalData = {
        customField: "custom value",
      };

      // Since additionalData gets passed but isn't stored in a separate field,
      // we just test that the clone operation completes without error
      const clonedAnswer = await sourceAnswer.clone(
        AnswerTypes.ASSESSMENT,
        additionalData
      );

      expect(clonedAnswer).toBeDefined();
      expect(clonedAnswer.answerType).toBe(AnswerTypes.ASSESSMENT);
    });
  });

  describe("CloneMultiple method", () => {
    test("should clone multiple answers at once", async () => {
      // Create source answers
      const sourceAnswers = [];
      const count = 3;

      for (let i = 0; i < count; i++) {
        const answer = new AuditedAnswer({
          questionId: new mongoose.Types.ObjectId(),
          examId: new mongoose.Types.ObjectId(),
        });
        await answer.save();
        sourceAnswers.push(answer);
      }

      // Clone all to assessment answers
      const clonedAnswers = await Answer.cloneMultiple(
        sourceAnswers,
        AnswerTypes.ASSESSMENT
      );

      // Verify cloned answers
      expect(clonedAnswers).toHaveLength(count);

      for (let i = 0; i < count; i++) {
        expect(clonedAnswers[i].answerType).toBe(AnswerTypes.ASSESSMENT);
        expect(clonedAnswers[i].questionId.toString()).toBe(
          sourceAnswers[i].questionId.toString()
        );
        expect(clonedAnswers[i].examId.toString()).toBe(
          sourceAnswers[i].examId.toString()
        );
      }
    });

    test("should accept additional data for each answer when cloning multiple", async () => {
      // Create source answers
      const sourceAnswers = [];
      const count = 3;

      for (let i = 0; i < count; i++) {
        const answer = new AuditedAnswer({
          questionId: new mongoose.Types.ObjectId(),
          examId: new mongoose.Types.ObjectId(),
        });
        await answer.save();
        sourceAnswers.push(answer);
      }

      // Additional data for each answer
      const additionalDataArray = [
        { customField: "value1" },
        { customField: "value2" },
        { customField: "value3" },
      ];

      // Clone all to assessment answers with additional data
      const clonedAnswers = await Answer.cloneMultiple(
        sourceAnswers,
        AnswerTypes.ASSESSMENT,
        additionalDataArray
      );

      // Since we're not storing customField in the model, just verify the answers were cloned
      expect(clonedAnswers).toHaveLength(count);

      for (let i = 0; i < count; i++) {
        expect(clonedAnswers[i].answerType).toBe(AnswerTypes.ASSESSMENT);
      }
    });

    test("should throw error when first argument is not an array", async () => {
      await expect(
        Answer.cloneMultiple("not an array", AnswerTypes.ASSESSMENT)
      ).rejects.toThrow("answers must be an array");
    });
  });

  describe("Database operations", () => {
    test("should find answers by their type", async () => {
      // Create one of each type
      const auditedAnswer = new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });

      const assessmentAnswer = new AssessmentAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });

      const updatedAnswer = new UpdatedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      });

      await Promise.all([
        auditedAnswer.save(),
        assessmentAnswer.save(),
        updatedAnswer.save(),
      ]);

      // Query by type
      const foundAudited = await Answer.find({
        answerType: AnswerTypes.AUDITED,
      });
      const foundAssessment = await Answer.find({
        answerType: AnswerTypes.ASSESSMENT,
      });
      const foundUpdated = await Answer.find({
        answerType: AnswerTypes.UPDATED,
      });

      expect(foundAudited).toHaveLength(1);
      expect(foundAssessment).toHaveLength(1);
      expect(foundUpdated).toHaveLength(1);

      // Query all answers
      const allAnswers = await Answer.find({});
      expect(allAnswers).toHaveLength(3);
    });
  });
});
