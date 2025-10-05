const { FirebaseScrypt } = require("firebase-scrypt");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");
const Roles = require("../config/role");
const { UserType } = require("../utils/enum");
const logger = require("../logger");
const config = require("dotenv").config();

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      // required: true,
    },
    email: {
      type: String,
      required: false,
      unique: true,
    },
    password: {
      type: String,
      required: false,
    },
    resetToken: {
      type: String,
    },
    resetTokenExpiration: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      required: true,
    },
    otp: {
      type: String,
      default: 0,
    },
    gender: {
      type: String,
      required: false,
    },
    mobile_no: {
      type: String,
      required: false,
    },
    country_code: {
      type: String,
      required: false,
    },
    avatar: {
      type: String,
      default: "",
    },
    profil_id: [
      { type: Schema.Types.ObjectId, ref: "profil", required: false },
    ],
    // user_address: {
    //   type: String,
    //   required: false,
    // },
    role: {
      type: [Number],
      required: true,
      default: function () {
        switch (this.type) {
          case UserType.COMPANY:
            return [Roles.COMPANY_ADMIN];
          case UserType.INSTITUTION:
            return [Roles.INSTITUTION_ADMIN];
          case UserType.STAKEHOLDER:
            return [Roles.STAKEHOLDER];
          default:
            return [Roles.COMPANY_EMPLOYEE];
        }
      },
    },
    isValided: {
      type: Boolean,
      default: false,
    },
    alreadyLogin: {
      type: Boolean,
      default: false,
    },
    validationToken: {
      type: String,
    },
    validationExpirationToken: {
      type: Date,
    },
    keycloakId: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
    },
    resetPasswordToken: {
      type: String,
    },
    resetPasswordExpires: {
      type: Date,
    },
    salt: {
      type: String,
      required: false,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: "city",
      required: false,
    },
    adresseId: {
      type: Schema.Types.ObjectId,
      ref: "adresse",
      required: false,
    },
    type: {
      type: String,
      enum: Object.values(UserType),
      required: true,
    },
  },
  { timestamps: true }
);

// Fix the pre-save hook to correctly handle errors
UserSchema.pre("save", async function (next) {
  const user = this;
  if (!user.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Ensure password is excluded from JSON responses
UserSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform(doc, ret) {
    delete ret.password;
  },
});

// Compare password method - returns a Promise
UserSchema.methods.comparePassword = async function (candidatePassword) {
  if (this.salt) {
    const scrypt = new FirebaseScrypt({
      memCost: 14,
      rounds: 8,
      saltSeparator: "Bw==",
      signerKey: process.env.SIGNER_KEY,
    });

    try {
      const isValid = await scrypt.verify(
        candidatePassword,
        this.salt,
        this.password
      );
      return isValid;
    } catch (err) {
      logger.error("Error in SCRYPT verification:", err);
      throw err;
    }
  } else {
    // Bcrypt comparison for users without Scrypt
    try {
      const isMatch = await bcrypt.compare(candidatePassword, this.password);
      return isMatch;
    } catch (err) {
      logger.error("Error in bcrypt comparison:", err);
      throw err;
    }
  }
};

UserSchema.plugin(aggregatePaginate);

const UserModel = mongoose.model("users", UserSchema);
module.exports = UserModel;
