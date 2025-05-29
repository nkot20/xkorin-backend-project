const mongoose = require("mongoose");
const { ImprintCategory } = require("../utils/enum");

const imprintSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    color: {
      type: String,
    },
    number: {
      type: Number,
    },
    preambule: {
      type: String,
    },
  },
  { timestamps: true }
);

const imprint = mongoose.model("imprint", imprintSchema);

module.exports = imprint;
