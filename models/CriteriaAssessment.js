const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Criteria Assessment schema
 * Représente un critère d'évaluation lié à un programme
 */
const CriteriaAssessmentSchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    optionId: {
      type: Schema.Types.ObjectId,
      ref: "option",
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Créer des index pour les performances
CriteriaAssessmentSchema.index({ programId: 1 });
CriteriaAssessmentSchema.index({ programId: 1, optionId: 1 }, { unique: true });

module.exports = mongoose.model("CriteriaAssessment", CriteriaAssessmentSchema);
