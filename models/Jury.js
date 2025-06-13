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
    areaOfExpertise: {
      type: String,
      default: "",
    },
    companyName: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Unique compound index to prevent duplicate users in jury table
jurySchema.index({ userId: 1 }, { unique: true });

// Populate user details
jurySchema.virtual("userDetails", {
  ref: "users",
  localField: "userId",
  foreignField: "_id",
  justOne: true,
});

// Enable virtual fields in JSON output
jurySchema.set("toJSON", { virtuals: true });
jurySchema.set("toObject", { virtuals: true });

const Jury = mongoose.model("jury", jurySchema);

module.exports = { Jury, JuryRoles };
