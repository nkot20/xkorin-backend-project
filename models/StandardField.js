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
  },
  {
    timestamps: true,
  }
);

// Créer un index pour la recherche par nom
StandardFieldSchema.index({ name: 1 });

module.exports = mongoose.model("StandardField", StandardFieldSchema);
