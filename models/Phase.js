const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Phase schema
 * Represents a phase of a program
 */
const PhaseSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: false,
      description:
        "Descriptive generic description of the phase, stored in the back-office",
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
      description:
        "Specific user status related to the phase action to perform",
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
  },
  {
    timestamps: true,
  }
);

// Create an index for order to improve sorting performance
PhaseSchema.index({ order: 1 });

/**
 * Calculate phase start date, end date and duration from its program steps
 * @param {String} programId - Program ID to filter steps
 * @returns {Promise<Object>} Object with startDate, endDate, durationInDays
 */
PhaseSchema.methods.calculatePhaseTiming = async function (programId) {
  const ProgramStep = require("./ProgramStep");
  const Step = require("./Step");

  try {
    // Get all steps for this phase
    const steps = await Step.find({ phaseId: this._id });
    const stepIds = steps.map((step) => step._id);

    if (stepIds.length === 0) {
      return {
        startDate: null,
        endDate: null,
        durationInDays: 0,
      };
    }

    // Get all program steps for this phase and program
    const programSteps = await ProgramStep.find({
      programId: programId,
      step: { $in: stepIds },
    }).sort({ startDate: 1 });

    if (programSteps.length === 0) {
      return {
        startDate: null,
        endDate: null,
        durationInDays: 0,
      };
    }

    // Calculate phase timing
    const startDate = programSteps[0].startDate; // Earliest start date
    const endDate = programSteps[programSteps.length - 1].endDate; // Latest end date

    // Calculate duration in days
    const durationInDays = Math.ceil(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    return {
      startDate,
      endDate,
      durationInDays,
      stepsCount: programSteps.length,
    };
  } catch (error) {
    console.error("Error calculating phase timing:", error);
    return {
      startDate: null,
      endDate: null,
      durationInDays: 0,
      error: error.message,
    };
  }
};

/**
 * Get phase with calculated timing information
 * @param {String} programId - Program ID to filter steps
 * @returns {Promise<Object>} Phase object with timing info
 */
PhaseSchema.methods.getPhaseWithTiming = async function (programId) {
  const timing = await this.calculatePhaseTiming(programId);

  return {
    _id: this._id,
    name: this.name,
    number: this.number,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
    timing: timing,
  };
};

/**
 * Static method to get all phases with timing for a program
 * @param {String} programId - Program ID
 * @returns {Promise<Array>} Array of phases with timing info
 */
PhaseSchema.statics.getAllPhasesWithTiming = async function (programId) {
  const phases = await this.find({}).sort({ number: 1 });

  const phasesWithTiming = await Promise.all(
    phases.map(async (phase) => {
      return await phase.getPhaseWithTiming(programId);
    })
  );

  return phasesWithTiming;
};

module.exports = mongoose.model("Phase", PhaseSchema);
