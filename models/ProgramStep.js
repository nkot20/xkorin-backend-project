const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const logger = require("../logger");
const { Schema } = mongoose;

const programStepSchema = new Schema(
  {
    step: {
      type: Schema.Types.ObjectId,
      ref: "Step",
      required: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    statut: {
      type: String,
      enum: ["pending", "in progress", "completed", "cancelled"],
      default: "pending",
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    durationInDays: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// Validation of dates and automatic calculation of the duration
programStepSchema.pre("save", function (next) {
  if (this.endDate <= this.startDate) {
    const error = new Error("End date must be after start date");
    error.name = "ValidationError";
    return next(error);
  }

  // Automatically calculate the duration in days if not provided
  if (!this.durationInDays) {
    const timeDiff = this.endDate.getTime() - this.startDate.getTime();
    this.durationInDays = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  }

  next();
});

/**
 * Calculate the actual duration in days between start and end dates
 * @returns {Number} Duration in days
 */
programStepSchema.methods.calculateDuration = function () {
  if (!this.startDate || !this.endDate) {
    return 0;
  }
  const timeDiff = this.endDate.getTime() - this.startDate.getTime();
  return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
};

/**
 * Get step with its phase information
 * @returns {Promise<Object>} Step with phase data
 */
programStepSchema.methods.getStepWithPhase = async function () {
  const Step = require("./Step");
  const Phase = require("./Phase");

  try {
    const step = await Step.findById(this.step).populate("phaseId");

    return {
      _id: this._id,
      programId: this.programId,
      statut: this.statut,
      startDate: this.startDate,
      endDate: this.endDate,
      durationInDays: this.durationInDays,
      calculatedDuration: this.calculateDuration(),
      step: step,
      phase: step ? step.phaseId : null,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  } catch (error) {
    logger.error(`Error getting step with phase: ${error.message}`);
    return this.toObject();
  }
};

// Indexes for performance
programStepSchema.index({ programId: 1 });
programStepSchema.index({ programId: 1, step: 1 }, { unique: true });
programStepSchema.index({ startDate: 1 });
programStepSchema.index({ endDate: 1 });

programStepSchema.plugin(aggregatePaginate);

const ProgramStep = mongoose.model("programStep", programStepSchema);

module.exports = ProgramStep;
