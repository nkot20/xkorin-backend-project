const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Step schema
 * Represents a step within a phase
 */
const StepSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    phaseId: {
      type: Schema.Types.ObjectId,
      ref: "Phase",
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

// Create an index for phase to improve query performance
StepSchema.index({ phaseId: 1 });
// Create a compound index for sorting steps by phase and order
StepSchema.index({ phaseId: 1, order: 1 });

module.exports = mongoose.model("Step", StepSchema);
