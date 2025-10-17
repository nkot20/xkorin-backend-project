
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Criteria Assessment schema
 * Represents evaluation criteria for a program
 * Updated to include title for UI display while keeping optionId system
 */
const CriteriaAssessmentSchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    optionId: {
      type: Schema.Types.ObjectId,
      ref: "option",
      required: true, // Required - contains the importance level
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes for performance
CriteriaAssessmentSchema.index({ programId: 1 });
CriteriaAssessmentSchema.index({ programId: 1, optionId: 1 });
CriteriaAssessmentSchema.index({ programId: 1, isActive: 1 });

module.exports = mongoose.model("CriteriaAssessment", CriteriaAssessmentSchema);
