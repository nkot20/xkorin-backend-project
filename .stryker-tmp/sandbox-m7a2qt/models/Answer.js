// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
const mongoose = require("mongoose");
const {
  Schema
} = mongoose;

// Define available answer types
const AnswerTypes = stryMutAct_9fa48("3743") ? {} : (stryCov_9fa48("3743"), {
  AUDITED: "audited",
  ASSESSMENT: "assessment",
  UPDATED: "updated"
});

// Define model names based on types
const ModelNames = stryMutAct_9fa48("3747") ? {} : (stryCov_9fa48("3747"), {
  audited: "audited_answer",
  assessment: "assessment_answer",
  updated: "updated_answer"
});

/**
 * Base prototype for answers
 * This is an abstract model that shouldn't be instantiated directly
 */
const answerSchema = new Schema(stryMutAct_9fa48("3751") ? {} : (stryCov_9fa48("3751"), {
  questionId: stryMutAct_9fa48("3752") ? {} : (stryCov_9fa48("3752"), {
    type: Schema.Types.ObjectId,
    ref: "questions",
    required: stryMutAct_9fa48("3754") ? false : (stryCov_9fa48("3754"), true)
  }),
  optionId: stryMutAct_9fa48("3755") ? {} : (stryCov_9fa48("3755"), {
    type: Schema.Types.ObjectId,
    ref: "options"
  }),
  examId: stryMutAct_9fa48("3757") ? {} : (stryCov_9fa48("3757"), {
    type: Schema.Types.ObjectId,
    ref: "exam",
    required: stryMutAct_9fa48("3759") ? false : (stryCov_9fa48("3759"), true)
  }),
  lastImprintQuestion: stryMutAct_9fa48("3760") ? {} : (stryCov_9fa48("3760"), {
    type: Boolean,
    default: stryMutAct_9fa48("3761") ? true : (stryCov_9fa48("3761"), false)
  }),
  answerType: stryMutAct_9fa48("3762") ? {} : (stryCov_9fa48("3762"), {
    type: String,
    required: stryMutAct_9fa48("3763") ? true : (stryCov_9fa48("3763"), false),
    enum: Object.values(AnswerTypes)
  })
}), stryMutAct_9fa48("3764") ? {} : (stryCov_9fa48("3764"), {
  discriminatorKey: "answerType",
  timestamps: stryMutAct_9fa48("3766") ? false : (stryCov_9fa48("3766"), true)
}));

// Add indexes for performance optimization
answerSchema.index(stryMutAct_9fa48("3767") ? {} : (stryCov_9fa48("3767"), {
  examId: 1
}));
answerSchema.index(stryMutAct_9fa48("3768") ? {} : (stryCov_9fa48("3768"), {
  questionId: 1
}));
answerSchema.index(stryMutAct_9fa48("3769") ? {} : (stryCov_9fa48("3769"), {
  optionId: 1
}));
answerSchema.index(stryMutAct_9fa48("3770") ? {} : (stryCov_9fa48("3770"), {
  examId: 1,
  questionId: 1
}));

/**
 * Method to create a clone with the specified type
 * Implementation of the prototype pattern
 */
answerSchema.methods.clone = async function (type, additionalData = {}) {
  if (stryMutAct_9fa48("3771")) {
    {}
  } else {
    stryCov_9fa48("3771");
    // Check type validity
    if (stryMutAct_9fa48("3774") ? false : stryMutAct_9fa48("3773") ? true : stryMutAct_9fa48("3772") ? Object.values(AnswerTypes).includes(type) : (stryCov_9fa48("3772", "3773", "3774"), !Object.values(AnswerTypes).includes(type))) {
      if (stryMutAct_9fa48("3775")) {
        {}
      } else {
        stryCov_9fa48("3775");
        throw new Error(`Invalid type: ${type}`);
      }
    }

    // Get the model corresponding to the type
    // The model name needs to match exactly what was registered in the discriminator
    try {
      if (stryMutAct_9fa48("3777")) {
        {}
      } else {
        stryCov_9fa48("3777");
        // Get the model by its discriminator key - this is more reliable
        const ModelType = mongoose.model(type);

        // Prepare base data
        const baseData = stryMutAct_9fa48("3778") ? {} : (stryCov_9fa48("3778"), {
          questionId: this.questionId,
          optionId: this.optionId,
          examId: this.examId,
          lastImprintQuestion: this.lastImprintQuestion
          // Other common properties to copy
        });

        // Create a new instance with combined data
        const clone = new ModelType(stryMutAct_9fa48("3779") ? {} : (stryCov_9fa48("3779"), {
          ...baseData,
          ...additionalData
        }));

        // Save and return the clone
        return await clone.save();
      }
    } catch (error) {
      if (stryMutAct_9fa48("3780")) {
        {}
      } else {
        stryCov_9fa48("3780");
        console.error(`Error getting model for type ${type}:`, error.message);
        throw error;
      }
    }
  }
};

/**
 * Static method to create multiple clones
 */
answerSchema.statics.cloneMultiple = async function (answers, type, additionalDataArray = stryMutAct_9fa48("3782") ? ["Stryker was here"] : (stryCov_9fa48("3782"), [])) {
  if (stryMutAct_9fa48("3783")) {
    {}
  } else {
    stryCov_9fa48("3783");
    if (stryMutAct_9fa48("3786") ? false : stryMutAct_9fa48("3785") ? true : stryMutAct_9fa48("3784") ? Array.isArray(answers) : (stryCov_9fa48("3784", "3785", "3786"), !Array.isArray(answers))) {
      if (stryMutAct_9fa48("3787")) {
        {}
      } else {
        stryCov_9fa48("3787");
        throw new Error("answers must be an array");
      }
    }
    const clonedAnswers = await Promise.all(answers.map((answer, index) => {
      if (stryMutAct_9fa48("3789")) {
        {}
      } else {
        stryCov_9fa48("3789");
        const additionalData = stryMutAct_9fa48("3792") ? additionalDataArray[index] && {} : stryMutAct_9fa48("3791") ? false : stryMutAct_9fa48("3790") ? true : (stryCov_9fa48("3790", "3791", "3792"), additionalDataArray[index] || {});
        return answer.clone(type, additionalData);
      }
    }));
    return clonedAnswers;
  }
};

// Create Answer model
const Answer = mongoose.model("answer", answerSchema);
module.exports = Answer;
module.exports.AnswerTypes = AnswerTypes;