const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { InstitutionStatus, InstitutionType } = require("../utils/enum");

const institutionSchema = new mongoose.Schema(
  {
    // Champs spécifiques à Institution selon le diagramme UML
    champ: {
      type: String,
    },
    type: {
      type: String,
      enum: Object.values(InstitutionType),
    },
    missionStatement: {
      type: String,
    },
    visionStatement: {
      type: String,
    },
    fundingSources: {
      type: [String],
    },
    geographicScope: {
      type: String,
    },
    isNonProfit: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Héritage de Organization
institutionSchema.add({
  // Champs de base d'Organization
  self_organization: {
    type: Boolean,
    default: false,
  },
  legalName: {
    type: String,
    required: true,
  },
  commercialName: {
    type: String,
  },
  acronym: {
    type: String,
  },
  address: {
    type: Object,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  websiteUrl: {
    type: String,
  },
  logoUrl: {
    type: String,
  },
  description: {
    type: String,
  },
  registrationNumber: {
    type: String,
  },
  taxId: {
    type: String,
  },
  foundingDate: {
    type: Date,
  },
  status: {
    type: String,
    enum: Object.values(InstitutionStatus),
    default: InstitutionStatus.INACTIVE,
    required: true,
  },
});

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
module.exports = mongoose.model("institution", institutionSchema);
