const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Criteria Assessment schema
 * Represents a criteria assessment linked to a program
 */
const CriteriaAssessmentSchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    optionId: {
      type: Schema.Types.ObjectId,
      ref: "option",
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes for performance
CriteriaAssessmentSchema.index({ programId: 1 });
CriteriaAssessmentSchema.index({ programId: 1, optionId: 1 }, { unique: true });

module.exports = mongoose.model("CriteriaAssessment", CriteriaAssessmentSchema);
