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
 * Index schema for storing exam scores
 */
const IndexSchema = stryMutAct_9fa48("4540") ? {} : (stryCov_9fa48("4540"), {
  examId: stryMutAct_9fa48("4541") ? {} : (stryCov_9fa48("4541"), {
    type: Schema.Types.ObjectId,
    ref: "Exam"
  }),
  score: stryMutAct_9fa48("4543") ? {} : (stryCov_9fa48("4543"), {
    type: Number
  })
});

/**
 * Step Status schema
 * Represents the status of a step within a phase
 */
const StepStatusSchema = new Schema(stryMutAct_9fa48("4544") ? {} : (stryCov_9fa48("4544"), {
  stepId: stryMutAct_9fa48("4545") ? {} : (stryCov_9fa48("4545"), {
    type: Schema.Types.ObjectId,
    ref: "Step",
    required: stryMutAct_9fa48("4547") ? false : (stryCov_9fa48("4547"), true)
  }),
  status: stryMutAct_9fa48("4548") ? {} : (stryCov_9fa48("4548"), {
    type: String,
    enum: stryMutAct_9fa48("4549") ? [] : (stryCov_9fa48("4549"), ["in_progress", "completed", "failed"]),
    default: "in_progress"
  })
}), stryMutAct_9fa48("4554") ? {} : (stryCov_9fa48("4554"), {
  _id: stryMutAct_9fa48("4555") ? true : (stryCov_9fa48("4555"), false)
}));

/**
 * Phase Status schema
 * Represents the status of a phase with its steps
 */
const PhaseStatusSchema = new Schema(stryMutAct_9fa48("4556") ? {} : (stryCov_9fa48("4556"), {
  phaseId: stryMutAct_9fa48("4557") ? {} : (stryCov_9fa48("4557"), {
    type: Schema.Types.ObjectId,
    ref: "Phase",
    required: stryMutAct_9fa48("4559") ? false : (stryCov_9fa48("4559"), true)
  }),
  status: stryMutAct_9fa48("4560") ? {} : (stryCov_9fa48("4560"), {
    type: String,
    enum: stryMutAct_9fa48("4561") ? [] : (stryCov_9fa48("4561"), ["in_progress", "completed", "failed"]),
    default: "in_progress"
  }),
  steps: stryMutAct_9fa48("4566") ? {} : (stryCov_9fa48("4566"), {
    type: stryMutAct_9fa48("4567") ? [] : (stryCov_9fa48("4567"), [StepStatusSchema]),
    default: stryMutAct_9fa48("4568") ? ["Stryker was here"] : (stryCov_9fa48("4568"), [])
  })
}), stryMutAct_9fa48("4569") ? {} : (stryCov_9fa48("4569"), {
  _id: stryMutAct_9fa48("4570") ? true : (stryCov_9fa48("4570"), false)
}));

/**
 * Program Project schema
 * Represents the relationship between a program and a project
 * Includes tracking of different confidence indexes and phases/steps status
 */
const ProgramProjectSchema = new Schema(stryMutAct_9fa48("4571") ? {} : (stryCov_9fa48("4571"), {
  programId: stryMutAct_9fa48("4572") ? {} : (stryCov_9fa48("4572"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("4574") ? false : (stryCov_9fa48("4574"), true)
  }),
  projectId: stryMutAct_9fa48("4575") ? {} : (stryCov_9fa48("4575"), {
    type: Schema.Types.ObjectId,
    ref: "Project",
    required: stryMutAct_9fa48("4577") ? false : (stryCov_9fa48("4577"), true)
  }),
  initialIndex: stryMutAct_9fa48("4578") ? {} : (stryCov_9fa48("4578"), {
    type: IndexSchema,
    default: null
  }),
  auditedIndex: stryMutAct_9fa48("4579") ? {} : (stryCov_9fa48("4579"), {
    type: IndexSchema,
    default: null
  }),
  lastIndex: stryMutAct_9fa48("4580") ? {} : (stryCov_9fa48("4580"), {
    type: IndexSchema,
    default: null
  }),
  phases_status: stryMutAct_9fa48("4581") ? {} : (stryCov_9fa48("4581"), {
    type: stryMutAct_9fa48("4582") ? [] : (stryCov_9fa48("4582"), [PhaseStatusSchema]),
    default: stryMutAct_9fa48("4583") ? ["Stryker was here"] : (stryCov_9fa48("4583"), [])
  }),
  audits: stryMutAct_9fa48("4584") ? {} : (stryCov_9fa48("4584"), {
    type: stryMutAct_9fa48("4585") ? [] : (stryCov_9fa48("4585"), [stryMutAct_9fa48("4586") ? {} : (stryCov_9fa48("4586"), {
      examId: stryMutAct_9fa48("4587") ? {} : (stryCov_9fa48("4587"), {
        type: Schema.Types.ObjectId,
        ref: "Exam",
        required: stryMutAct_9fa48("4589") ? false : (stryCov_9fa48("4589"), true)
      }),
      score: stryMutAct_9fa48("4590") ? {} : (stryCov_9fa48("4590"), {
        type: Number,
        required: stryMutAct_9fa48("4591") ? false : (stryCov_9fa48("4591"), true)
      }),
      createdAt: stryMutAct_9fa48("4592") ? {} : (stryCov_9fa48("4592"), {
        type: Date,
        default: Date.now
      })
    })]),
    default: stryMutAct_9fa48("4593") ? ["Stryker was here"] : (stryCov_9fa48("4593"), [])
  }),
  createdAt: stryMutAct_9fa48("4594") ? {} : (stryCov_9fa48("4594"), {
    type: Date,
    default: Date.now
  }),
  updatedAt: stryMutAct_9fa48("4595") ? {} : (stryCov_9fa48("4595"), {
    type: Date,
    default: Date.now
  })
}), stryMutAct_9fa48("4596") ? {} : (stryCov_9fa48("4596"), {
  timestamps: stryMutAct_9fa48("4597") ? false : (stryCov_9fa48("4597"), true)
}));

// Create compound index to ensure uniqueness of programId + projectId
ProgramProjectSchema.index(stryMutAct_9fa48("4598") ? {} : (stryCov_9fa48("4598"), {
  programId: 1,
  projectId: 1
}), stryMutAct_9fa48("4599") ? {} : (stryCov_9fa48("4599"), {
  unique: stryMutAct_9fa48("4600") ? false : (stryCov_9fa48("4600"), true)
}));

// Create indexes to improve query performance
ProgramProjectSchema.index(stryMutAct_9fa48("4601") ? {} : (stryCov_9fa48("4601"), {
  "phases_status.phaseId": 1
}));
ProgramProjectSchema.index(stryMutAct_9fa48("4602") ? {} : (stryCov_9fa48("4602"), {
  "phases_status.steps.stepId": 1
}));

// Add index for performance optimization
ProgramProjectSchema.index(stryMutAct_9fa48("4603") ? {} : (stryCov_9fa48("4603"), {
  programId: 1
}));
module.exports = mongoose.model("ProgramProject", ProgramProjectSchema);