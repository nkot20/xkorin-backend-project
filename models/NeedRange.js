const mongoose = require("mongoose");

const currencyRangeSchema = new mongoose.Schema({
  min: {
    type: Number,
    required: true,
  },
  max: {
    type: Number,
    required: true,
  },
  formatted: {
    type: String,
    required: true,
  },
});

const needRangeSchema = new mongoose.Schema(
  {
    FCFA: {
      type: currencyRangeSchema,
      required: true,
    },
    USD: {
      type: currencyRangeSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

needRangeSchema.pre("save", function (next) {
  if (this.FCFA) {
    this.FCFA.formatted = `${
      this.FCFA.min
    }FCFA - ${this.FCFA.max.toLocaleString()}FCFA`;
  }
  if (this.USD) {
    this.USD.formatted = `$${this.USD.min} - $${this.USD.max}`;
  }
  next();
});

const NeedRange = mongoose.model("NeedRange", needRangeSchema);

module.exports = NeedRange;
