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
const crypto = require('crypto');
const {
  Schema
} = mongoose;
const aggregatePaginate = require('mongoose-aggregate-paginate-v2');
const organizationSchema = Schema(stryMutAct_9fa48("4238") ? {} : (stryCov_9fa48("4238"), {
  adminId: stryMutAct_9fa48("4239") ? [] : (stryCov_9fa48("4239"), [stryMutAct_9fa48("4240") ? {} : (stryCov_9fa48("4240"), {
    type: Schema.Types.ObjectId,
    ref: 'users'
  })]),
  name: stryMutAct_9fa48("4242") ? {} : (stryCov_9fa48("4242"), {
    type: String,
    required: stryMutAct_9fa48("4243") ? false : (stryCov_9fa48("4243"), true)
  }),
  address: stryMutAct_9fa48("4244") ? {} : (stryCov_9fa48("4244"), {
    type: String,
    required: stryMutAct_9fa48("4245") ? false : (stryCov_9fa48("4245"), true)
  }),
  additionalAddress: stryMutAct_9fa48("4246") ? {} : (stryCov_9fa48("4246"), {
    type: String,
    required: stryMutAct_9fa48("4247") ? true : (stryCov_9fa48("4247"), false)
  }),
  legalForm: stryMutAct_9fa48("4248") ? {} : (stryCov_9fa48("4248"), {
    type: String,
    required: stryMutAct_9fa48("4249") ? false : (stryCov_9fa48("4249"), true)
  }),
  email: stryMutAct_9fa48("4250") ? {} : (stryCov_9fa48("4250"), {
    type: String,
    required: stryMutAct_9fa48("4251") ? false : (stryCov_9fa48("4251"), true)
  }),
  status: stryMutAct_9fa48("4252") ? {} : (stryCov_9fa48("4252"), {
    type: String,
    enum: stryMutAct_9fa48("4253") ? [] : (stryCov_9fa48("4253"), ['Active', 'Inactive', 'NeedsValidation']),
    default: 'active',
    required: stryMutAct_9fa48("4258") ? false : (stryCov_9fa48("4258"), true)
  }),
  phoneNumber: stryMutAct_9fa48("4259") ? {} : (stryCov_9fa48("4259"), {
    type: String,
    required: stryMutAct_9fa48("4260") ? false : (stryCov_9fa48("4260"), true)
  }),
  customization: stryMutAct_9fa48("4261") ? {} : (stryCov_9fa48("4261"), {
    primaryColor: stryMutAct_9fa48("4262") ? {} : (stryCov_9fa48("4262"), {
      type: String,
      default: ''
    }),
    secondaryColor: stryMutAct_9fa48("4264") ? {} : (stryCov_9fa48("4264"), {
      type: String,
      default: ''
    }),
    logo: stryMutAct_9fa48("4266") ? {} : (stryCov_9fa48("4266"), {
      type: String,
      default: ''
    }),
    backgroundImage: stryMutAct_9fa48("4268") ? {} : (stryCov_9fa48("4268"), {
      type: String,
      default: ''
    }),
    bannerImage: stryMutAct_9fa48("4270") ? {} : (stryCov_9fa48("4270"), {
      type: String,
      default: ''
    })
  }),
  domain: stryMutAct_9fa48("4272") ? {} : (stryCov_9fa48("4272"), {
    type: String
  }),
  ville: stryMutAct_9fa48("4273") ? {} : (stryCov_9fa48("4273"), {
    type: stryMutAct_9fa48("4274") ? [] : (stryCov_9fa48("4274"), [String])
  }),
  agreements: stryMutAct_9fa48("4275") ? {} : (stryCov_9fa48("4275"), {
    type: Boolean
  }),
  description: stryMutAct_9fa48("4276") ? {} : (stryCov_9fa48("4276"), {
    type: String
  })
}), stryMutAct_9fa48("4277") ? {} : (stryCov_9fa48("4277"), {
  timestamps: stryMutAct_9fa48("4278") ? false : (stryCov_9fa48("4278"), true)
}));
organizationSchema.plugin(aggregatePaginate);
module.exports = company = mongoose.model('organization', organizationSchema);