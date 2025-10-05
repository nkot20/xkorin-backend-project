const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ContinentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

ContinentSchema.plugin(aggregatePaginate);

const Continent = mongoose.model("continent", ContinentSchema);
module.exports = Continent;
