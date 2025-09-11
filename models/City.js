const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const CitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    regionId: {
      type: Schema.Types.ObjectId,
      ref: "region",
      required: true,
    },
  },
  { timestamps: true }
);

CitySchema.plugin(aggregatePaginate);

const City = mongoose.model("city", CitySchema);
module.exports = City;
