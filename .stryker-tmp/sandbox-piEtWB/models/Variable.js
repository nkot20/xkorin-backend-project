// @ts-nocheck
// VariableModel.js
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
const VariableSchema = new mongoose.Schema(stryMutAct_9fa48("4958") ? {} : (stryCov_9fa48("4958"), {
  name: stryMutAct_9fa48("4959") ? {} : (stryCov_9fa48("4959"), {
    type: String
  }),
  isAddedByCompany: stryMutAct_9fa48("4960") ? {} : (stryCov_9fa48("4960"), {
    type: Boolean,
    default: stryMutAct_9fa48("4961") ? true : (stryCov_9fa48("4961"), false)
  }),
  dafaultWeight: stryMutAct_9fa48("4962") ? {} : (stryCov_9fa48("4962"), {
    type: Number,
    default: 7
  }),
  definition: stryMutAct_9fa48("4963") ? {} : (stryCov_9fa48("4963"), {
    type: String,
    required: stryMutAct_9fa48("4964") ? true : (stryCov_9fa48("4964"), false)
  }),
  problem: stryMutAct_9fa48("4965") ? {} : (stryCov_9fa48("4965"), {
    type: String,
    required: stryMutAct_9fa48("4966") ? true : (stryCov_9fa48("4966"), false)
  }),
  isFactor: stryMutAct_9fa48("4967") ? {} : (stryCov_9fa48("4967"), {
    type: Boolean,
    default: stryMutAct_9fa48("4968") ? true : (stryCov_9fa48("4968"), false)
  }),
  //factors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'factors' }], // The factors related to this variable
  parent: stryMutAct_9fa48("4969") ? {} : (stryCov_9fa48("4969"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: "variables"
  }),
  children: stryMutAct_9fa48("4971") ? [] : (stryCov_9fa48("4971"), [stryMutAct_9fa48("4972") ? {} : (stryCov_9fa48("4972"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: "variables"
  })]),
  // The variables related to this variable
  imprintId: stryMutAct_9fa48("4974") ? {} : (stryCov_9fa48("4974"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: "imprints"
  })
}), stryMutAct_9fa48("4976") ? {} : (stryCov_9fa48("4976"), {
  timestamps: stryMutAct_9fa48("4977") ? false : (stryCov_9fa48("4977"), true)
}));

// Add indexes for performance optimization
VariableSchema.index(stryMutAct_9fa48("4978") ? {} : (stryCov_9fa48("4978"), {
  parent: 1
}));
VariableSchema.index(stryMutAct_9fa48("4979") ? {} : (stryCov_9fa48("4979"), {
  imprintId: 1
}));
VariableSchema.index(stryMutAct_9fa48("4980") ? {} : (stryCov_9fa48("4980"), {
  children: 1
}));
VariableSchema.index(stryMutAct_9fa48("4981") ? {} : (stryCov_9fa48("4981"), {
  parent: 1,
  imprintId: 1
}));
const variable = mongoose.model("variable", VariableSchema);
module.exports = variable;