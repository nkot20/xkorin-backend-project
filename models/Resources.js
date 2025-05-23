const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Schema for financial needs
 */
const FinancialNeedsSchema = new Schema(
  {
    description: {
      type: String,
      trim: true
    },
    estimated: {
      type: Number,
      default: 0
    },
    audited: {
      type: Number,
      default: 0
    },
    allowed: {
      type: Number,
      default: 0
    }
  },
  { _id: false }
);

/**
 * Schema for each resource variable
 */
const ResourceVariableSchema = new Schema(
  {
    variableId: {
      type: Schema.Types.ObjectId,
      ref: "variables",
      required: true
    },
    imprintId: {
      type: Schema.Types.ObjectId,
      ref: "imprints"
    },
    financial_needs: {
      type: FinancialNeedsSchema,
      default: {}
    }
  },
  { _id: true }
);

/**
 * Resources Schema
 * @description Schema to store resource needs related to a programProject
 */
const ResourcesSchema = new Schema(
  {
    programProjectId: {
      type: Schema.Types.ObjectId,
      ref: "ProgramProject",
      required: true
    },
    variables: {
      type: [ResourceVariableSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

// Create an index on programProjectId to improve query performance
ResourcesSchema.index({ programProjectId: 1 });

// Create a compound index to accelerate searches by variableId
ResourcesSchema.index({ "variables.variableId": 1, programProjectId: 1 });

const Resources = mongoose.model("Resources", ResourcesSchema);

module.exports = Resources; 