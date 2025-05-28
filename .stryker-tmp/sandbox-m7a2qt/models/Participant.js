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
const {
  v4: uuidv4
} = require("uuid");
const {
  Schema
} = mongoose;
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const {
  ParticipantStatus
} = require("../utils/enum");

/**
 * Participant Schema
 * @description Schema for participants invited to a program
 */
const participantSchema = new Schema(stryMutAct_9fa48("4280") ? {} : (stryCov_9fa48("4280"), {
  email: stryMutAct_9fa48("4281") ? {} : (stryCov_9fa48("4281"), {
    type: String,
    required: stryMutAct_9fa48("4282") ? false : (stryCov_9fa48("4282"), true),
    lowercase: stryMutAct_9fa48("4283") ? false : (stryCov_9fa48("4283"), true),
    trim: stryMutAct_9fa48("4284") ? false : (stryCov_9fa48("4284"), true)
  }),
  tel: stryMutAct_9fa48("4285") ? {} : (stryCov_9fa48("4285"), {
    type: String,
    trim: stryMutAct_9fa48("4286") ? false : (stryCov_9fa48("4286"), true)
  }),
  code: stryMutAct_9fa48("4287") ? {} : (stryCov_9fa48("4287"), {
    type: String,
    default: stryMutAct_9fa48("4288") ? () => undefined : (stryCov_9fa48("4288"), () => stryMutAct_9fa48("4290") ? uuidv4().toUpperCase() : stryMutAct_9fa48("4289") ? uuidv4().substring(0, 8).toLowerCase() : (stryCov_9fa48("4289", "4290"), uuidv4().substring(0, 8).toUpperCase())),
    unique: stryMutAct_9fa48("4291") ? false : (stryCov_9fa48("4291"), true)
  }),
  programId: stryMutAct_9fa48("4292") ? {} : (stryCov_9fa48("4292"), {
    type: Schema.Types.ObjectId,
    ref: "Program",
    required: stryMutAct_9fa48("4294") ? false : (stryCov_9fa48("4294"), true)
  }),
  promoterName: stryMutAct_9fa48("4295") ? {} : (stryCov_9fa48("4295"), {
    type: String,
    trim: stryMutAct_9fa48("4296") ? false : (stryCov_9fa48("4296"), true)
  }),
  companyName: stryMutAct_9fa48("4297") ? {} : (stryCov_9fa48("4297"), {
    type: String,
    trim: stryMutAct_9fa48("4298") ? false : (stryCov_9fa48("4298"), true)
  }),
  status: stryMutAct_9fa48("4299") ? {} : (stryCov_9fa48("4299"), {
    type: String,
    enum: Object.values(ParticipantStatus),
    default: ParticipantStatus.PENDING
  }),
  invitationSentAt: stryMutAct_9fa48("4300") ? {} : (stryCov_9fa48("4300"), {
    type: Date,
    default: null
  }),
  registeredAt: stryMutAct_9fa48("4301") ? {} : (stryCov_9fa48("4301"), {
    type: Date,
    default: null
  }),
  completedAt: stryMutAct_9fa48("4302") ? {} : (stryCov_9fa48("4302"), {
    type: Date,
    default: null
  }),
  formData: stryMutAct_9fa48("4303") ? {} : (stryCov_9fa48("4303"), {
    type: Schema.Types.Mixed,
    default: {}
  })
}), stryMutAct_9fa48("4304") ? {} : (stryCov_9fa48("4304"), {
  timestamps: stryMutAct_9fa48("4305") ? false : (stryCov_9fa48("4305"), true)
}));

// Create compound index to ensure unique participants per program
participantSchema.index(stryMutAct_9fa48("4306") ? {} : (stryCov_9fa48("4306"), {
  email: 1,
  programId: 1
}), stryMutAct_9fa48("4307") ? {} : (stryCov_9fa48("4307"), {
  unique: stryMutAct_9fa48("4308") ? false : (stryCov_9fa48("4308"), true)
}));

// Pre-save middleware to ensure email is lowercase
participantSchema.pre("save", function (next) {
  if (stryMutAct_9fa48("4310")) {
    {}
  } else {
    stryCov_9fa48("4310");
    if (stryMutAct_9fa48("4312") ? false : stryMutAct_9fa48("4311") ? true : (stryCov_9fa48("4311", "4312"), this.email)) {
      if (stryMutAct_9fa48("4313")) {
        {}
      } else {
        stryCov_9fa48("4313");
        this.email = stryMutAct_9fa48("4314") ? this.email.toUpperCase() : (stryCov_9fa48("4314"), this.email.toLowerCase());
      }
    }
    next();
  }
});

// Function to generate a unique code
function generateUniqueCode(length = 8) {
  if (stryMutAct_9fa48("4315")) {
    {}
  } else {
    stryCov_9fa48("4315");
    return stryMutAct_9fa48("4317") ? uuidv4().toUpperCase() : stryMutAct_9fa48("4316") ? uuidv4().substring(0, length).toLowerCase() : (stryCov_9fa48("4316", "4317"), uuidv4().substring(0, length).toUpperCase());
  }
}

// Pre-save middleware to automatically generate code if not specified
participantSchema.pre("save", async function (next) {
  if (stryMutAct_9fa48("4319")) {
    {}
  } else {
    stryCov_9fa48("4319");
    if (stryMutAct_9fa48("4322") ? false : stryMutAct_9fa48("4321") ? true : stryMutAct_9fa48("4320") ? this.code : (stryCov_9fa48("4320", "4321", "4322"), !this.code)) {
      if (stryMutAct_9fa48("4323")) {
        {}
      } else {
        stryCov_9fa48("4323");
        let uniqueCode = generateUniqueCode();
        let codeExists = await this.constructor.findOne(stryMutAct_9fa48("4324") ? {} : (stryCov_9fa48("4324"), {
          code: uniqueCode
        }));

        // Check if code is unique
        while (stryMutAct_9fa48("4325") ? false : (stryCov_9fa48("4325"), codeExists)) {
          if (stryMutAct_9fa48("4326")) {
            {}
          } else {
            stryCov_9fa48("4326");
            uniqueCode = generateUniqueCode();
            codeExists = await this.constructor.findOne(stryMutAct_9fa48("4327") ? {} : (stryCov_9fa48("4327"), {
              code: uniqueCode
            }));
          }
        }
        this.code = uniqueCode;
      }
    }
    next();
  }
});
participantSchema.index(stryMutAct_9fa48("4328") ? {} : (stryCov_9fa48("4328"), {
  tel: 1,
  programId: 1
}), stryMutAct_9fa48("4329") ? {} : (stryCov_9fa48("4329"), {
  unique: stryMutAct_9fa48("4330") ? false : (stryCov_9fa48("4330"), true)
}));
participantSchema.plugin(aggregatePaginate);
const Participant = mongoose.model("Participant", participantSchema);
module.exports = Participant;