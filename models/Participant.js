const mongoose = require("mongoose");
const { v4: uuidv4 } = require("uuid");
const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { ParticipantStatus } = require("../utils/enum");

/**
 * Participant Schema
 * @description Schema for participants invited to a program
 */
const participantSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    tel: {
      type: String,
      trim: true,
    },
    code: {
      type: String,
      default: () => uuidv4().substring(0, 8).toUpperCase(),
      unique: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    promoterName: {
      type: String,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(ParticipantStatus),
      default: ParticipantStatus.PENDING,
    },
    invitationSentAt: {
      type: Date,
      default: null,
    },
    registeredAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    preselectedAt: {
      type: Date,
      default: null,
    },
    readyForSelection: {
      type: Boolean,
      default: false,
    },
    readyForSelectionAt: {
      type: Date,
      default: null,
    },
    rejectedAt: {
      type: Date,
      default: null,
    },
    eligibilityPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index to ensure unique participants per program
participantSchema.index({ email: 1, programId: 1 }, { unique: true });

// Pre-save middleware to ensure email is lowercase
participantSchema.pre("save", function (next) {
  if (this.email) {
    this.email = this.email.toLowerCase();
  }
  next();
});

// Function to generate a unique code
function generateUniqueCode(length = 8) {
  return uuidv4().substring(0, length).toUpperCase();
}

// Pre-save middleware to automatically generate code if not specified
participantSchema.pre("save", async function (next) {
  if (!this.code) {
    let uniqueCode = generateUniqueCode();
    let codeExists = await this.constructor.findOne({ code: uniqueCode });

    // Check if code is unique
    while (codeExists) {
      uniqueCode = generateUniqueCode();
      codeExists = await this.constructor.findOne({ code: uniqueCode });
    }

    this.code = uniqueCode;
  }
  next();
});

participantSchema.index({ tel: 1, programId: 1 }, { unique: true });

participantSchema.plugin(aggregatePaginate);

const Participant = mongoose.model("Participant", participantSchema);

module.exports = Participant;
