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
const logger = require('../logger');
const config = require('dotenv').config();
const UserSchema = new mongoose.Schema(stryMutAct_9fa48("4890") ? {} : (stryCov_9fa48("4890"), {
  name: stryMutAct_9fa48("4891") ? {} : (stryCov_9fa48("4891"), {
    type: String
    // required: true,
  }),
  email: stryMutAct_9fa48("4892") ? {} : (stryCov_9fa48("4892"), {
    type: String,
    required: stryMutAct_9fa48("4893") ? true : (stryCov_9fa48("4893"), false),
    unique: stryMutAct_9fa48("4894") ? false : (stryCov_9fa48("4894"), true) // Ensure emails are unique
  }),
  password: stryMutAct_9fa48("4895") ? {} : (stryCov_9fa48("4895"), {
    type: String,
    required: stryMutAct_9fa48("4896") ? true : (stryCov_9fa48("4896"), false)
  }),
  resetToken: stryMutAct_9fa48("4897") ? {} : (stryCov_9fa48("4897"), {
    type: String
  }),
  resetTokenExpiration: stryMutAct_9fa48("4898") ? {} : (stryCov_9fa48("4898"), {
    type: Date
  }),
  status: stryMutAct_9fa48("4899") ? {} : (stryCov_9fa48("4899"), {
    type: String,
    enum: stryMutAct_9fa48("4900") ? [] : (stryCov_9fa48("4900"), ['Active', 'Inactive']),
    default: 'Active',
    required: stryMutAct_9fa48("4904") ? false : (stryCov_9fa48("4904"), true)
  }),
  otp: stryMutAct_9fa48("4905") ? {} : (stryCov_9fa48("4905"), {
    type: String,
    default: 0
  }),
  gender: stryMutAct_9fa48("4906") ? {} : (stryCov_9fa48("4906"), {
    type: String
  }),
  mobile_no: stryMutAct_9fa48("4907") ? {} : (stryCov_9fa48("4907"), {
    type: String,
    required: stryMutAct_9fa48("4908") ? true : (stryCov_9fa48("4908"), false)
  }),
  country_code: stryMutAct_9fa48("4909") ? {} : (stryCov_9fa48("4909"), {
    type: String,
    required: stryMutAct_9fa48("4910") ? true : (stryCov_9fa48("4910"), false)
  }),
  avatar: stryMutAct_9fa48("4911") ? {} : (stryCov_9fa48("4911"), {
    type: String,
    default: ''
  }),
  user_address: stryMutAct_9fa48("4913") ? {} : (stryCov_9fa48("4913"), {
    type: String
  }),
  role: stryMutAct_9fa48("4914") ? {} : (stryCov_9fa48("4914"), {
    type: stryMutAct_9fa48("4915") ? [] : (stryCov_9fa48("4915"), [Number]),
    required: stryMutAct_9fa48("4916") ? false : (stryCov_9fa48("4916"), true),
    default: stryMutAct_9fa48("4917") ? [] : (stryCov_9fa48("4917"), [Roles.USER]) // Assign a default role
  }),
  isValided: stryMutAct_9fa48("4918") ? {} : (stryCov_9fa48("4918"), {
    type: Boolean,
    default: stryMutAct_9fa48("4919") ? true : (stryCov_9fa48("4919"), false)
  }),
  alreadyLogin: stryMutAct_9fa48("4920") ? {} : (stryCov_9fa48("4920"), {
    type: Boolean,
    default: stryMutAct_9fa48("4921") ? true : (stryCov_9fa48("4921"), false)
  }),
  validationToken: stryMutAct_9fa48("4922") ? {} : (stryCov_9fa48("4922"), {
    type: String
  }),
  validationExpirationToken: stryMutAct_9fa48("4923") ? {} : (stryCov_9fa48("4923"), {
    type: Date
  }),
  keycloakId: stryMutAct_9fa48("4924") ? {} : (stryCov_9fa48("4924"), {
    // Nouveau champ pour l'intégration avec Keycloak
    type: String,
    required: stryMutAct_9fa48("4925") ? true : (stryCov_9fa48("4925"), false),
    unique: stryMutAct_9fa48("4926") ? false : (stryCov_9fa48("4926"), true)
  }),
  resetPasswordToken: stryMutAct_9fa48("4927") ? {} : (stryCov_9fa48("4927"), {
    type: String
  }),
  resetPasswordExpires: stryMutAct_9fa48("4928") ? {} : (stryCov_9fa48("4928"), {
    type: Date
  })
}), stryMutAct_9fa48("4929") ? {} : (stryCov_9fa48("4929"), {
  timestamps: stryMutAct_9fa48("4930") ? false : (stryCov_9fa48("4930"), true)
}));

