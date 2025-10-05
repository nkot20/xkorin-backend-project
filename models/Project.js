const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Project schema
 * Represents a project and its details
 */
const ProjectSchema = new Schema(
  {
    // IsPromotor
    // usagerId: {
    //   type: Schema.Types.ObjectId,
    //   ref: "Usager",
    //   required: true,
    // },
    title: {
      type: String,
      required: true,
    },
    activitySector: {
      type: Schema.Types.ObjectId,
      ref: "ActivitySector",
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      city: {
        type: [String],
        required: true,
      },
      department: {
        type: [String],
        required: true,
      },
      region: {
        type: [String],
        required: true,
      },
      country: {
        type: [String],
        required: true,
      },
      installationSites: {
        type: [String],
        required: true,
      },
    },
    marketAvailability: {
      local: {
        type: Boolean,
        default: false,
      },
      departmental: {
        type: Boolean,
        default: false,
      },
      regional: {
        type: Boolean,
        default: false,
      },
      national: {
        type: Boolean,
        default: false,
      },
      international: {
        type: Boolean,
        default: false,
      },
    },
    hasBusinessPlan: {
      type: Boolean,
      default: false,
    },
    financingNeeds: {
      type: Number,
      required: true,
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: "currency",
      required: true,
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

// Create an index for activity sector to improve query performance
ProjectSchema.index({ activitySector: 1 });

module.exports = mongoose.model("Project", ProjectSchema);
