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
    description: {
      type: String,
      required: false,
      description: "Generic instructions for the user",
    },
    phaseId: {
      type: Schema.Types.ObjectId,
      ref: "Phase",
      required: true,
    },
    number: {
      type: Number,
    },
    userStatus: {
      type: String,
      enum: [
        "locked",
        "pending_action",
        "pending_review",
        "completed",
        "rejected",
      ],
      default: "locked",
      description: "User status for the step",
    },
    programStatusStyle: {
      textColor: {
        type: String,
        default: "#6B7280",
      },
      backgroundColor: {
        type: String,
        default: "#F3F4F6",
      },
      borderColor: {
        type: String,
        default: "#E5E7EB",
      },
    },
    userStatusStyle: {
      textColor: {
        type: String,
        default: "#6B7280",
      },
      backgroundColor: {
        type: String,
        default: "#F3F4F6",
      },
      borderColor: {
        type: String,
        default: "#E5E7EB",
      },
    },
    // actions: [
    //   {
    //     type: Schema.Types.ObjectId,
    //     ref: "Action",
    //   },
    // ],
    actionsByStatus: {
      type: Map,
      of: [
        {
          type: Schema.Types.ObjectId,
          ref: "Action",
        },
      ],
      default: {},
      description:
        "Map of actions by userStatus (e.g., { 'pending_action': [actionId1, actionId2], 'completed': [actionId3] })",
    },
    data: {
      type: Schema.Types.Mixed,
      required: false,
      description: "Additional data for an action",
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
