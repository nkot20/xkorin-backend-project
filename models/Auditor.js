const { FirebaseScrypt } = require("firebase-scrypt");

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");
const Roles = require("../config/role");

const AuditorSchema = new mongoose.Schema(
  {
    company_id: [{ type: Schema.Types.ObjectId, ref: "organization" }],
    user_id: [{ type: Schema.Types.ObjectId, ref: "users" }],
    role: {
      type: String,
    },
  },
  { timestamps: true }
);

AuditorSchema.plugin(aggregatePaginate);

const Auditor = mongoose.model("auditor", AuditorSchema);
module.exports = Auditor;
