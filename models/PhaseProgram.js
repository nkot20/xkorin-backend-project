const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Phase Program Step schema
 * Represents a step within a phase program with start and end dates
 */
const PhaseProgramStepSchema = new Schema(
  {
    stepId: {
      type: Schema.Types.ObjectId,
      ref: "Step",
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["No Start", "In Progress", "Completed", "Locked"],
      default: "Locked",
    },
    description: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

/**
 * Phase Program schema
 * Represents the association between a phase and a program, with timing details
 */
const PhaseProgramSchema = new Schema(
  {
    phaseId: {
      type: Schema.Types.ObjectId,
      ref: "Phase",
      required: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    steps: {
      type: [PhaseProgramStepSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ["Current Phase", "Locked", "Completed"],
      default: "Locked",
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Créer des index pour améliorer les performances des requêtes
PhaseProgramSchema.index({ phaseId: 1, programId: 1 }, { unique: true });
PhaseProgramSchema.index({ programId: 1 });

module.exports = mongoose.model("PhaseProgram", PhaseProgramSchema);
