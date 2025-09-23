const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Validation Rule schema intégré
 */
const ValidationRuleSchema = new Schema(
  {
    type: {
      type: String,
      enum: [
        "REQUIRED",
        "MIN_VALUE",
        "MAX_VALUE",
        "MIN_LENGTH",
        "MAX_LENGTH",
        "REGEX",
        "MIN_DATE",
        "MAX_DATE",
        "IN_LIST",
        "NOT_IN_LIST",
        "EQUALS",
        "NOT_EQUALS",
        "GREATER_THAN",
        "LESS_THAN",
        "BETWEEN",
      ],
      required: true,
    },
    value: {
      type: Schema.Types.Mixed,
    },
    values: {
      type: [Schema.Types.Mixed],
      default: [],
    },
    errorMessage: {
      type: String,
      required: false,
    },
  },
  { _id: false }
);

/**
 * Criteria Eligibility schema
 * Represents eligibility criteria for a program
 */
const CriteriaEligibilitySchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    entity: {
      type: String,
      enum: ["applicant", "project"],
      required: true,
      default: "applicant",
    },
    standardFieldId: {
      type: Schema.Types.ObjectId,
      ref: "StandardField",
      required: true,
    },
    optionId: {
      type: Schema.Types.ObjectId,
      ref: "option",
      required: false,
    },
    name: {
      type: String,
      required: false,
    },
    description: {
      type: String,
    },
    validationRules: {
      type: [ValidationRuleSchema],
      default: [],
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
CriteriaEligibilitySchema.index({ programId: 1 });
CriteriaEligibilitySchema.index(
  { programId: 1, standardFieldId: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "CriteriaEligibility",
  CriteriaEligibilitySchema
);
