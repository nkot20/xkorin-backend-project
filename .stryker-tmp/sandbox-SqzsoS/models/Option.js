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
const {
  OptionType,
  OptionPosition
} = require("../utils/enum");
const optionSchema = Schema(stryMutAct_9fa48("4202") ? {} : (stryCov_9fa48("4202"), {
  value: stryMutAct_9fa48("4203") ? {} : (stryCov_9fa48("4203"), {
    type: Number,
    required: stryMutAct_9fa48("4204") ? false : (stryCov_9fa48("4204"), true)
  }),
  isItImportant: stryMutAct_9fa48("4205") ? {} : (stryCov_9fa48("4205"), {
    type: Boolean,
    default: stryMutAct_9fa48("4206") ? true : (stryCov_9fa48("4206"), false)
  }),
  en: stryMutAct_9fa48("4207") ? {} : (stryCov_9fa48("4207"), {
    type: String,
    required: stryMutAct_9fa48("4208") ? false : (stryCov_9fa48("4208"), true)
  }),
  fr: stryMutAct_9fa48("4209") ? {} : (stryCov_9fa48("4209"), {
    type: String,
    required: stryMutAct_9fa48("4210") ? false : (stryCov_9fa48("4210"), true)
  }),
  type: stryMutAct_9fa48("4211") ? {} : (stryCov_9fa48("4211"), {
    type: String,
    required: stryMutAct_9fa48("4212") ? false : (stryCov_9fa48("4212"), true),
    enum: Object.values(OptionType)
  }),
  position: stryMutAct_9fa48("4213") ? {} : (stryCov_9fa48("4213"), {
    type: String,
    required: stryMutAct_9fa48("4214") ? false : (stryCov_9fa48("4214"), true),
    enum: Object.values(OptionPosition)
  })
}), stryMutAct_9fa48("4215") ? {} : (stryCov_9fa48("4215"), {
  timestamps: stryMutAct_9fa48("4216") ? false : (stryCov_9fa48("4216"), true)
}));
const Option = mongoose.model("option", optionSchema);
module.exports = Option;