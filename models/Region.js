const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const RegionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "country",
      required: true,
    },
  },
  { timestamps: true }
);

RegionSchema.plugin(aggregatePaginate);

const Region = mongoose.model("region", RegionSchema);
module.exports = Region;
