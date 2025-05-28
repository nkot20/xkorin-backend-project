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
const mongoose = require('mongoose');
const questionTranslationSchema = new mongoose.Schema(stryMutAct_9fa48("4704") ? {} : (stryCov_9fa48("4704"), {
  label: stryMutAct_9fa48("4705") ? {} : (stryCov_9fa48("4705"), {
    type: String,
    required: stryMutAct_9fa48("4706") ? false : (stryCov_9fa48("4706"), true)
  }),
  languageId: stryMutAct_9fa48("4707") ? {} : (stryCov_9fa48("4707"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'languages'
  }),
  questionId: stryMutAct_9fa48("4709") ? {} : (stryCov_9fa48("4709"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'questions'
  })
}), stryMutAct_9fa48("4711") ? {} : (stryCov_9fa48("4711"), {
  timestamps: stryMutAct_9fa48("4712") ? false : (stryCov_9fa48("4712"), true)
}));
const questionTranslation = mongoose.model('questionTranslation', questionTranslationSchema);
module.exports = questionTranslation;