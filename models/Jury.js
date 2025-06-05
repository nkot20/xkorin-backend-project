const mongoose = require("mongoose");
const { Schema } = mongoose;

// Jury roles enum
const JuryRoles = {
  EVALUATEUR: "EVALUATEUR", // Base role for everyone
  PRESIDENT: "PRESIDENT",
  RAPPORTEUR: "RAPPORTEUR",
};

const jurySchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    programId: {
      type: Schema.Types.ObjectId,
      ref: "program",
      required: true,
    },
    roles: [
      {
        type: String,
        enum: Object.values(JuryRoles),
        required: true,
      },
    ],
    areaOfExpertise: {
      type: String,
      default: "",
    },
    companyName: {
      type: String,
      default: "",
    },
    phoneNumber: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    invitationSent: {
      type: Boolean,
      default: false,
    },
    invitationAccepted: {
      type: Boolean,
      default: false,
    },
    invitationToken: {
      type: String,
      unique: true,
      sparse: true,
    },
    invitationSentAt: {
      type: Date,
    },
    invitationAcceptedAt: {
      type: Date,
    },
    isNewUser: {
      type: Boolean,
      default: false,
      comment:
        "Indicates if a new user account was created for this jury member",
    },
    tempPassword: {
      type: String,
      default: null,
      comment:
        "Temporary password for new users (should be cleared after first login)",
    },
  },
  {
    timestamps: true,
  }
);

// Ensure everyone has at least EVALUATEUR role
jurySchema.pre("save", function (next) {
  if (!this.roles || this.roles.length === 0) {
    this.roles = [JuryRoles.EVALUATEUR];
  } else if (!this.roles.includes(JuryRoles.EVALUATEUR)) {
    this.roles.push(JuryRoles.EVALUATEUR);
  }
  next();
});

// Virtual to check if user is president
jurySchema.virtual("isPresident").get(function () {
  return this.roles && this.roles.includes(JuryRoles.PRESIDENT);
});

// Virtual to check if user is rapporteur
jurySchema.virtual("isRapporteur").get(function () {
  return this.roles && this.roles.includes(JuryRoles.RAPPORTEUR);
});

// Virtual to get primary role (highest priority)
jurySchema.virtual("primaryRole").get(function () {
  if (this.roles && this.roles.includes(JuryRoles.PRESIDENT)) {
    return JuryRoles.PRESIDENT;
  } else if (this.roles && this.roles.includes(JuryRoles.RAPPORTEUR)) {
    return JuryRoles.RAPPORTEUR;
  }
  return JuryRoles.EVALUATEUR;
});

// Unique compound index to prevent duplicate jury members per program
jurySchema.index({ userId: 1, programId: 1 }, { unique: true });

// Populate user and program details
jurySchema.virtual("userDetails", {
  ref: "users",
  localField: "userId",
  foreignField: "_id",
  justOne: true,
});

jurySchema.virtual("programDetails", {
  ref: "program",
  localField: "programId",
  foreignField: "_id",
  justOne: true,
});

// Enable virtual fields in JSON output
jurySchema.set("toJSON", { virtuals: true });
jurySchema.set("toObject", { virtuals: true });

const Jury = mongoose.model("jury", jurySchema);

module.exports = { Jury, JuryRoles };
