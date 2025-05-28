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
const PersonSchema = new mongoose.Schema(stryMutAct_9fa48("4332") ? {} : (stryCov_9fa48("4332"), {
  company_id: stryMutAct_9fa48("4333") ? [] : (stryCov_9fa48("4333"), [stryMutAct_9fa48("4334") ? {} : (stryCov_9fa48("4334"), {
    type: Schema.Types.ObjectId,
    ref: 'companies'
  })]),
  profil_id: stryMutAct_9fa48("4336") ? [] : (stryCov_9fa48("4336"), [stryMutAct_9fa48("4337") ? {} : (stryCov_9fa48("4337"), {
    type: Schema.Types.ObjectId,
    ref: 'profils'
  })]),
  subcategory_id: stryMutAct_9fa48("4339") ? [] : (stryCov_9fa48("4339"), [stryMutAct_9fa48("4340") ? {} : (stryCov_9fa48("4340"), {
    type: Schema.Types.ObjectId,
    ref: 'subcategories'
  })]),
  user_id: stryMutAct_9fa48("4342") ? [] : (stryCov_9fa48("4342"), [stryMutAct_9fa48("4343") ? {} : (stryCov_9fa48("4343"), {
    type: Schema.Types.ObjectId,
    ref: 'users'
  })]),
  name: stryMutAct_9fa48("4345") ? {} : (stryCov_9fa48("4345"), {
    type: String
    // required: true,
  }),
  email: stryMutAct_9fa48("4346") ? {} : (stryCov_9fa48("4346"), {
    type: String,
    required: stryMutAct_9fa48("4347") ? true : (stryCov_9fa48("4347"), false)
  }),
  birthdate: stryMutAct_9fa48("4348") ? {} : (stryCov_9fa48("4348"), {
    type: Date,
    required: stryMutAct_9fa48("4349") ? true : (stryCov_9fa48("4349"), false)
  }),
  gender: stryMutAct_9fa48("4350") ? {} : (stryCov_9fa48("4350"), {
    type: String
  }),
  mobile_no: stryMutAct_9fa48("4351") ? {} : (stryCov_9fa48("4351"), {
    type: String,
    required: stryMutAct_9fa48("4352") ? true : (stryCov_9fa48("4352"), false)
  }),
  created_date: stryMutAct_9fa48("4353") ? {} : (stryCov_9fa48("4353"), {
    type: Date,
    default: Date.now()
  }),
  updated_date: stryMutAct_9fa48("4354") ? {} : (stryCov_9fa48("4354"), {
    type: Date,
    default: Date.now()
  }),
  matrimonial_status: stryMutAct_9fa48("4355") ? {} : (stryCov_9fa48("4355"), {
    type: String,
    enum: stryMutAct_9fa48("4356") ? [] : (stryCov_9fa48("4356"), ['Single', 'Married', 'Others'])
  }),
  level_of_education: stryMutAct_9fa48("4360") ? {} : (stryCov_9fa48("4360"), {
    type: String,
    enum: stryMutAct_9fa48("4361") ? [] : (stryCov_9fa48("4361"), ['Self-taugh', '1st School Living Certificate ', 'GCE O Level/ CAP', 'GCE A Level', '1st year Undergraduate', '2nd year undergraduate', '3rd year undergraduate', 'Postgraduate +1year', 'Masters', 'PhD', 'Other'])
  }),
  role: stryMutAct_9fa48("4373") ? {} : (stryCov_9fa48("4373"), {
    type: String
  })
}), stryMutAct_9fa48("4374") ? {} : (stryCov_9fa48("4374"), {
  timestamps: stryMutAct_9fa48("4375") ? false : (stryCov_9fa48("4375"), true)
}));
PersonSchema.plugin(aggregatePaginate);
const Person = mongoose.model('persons', PersonSchema);
module.exports = Person;