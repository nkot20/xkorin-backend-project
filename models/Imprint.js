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
    isAddedForAnInstitution: {
      type: Boolean,
      default: false,
    },
    institutionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Institution",
      required: function () {
        return this.isAddedForAnInstitution === true;
      },
    },
  },
  { timestamps: true }
);

const imprint = mongoose.model("imprint", imprintSchema);

module.exports = imprint;
