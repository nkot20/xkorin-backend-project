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
const crypto = require("crypto");
const {
  Schema
} = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const companySchema = Schema(stryMutAct_9fa48("3948") ? {} : (stryCov_9fa48("3948"), {
  adminId: stryMutAct_9fa48("3949") ? {} : (stryCov_9fa48("3949"), {
    type: Schema.Types.ObjectId,
    ref: "users"
  }),
  promoterId: stryMutAct_9fa48("3951") ? [] : (stryCov_9fa48("3951"), [stryMutAct_9fa48("3952") ? {} : (stryCov_9fa48("3952"), {
    type: Schema.Types.ObjectId,
    ref: "persons"
  })]),
  name: stryMutAct_9fa48("3954") ? {} : (stryCov_9fa48("3954"), {
    type: String,
    required: stryMutAct_9fa48("3955") ? false : (stryCov_9fa48("3955"), true)
  }),
  email: stryMutAct_9fa48("3956") ? {} : (stryCov_9fa48("3956"), {
    type: String
  }),
  status: stryMutAct_9fa48("3957") ? {} : (stryCov_9fa48("3957"), {
    type: String,
    enum: stryMutAct_9fa48("3958") ? [] : (stryCov_9fa48("3958"), ["Active", "Inactive", "NeedsValidation"]),
    default: "Active",
    required: stryMutAct_9fa48("3963") ? false : (stryCov_9fa48("3963"), true)
  }),
  phoneNumber: stryMutAct_9fa48("3964") ? {} : (stryCov_9fa48("3964"), {
    type: String
  }),
  address: stryMutAct_9fa48("3965") ? {} : (stryCov_9fa48("3965"), {
    rue: stryMutAct_9fa48("3966") ? {} : (stryCov_9fa48("3966"), {
      type: String
    }),
    city: stryMutAct_9fa48("3967") ? {} : (stryCov_9fa48("3967"), {
      type: String
    }),
    country: stryMutAct_9fa48("3968") ? {} : (stryCov_9fa48("3968"), {
      type: String
    })
  }),
  customization: stryMutAct_9fa48("3969") ? {} : (stryCov_9fa48("3969"), {
    logo: stryMutAct_9fa48("3970") ? {} : (stryCov_9fa48("3970"), {
      type: String,
      default: ""
    }),
    signature: stryMutAct_9fa48("3972") ? {} : (stryCov_9fa48("3972"), {
      type: String,
      default: ""
    })
  }),
  agreements: stryMutAct_9fa48("3974") ? {} : (stryCov_9fa48("3974"), {
    type: Boolean
  }),
  description: stryMutAct_9fa48("3975") ? {} : (stryCov_9fa48("3975"), {
    type: String
  }),
  country: stryMutAct_9fa48("3976") ? {} : (stryCov_9fa48("3976"), {
    type: String,
    required: stryMutAct_9fa48("3977") ? true : (stryCov_9fa48("3977"), false)
  })
}), stryMutAct_9fa48("3978") ? {} : (stryCov_9fa48("3978"), {
  timestamps: stryMutAct_9fa48("3979") ? false : (stryCov_9fa48("3979"), true)
}));

// Function to generate a random alphanumeric string of a given length
function generateRandomString(length) {
  if (stryMutAct_9fa48("3980")) {
    {}
  } else {
    stryCov_9fa48("3980");
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; stryMutAct_9fa48("3985") ? i >= length : stryMutAct_9fa48("3984") ? i <= length : stryMutAct_9fa48("3983") ? false : (stryCov_9fa48("3983", "3984", "3985"), i < length); stryMutAct_9fa48("3986") ? i-- : (stryCov_9fa48("3986"), i++)) {
      if (stryMutAct_9fa48("3987")) {
        {}
      } else {
        stryCov_9fa48("3987");
        const randomIndex = Math.floor(stryMutAct_9fa48("3988") ? Math.random() / chars.length : (stryCov_9fa48("3988"), Math.random() * chars.length));
        stryMutAct_9fa48("3989") ? result -= chars.charAt(randomIndex) : (stryCov_9fa48("3989"), result += stryMutAct_9fa48("3990") ? chars : (stryCov_9fa48("3990"), chars.charAt(randomIndex)));
      }
    }
    return result;
  }
}
companySchema.plugin(aggregatePaginate);
module.exports = company = mongoose.model("company", companySchema);