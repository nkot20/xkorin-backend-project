const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Standard Field schema
 * Represents a standard field that can be used in eligibility criteria
 */
const StandardFieldSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: [
        "TEXT",
        "NUMBER",
        "DATE",
        "BOOLEAN",
        "SELECT",
        "MULTI_SELECT",
        "RANGE",
        "EMAIL",
        "PHONE",
        "URL",
      ],
      required: true,
    },
    options: {
      type: [String],
      default: [],
    },
    applicableFor: {
      type: [String],
      enum: ["naturalPerson", "legalEntity"],
      default: ["naturalPerson", "legalEntity"],
      required: true,
    },
    entity: {
      type: [String],
      enum: ["applicant", "project"],
      default: ["applicant", "project"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create an index for name search
StandardFieldSchema.index({ name: 1 });

module.exports = mongoose.model("StandardField", StandardFieldSchema);
