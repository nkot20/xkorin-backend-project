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
const {
  InstitutionStatus,
  InstitutionType
} = require('../utils/enum');
const institutionSchema = new mongoose.Schema(stryMutAct_9fa48("4114") ? {} : (stryCov_9fa48("4114"), {
  subCategoryId: stryMutAct_9fa48("4115") ? {} : (stryCov_9fa48("4115"), {
    type: mongoose.Schema.Types.ObjectId,
    ref: "subcategories"
  }),
  name: stryMutAct_9fa48("4117") ? {} : (stryCov_9fa48("4117"), {
    type: String,
    required: stryMutAct_9fa48("4118") ? false : (stryCov_9fa48("4118"), true)
  }),
  email: stryMutAct_9fa48("4119") ? {} : (stryCov_9fa48("4119"), {
    type: String
  }),
  status: stryMutAct_9fa48("4120") ? {} : (stryCov_9fa48("4120"), {
    type: String,
    enum: Object.values(InstitutionStatus),
    default: InstitutionStatus.INACTIVE,
    required: stryMutAct_9fa48("4121") ? false : (stryCov_9fa48("4121"), true)
  }),
  type: stryMutAct_9fa48("4122") ? {} : (stryCov_9fa48("4122"), {
    type: String,
    enum: Object.values(InstitutionType)
  }),
  phoneNumber: stryMutAct_9fa48("4123") ? {} : (stryCov_9fa48("4123"), {
    type: String
  }),
  address: stryMutAct_9fa48("4124") ? {} : (stryCov_9fa48("4124"), {
    rue: stryMutAct_9fa48("4125") ? {} : (stryCov_9fa48("4125"), {
      type: String
    }),
    city: stryMutAct_9fa48("4126") ? {} : (stryCov_9fa48("4126"), {
      type: String
    }),
    country: stryMutAct_9fa48("4127") ? {} : (stryCov_9fa48("4127"), {
      type: String
    })
  }),
  customization: stryMutAct_9fa48("4128") ? {} : (stryCov_9fa48("4128"), {
    logo: stryMutAct_9fa48("4129") ? {} : (stryCov_9fa48("4129"), {
      type: String,
      default: ""
    }),
    signature: stryMutAct_9fa48("4131") ? {} : (stryCov_9fa48("4131"), {
      type: String
    })
  }),
  agreements: stryMutAct_9fa48("4132") ? {} : (stryCov_9fa48("4132"), {
    type: Boolean
  }),
  description: stryMutAct_9fa48("4133") ? {} : (stryCov_9fa48("4133"), {
    type: String
  }),
  business_code: stryMutAct_9fa48("4134") ? {} : (stryCov_9fa48("4134"), {
    type: String
  })
}), stryMutAct_9fa48("4135") ? {} : (stryCov_9fa48("4135"), {
  timestamps: stryMutAct_9fa48("4136") ? false : (stryCov_9fa48("4136"), true)
}));

// Function to generate a random alphanumeric string of a given length
function generateRandomString(length) {
  if (stryMutAct_9fa48("4137")) {
    {}
  } else {
    stryCov_9fa48("4137");
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; stryMutAct_9fa48("4142") ? i >= length : stryMutAct_9fa48("4141") ? i <= length : stryMutAct_9fa48("4140") ? false : (stryCov_9fa48("4140", "4141", "4142"), i < length); stryMutAct_9fa48("4143") ? i-- : (stryCov_9fa48("4143"), i++)) {
      if (stryMutAct_9fa48("4144")) {
        {}
      } else {
        stryCov_9fa48("4144");
        const randomIndex = Math.floor(stryMutAct_9fa48("4145") ? Math.random() / chars.length : (stryCov_9fa48("4145"), Math.random() * chars.length));
        stryMutAct_9fa48("4146") ? result -= chars.charAt(randomIndex) : (stryCov_9fa48("4146"), result += stryMutAct_9fa48("4147") ? chars : (stryCov_9fa48("4147"), chars.charAt(randomIndex)));
      }
    }
    return result;
  }
}
institutionSchema.pre('save', async function (next) {
  if (stryMutAct_9fa48("4149")) {
    {}
  } else {
    stryCov_9fa48("4149");
    if (stryMutAct_9fa48("4152") ? false : stryMutAct_9fa48("4151") ? true : stryMutAct_9fa48("4150") ? this.business_code : (stryCov_9fa48("4150", "4151", "4152"), !this.business_code)) {
      if (stryMutAct_9fa48("4153")) {
        {}
      } else {
        stryCov_9fa48("4153");
        let uniqueCode = generateRandomString(10);
        const count = await this.constructor.countDocuments(stryMutAct_9fa48("4154") ? {} : (stryCov_9fa48("4154"), {
          business_code: uniqueCode
        }));
        if (stryMutAct_9fa48("4157") ? count !== 0 : stryMutAct_9fa48("4156") ? false : stryMutAct_9fa48("4155") ? true : (stryCov_9fa48("4155", "4156", "4157"), count === 0)) {
          if (stryMutAct_9fa48("4158")) {
            {}
          } else {
            stryCov_9fa48("4158");
            this.business_code = uniqueCode;
          }
        } else {
          if (stryMutAct_9fa48("4159")) {
            {}
          } else {
            stryCov_9fa48("4159");
            while (stryMutAct_9fa48("4161") ? false : stryMutAct_9fa48("4160") ? false : (stryCov_9fa48("4160", "4161"), true)) {
              if (stryMutAct_9fa48("4162")) {
                {}
              } else {
                stryCov_9fa48("4162");
                uniqueCode = generateRandomString(10);
                const newCount = await this.constructor.countDocuments(stryMutAct_9fa48("4163") ? {} : (stryCov_9fa48("4163"), {
                  business_code: uniqueCode
                }));
                if (stryMutAct_9fa48("4166") ? newCount !== 0 : stryMutAct_9fa48("4165") ? false : stryMutAct_9fa48("4164") ? true : (stryCov_9fa48("4164", "4165", "4166"), newCount === 0)) {
                  if (stryMutAct_9fa48("4167")) {
                    {}
                  } else {
                    stryCov_9fa48("4167");
                    this.business_code = uniqueCode;
                    break;
                  }
                }
              }
            }
          }
        }
      }
    }
    next();
  }
});
institutionSchema.plugin(aggregatePaginate);
module.exports = institution = mongoose.model('institution', institutionSchema);