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
 * Project schema
 * Represents a project and its details
 */
const ProjectSchema = new Schema(stryMutAct_9fa48("4605") ? {} : (stryCov_9fa48("4605"), {
  // IsPromotor
  usagerId: stryMutAct_9fa48("4606") ? {} : (stryCov_9fa48("4606"), {
    type: Schema.Types.ObjectId,
    ref: "Usager",
    required: stryMutAct_9fa48("4608") ? false : (stryCov_9fa48("4608"), true)
  }),
  title: stryMutAct_9fa48("4609") ? {} : (stryCov_9fa48("4609"), {
    type: String,
    required: stryMutAct_9fa48("4610") ? false : (stryCov_9fa48("4610"), true)
  }),
  activitySector: stryMutAct_9fa48("4611") ? {} : (stryCov_9fa48("4611"), {
    type: Schema.Types.ObjectId,
    ref: "ActivitySector",
    required: stryMutAct_9fa48("4613") ? false : (stryCov_9fa48("4613"), true)
  }),
  description: stryMutAct_9fa48("4614") ? {} : (stryCov_9fa48("4614"), {
    type: String,
    required: stryMutAct_9fa48("4615") ? false : (stryCov_9fa48("4615"), true)
  }),
  location: stryMutAct_9fa48("4616") ? {} : (stryCov_9fa48("4616"), {
    city: stryMutAct_9fa48("4617") ? {} : (stryCov_9fa48("4617"), {
      type: stryMutAct_9fa48("4618") ? [] : (stryCov_9fa48("4618"), [String]),
      required: stryMutAct_9fa48("4619") ? false : (stryCov_9fa48("4619"), true)
    }),
    department: stryMutAct_9fa48("4620") ? {} : (stryCov_9fa48("4620"), {
      type: stryMutAct_9fa48("4621") ? [] : (stryCov_9fa48("4621"), [String]),
      required: stryMutAct_9fa48("4622") ? false : (stryCov_9fa48("4622"), true)
    }),
    region: stryMutAct_9fa48("4623") ? {} : (stryCov_9fa48("4623"), {
      type: stryMutAct_9fa48("4624") ? [] : (stryCov_9fa48("4624"), [String]),
      required: stryMutAct_9fa48("4625") ? false : (stryCov_9fa48("4625"), true)
    }),
    country: stryMutAct_9fa48("4626") ? {} : (stryCov_9fa48("4626"), {
      type: stryMutAct_9fa48("4627") ? [] : (stryCov_9fa48("4627"), [String]),
      required: stryMutAct_9fa48("4628") ? false : (stryCov_9fa48("4628"), true)
    }),
    installationSites: stryMutAct_9fa48("4629") ? {} : (stryCov_9fa48("4629"), {
      type: stryMutAct_9fa48("4630") ? [] : (stryCov_9fa48("4630"), [String]),
      required: stryMutAct_9fa48("4631") ? false : (stryCov_9fa48("4631"), true)
    })
  }),
  marketAvailability: stryMutAct_9fa48("4632") ? {} : (stryCov_9fa48("4632"), {
    local: stryMutAct_9fa48("4633") ? {} : (stryCov_9fa48("4633"), {
      type: Boolean,
      default: stryMutAct_9fa48("4634") ? true : (stryCov_9fa48("4634"), false)
    }),
    departmental: stryMutAct_9fa48("4635") ? {} : (stryCov_9fa48("4635"), {
      type: Boolean,
      default: stryMutAct_9fa48("4636") ? true : (stryCov_9fa48("4636"), false)
    }),
    regional: stryMutAct_9fa48("4637") ? {} : (stryCov_9fa48("4637"), {
      type: Boolean,
      default: stryMutAct_9fa48("4638") ? true : (stryCov_9fa48("4638"), false)
    }),
    national: stryMutAct_9fa48("4639") ? {} : (stryCov_9fa48("4639"), {
      type: Boolean,
      default: stryMutAct_9fa48("4640") ? true : (stryCov_9fa48("4640"), false)
    }),
    international: stryMutAct_9fa48("4641") ? {} : (stryCov_9fa48("4641"), {
      type: Boolean,
      default: stryMutAct_9fa48("4642") ? true : (stryCov_9fa48("4642"), false)
    })
  }),
  hasBusinessPlan: stryMutAct_9fa48("4643") ? {} : (stryCov_9fa48("4643"), {
    type: Boolean,
    default: stryMutAct_9fa48("4644") ? true : (stryCov_9fa48("4644"), false)
  }),
  financingNeeds: stryMutAct_9fa48("4645") ? {} : (stryCov_9fa48("4645"), {
    type: Number,
    required: stryMutAct_9fa48("4646") ? false : (stryCov_9fa48("4646"), true)
  }),
  createdAt: stryMutAct_9fa48("4647") ? {} : (stryCov_9fa48("4647"), {
    type: Date,
    default: Date.now
  }),
  updatedAt: stryMutAct_9fa48("4648") ? {} : (stryCov_9fa48("4648"), {
    type: Date,
    default: Date.now
  })
}), stryMutAct_9fa48("4649") ? {} : (stryCov_9fa48("4649"), {
  timestamps: stryMutAct_9fa48("4650") ? false : (stryCov_9fa48("4650"), true)
}));

// Create an index for activity sector to improve query performance
ProjectSchema.index(stryMutAct_9fa48("4651") ? {} : (stryCov_9fa48("4651"), {
  activitySector: 1
}));
module.exports = mongoose.model("Project", ProjectSchema);