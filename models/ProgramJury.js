const mongoose = require("mongoose");
const { Schema } = mongoose;

// Import roles from existing Jury model
const { JuryRoles } = require("./Jury");

const programJurySchema = new Schema(
  {
    juryId: {
      type: Schema.Types.ObjectId,
      ref: "jury",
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
    expirationDate: {
      type: Date,
      required: true,
      comment: "Access expiration date for jury to the program",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    activationDate: {
      type: Date,
      default: Date.now,
      comment: "Program access start date",
    },
    // Invitation management fields
    invitationToken: {
      type: String,
      unique: true,
      sparse: true, // Allow null values but ensure uniqueness when present
      comment: "Unique token for invitation acceptance",
    },
    invitationSentAt: {
      type: Date,
      comment: "When the invitation was sent",
    },
    invitationAccepted: {
      type: Boolean,
      default: false,
      comment: "Whether the invitation has been accepted",
    },
    invitationAcceptedAt: {
      type: Date,
      comment: "When the invitation was accepted",
    },
    isNewUser: {
      type: Boolean,
      default: false,
      comment: "Whether this is a new user created for this invitation",
    },
    tempPassword: {
      type: String,
      comment: "Temporary password for new users",
    },
  },
  {
    timestamps: true,
  }
);

// Virtual to check if access is still valid
programJurySchema.virtual("isAccessValid").get(function () {
  const now = new Date();
  return (
    this.isActive && now >= this.activationDate && now <= this.expirationDate
  );
});

// Virtual to check if access has expired
programJurySchema.virtual("isExpired").get(function () {
  return new Date() > this.expirationDate;
});

// Virtual to check if user is president
programJurySchema.virtual("isPresident").get(function () {
  return this.roles && this.roles.includes(JuryRoles.PRESIDENT);
});

// Virtual to check if user is rapporteur
programJurySchema.virtual("isRapporteur").get(function () {
  return this.roles && this.roles.includes(JuryRoles.RAPPORTEUR);
});

// Virtual to get primary role (highest priority)
programJurySchema.virtual("primaryRole").get(function () {
  if (this.roles && this.roles.includes(JuryRoles.PRESIDENT)) {
    return JuryRoles.PRESIDENT;
  } else if (this.roles && this.roles.includes(JuryRoles.RAPPORTEUR)) {
    return JuryRoles.RAPPORTEUR;
  }
  return JuryRoles.EVALUATEUR;
});

// Compound index to prevent duplicate jury-program entries
programJurySchema.index({ juryId: 1, programId: 1 }, { unique: true });

// Index on expiration date for cleanup queries
programJurySchema.index({ expirationDate: 1 });

// Index on isActive to quickly filter active access
programJurySchema.index({ isActive: 1 });

// Automatic population of jury and program details
programJurySchema.virtual("juryDetails", {
  ref: "jury",
  localField: "juryId",
  foreignField: "_id",
  justOne: true,
});

programJurySchema.virtual("programDetails", {
  ref: "program",
  localField: "programId",
  foreignField: "_id",
  justOne: true,
});

// Method to extend expiration date
programJurySchema.methods.extendAccess = function (newExpirationDate) {
  this.expirationDate = newExpirationDate;
  return this.save();
};

// Method to deactivate access
programJurySchema.methods.deactivateAccess = function () {
  this.isActive = false;
  return this.save();
};

// Static method to cleanup expired access
programJurySchema.statics.cleanupExpiredAccess = function () {
  return this.updateMany(
    {
      expirationDate: { $lt: new Date() },
      isActive: true,
    },
    {
      isActive: false,
    }
  );
};

// Static method to get active juries for a program
programJurySchema.statics.getActiveJuriesForProgram = function (programId) {
  const now = new Date();
  return this.find({
    programId: programId,
    isActive: true,
    activationDate: { $lte: now },
    expirationDate: { $gte: now },
  }).populate("juryDetails");
};

// Static method to find by invitation token
programJurySchema.statics.findByInvitationToken = function (token) {
  return this.findOne({ invitationToken: token })
    .populate({
      path: "juryId",
      populate: {
        path: "userId",
        select: "name email mobile_no status keycloakId",
      },
    })
    .populate("programId", "name code startDate endDate status");
};

// Method to accept invitation
programJurySchema.methods.acceptInvitation = function () {
  this.invitationAccepted = true;
  this.invitationAcceptedAt = new Date();
  return this.save();
};

// Ensure everyone has at least EVALUATEUR role
programJurySchema.pre("save", function (next) {
  if (!this.roles || this.roles.length === 0) {
    this.roles = [JuryRoles.EVALUATEUR];
  } else if (!this.roles.includes(JuryRoles.EVALUATEUR)) {
    this.roles.push(JuryRoles.EVALUATEUR);
  }

  // Check that the expiration date is after the activation date
  if (this.expirationDate <= this.activationDate) {
    const error = new Error(
      "The expiration date must be after the activation date"
    );
    return next(error);
  }
  next();
});

// Enable virtual fields in JSON output
programJurySchema.set("toJSON", { virtuals: true });
programJurySchema.set("toObject", { virtuals: true });

const ProgramJury = mongoose.model("programJury", programJurySchema);

module.exports = { ProgramJury, JuryRoles };
