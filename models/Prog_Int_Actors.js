const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");
const { UserRole } = require("../utils/enum");

const ProgIntActorsSchema = new mongoose.Schema(
  {
    creator: {
      type: String,
      required: false,
    },
    role: UserRole,
    UserOrganisationId: [
      {
        type: Schema.Types.ObjectId,
        ref: "userOrganisation",
        required: true,
      },
    ],
    ProgramId: [
      {
        type: Schema.Types.ObjectId,
        ref: "program",
        required: true,
      },
    ],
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

ProgIntActorsSchema.plugin(aggregatePaginate);

const ProgIntActors = mongoose.model("progIntActors", ProgIntActorsSchema);
module.exports = ProgIntActors;
