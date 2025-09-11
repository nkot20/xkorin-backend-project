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

const ImprintExam = mongoose.model("imprintExam", ImprintExamSchema);
module.exports = ImprintExam;
