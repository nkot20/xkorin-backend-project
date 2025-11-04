// VariableModel.js
const mongoose = require("mongoose");

const VariableSchema = new mongoose.Schema(
  {
    name: {
      type: String,
    },
    isAddedByCompany: {
      type: Boolean,
      default: false,
    },
    dafaultWeight: {
      type: Number,
      default: 7,
    },
    definition: {
      type: String,
      required: false,
    },
    problem: {
      type: String,
      required: false,
    },
    isFactor: {
      type: Boolean,
      default: false,
    },
    objective: {
      fr: {
        type: String,
        required: false,
      },
      en: {
        type: String,
        required: false,
      },
    },
    //factors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'factors' }], // The factors related to this variable
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "variables" },
    children: [{ type: mongoose.Schema.Types.ObjectId, ref: "variables" }], // The variables related to this variable
    imprintId: { type: mongoose.Schema.Types.ObjectId, ref: "imprints" },
  },
  { timestamps: true }
);

// Add indexes for performance optimization
VariableSchema.index({ parent: 1 });
VariableSchema.index({ imprintId: 1 });
VariableSchema.index({ children: 1 });
VariableSchema.index({ parent: 1, imprintId: 1 });

const variable = mongoose.model("variable", VariableSchema);

module.exports = variable;
