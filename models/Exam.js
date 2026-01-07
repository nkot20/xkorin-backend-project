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
  corporateProjectId: { type: Schema.Types.ObjectId, ref: "corporateProject" },
  userOrganisationId: { type: Schema.Types.ObjectId, ref: "userOrganisation" },
  projectId: { type: Schema.Types.ObjectId, ref: "project" },
  // Parent exam reference for individual evaluations
  // null = group/project exam (average of all individual exams)
  // ObjectId = individual member exam (linked to parent group exam)
  parentExamId: {
    type: Schema.Types.ObjectId,
    ref: "exam",
    default: null,
  },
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
examSchema.index({ corporateProjectId: 1 });
examSchema.index({ userOrganisationId: 1 });
examSchema.index({ projectId: 1 });
examSchema.index({ parentExamId: 1 });
examSchema.index({ corporateProjectId: 1, parentExamId: 1 });
examSchema.index({ userOrganisationId: 1, projectId: 1 });
examSchema.index({ projectId: 1, parentExamId: 1 });

const Exam = mongoose.model("exam", examSchema);

module.exports = Exam;
module.exports.ExamStatus = ExamStatus;
