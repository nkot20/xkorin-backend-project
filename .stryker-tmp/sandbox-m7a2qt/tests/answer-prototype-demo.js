/**
 * Prototype Pattern Demo for Answer models
 */
// @ts-nocheck

const mongoose = require("mongoose");
const Answer = require("../models/Answer");
const { AnswerTypes } = require("../models/Answer");
const AuditedAnswer = require("../models/AuditedAnswer");
const AssessmentAnswer = require("../models/AssessmentAnswer");
const UpdatedAnswer = require("../models/UpdatedAnswer");

// Function to connect to MongoDB
async function connectToDatabase() {
  try {
    await mongoose.connect("mongodb://localhost:27017/answer_prototype_demo", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Successfully connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
}

// Function to reset the test database
async function resetDatabase() {
  console.log("Resetting database...");
  await Promise.all([
    Answer.deleteMany({}),
    AuditedAnswer.deleteMany({}),
    AssessmentAnswer.deleteMany({}),
    UpdatedAnswer.deleteMany({}),
  ]);
}

// Function to create an initial answer
async function createInitialAnswer() {
  console.log("Creating initial audited answer...");

  // Since we don't have a "base" type, we'll create an audited answer directly
  const initialAnswer = new AuditedAnswer({
    questionId: new mongoose.Types.ObjectId(), // Simulate a question ID
    examId: new mongoose.Types.ObjectId(), // Simulate an exam ID
  });

  await initialAnswer.save();
  console.log("Initial audited answer created:", initialAnswer._id.toString());

  return initialAnswer;
}

// Function to clone an answer into different types
async function demonstrateCloning(sourceAnswer) {
  console.log("\n=== CLONING DEMONSTRATION ===");

  // 1. Clone to assessment answer
  console.log("\nCloning to assessment answer...");
  const assessmentAnswer = await sourceAnswer.clone(AnswerTypes.ASSESSMENT, {
    // Specific data for assessment answer
  });
  console.log("Assessment answer created:", assessmentAnswer._id.toString());

  // 2. Clone to updated answer
  console.log("\nCloning to updated answer...");
  const updatedAnswer = await sourceAnswer.clone(AnswerTypes.UPDATED, {
    // Specific data for updated answer
  });
  console.log("Updated answer created:", updatedAnswer._id.toString());

  return {
    assessmentAnswer,
    updatedAnswer,
  };
}

// Function to verify answer types
async function verifyAnswerTypes() {
  console.log("\n=== ANSWER TYPES VERIFICATION ===");

  const auditedAnswers = await Answer.find({})
    .where("answerType")
    .equals(AnswerTypes.AUDITED);
  console.log(`Number of audited answers: ${auditedAnswers.length}`);

  const assessmentAnswers = await Answer.find({})
    .where("answerType")
    .equals(AnswerTypes.ASSESSMENT);
  console.log(`Number of assessment answers: ${assessmentAnswers.length}`);

  const updatedAnswers = await Answer.find({})
    .where("answerType")
    .equals(AnswerTypes.UPDATED);
  console.log(`Number of updated answers: ${updatedAnswers.length}`);
}

// Function to demonstrate multiple cloning
async function demonstrateMultipleCloning() {
  console.log("\n=== MULTIPLE CLONING DEMONSTRATION ===");

  // Create multiple audited answers as our source
  const sourceAnswers = [];
  for (let i = 0; i < 3; i++) {
    sourceAnswers.push(
      new AuditedAnswer({
        questionId: new mongoose.Types.ObjectId(),
        examId: new mongoose.Types.ObjectId(),
      })
    );
  }

  // Save source answers
  await Promise.all(sourceAnswers.map((answer) => answer.save()));
  console.log(`${sourceAnswers.length} audited answers created as source`);

  // Additional data for each clone
  const additionalDataArray = [
    {
      /* data for answer 1 */
    },
    {
      /* data for answer 2 */
    },
    {
      /* data for answer 3 */
    },
  ];

  // Clone all answers to assessment answers
  const clonedAnswers = await Answer.cloneMultiple(
    sourceAnswers,
    AnswerTypes.ASSESSMENT,
    additionalDataArray
  );
  console.log(`${clonedAnswers.length} answers cloned to assessment answers`);

  return clonedAnswers;
}

// Main function to run the demo
async function runDemo() {
  console.log("=== ANSWER PROTOTYPE PATTERN DEMONSTRATION ===\n");

  await connectToDatabase();
  await resetDatabase();

  // Single cloning demonstration
  const initialAnswer = await createInitialAnswer();
  const clones = await demonstrateCloning(initialAnswer);

  // Multiple cloning demonstration
  await demonstrateMultipleCloning();

  // Verify answer types in the database
  await verifyAnswerTypes();

  console.log("\n=== DEMONSTRATION COMPLETED ===");

  // Close connection
  await mongoose.connection.close();
  console.log("\nMongoDB connection closed");
}

// Execute the demo
runDemo().catch((error) => {
  console.error("Demo error:", error);
  mongoose.connection.close();
});
