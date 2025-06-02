const mongoose = require("mongoose");
const { Schema } = mongoose;

/**
 * Schema for the translation of the strategy name
 */
const TranslatedFieldSchema = new Schema(
  {
    fr: { type: String, required: true },
    en: { type: String, required: true },
  },
  { _id: false }
);

/**
 * Main schema for the strategic axes (ODD)
 */
const StrategyAxeSchema = new Schema(
  {
    strategy_name: {
      type: TranslatedFieldSchema,
      required: true,
    },
    number: {
      type: Number,
      required: true,
    },
    title: {
      type: TranslatedFieldSchema,
      required: true,
    },
    description: {
      type: TranslatedFieldSchema,
      required: false,
    },
    color_hex: {
      type: String,
    },
    icone_url: {
      type: String,
    },
    children: [
      {
        type: Schema.Types.ObjectId,
        ref: "StrategyAxe",
      },
    ],
  },
  { timestamps: true }
);

// Index for the number of the strategy axe (unique)
StrategyAxeSchema.index(
  { number: 1, "strategy_name.fr": 1, "strategy_name.en": 1 },
  { unique: true }
);

module.exports = mongoose.model("StrategyAxe", StrategyAxeSchema); 