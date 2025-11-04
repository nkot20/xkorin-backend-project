const mongoose = require("mongoose");
const { ImprintCategory } = require("../utils/enum");

const imprintSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      fr: {
        type: String,
        required: true,
      },
      en: {
        type: String,
        required: true,
      },
    },
    number: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
      required: true,
    },
    objective: {
      fr: {
        type: String,
        required: true,
      },
      en: {
        type: String,
        required: true,
      },
    },
    description: {
      fr: {
        type: String,
        required: true,
      },
      en: {
        type: String,
        required: true,
      },
    },
    indicators: {
      fr: {
        type: String,
        required: true,
      },
      en: {
        type: String,
        required: true,
      },
    },
    utility: {
      fr: {
        type: String,
        required: true,
      },
      en: {
        type: String,
        required: true,
      },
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

// Index for slug (unique search)
imprintSchema.index({ slug: 1 });

// Index for number (ordering)
imprintSchema.index({ number: 1 });

const imprint = mongoose.model("imprint", imprintSchema);

module.exports = imprint;
