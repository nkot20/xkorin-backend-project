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
 * Phase Program Step schema
 * Represents a step within a phase program with start and end dates
 */
const PhaseProgramStepSchema = new Schema(stryMutAct_9fa48("4385") ? {} : (stryCov_9fa48("4385"), {
  stepId: stryMutAct_9fa48("4386") ? {} : (stryCov_9fa48("4386"), {
    type: Schema.Types.ObjectId,
    ref: "Step",
    required: stryMutAct_9fa48("4388") ? false : (stryCov_9fa48("4388"), true)
  }),
  startDate: stryMutAct_9fa48("4389") ? {} : (stryCov_9fa48("4389"), {
    type: Date,
    required: stryMutAct_9fa48("4390") ? false : (stryCov_9fa48("4390"), true)
  }),
  endDate: stryMutAct_9fa48("4391") ? {} : (stryCov_9fa48("4391"), {
    type: Date,
    required: stryMutAct_9fa48("4392") ? false : (stryCov_9fa48("4392"), true)
  }),
  status: stryMutAct_9fa48("4393") ? {} : (stryCov_9fa48("4393"), {
    type: String,
    enum: stryMutAct_9fa48("4394") ? [] : (stryCov_9fa48("4394"), ["No Start", "In Progress", "Completed", "Locked"]),
    default: "Locked"
  }),
  description: stryMutAct_9fa48("4400") ? {} : (stryCov_9fa48("4400"), {
    type: String,
    default: ""
  })
}), stryMutAct_9fa48("4402") ? {} : (stryCov_9fa48("4402"), {
  _id: stryMutAct_9fa48("4403") ? true : (stryCov_9fa48("4403"), false)
}));

/**
 * Phase Program schema
 * Represents the association between a phase and a program, with timing details
 */
const PhaseProgramSchema = new Schema(stryMutAct_9fa48("4404") ? {} : (stryCov_9fa48("4404"), {
  phaseId: stryMutAct_9fa48("4405") ? {} : (stryCov_9fa48("4405"), {
    type: Schema.Types.ObjectId,
    ref: "Phase",
    required: stryMutAct_9fa48("4407") ? false : (stryCov_9fa48("4407"), true)
  }),
  programId: stryMutAct_9fa48("4408") ? {} : (stryCov_9fa48("4408"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("4410") ? false : (stryCov_9fa48("4410"), true)
  }),
  startDate: stryMutAct_9fa48("4411") ? {} : (stryCov_9fa48("4411"), {
    type: Date,
    required: stryMutAct_9fa48("4412") ? false : (stryCov_9fa48("4412"), true)
  }),
  endDate: stryMutAct_9fa48("4413") ? {} : (stryCov_9fa48("4413"), {
    type: Date,
    required: stryMutAct_9fa48("4414") ? false : (stryCov_9fa48("4414"), true)
  }),
  steps: stryMutAct_9fa48("4415") ? {} : (stryCov_9fa48("4415"), {
    type: stryMutAct_9fa48("4416") ? [] : (stryCov_9fa48("4416"), [PhaseProgramStepSchema]),
    default: stryMutAct_9fa48("4417") ? ["Stryker was here"] : (stryCov_9fa48("4417"), [])
  }),
  status: stryMutAct_9fa48("4418") ? {} : (stryCov_9fa48("4418"), {
    type: String,
    enum: stryMutAct_9fa48("4419") ? [] : (stryCov_9fa48("4419"), ["Current Phase", "Locked", "Completed"]),
    default: "Locked"
  }),
  order: stryMutAct_9fa48("4424") ? {} : (stryCov_9fa48("4424"), {
    type: Number,
    default: 0
  })
}), stryMutAct_9fa48("4425") ? {} : (stryCov_9fa48("4425"), {
  timestamps: stryMutAct_9fa48("4426") ? false : (stryCov_9fa48("4426"), true)
}));

// Créer des index pour améliorer les performances des requêtes
PhaseProgramSchema.index(stryMutAct_9fa48("4427") ? {} : (stryCov_9fa48("4427"), {
  phaseId: 1,
  programId: 1
}), stryMutAct_9fa48("4428") ? {} : (stryCov_9fa48("4428"), {
  unique: stryMutAct_9fa48("4429") ? false : (stryCov_9fa48("4429"), true)
}));
PhaseProgramSchema.index(stryMutAct_9fa48("4430") ? {} : (stryCov_9fa48("4430"), {
  programId: 1
}));
module.exports = mongoose.model("PhaseProgram", PhaseProgramSchema);