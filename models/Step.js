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

// Créer un index pour améliorer les performances des requêtes par phase
StepSchema.index({ phaseId: 1 });

module.exports = mongoose.model("Step", StepSchema);
