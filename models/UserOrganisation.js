const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const UserOrganisationSchema = new mongoose.Schema(
  {
    company_id: [{ type: Schema.Types.ObjectId, ref: "organization" }],
    user_id: [{ type: Schema.Types.ObjectId, ref: "users" }],
    function: {
      type: String,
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

UserOrganisationSchema.plugin(aggregatePaginate);

const UserOrganisation = mongoose.model(
  "userOrganisation",
  UserOrganisationSchema
);
module.exports = UserOrganisation;
