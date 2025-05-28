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
const optionTranslationSchema = new mongoose.Schema(stryMutAct_9fa48("4218") ? {} : (stryCov_9fa48("4218"), {
  label: stryMutAct_9fa48("4219") ? {} : (stryCov_9fa48("4219"), {
    type: String,
    required: stryMutAct_9fa48("4220") ? false : (stryCov_9fa48("4220"), true)
  }),
  languageId: stryMutAct_9fa48("4221") ? {} : (stryCov_9fa48("4221"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'languages'
  }),
  optionId: stryMutAct_9fa48("4223") ? {} : (stryCov_9fa48("4223"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'options'
  })
}), stryMutAct_9fa48("4225") ? {} : (stryCov_9fa48("4225"), {
  timestamps: stryMutAct_9fa48("4226") ? false : (stryCov_9fa48("4226"), true)
}));
const optionTranslation = mongoose.model('optionTranslation', optionTranslationSchema);
module.exports = optionTranslation;