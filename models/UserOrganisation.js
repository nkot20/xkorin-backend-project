const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const UserOrganisationSchema = new mongoose.Schema(
  {
    organisation_id: {
      type: Schema.Types.ObjectId,
      ref: "organization",
      required: true,
    },
    user_id: { type: Schema.Types.ObjectId, ref: "users", required: true },
    profil_id: {
      type: Schema.Types.ObjectId,
      ref: "profil",
      required: false,
    },
    subCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "subcategory",
      required: false,
    },
    function: {
      type: String,
    },
    role: {
      type: String,
    },
    status: {
      type: String,
      default: "active",
    },
    created_date: {
      type: Date,
      default: Date.now,
    },
    updated_date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

UserOrganisationSchema.plugin(aggregatePaginate);

const UserOrganisation = mongoose.model(
  "userOrganization",
  UserOrganisationSchema
);
module.exports = UserOrganisation;
