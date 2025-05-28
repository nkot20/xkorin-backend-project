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
 * Schema for material items
 */
const MaterialItemSchema = new Schema(stryMutAct_9fa48("4714") ? {} : (stryCov_9fa48("4714"), {
  name: stryMutAct_9fa48("4715") ? {} : (stryCov_9fa48("4715"), {
    type: String,
    required: stryMutAct_9fa48("4716") ? false : (stryCov_9fa48("4716"), true),
    trim: stryMutAct_9fa48("4717") ? false : (stryCov_9fa48("4717"), true)
  }),
  quantity: stryMutAct_9fa48("4718") ? {} : (stryCov_9fa48("4718"), {
    type: Number,
    required: stryMutAct_9fa48("4719") ? false : (stryCov_9fa48("4719"), true),
    min: 1
  }),
  priceRangeId: stryMutAct_9fa48("4720") ? {} : (stryCov_9fa48("4720"), {
    type: Schema.Types.ObjectId,
    ref: "NeedRange",
    required: stryMutAct_9fa48("4722") ? false : (stryCov_9fa48("4722"), true)
  })
}), stryMutAct_9fa48("4723") ? {} : (stryCov_9fa48("4723"), {
  _id: stryMutAct_9fa48("4724") ? false : (stryCov_9fa48("4724"), true)
}));

/**
 * Schema for financial items
 */
const FinancialItemSchema = new Schema(stryMutAct_9fa48("4725") ? {} : (stryCov_9fa48("4725"), {
  description: stryMutAct_9fa48("4726") ? {} : (stryCov_9fa48("4726"), {
    type: String,
    required: stryMutAct_9fa48("4727") ? false : (stryCov_9fa48("4727"), true),
    trim: stryMutAct_9fa48("4728") ? false : (stryCov_9fa48("4728"), true)
  }),
  price: stryMutAct_9fa48("4729") ? {} : (stryCov_9fa48("4729"), {
    type: Number,
    required: stryMutAct_9fa48("4730") ? false : (stryCov_9fa48("4730"), true),
    min: 0
  })
}), stryMutAct_9fa48("4731") ? {} : (stryCov_9fa48("4731"), {
  _id: stryMutAct_9fa48("4732") ? false : (stryCov_9fa48("4732"), true)
}));

/**
 * Schema for financial needs (keeping the original structure for compatibility)
 */
const FinancialNeedsSchema = new Schema(stryMutAct_9fa48("4733") ? {} : (stryCov_9fa48("4733"), {
  description: stryMutAct_9fa48("4734") ? {} : (stryCov_9fa48("4734"), {
    type: String,
    trim: stryMutAct_9fa48("4735") ? false : (stryCov_9fa48("4735"), true)
  }),
  estimated: stryMutAct_9fa48("4736") ? {} : (stryCov_9fa48("4736"), {
    type: Number,
    default: 0
  }),
  audited: stryMutAct_9fa48("4737") ? {} : (stryCov_9fa48("4737"), {
    type: Number,
    default: 0
  }),
  allowed: stryMutAct_9fa48("4738") ? {} : (stryCov_9fa48("4738"), {
    type: Number,
    default: 0
  })
}), stryMutAct_9fa48("4739") ? {} : (stryCov_9fa48("4739"), {
  _id: stryMutAct_9fa48("4740") ? true : (stryCov_9fa48("4740"), false)
}));

/**
 * Schema for each resource variable
 */
const ResourceVariableSchema = new Schema(stryMutAct_9fa48("4741") ? {} : (stryCov_9fa48("4741"), {
  variableId: stryMutAct_9fa48("4742") ? {} : (stryCov_9fa48("4742"), {
    type: Schema.Types.ObjectId,
    ref: "variables",
    required: stryMutAct_9fa48("4744") ? false : (stryCov_9fa48("4744"), true)
  }),
  imprintId: stryMutAct_9fa48("4745") ? {} : (stryCov_9fa48("4745"), {
    type: Schema.Types.ObjectId,
    ref: "imprints"
  }),
  description: stryMutAct_9fa48("4747") ? {} : (stryCov_9fa48("4747"), {
    type: String,
    trim: stryMutAct_9fa48("4748") ? false : (stryCov_9fa48("4748"), true)
  }),
  resourceType: stryMutAct_9fa48("4749") ? {} : (stryCov_9fa48("4749"), {
    type: String,
    enum: stryMutAct_9fa48("4750") ? [] : (stryCov_9fa48("4750"), ["material", "financial", "both"]),
    required: stryMutAct_9fa48("4754") ? false : (stryCov_9fa48("4754"), true)
  }),
  materialItems: stryMutAct_9fa48("4755") ? {} : (stryCov_9fa48("4755"), {
    type: stryMutAct_9fa48("4756") ? [] : (stryCov_9fa48("4756"), [MaterialItemSchema]),
    default: stryMutAct_9fa48("4757") ? ["Stryker was here"] : (stryCov_9fa48("4757"), [])
  }),
  financialItems: stryMutAct_9fa48("4758") ? {} : (stryCov_9fa48("4758"), {
    type: stryMutAct_9fa48("4759") ? [] : (stryCov_9fa48("4759"), [FinancialItemSchema]),
    default: stryMutAct_9fa48("4760") ? ["Stryker was here"] : (stryCov_9fa48("4760"), [])
  }),
  // Keeping the original financial_needs for backward compatibility
  financial_needs: stryMutAct_9fa48("4761") ? {} : (stryCov_9fa48("4761"), {
    type: FinancialNeedsSchema,
    default: {}
  })
}), stryMutAct_9fa48("4762") ? {} : (stryCov_9fa48("4762"), {
  _id: stryMutAct_9fa48("4763") ? false : (stryCov_9fa48("4763"), true)
}));

/**
 * Resources Schema
 * @description Schema to store resource needs related to a programProject
 */
const ResourcesSchema = new Schema(stryMutAct_9fa48("4764") ? {} : (stryCov_9fa48("4764"), {
  programProjectId: stryMutAct_9fa48("4765") ? {} : (stryCov_9fa48("4765"), {
    type: Schema.Types.ObjectId,
    ref: "ProgramProject",
    required: stryMutAct_9fa48("4767") ? false : (stryCov_9fa48("4767"), true)
  }),
  variables: stryMutAct_9fa48("4768") ? {} : (stryCov_9fa48("4768"), {
    type: stryMutAct_9fa48("4769") ? [] : (stryCov_9fa48("4769"), [ResourceVariableSchema]),
    default: stryMutAct_9fa48("4770") ? ["Stryker was here"] : (stryCov_9fa48("4770"), [])
  })
}), stryMutAct_9fa48("4771") ? {} : (stryCov_9fa48("4771"), {
  timestamps: stryMutAct_9fa48("4772") ? false : (stryCov_9fa48("4772"), true)
}));

// Create an index on programProjectId to improve query performance
ResourcesSchema.index(stryMutAct_9fa48("4773") ? {} : (stryCov_9fa48("4773"), {
  programProjectId: 1
}));

// Create a compound index to accelerate searches by variableId
ResourcesSchema.index(stryMutAct_9fa48("4774") ? {} : (stryCov_9fa48("4774"), {
  "variables.variableId": 1,
  programProjectId: 1
}));

// Add index for resource type
ResourcesSchema.index(stryMutAct_9fa48("4775") ? {} : (stryCov_9fa48("4775"), {
  "variables.resourceType": 1
}));
const Resources = mongoose.model("Resources", ResourcesSchema);
module.exports = Resources;