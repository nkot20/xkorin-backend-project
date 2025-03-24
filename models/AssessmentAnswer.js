const mongoose = require("mongoose");
const Answer = require("./Answer");
const { AnswerTypes } = require("./Answer");

/**
 * AssessmentAnswer Model
 * Represents an evaluation or assessment answer
 */
const assessmentAnswerSchema = new mongoose.Schema(
  {
    // Fields specific to assessment answers will be added here later
  },
  { timestamps: true }
);

// Create the AssessmentAnswer model as a discriminator of Answer with the correct key
const AssessmentAnswer = Answer.discriminator(
  AnswerTypes.ASSESSMENT, // Use the discriminator key defined in AnswerTypes
  assessmentAnswerSchema
);

module.exports = AssessmentAnswer;
