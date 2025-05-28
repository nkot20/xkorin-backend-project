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
 * Step schema
 * Represents a step within a phase
 */
const StepSchema = new Schema(stryMutAct_9fa48("4803") ? {} : (stryCov_9fa48("4803"), {
  name: stryMutAct_9fa48("4804") ? {} : (stryCov_9fa48("4804"), {
    type: String,
    required: stryMutAct_9fa48("4805") ? false : (stryCov_9fa48("4805"), true)
  }),
  phaseId: stryMutAct_9fa48("4806") ? {} : (stryCov_9fa48("4806"), {
    type: Schema.Types.ObjectId,
    ref: "Phase",
    required: stryMutAct_9fa48("4808") ? false : (stryCov_9fa48("4808"), true)
  }),
  number: stryMutAct_9fa48("4809") ? {} : (stryCov_9fa48("4809"), {
    type: Number
  })
}), stryMutAct_9fa48("4810") ? {} : (stryCov_9fa48("4810"), {
  timestamps: stryMutAct_9fa48("4811") ? false : (stryCov_9fa48("4811"), true)
}));

// Create an index for phase to improve query performance
StepSchema.index(stryMutAct_9fa48("4812") ? {} : (stryCov_9fa48("4812"), {
  phaseId: 1
}));
// Create a compound index for sorting steps by phase and order
StepSchema.index(stryMutAct_9fa48("4813") ? {} : (stryCov_9fa48("4813"), {
  phaseId: 1,
  order: 1
}));
module.exports = mongoose.model("Step", StepSchema);