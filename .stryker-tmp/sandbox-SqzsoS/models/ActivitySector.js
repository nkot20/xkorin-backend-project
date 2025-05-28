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
 * Schema for translated titles
 */
const TranslatedTitleSchema = new Schema(stryMutAct_9fa48("3700") ? {} : (stryCov_9fa48("3700"), {
  fr: stryMutAct_9fa48("3701") ? {} : (stryCov_9fa48("3701"), {
    type: String,
    required: stryMutAct_9fa48("3702") ? false : (stryCov_9fa48("3702"), true)
  }),
  en: stryMutAct_9fa48("3703") ? {} : (stryCov_9fa48("3703"), {
    type: String,
    required: stryMutAct_9fa48("3704") ? false : (stryCov_9fa48("3704"), true)
  })
}), stryMutAct_9fa48("3705") ? {} : (stryCov_9fa48("3705"), {
  _id: stryMutAct_9fa48("3706") ? true : (stryCov_9fa48("3706"), false)
}));

/**
 * Schema for translated activities
 */
const TranslatedActivitySchema = new Schema(stryMutAct_9fa48("3707") ? {} : (stryCov_9fa48("3707"), {
  fr: stryMutAct_9fa48("3708") ? {} : (stryCov_9fa48("3708"), {
    type: String,
    required: stryMutAct_9fa48("3709") ? false : (stryCov_9fa48("3709"), true)
  }),
  en: stryMutAct_9fa48("3710") ? {} : (stryCov_9fa48("3710"), {
    type: String,
    required: stryMutAct_9fa48("3711") ? false : (stryCov_9fa48("3711"), true)
  })
}), stryMutAct_9fa48("3712") ? {} : (stryCov_9fa48("3712"), {
  _id: stryMutAct_9fa48("3713") ? true : (stryCov_9fa48("3713"), false)
}));

/**
 * Schema for activities with NAF code
 */
const ActivitySchema = new Schema(stryMutAct_9fa48("3714") ? {} : (stryCov_9fa48("3714"), {
  NAF: stryMutAct_9fa48("3715") ? {} : (stryCov_9fa48("3715"), {
    type: String,
    required: stryMutAct_9fa48("3716") ? false : (stryCov_9fa48("3716"), true),
    unique: stryMutAct_9fa48("3717") ? false : (stryCov_9fa48("3717"), true)
  }),
  activity: stryMutAct_9fa48("3718") ? {} : (stryCov_9fa48("3718"), {
    type: TranslatedActivitySchema,
    required: stryMutAct_9fa48("3719") ? false : (stryCov_9fa48("3719"), true)
  })
}), stryMutAct_9fa48("3720") ? {} : (stryCov_9fa48("3720"), {
  _id: stryMutAct_9fa48("3721") ? true : (stryCov_9fa48("3721"), false)
}));

/**
 * Activity Sector Content schema
 */
const ActivitySectorContentSchema = new Schema(stryMutAct_9fa48("3722") ? {} : (stryCov_9fa48("3722"), {
  Title: stryMutAct_9fa48("3723") ? {} : (stryCov_9fa48("3723"), {
    type: TranslatedTitleSchema,
    required: stryMutAct_9fa48("3724") ? false : (stryCov_9fa48("3724"), true)
  }),
  ACTIVITY: stryMutAct_9fa48("3725") ? {} : (stryCov_9fa48("3725"), {
    type: stryMutAct_9fa48("3726") ? [] : (stryCov_9fa48("3726"), [ActivitySchema]),
    required: stryMutAct_9fa48("3727") ? false : (stryCov_9fa48("3727"), true),
    default: stryMutAct_9fa48("3728") ? ["Stryker was here"] : (stryCov_9fa48("3728"), [])
  })
}), stryMutAct_9fa48("3729") ? {} : (stryCov_9fa48("3729"), {
  _id: stryMutAct_9fa48("3730") ? true : (stryCov_9fa48("3730"), false)
}));

/**
 * Activity Sector schema
 * Represents a business activity sector with its activities and translations
 */
const ActivitySectorSchema = new Schema(stryMutAct_9fa48("3731") ? {} : (stryCov_9fa48("3731"), {
  ACTIVITY_SECTOR: stryMutAct_9fa48("3732") ? {} : (stryCov_9fa48("3732"), {
    type: ActivitySectorContentSchema,
    required: stryMutAct_9fa48("3733") ? false : (stryCov_9fa48("3733"), true)
  })
}), stryMutAct_9fa48("3734") ? {} : (stryCov_9fa48("3734"), {
  timestamps: stryMutAct_9fa48("3735") ? false : (stryCov_9fa48("3735"), true)
}));

// Create index on NAF codes to ensure uniqueness across all sectors
ActivitySectorSchema.index(stryMutAct_9fa48("3736") ? {} : (stryCov_9fa48("3736"), {
  "ACTIVITY_SECTOR.ACTIVITY.NAF": 1
}));

// Create indexes for text search on titles and activities in both languages
ActivitySectorSchema.index(stryMutAct_9fa48("3737") ? {} : (stryCov_9fa48("3737"), {
  "ACTIVITY_SECTOR.Title.fr": "text",
  "ACTIVITY_SECTOR.Title.en": "text",
  "ACTIVITY_SECTOR.ACTIVITY.activity.fr": "text",
  "ACTIVITY_SECTOR.ACTIVITY.activity.en": "text"
}));
module.exports = mongoose.model("ActivitySector", ActivitySectorSchema);