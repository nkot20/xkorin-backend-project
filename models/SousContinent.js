const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const SousContinentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    continentId: {
      type: Schema.Types.ObjectId,
      ref: "continent",
      required: true,
    },
  },
  { timestamps: true }
);

SousContinentSchema.plugin(aggregatePaginate);

const SousContinent = mongoose.model("sousContinent", SousContinentSchema);
module.exports = SousContinent;
