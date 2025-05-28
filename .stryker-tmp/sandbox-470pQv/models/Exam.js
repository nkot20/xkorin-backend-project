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
const crypto = require("crypto");
const {
  Schema
} = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const ExamStatus = stryMutAct_9fa48("4060") ? {} : (stryCov_9fa48("4060"), {
  TODO: "todo",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed"
});
const examSchema = Schema(stryMutAct_9fa48("4064") ? {} : (stryCov_9fa48("4064"), {
  projectId: stryMutAct_9fa48("4065") ? {} : (stryCov_9fa48("4065"), {
    type: Schema.Types.ObjectId,
    ref: "Project"
  }),
  usagerId: stryMutAct_9fa48("4067") ? {} : (stryCov_9fa48("4067"), {
    type: Schema.Types.ObjectId,
    ref: "usager"
  }),
  audited: stryMutAct_9fa48("4069") ? {} : (stryCov_9fa48("4069"), {
    type: Boolean,
    default: stryMutAct_9fa48("4070") ? true : (stryCov_9fa48("4070"), false)
  }),
  status: stryMutAct_9fa48("4071") ? {} : (stryCov_9fa48("4071"), {
    type: String,
    enum: Object.values(ExamStatus),
    default: ExamStatus.TODO
  }),
  score: stryMutAct_9fa48("4072") ? {} : (stryCov_9fa48("4072"), {
    type: Number
  }),
  createdAt: stryMutAct_9fa48("4073") ? {} : (stryCov_9fa48("4073"), {
    type: Date,
    default: Date.now
  })
}));

// Function to generate a random alphanumeric string of a given length

examSchema.plugin(aggregatePaginate);

// Add indexes for performance optimization
examSchema.index(stryMutAct_9fa48("4074") ? {} : (stryCov_9fa48("4074"), {
  projectId: 1
}));
examSchema.index(stryMutAct_9fa48("4075") ? {} : (stryCov_9fa48("4075"), {
  usagerId: 1
}));
examSchema.index(stryMutAct_9fa48("4076") ? {} : (stryCov_9fa48("4076"), {
  projectId: 1,
  usagerId: 1
}));
const Exam = mongoose.model("exam", examSchema);
module.exports = Exam;
module.exports.ExamStatus = ExamStatus;