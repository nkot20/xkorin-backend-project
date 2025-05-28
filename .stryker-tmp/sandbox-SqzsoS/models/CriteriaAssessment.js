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
const Schema = mongoose.Schema;

/**
 * Criteria Assessment schema
 * Represents a criteria assessment linked to a program
 */
const CriteriaAssessmentSchema = new Schema(stryMutAct_9fa48("3992") ? {} : (stryCov_9fa48("3992"), {
  programId: stryMutAct_9fa48("3993") ? {} : (stryCov_9fa48("3993"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("3995") ? false : (stryCov_9fa48("3995"), true)
  }),
  optionId: stryMutAct_9fa48("3996") ? {} : (stryCov_9fa48("3996"), {
    type: Schema.Types.ObjectId,
    ref: "option",
    required: stryMutAct_9fa48("3998") ? false : (stryCov_9fa48("3998"), true)
  }),
  description: stryMutAct_9fa48("3999") ? {} : (stryCov_9fa48("3999"), {
    type: String,
    required: stryMutAct_9fa48("4000") ? false : (stryCov_9fa48("4000"), true)
  })
}), stryMutAct_9fa48("4001") ? {} : (stryCov_9fa48("4001"), {
  timestamps: stryMutAct_9fa48("4002") ? false : (stryCov_9fa48("4002"), true)
}));

// Create indexes for performance
CriteriaAssessmentSchema.index(stryMutAct_9fa48("4003") ? {} : (stryCov_9fa48("4003"), {
  programId: 1
}));
CriteriaAssessmentSchema.index(stryMutAct_9fa48("4004") ? {} : (stryCov_9fa48("4004"), {
  programId: 1,
  optionId: 1
}), stryMutAct_9fa48("4005") ? {} : (stryCov_9fa48("4005"), {
  unique: stryMutAct_9fa48("4006") ? false : (stryCov_9fa48("4006"), true)
}));
module.exports = mongoose.model("CriteriaAssessment", CriteriaAssessmentSchema);