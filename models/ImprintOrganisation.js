const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ImprintOrganisationSchema = new mongoose.Schema(
  {
    imprintId: {
      type: Schema.Types.ObjectId,
      ref: "imprint",
      required: true,
    },
    organisationId: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Pending", "Completed", "Cancelled"],
      default: "Active",
      required: true,
    },
  },
  { timestamps: true }
);

ImprintOrganisationSchema.plugin(aggregatePaginate);

const ImprintOrganisation = mongoose.model(
  "imprintOrganisation",
  ImprintOrganisationSchema
);
module.exports = ImprintOrganisation;
