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
const currencyRangeSchema = new mongoose.Schema(stryMutAct_9fa48("4177") ? {} : (stryCov_9fa48("4177"), {
  min: stryMutAct_9fa48("4178") ? {} : (stryCov_9fa48("4178"), {
    type: Number,
    required: stryMutAct_9fa48("4179") ? false : (stryCov_9fa48("4179"), true)
  }),
  max: stryMutAct_9fa48("4180") ? {} : (stryCov_9fa48("4180"), {
    type: Number,
    required: stryMutAct_9fa48("4181") ? false : (stryCov_9fa48("4181"), true)
  }),
  formatted: stryMutAct_9fa48("4182") ? {} : (stryCov_9fa48("4182"), {
    type: String,
    required: stryMutAct_9fa48("4183") ? false : (stryCov_9fa48("4183"), true)
  })
}));
const needRangeSchema = new mongoose.Schema(stryMutAct_9fa48("4184") ? {} : (stryCov_9fa48("4184"), {
  FCFA: stryMutAct_9fa48("4185") ? {} : (stryCov_9fa48("4185"), {
    type: currencyRangeSchema,
    required: stryMutAct_9fa48("4186") ? false : (stryCov_9fa48("4186"), true)
  }),
  USD: stryMutAct_9fa48("4187") ? {} : (stryCov_9fa48("4187"), {
    type: currencyRangeSchema,
    required: stryMutAct_9fa48("4188") ? false : (stryCov_9fa48("4188"), true)
  })
}), stryMutAct_9fa48("4189") ? {} : (stryCov_9fa48("4189"), {
  timestamps: stryMutAct_9fa48("4190") ? false : (stryCov_9fa48("4190"), true)
}));
needRangeSchema.pre("save", function (next) {
  if (stryMutAct_9fa48("4192")) {
    {}
  } else {
    stryCov_9fa48("4192");
    if (stryMutAct_9fa48("4194") ? false : stryMutAct_9fa48("4193") ? true : (stryCov_9fa48("4193", "4194"), this.FCFA)) {
      if (stryMutAct_9fa48("4195")) {
        {}
      } else {
        stryCov_9fa48("4195");
        this.FCFA.formatted = `${this.FCFA.min}FCFA - ${this.FCFA.max.toLocaleString()}FCFA`;
      }
    }
    if (stryMutAct_9fa48("4198") ? false : stryMutAct_9fa48("4197") ? true : (stryCov_9fa48("4197", "4198"), this.USD)) {
      if (stryMutAct_9fa48("4199")) {
        {}
      } else {
        stryCov_9fa48("4199");
        this.USD.formatted = `$${this.USD.min} - $${this.USD.max}`;
      }
    }
    next();
  }
});
const NeedRange = mongoose.model("NeedRange", needRangeSchema);
module.exports = NeedRange;