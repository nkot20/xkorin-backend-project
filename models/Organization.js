const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const organizationSchema = Schema(
  {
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
  },
  { timestamps: true }
);

// Méthodes statiques
organizationSchema.statics.create = async function (data) {
  const organization = new this(data);
  return await organization.save();
};

organizationSchema.statics.update = async function (id, data) {
  return await this.findByIdAndUpdate(id, data, { new: true });
};

organizationSchema.plugin(aggregatePaginate);
module.exports = mongoose.model("organization", organizationSchema);
