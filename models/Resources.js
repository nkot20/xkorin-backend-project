const mongoose = require("mongoose");
const Schema = mongoose.Schema;

/**
 * Schema for material items
 */
const MaterialItemSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    priceRangeId: {
      type: Schema.Types.ObjectId,
      ref: "NeedRange",
      required: true,
    },
  },
  { _id: true }
);

/**
 * Schema for financial items
 */
const FinancialItemSchema = new Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: "currency",
      required: true,
    },
  },
  { _id: true }
);

/**
 * Schema for financial needs (keeping the original structure for compatibility)
 */
const FinancialNeedsSchema = new Schema(
  {
    description: {
      type: String,
      trim: true,
    },
    estimated: {
      type: Number,
      default: 0,
    },
    audited: {
      type: Number,
      default: 0,
    },
    allowed: {
      type: Number,
      default: 0,
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: "currency",
    },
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
      ref: "variable",
      required: true,
    },
    imprintId: {
      type: Schema.Types.ObjectId,
      ref: "imprint",
    },
    description: {
      type: String,
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ["material", "financial", "both"],
      required: true,
    },
    materialItems: {
      type: [MaterialItemSchema],
      default: [],
    },
    financialItems: {
      type: [FinancialItemSchema],
      default: [],
    },
    // Keeping the original financial_needs for backward compatibility
    financial_needs: {
      type: FinancialNeedsSchema,
      default: {},
    },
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
      required: true,
    },
    variables: {
      type: [ResourceVariableSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Create an index on programProjectId to improve query performance
ResourcesSchema.index({ programProjectId: 1 });

// Create a compound index to accelerate searches by variableId
ResourcesSchema.index({ "variables.variableId": 1, programProjectId: 1 });

// Add index for resource type
ResourcesSchema.index({ "variables.resourceType": 1 });

const Resources = mongoose.model("Resources", ResourcesSchema);

module.exports = Resources;
