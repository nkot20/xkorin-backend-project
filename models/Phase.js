const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Phase schema
 * Represents a phase of a program
 */
const PhaseSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Phase", PhaseSchema);
