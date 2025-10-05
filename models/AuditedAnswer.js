const mongoose = require("mongoose");
const Answer = require("./Answer");
const { AnswerTypes } = require("./Answer");

/**
 * AuditedAnswer Model
 * Represents an answer that has been audited
 */
const auditedAnswerSchema = new mongoose.Schema(
  {
    // Fields specific to audited answers will be added here later
  },
  { timestamps: true }
);

// Create the AuditedAnswer model as a discriminator of Answer with the correct key
const AuditedAnswer = Answer.discriminator(
  AnswerTypes.AUDITED, // Use the discriminator key defined in AnswerTypes
  auditedAnswerSchema
);

module.exports = AuditedAnswer;
