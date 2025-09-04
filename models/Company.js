const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const companySchema = Schema(
  {
    // Champs spécifiques à Company selon le diagramme UML
    sector: {
      type: String,
    },
    industryCode: {
      type: String,
    },
    numberOfEmployees: {
      type: Number,
    },
    annualRevenue: {
      type: Number,
    },
    currency: {
      type: String,
    },
    capital: {
      type: Number,
    },
    stockTicker: {
      type: String,
    },
  },
  { timestamps: true }
);

// Héritage de Organization
companySchema.add({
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
    enum: ["Active", "Inactive", "NeedsValidation"],
    default: "Active",
    required: true,
  },
});

companySchema.plugin(aggregatePaginate);
module.exports = mongoose.model("company", companySchema);
