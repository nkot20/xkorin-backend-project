const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Project Tree schema
 * Represents the variable tree structure for a project within a program
 */
const ProjectTreeSchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    variableId: {
      type: Schema.Types.ObjectId,
      ref: "Variable",
      required: true,
    },
    value: {
      type: Number,
      required: true,
    },
    importance: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index to ensure uniqueness of programId + variableId
ProjectTreeSchema.index({ programId: 1, variableId: 1 }, { unique: true });

module.exports = mongoose.model("ProjectTree", ProjectTreeSchema);
