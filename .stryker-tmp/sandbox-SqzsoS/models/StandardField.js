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
 * Standard Field schema
 * Represents a standard field that can be used in eligibility criteria
 */
const StandardFieldSchema = new Schema(stryMutAct_9fa48("4777") ? {} : (stryCov_9fa48("4777"), {
  name: stryMutAct_9fa48("4778") ? {} : (stryCov_9fa48("4778"), {
    type: String,
    required: stryMutAct_9fa48("4779") ? false : (stryCov_9fa48("4779"), true),
    unique: stryMutAct_9fa48("4780") ? false : (stryCov_9fa48("4780"), true)
  }),
  description: stryMutAct_9fa48("4781") ? {} : (stryCov_9fa48("4781"), {
    type: String,
    required: stryMutAct_9fa48("4782") ? false : (stryCov_9fa48("4782"), true)
  }),
  type: stryMutAct_9fa48("4783") ? {} : (stryCov_9fa48("4783"), {
    type: String,
    enum: stryMutAct_9fa48("4784") ? [] : (stryCov_9fa48("4784"), ["TEXT", "NUMBER", "DATE", "BOOLEAN", "SELECT", "MULTI_SELECT", "RANGE", "EMAIL", "PHONE", "URL"]),
    required: stryMutAct_9fa48("4795") ? false : (stryCov_9fa48("4795"), true)
  }),
  options: stryMutAct_9fa48("4796") ? {} : (stryCov_9fa48("4796"), {
    type: stryMutAct_9fa48("4797") ? [] : (stryCov_9fa48("4797"), [String]),
    default: stryMutAct_9fa48("4798") ? ["Stryker was here"] : (stryCov_9fa48("4798"), [])
  })
}), stryMutAct_9fa48("4799") ? {} : (stryCov_9fa48("4799"), {
  timestamps: stryMutAct_9fa48("4800") ? false : (stryCov_9fa48("4800"), true)
}));

// Create an index for name search
StandardFieldSchema.index(stryMutAct_9fa48("4801") ? {} : (stryCov_9fa48("4801"), {
  name: 1
}));
module.exports = mongoose.model("StandardField", StandardFieldSchema);