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
    number: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

// Create an index for order to improve sorting performance
PhaseSchema.index({ order: 1 });

module.exports = mongoose.model("Phase", PhaseSchema);
