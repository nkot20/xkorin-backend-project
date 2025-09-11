const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ProgIntActorsSchema = new mongoose.Schema(
  {
    creator: {
      type: String,
      required: false,
    },
    role: {
      type: String,
      enum: ["coordinator", "participant", "evaluator", "admin"],
      required: true,
    },
    UserOrganisationId: {
      type: Schema.Types.ObjectId,
      ref: "userOrganization",
      required: true,
    },
    ProgramId: {
      type: Schema.Types.ObjectId,
      ref: "program",
      required: false, // Can be null initially, updated later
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

ProgIntActorsSchema.plugin(aggregatePaginate);

const ProgIntActors = mongoose.model("progIntActors", ProgIntActorsSchema);
module.exports = ProgIntActors;
