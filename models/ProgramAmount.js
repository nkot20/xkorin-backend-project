const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

const ProgramAmountSchema = new mongoose.Schema(
  {
    programId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: true,
    },
    userOrganisation: {
      type: Schema.Types.ObjectId,
      ref: "userOrganisation",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currencyId: {
      type: Schema.Types.ObjectId,
      ref: "currency",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

ProgramAmountSchema.plugin(aggregatePaginate);

const ProgramAmount = mongoose.model("programAmount", ProgramAmountSchema);
module.exports = ProgramAmount;
