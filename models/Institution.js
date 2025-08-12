const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { InstitutionStatus, InstitutionType } = require("../utils/enum");

const institutionSchema = new mongoose.Schema(
  {
    subCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "subcategories",
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(InstitutionStatus),
      default: InstitutionStatus.INACTIVE,
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(InstitutionType),
    },
    phoneNumber: {
      type: String,
        default: "",
    },
    address: {
      rue: { type: String },
      rue2: { type: String }, // Address Line 2
      city: { type: String },
      state: { type: String },
      country: { type: String },
      postcode: { type: String },
    },
    customization: {
      logo: {
        type: String,
        default: "",
      },
      signature: {
        type: String,
        default: "",
      },
    },
    agreements: {
      type: Boolean,
    },
    description: {
      type: String,
      default: "",
    },
    business_code: {
      type: String,
    },
  },
  { timestamps: true }
);

// Function to generate a random alphanumeric string of a given length
function generateRandomString(length) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars.charAt(randomIndex);
  }
  return result;
}

institutionSchema.pre("save", async function (next) {
  if (!this.business_code) {
    let uniqueCode = generateRandomString(10);
    const count = await this.constructor.countDocuments({
      business_code: uniqueCode,
    });
    if (count === 0) {
      this.business_code = uniqueCode;
    } else {
      while (true) {
        uniqueCode = generateRandomString(10);
        const newCount = await this.constructor.countDocuments({
          business_code: uniqueCode,
        });
        if (newCount === 0) {
          this.business_code = uniqueCode;
          break;
        }
      }
    }
  }
  next();
});

institutionSchema.plugin(aggregatePaginate);
module.exports = institution = mongoose.model("institution", institutionSchema);
