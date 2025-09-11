const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const CountrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    isoCode: {
      type: String,
      required: true,
      unique: true,
    },
    sousContinentId: {
      type: Schema.Types.ObjectId,
      ref: "sousContinent",
      required: true,
    },
  },
  { timestamps: true }
);

CountrySchema.plugin(aggregatePaginate);

const Country = mongoose.model("country", CountrySchema);
module.exports = Country;
