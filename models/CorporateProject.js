const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const CorporateProjectSchema = new mongoose.Schema(
  {
    userOrganisationId: [
      {
        type: Schema.Types.ObjectId,
        ref: "userOrganization",
        required: true,
      },
    ],
    projectId: [
      {
        type: Schema.Types.ObjectId,
        ref: "Project",
        required: true,
      },
    ],
    isOwner: {
      type: Boolean,
      default: true,
    },
    created_date: {
      type: Date,
      default: Date.now(),
    },
    updated_date: {
      type: Date,
      default: Date.now(),
    },
  },
  { timestamps: true }
);

CorporateProjectSchema.plugin(aggregatePaginate);

const CorporateProject = mongoose.model(
  "corporateProject",
  CorporateProjectSchema
);
module.exports = CorporateProject;
