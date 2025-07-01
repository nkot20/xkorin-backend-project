const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Index schema for storing exam scores
 */
const IndexSchema = {
  examId: {
    type: Schema.Types.ObjectId,
    ref: "Exam",
  },
  score: {
    type: Number,
  },
};

/**
 * Step Status schema
 * Represents the status of a step within a phase
 */
const StepStatusSchema = new Schema(
  {
    stepId: {
      type: Schema.Types.ObjectId,
      ref: "Step",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "in progress", "completed", "failed"],
      default: "pending",
    },
  },
  { _id: false }
);

/**
 * Phase Status schema
 * Represents the status of a phase with its steps
 */
const PhaseStatusSchema = new Schema(
  {
    phaseId: {
      type: Schema.Types.ObjectId,
      ref: "Phase",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "in progress", "completed", "failed"],
      default: "pending",
    },
    steps: {
      type: [StepStatusSchema],
      default: [],
    },
  },
  { _id: false }
);

/**
 * Program Project schema
 * Represents the relationship between a program and a project
 * Includes tracking of different confidence indexes and phases/steps status
 */
const ProgramProjectSchema = new Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    initialIndex: {
      type: IndexSchema,
      default: null,
    },
    auditedIndex: {
      type: IndexSchema,
      default: null,
    },
    lastIndex: {
      type: IndexSchema,
      default: null,
    },
    phases_status: {
      type: [PhaseStatusSchema],
      default: [],
    },
    audits: {
      type: [
        {
          examId: {
            type: Schema.Types.ObjectId,
            ref: "Exam",
            required: true,
          },
          score: {
            type: Number,
            required: true,
          },
          createdAt: {
            type: Date,
            default: Date.now,
          },
        },
      ],
      default: [],
    },
    formData: {
      type: Schema.Types.Mixed,
      default: {},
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

// Create compound index to ensure uniqueness of programId + projectId
ProgramProjectSchema.index({ programId: 1, projectId: 1 }, { unique: true });

// Create indexes to improve query performance
ProgramProjectSchema.index({ "phases_status.phaseId": 1 });
ProgramProjectSchema.index({ "phases_status.steps.stepId": 1 });

// Add index for performance optimization
ProgramProjectSchema.index({ programId: 1 });

module.exports = mongoose.model("ProgramProject", ProgramProjectSchema);
