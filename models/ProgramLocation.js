const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ProgramLocationSchema = new mongoose.Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "program",
      required: true,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: "city",
      required: false,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "country",
      required: false,
    },
  },
  { timestamps: true }
);

ProgramLocationSchema.plugin(aggregatePaginate);

const ProgramLocation = mongoose.model(
  "programLocation",
  ProgramLocationSchema
);
module.exports = ProgramLocation;
