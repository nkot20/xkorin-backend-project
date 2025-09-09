const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { ProgramStatus, AimType } = require("../utils/enum");
const { Schema } = mongoose;

const programSchema = Schema(
  {
    programSteps: [
      {
        type: Schema.Types.ObjectId,
        ref: "ProgramStep",
      },
    ],
    userOrganizationId: {
      type: Schema.Types.ObjectId,
      ref: "UserOrganization",
    },
    imprintIds: [
      {
        type: Schema.Types.ObjectId,
        ref: "imprint",
      },
    ],
    name: {
      type: String,
      required: true,
    },
    acronym: {
      type: String,
    },
    category: {
      type: String,
      enum: ["Financing", "Training", "Support"],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    generalObjective: {
      type: String,
    },
    specificObjectives: {
      type: [String],
    },
    totalAmountAllocated: {
      type: Number,
    },
    currency: {
      type: Schema.Types.ObjectId,
      ref: "currency",
    },
    participantCount: {
      type: Number,
    },
    location: [
      {
        type: Schema.Types.ObjectId,
        ref: "programLocation",
      },
    ],

    program_In_Actors: [
      {
        type: Schema.Types.ObjectId,
        ref: "progIntActors",
      },
    ],
    eligibility: {
      applicantType: {
        type: String,
        enum: ["naturalPerson", "legalEntity"],
      },
      criteria: [
        {
          type: Schema.Types.ObjectId,
          ref: "CriteriaEligibility",
        },
      ],
    },
    criteriaAssessmentIds: {
      criteria: [
        {
          type: Schema.Types.ObjectId,
          ref: "CriteriaAssessment",
        },
      ],
    },
    archived: {
      type: Boolean,
      default: false,
    },
    amount: {
      type: Number,
      default: 0,
    },
    numberOfParticipants: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: Object.values(ProgramStatus),
      required: true,
      default: ProgramStatus.NOT_OPEN,
    },
    aim: {
      type: String,
      enum: Object.values(AimType),
      required: true,
    },
    startDate: {
      type: Date,
    },
    endDate: {
      type: Date,
    },
    logoProgram: {
      type: String,
    },
    executionLocation: {
      type: String,
    },
    numberOfEvaluationsForParticipant: {
      type: Number,
      default: 0,
    },
    code: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple null values but unique non-null values
    },
  },
  { timestamps: true }
);

function generateRandomString(length) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    result += chars.charAt(randomIndex);
  }
  return result;
}

programSchema.pre("save", async function (next) {
  // Validate legacy dates
  if (this.startDate && this.endDate) {
    if (this.endDate < this.startDate) {
      const InvalidProgramDatesError = require("../exceptions/programs/InvalidProgramDatesError");
      return next(new InvalidProgramDatesError());
    }
  }

  // Validate new planning structure
  if (
    this.planning &&
    this.planning.startDate &&
    this.planning.durationInDays
  ) {
    if (this.planning.durationInDays <= 0) {
      const error = new Error("Duration in days must be positive");
      error.name = "ValidationError";
      return next(error);
    }
  }

  // Note: Validation for programCoordinator role should be handled at Prog_Int_Actors level
  // The program_In_Actors now references Prog_Int_Actors documents
  // Allow empty actors during creation, but validate on update
  if (this.program_In_Actors && this.program_In_Actors.length === 0 && !this.isNew) {
    const error = new Error(
      "At least one program actor (Prog_Int_Actors) is required"
    );
    error.name = "ValidationError";
    return next(error);
  }

  // Validate that evaluation criteria has at least one element if defined
  if (
    this.evaluation &&
    this.evaluation.criteria &&
    this.evaluation.criteria.length === 0
  ) {
    const error = new Error(
      "At least one evaluation criterion (CriteriaAssessment) is required"
    );
    error.name = "ValidationError";
    return next(error);
  }

  // Validate currency is required if totalAmountAllocated is provided
  if (this.totalAmountAllocated && !this.currency) {
    const error = new Error(
      "Currency is required when totalAmountAllocated is specified"
    );
    error.name = "ValidationError";
    return next(error);
  }

  // Auto-set status based on start date if creating a new program
  const startDateToCheck =
    this.planning && this.planning.startDate
      ? this.planning.startDate
      : this.startDate;
  if (this.isNew && startDateToCheck) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startDate = new Date(startDateToCheck);
    startDate.setHours(0, 0, 0, 0);

    if (startDate.getTime() === today.getTime()) {
      this.status = ProgramStatus.OPEN;
    }
  }

  // Generate unique code if not provided
  if (!this.code) {
    let uniqueCode = generateRandomString(10);
    const count = await this.constructor.countDocuments({ code: uniqueCode });
    if (count === 0) {
      this.code = uniqueCode;
    } else {
      while (true) {
        uniqueCode = generateRandomString(10);
        const newCount = await this.constructor.countDocuments({
          code: uniqueCode,
        });
        if (newCount === 0) {
          this.code = uniqueCode;
          break;
        }
      }
    }
  }
  next();
});
programSchema.plugin(aggregatePaginate);
const Program = mongoose.model("program", programSchema);

module.exports = Program;
