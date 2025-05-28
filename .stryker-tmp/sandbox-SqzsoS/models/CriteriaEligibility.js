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
 * Validation Rule schema intégré
 */
const ValidationRuleSchema = new Schema(stryMutAct_9fa48("4008") ? {} : (stryCov_9fa48("4008"), {
  type: stryMutAct_9fa48("4009") ? {} : (stryCov_9fa48("4009"), {
    type: String,
    enum: stryMutAct_9fa48("4010") ? [] : (stryCov_9fa48("4010"), ["REQUIRED", "MIN_VALUE", "MAX_VALUE", "MIN_LENGTH", "MAX_LENGTH", "REGEX", "MIN_DATE", "MAX_DATE", "IN_LIST", "NOT_IN_LIST", "EQUALS", "NOT_EQUALS", "GREATER_THAN", "LESS_THAN", "BETWEEN"]),
    required: stryMutAct_9fa48("4026") ? false : (stryCov_9fa48("4026"), true)
  }),
  value: stryMutAct_9fa48("4027") ? {} : (stryCov_9fa48("4027"), {
    type: Schema.Types.Mixed
  }),
  values: stryMutAct_9fa48("4028") ? {} : (stryCov_9fa48("4028"), {
    type: stryMutAct_9fa48("4029") ? [] : (stryCov_9fa48("4029"), [Schema.Types.Mixed]),
    default: stryMutAct_9fa48("4030") ? ["Stryker was here"] : (stryCov_9fa48("4030"), [])
  }),
  errorMessage: stryMutAct_9fa48("4031") ? {} : (stryCov_9fa48("4031"), {
    type: String,
    required: stryMutAct_9fa48("4032") ? true : (stryCov_9fa48("4032"), false)
  })
}), stryMutAct_9fa48("4033") ? {} : (stryCov_9fa48("4033"), {
  _id: stryMutAct_9fa48("4034") ? true : (stryCov_9fa48("4034"), false)
}));

/**
 * Criteria Eligibility schema
 * Represents eligibility criteria for a program
 */
const CriteriaEligibilitySchema = new Schema(stryMutAct_9fa48("4035") ? {} : (stryCov_9fa48("4035"), {
  programId: stryMutAct_9fa48("4036") ? {} : (stryCov_9fa48("4036"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("4038") ? false : (stryCov_9fa48("4038"), true)
  }),
  standardFieldId: stryMutAct_9fa48("4039") ? {} : (stryCov_9fa48("4039"), {
    type: Schema.Types.ObjectId,
    ref: "StandardField",
    required: stryMutAct_9fa48("4041") ? false : (stryCov_9fa48("4041"), true)
  }),
  optionId: stryMutAct_9fa48("4042") ? {} : (stryCov_9fa48("4042"), {
    type: Schema.Types.ObjectId,
    ref: "option",
    required: stryMutAct_9fa48("4044") ? false : (stryCov_9fa48("4044"), true)
  }),
  name: stryMutAct_9fa48("4045") ? {} : (stryCov_9fa48("4045"), {
    type: String,
    required: stryMutAct_9fa48("4046") ? true : (stryCov_9fa48("4046"), false)
  }),
  description: stryMutAct_9fa48("4047") ? {} : (stryCov_9fa48("4047"), {
    type: String
  }),
  validationRules: stryMutAct_9fa48("4048") ? {} : (stryCov_9fa48("4048"), {
    type: stryMutAct_9fa48("4049") ? [] : (stryCov_9fa48("4049"), [ValidationRuleSchema]),
    default: stryMutAct_9fa48("4050") ? ["Stryker was here"] : (stryCov_9fa48("4050"), [])
  }),
  isActive: stryMutAct_9fa48("4051") ? {} : (stryCov_9fa48("4051"), {
    type: Boolean,
    default: stryMutAct_9fa48("4052") ? false : (stryCov_9fa48("4052"), true)
  })
}), stryMutAct_9fa48("4053") ? {} : (stryCov_9fa48("4053"), {
  timestamps: stryMutAct_9fa48("4054") ? false : (stryCov_9fa48("4054"), true)
}));

// Create indexes for performance
CriteriaEligibilitySchema.index(stryMutAct_9fa48("4055") ? {} : (stryCov_9fa48("4055"), {
  programId: 1
}));
CriteriaEligibilitySchema.index(stryMutAct_9fa48("4056") ? {} : (stryCov_9fa48("4056"), {
  programId: 1,
  standardFieldId: 1
}), stryMutAct_9fa48("4057") ? {} : (stryCov_9fa48("4057"), {
  unique: stryMutAct_9fa48("4058") ? false : (stryCov_9fa48("4058"), true)
}));
module.exports = mongoose.model("CriteriaEligibility", CriteriaEligibilitySchema);