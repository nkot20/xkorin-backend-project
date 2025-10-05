const mongoose = require("mongoose");
const { Schema } = mongoose;

// Define available answer types
const AnswerTypes = {
  AUDITED: "audited",
  ASSESSMENT: "assessment",
  UPDATED: "updated",
};

// Define model names based on types
const ModelNames = {
  audited: "audited_answer",
  assessment: "assessment_answer",
  updated: "updated_answer",
};

/**
 * Base prototype for answers
 * This is an abstract model that shouldn't be instantiated directly
 */
const answerSchema = new Schema(
  {
    questionId: {
      type: Schema.Types.ObjectId,
      ref: "questions",
      required: true,
    },
    optionId: {
      type: Schema.Types.ObjectId,
      ref: "options",
    },
    examId: {
      type: Schema.Types.ObjectId,
      ref: "exam",
      required: true,
    },
    lastImprintQuestion: {
      type: Boolean,
      default: false,
    },
    answerType: {
      type: String,
      required: false,
      enum: Object.values(AnswerTypes),
    },
  },
  {
    discriminatorKey: "answerType",
    timestamps: true,
  }
);

// Add indexes for performance optimization
answerSchema.index({ examId: 1 });
answerSchema.index({ questionId: 1 });
answerSchema.index({ optionId: 1 });
answerSchema.index({ examId: 1, questionId: 1 });

/**
 * Method to create a clone with the specified type
 * Implementation of the prototype pattern
 */
answerSchema.methods.clone = async function (type, additionalData = {}) {
  // Check type validity
  if (!Object.values(AnswerTypes).includes(type)) {
    throw new Error(`Invalid type: ${type}`);
  }

  // Get the model corresponding to the type
  // The model name needs to match exactly what was registered in the discriminator
  try {
    // Get the model by its discriminator key - this is more reliable
    const ModelType = mongoose.model(type);

    // Prepare base data
    const baseData = {
      questionId: this.questionId,
      optionId: this.optionId,
      examId: this.examId,
      lastImprintQuestion: this.lastImprintQuestion,
      // Other common properties to copy
    };

    // Create a new instance with combined data
    const clone = new ModelType({
      ...baseData,
      ...additionalData,
    });

    // Save and return the clone
    return await clone.save();
  } catch (error) {
    console.error(`Error getting model for type ${type}:`, error.message);
    throw error;
  }
};

/**
 * Static method to create multiple clones
 */
answerSchema.statics.cloneMultiple = async function (
  answers,
  type,
  additionalDataArray = []
) {
  if (!Array.isArray(answers)) {
    throw new Error("answers must be an array");
  }

  const clonedAnswers = await Promise.all(
    answers.map((answer, index) => {
      const additionalData = additionalDataArray[index] || {};
      return answer.clone(type, additionalData);
    })
  );

  return clonedAnswers;
};

// Create Answer model
const Answer = mongoose.model("answer", answerSchema);

module.exports = Answer;
module.exports.AnswerTypes = AnswerTypes;
