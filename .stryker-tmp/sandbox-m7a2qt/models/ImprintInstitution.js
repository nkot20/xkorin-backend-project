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
const imprintInstitutionSchema = new mongoose.Schema(stryMutAct_9fa48("4094") ? {} : (stryCov_9fa48("4094"), {
  imprintId: stryMutAct_9fa48("4095") ? {} : (stryCov_9fa48("4095"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'imprints'
  }),
  institutionId: stryMutAct_9fa48("4097") ? {} : (stryCov_9fa48("4097"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'institutions'
  }),
  status: stryMutAct_9fa48("4099") ? {} : (stryCov_9fa48("4099"), {
    type: String,
    enum: stryMutAct_9fa48("4100") ? [] : (stryCov_9fa48("4100"), ['Able', 'Enable'])
  }),
  isAddedForAnInstitution: stryMutAct_9fa48("4103") ? {} : (stryCov_9fa48("4103"), {
    type: Boolean,
    default: stryMutAct_9fa48("4104") ? true : (stryCov_9fa48("4104"), false)
  })
}), stryMutAct_9fa48("4105") ? {} : (stryCov_9fa48("4105"), {
  timestamps: stryMutAct_9fa48("4106") ? false : (stryCov_9fa48("4106"), true)
}));
const imprintInstitution = mongoose.model('imprintInstitution', imprintInstitutionSchema);
module.exports = imprintInstitution;