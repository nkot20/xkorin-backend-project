const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * ProgramProjectStep schema
 * Tracks the status of a project within a program step
 */
const programProjectStepSchema = new Schema(
  {
    programProjectId: {
      type: Schema.Types.ObjectId,
      ref: "ProgramProject",
      required: true,
      description: "Reference to the program project",
    },
    stepId: {
      type: Schema.Types.ObjectId,
      ref: "Step",
      required: true,
      description: "Reference to the step",
    },
    status: {
      type: String,
      enum: [
        "locked",
        "pending_action",
        "pending_review",
        "completed",
        "rejected",
      ],
      default: "locked",
      required: true,
      description: "Current status of the project in this step",
    },
    statusStyle: {
      textColor: {
        type: String,
        default: "#6B7280",
        description: "Text color for UI display",
      },
      backgroundColor: {
        type: String,
        default: "#F3F4F6",
        description: "Background color for UI display",
      },
      borderColor: {
        type: String,
        default: "#E5E7EB",
        description: "Border color for UI display",
      },
    },
    actions: [
      {
        type: Schema.Types.ObjectId,
        ref: "Action",
        description: "Available actions for this step",
      },
    ],
    metadata: {
      type: Schema.Types.Mixed,
      description: "Additional data specific to the step (scores, dates, etc.)",
    },
    completedAt: {
      type: Date,
      description: "When the step was completed",
    },
    rejectedAt: {
      type: Date,
      description: "When the step was rejected",
    },
    rejectionReason: {
      type: String,
      description: "Reason for rejection if applicable",
    },
  },
  {
    timestamps: true,
    _id: true,
  }
);

// Index for efficient queries
programProjectStepSchema.index({ programProjectId: 1, stepId: 1 });
programProjectStepSchema.index({ status: 1 });

/**
 * Get status style configuration
 */
programProjectStepSchema.methods.getStatusStyle = function () {
  const statusStyles = {
    locked: {
      textColor: "#6B7280",
      backgroundColor: "#F3F4F6",
      borderColor: "#E5E7EB",
    },
    pending_action: {
      textColor: "#2563EB",
      backgroundColor: "#DBEAFE",
      borderColor: "#3B82F6",
    },
    pending_review: {
      textColor: "#D97706",
      backgroundColor: "#FEF3C7",
      borderColor: "#FBBF24",
    },
    completed: {
      textColor: "#059669",
      backgroundColor: "#D1FAE5",
      borderColor: "#10B981",
    },
    rejected: {
      textColor: "#DC2626",
      backgroundColor: "#FEE2E2",
      borderColor: "#EF4444",
    },
  };

  return statusStyles[this.status] || statusStyles.locked;
};

/**
 * Update status and apply corresponding style
 */
programProjectStepSchema.methods.updateStatus = function (
  newStatus,
  metadata = {}
) {
  this.status = newStatus;
  this.statusStyle = this.getStatusStyle();

  if (metadata) {
    this.metadata = { ...this.metadata, ...metadata };
  }

  // Set completion/rejection timestamps
  if (newStatus === "completed") {
    this.completedAt = new Date();
  } else if (newStatus === "rejected") {
    this.rejectedAt = new Date();
  }

  return this;
};

const ProgramProjectStep = mongoose.model(
  "ProgramProjectStep",
  programProjectStepSchema
);

module.exports = ProgramProjectStep;
