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
  },
  {
    timestamps: true,
  }
);

// Create an index for phase to improve query performance
StepSchema.index({ phaseId: 1 });

module.exports = mongoose.model("Step", StepSchema);
