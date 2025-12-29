const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ImprintExamSchema = new mongoose.Schema(
  {
    imprintId: {
      type: Schema.Types.ObjectId,
      ref: "imprint",
      required: true,
    },
    examId: {
      type: Schema.Types.ObjectId,
      ref: "exam",
      required: true,
    },
    parentImprintExamId: {
      type: Schema.Types.ObjectId,
      ref: "imprintExam",
      default: null,
    },
    // Calculated score for this imprint
    score: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Pending", "Completed", "Cancelled"],
      default: "Active",
      required: true,
    },
  },
  { timestamps: true }
);

ImprintExamSchema.plugin(aggregatePaginate);
// Add indexes for performance optimization
ImprintExamSchema.index({ examId: 1 });
ImprintExamSchema.index({ imprintId: 1 });
ImprintExamSchema.index({ parentImprintExamId: 1 });
ImprintExamSchema.index({ examId: 1, imprintId: 1 });
ImprintExamSchema.index({ examId: 1, parentImprintExamId: 1 });

const ImprintExam = mongoose.model("imprintExam", ImprintExamSchema);
module.exports = ImprintExam;
