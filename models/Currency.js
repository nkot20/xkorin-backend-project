const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const CurrencySchema = new mongoose.Schema(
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
    USD_value: {
      type: Number,
      required: true,
    },
    USD_value_date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

CurrencySchema.plugin(aggregatePaginate);

const Currency = mongoose.model("currency", CurrencySchema);
module.exports = Currency;
