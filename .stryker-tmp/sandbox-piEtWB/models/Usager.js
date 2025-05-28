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
const aggregatePaginate = require('mongoose-aggregate-paginate-v2');
const {
  Schema
} = require('mongoose');
const UsagerSchema = new Schema(stryMutAct_9fa48("4842") ? {} : (stryCov_9fa48("4842"), {
  profil_id: stryMutAct_9fa48("4843") ? [] : (stryCov_9fa48("4843"), [stryMutAct_9fa48("4844") ? {} : (stryCov_9fa48("4844"), {
    type: Schema.Types.ObjectId,
    ref: 'profil'
  })]),
  user_id: stryMutAct_9fa48("4846") ? [] : (stryCov_9fa48("4846"), [stryMutAct_9fa48("4847") ? {} : (stryCov_9fa48("4847"), {
    type: Schema.Types.ObjectId,
    ref: 'users'
  })]),
  matrimonial_status: stryMutAct_9fa48("4849") ? {} : (stryCov_9fa48("4849"), {
    type: String,
    enum: stryMutAct_9fa48("4850") ? [] : (stryCov_9fa48("4850"), ['Single', 'Married', 'Others'])
  }),
  level_of_education: stryMutAct_9fa48("4854") ? {} : (stryCov_9fa48("4854"), {
    type: String,
    enum: stryMutAct_9fa48("4855") ? [] : (stryCov_9fa48("4855"), ['Self-taugh', '1st School Living Certificate ', 'GCE O Level/ CAP', 'GCE A Level', '1st year Undergraduate', '2nd year undergraduate', '3rd year undergraduate', 'Postgraduate +1year', 'Masters', 'PhD', 'Other'])
  }),
  mobile_no: stryMutAct_9fa48("4867") ? {} : (stryCov_9fa48("4867"), {
    type: String,
    required: stryMutAct_9fa48("4868") ? true : (stryCov_9fa48("4868"), false)
  }),
  birthdate: stryMutAct_9fa48("4869") ? {} : (stryCov_9fa48("4869"), {
    type: Date,
    required: stryMutAct_9fa48("4870") ? true : (stryCov_9fa48("4870"), false)
  }),
  gender: stryMutAct_9fa48("4871") ? {} : (stryCov_9fa48("4871"), {
    type: String
  }),
  function: stryMutAct_9fa48("4872") ? {} : (stryCov_9fa48("4872"), {
    type: String
  }),
  created_date: stryMutAct_9fa48("4873") ? {} : (stryCov_9fa48("4873"), {
    type: Date,
    default: Date.now()
  }),
  updated_date: stryMutAct_9fa48("4874") ? {} : (stryCov_9fa48("4874"), {
    type: Date,
    default: Date.now()
  })
}), stryMutAct_9fa48("4875") ? {} : (stryCov_9fa48("4875"), {
  timestamps: stryMutAct_9fa48("4876") ? false : (stryCov_9fa48("4876"), true)
}));
UsagerSchema.plugin(aggregatePaginate);
const usager = mongoose.model('usager', UsagerSchema);
module.exports = usager;