const mongoose = require("mongoose");
const crypto = require("crypto");

const { Schema } = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");

const ExamStatus = {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  AUDITED: "audited",
};

const examSchema = Schema({
  projectId: { type: Schema.Types.ObjectId, ref: "Project" },
  usagerId: { type: Schema.Types.ObjectId, ref: "usager" },
  programProjectId: {
    type: Schema.Types.ObjectId,
    ref: "ProgramProject",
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
  createdAt: { type: Date, default: Date.now },
});

// Function to generate a random alphanumeric string of a given length

examSchema.plugin(aggregatePaginate);

const Exam = mongoose.model("exam", examSchema);

module.exports = Exam;
module.exports.ExamStatus = ExamStatus;