// Fix the pre-save hook to correctly handle errors
UserSchema.pre('save', async function (next) {
  if (stryMutAct_9fa48("4932")) {
    {}
  } else {
    stryCov_9fa48("4932");
    const user = this;
    if (stryMutAct_9fa48("4935") ? false : stryMutAct_9fa48("4934") ? true : stryMutAct_9fa48("4933") ? user.isModified('password') : (stryCov_9fa48("4933", "4934", "4935"), !user.isModified('password'))) return next();
    try {
      if (stryMutAct_9fa48("4937")) {
        {}
      } else {
        stryCov_9fa48("4937");
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
        next();
      }
    } catch (err) {
      if (stryMutAct_9fa48("4938")) {
        {}
      } else {
        stryCov_9fa48("4938");
        next(err);
      }
    }
  }
});

// Ensure password is excluded from JSON responses
UserSchema.set('toJSON', stryMutAct_9fa48("4940") ? {} : (stryCov_9fa48("4940"), {
  virtuals: stryMutAct_9fa48("4941") ? false : (stryCov_9fa48("4941"), true),
  versionKey: stryMutAct_9fa48("4942") ? true : (stryCov_9fa48("4942"), false),
  transform(doc, ret) {
    if (stryMutAct_9fa48("4943")) {
      {}
    } else {
      stryCov_9fa48("4943");
      delete ret.password;
    }
  }
}));

// Compare password method - returns a Promise
UserSchema.methods.comparePassword = async function (candidatePassword) {
  if (stryMutAct_9fa48("4944")) {
    {}
  } else {
    stryCov_9fa48("4944");
    if (stryMutAct_9fa48("4946") ? false : stryMutAct_9fa48("4945") ? true : (stryCov_9fa48("4945", "4946"), this.salt)) {
      if (stryMutAct_9fa48("4947")) {
        {}
      } else {
        stryCov_9fa48("4947");
        const scrypt = new FirebaseScrypt(stryMutAct_9fa48("4948") ? {} : (stryCov_9fa48("4948"), {
          memCost: 14,
          rounds: 8,
          saltSeparator: 'Bw==',
          signerKey: process.env.SIGNER_KEY
        }));
        try {
          if (stryMutAct_9fa48("4950")) {
            {}
          } else {
            stryCov_9fa48("4950");
            const isValid = await scrypt.verify(candidatePassword, this.salt, this.password);
            return isValid;
          }
        } catch (err) {
          if (stryMutAct_9fa48("4951")) {
            {}
          } else {
            stryCov_9fa48("4951");
            logger.error('Error in SCRYPT verification:', err);
            throw err;
          }
        }
      }
    } else {
      if (stryMutAct_9fa48("4953")) {
        {}
      } else {
        stryCov_9fa48("4953");
        // Bcrypt comparison for users without Scrypt
        try {
          if (stryMutAct_9fa48("4954")) {
            {}
          } else {
            stryCov_9fa48("4954");
            const isMatch = await bcrypt.compare(candidatePassword, this.password);
            return isMatch;
          }
        } catch (err) {
          if (stryMutAct_9fa48("4955")) {
            {}
          } else {
            stryCov_9fa48("4955");
            logger.error('Error in bcrypt comparison:', err);
            throw err;
          }
        }
      }
    }
  }
};
UserSchema.plugin(aggregatePaginate);
const UserModel = mongoose.model('users', UserSchema);
module.exports = UserModel;