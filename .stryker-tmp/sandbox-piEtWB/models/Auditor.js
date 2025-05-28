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
const {
  FirebaseScrypt
} = require('firebase-scrypt');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const aggregatePaginate = require('mongoose-aggregate-paginate-v2');
const {
  Schema
} = require('mongoose');
const Roles = require('../config/role');
const AuditorSchema = new mongoose.Schema(stryMutAct_9fa48("3798") ? {} : (stryCov_9fa48("3798"), {
  company_id: stryMutAct_9fa48("3799") ? [] : (stryCov_9fa48("3799"), [stryMutAct_9fa48("3800") ? {} : (stryCov_9fa48("3800"), {
    type: Schema.Types.ObjectId,
    ref: 'companies'
  })]),
  profil_id: stryMutAct_9fa48("3802") ? [] : (stryCov_9fa48("3802"), [stryMutAct_9fa48("3803") ? {} : (stryCov_9fa48("3803"), {
    type: Schema.Types.ObjectId,
    ref: 'profils'
  })]),
  subcategory_id: stryMutAct_9fa48("3805") ? [] : (stryCov_9fa48("3805"), [stryMutAct_9fa48("3806") ? {} : (stryCov_9fa48("3806"), {
    type: Schema.Types.ObjectId,
    ref: 'subcategories'
  })]),
  user_id: stryMutAct_9fa48("3808") ? [] : (stryCov_9fa48("3808"), [stryMutAct_9fa48("3809") ? {} : (stryCov_9fa48("3809"), {
    type: Schema.Types.ObjectId,
    ref: 'users'
  })]),
  name: stryMutAct_9fa48("3811") ? {} : (stryCov_9fa48("3811"), {
    type: String
    // required: true,
  }),
  email: stryMutAct_9fa48("3812") ? {} : (stryCov_9fa48("3812"), {
    type: String,
    required: stryMutAct_9fa48("3813") ? true : (stryCov_9fa48("3813"), false)
  }),
  birthdate: stryMutAct_9fa48("3814") ? {} : (stryCov_9fa48("3814"), {
    type: Date,
    required: stryMutAct_9fa48("3815") ? true : (stryCov_9fa48("3815"), false)
  }),
  gender: stryMutAct_9fa48("3816") ? {} : (stryCov_9fa48("3816"), {
    type: String
  }),
  mobile_no: stryMutAct_9fa48("3817") ? {} : (stryCov_9fa48("3817"), {
    type: String,
    required: stryMutAct_9fa48("3818") ? true : (stryCov_9fa48("3818"), false)
  }),
  created_date: stryMutAct_9fa48("3819") ? {} : (stryCov_9fa48("3819"), {
    type: Date,
    default: Date.now()
  }),
  updated_date: stryMutAct_9fa48("3820") ? {} : (stryCov_9fa48("3820"), {
    type: Date,
    default: Date.now()
  }),
  matrimonial_status: stryMutAct_9fa48("3821") ? {} : (stryCov_9fa48("3821"), {
    type: String,
    enum: stryMutAct_9fa48("3822") ? [] : (stryCov_9fa48("3822"), ['Single', 'Married', 'Others'])
  }),
  level_of_education: stryMutAct_9fa48("3826") ? {} : (stryCov_9fa48("3826"), {
    type: String,
    enum: stryMutAct_9fa48("3827") ? [] : (stryCov_9fa48("3827"), ['Self-taugh', '1st School Living Certificate ', 'GCE O Level/ CAP', 'GCE A Level', '1st year Undergraduate', '2nd year undergraduate', '3rd year undergraduate', 'Postgraduate +1year', 'Masters', 'PhD', 'Other'])
  }),
  role: stryMutAct_9fa48("3839") ? {} : (stryCov_9fa48("3839"), {
    type: String
  })
}), stryMutAct_9fa48("3840") ? {} : (stryCov_9fa48("3840"), {
  timestamps: stryMutAct_9fa48("3841") ? false : (stryCov_9fa48("3841"), true)
}));
AuditorSchema.plugin(aggregatePaginate);
const Auditor = mongoose.model('auditor', AuditorSchema);
module.exports = Auditor;