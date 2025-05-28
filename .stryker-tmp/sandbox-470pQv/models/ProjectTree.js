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
 * Project Tree schema
 * Represents the variable tree structure for a project within a program
 */
const ProjectTreeSchema = new Schema(stryMutAct_9fa48("4653") ? {} : (stryCov_9fa48("4653"), {
  programId: stryMutAct_9fa48("4654") ? {} : (stryCov_9fa48("4654"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("4656") ? false : (stryCov_9fa48("4656"), true)
  }),
  variableId: stryMutAct_9fa48("4657") ? {} : (stryCov_9fa48("4657"), {
    type: Schema.Types.ObjectId,
    ref: "Variable",
    required: stryMutAct_9fa48("4659") ? false : (stryCov_9fa48("4659"), true)
  }),
  value: stryMutAct_9fa48("4660") ? {} : (stryCov_9fa48("4660"), {
    type: Number,
    required: stryMutAct_9fa48("4661") ? false : (stryCov_9fa48("4661"), true)
  }),
  importance: stryMutAct_9fa48("4662") ? {} : (stryCov_9fa48("4662"), {
    type: Number,
    required: stryMutAct_9fa48("4663") ? false : (stryCov_9fa48("4663"), true),
    min: 0,
    max: 10
  }),
  createdAt: stryMutAct_9fa48("4664") ? {} : (stryCov_9fa48("4664"), {
    type: Date,
    default: Date.now
  }),
  updatedAt: stryMutAct_9fa48("4665") ? {} : (stryCov_9fa48("4665"), {
    type: Date,
    default: Date.now
  })
}), stryMutAct_9fa48("4666") ? {} : (stryCov_9fa48("4666"), {
  timestamps: stryMutAct_9fa48("4667") ? false : (stryCov_9fa48("4667"), true)
}));

// Create compound index to ensure uniqueness of programId + variableId
ProjectTreeSchema.index(stryMutAct_9fa48("4668") ? {} : (stryCov_9fa48("4668"), {
  programId: 1,
  variableId: 1
}), stryMutAct_9fa48("4669") ? {} : (stryCov_9fa48("4669"), {
  unique: stryMutAct_9fa48("4670") ? false : (stryCov_9fa48("4670"), true)
}));
module.exports = mongoose.model("ProjectTree", ProjectTreeSchema);