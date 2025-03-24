const mongoose = require("mongoose");
const Answer = require("./Answer");
const { AnswerTypes } = require("./Answer");

/**
 * UpdatedAnswer Model
 * Represents an updated answer
 */
const updatedAnswerSchema = new mongoose.Schema(
  {
    // Fields specific to updated answers will be added here later
  },
  { timestamps: true }
);

// Create the UpdatedAnswer model as a discriminator of Answer with the correct key
const UpdatedAnswer = Answer.discriminator(
  AnswerTypes.UPDATED, // Use the discriminator key defined in AnswerTypes
  updatedAnswerSchema
);

module.exports = UpdatedAnswer;
