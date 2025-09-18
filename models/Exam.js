const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const ExamStatus = {
  TODO: "todo",
  IN_PROGRESS: "in progress",
  COMPLETED: "completed",
};

const examSchema = Schema({
  // projectId: { type: Schema.Types.ObjectId, ref: "Project" },
  // usagerId: { type: Schema.Types.ObjectId, ref: "Usager" },
  corporateProjectId: { type: Schema.Types.ObjectId, ref: "corporateProject" },
  audited: {
    type: Boolean,
    default: false,
  },
  status: {
    type: String,
    enum: Object.values(ExamStatus),
    default: ExamStatus.TODO,
  },
  score: {
    type: Number,
  },
  createdAt: { type: Date, default: Date.now },
});

// Function to generate a random alphanumeric string of a given length

examSchema.plugin(aggregatePaginate);

// Add indexes for performance optimization
examSchema.index({ projectId: 1 });
examSchema.index({ usagerId: 1 });
examSchema.index({ projectId: 1, usagerId: 1 });
examSchema.index({ corporateProjectId: 1 });

const Exam = mongoose.model("exam", examSchema);

module.exports = Exam;
module.exports.ExamStatus = ExamStatus;
