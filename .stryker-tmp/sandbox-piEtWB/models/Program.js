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
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const {
  ProgramStatus,
  AimType
} = require("../utils/enum");
const {
  Schema
} = mongoose;
const programSchema = Schema(stryMutAct_9fa48("4461") ? {} : (stryCov_9fa48("4461"), {
  institutionId: stryMutAct_9fa48("4462") ? {} : (stryCov_9fa48("4462"), {
    type: Schema.Types.ObjectId,
    ref: "institutions"
  }),
  name: stryMutAct_9fa48("4464") ? {} : (stryCov_9fa48("4464"), {
    type: String,
    required: stryMutAct_9fa48("4465") ? false : (stryCov_9fa48("4465"), true)
  }),
  archived: stryMutAct_9fa48("4466") ? {} : (stryCov_9fa48("4466"), {
    type: Boolean,
    default: stryMutAct_9fa48("4467") ? true : (stryCov_9fa48("4467"), false)
  }),
  amount: stryMutAct_9fa48("4468") ? {} : (stryCov_9fa48("4468"), {
    type: Number,
    default: 0
  }),
  numberOfParticipants: stryMutAct_9fa48("4469") ? {} : (stryCov_9fa48("4469"), {
    type: Number,
    default: 0
  }),
  status: stryMutAct_9fa48("4470") ? {} : (stryCov_9fa48("4470"), {
    type: String,
    enum: Object.values(ProgramStatus),
    required: stryMutAct_9fa48("4471") ? false : (stryCov_9fa48("4471"), true),
    default: ProgramStatus.CLOSED
  }),
  aim: stryMutAct_9fa48("4472") ? {} : (stryCov_9fa48("4472"), {
    type: String,
    enum: Object.values(AimType),
    required: stryMutAct_9fa48("4473") ? false : (stryCov_9fa48("4473"), true)
  }),
  code: stryMutAct_9fa48("4474") ? {} : (stryCov_9fa48("4474"), {
    type: String,
    unique: stryMutAct_9fa48("4475") ? false : (stryCov_9fa48("4475"), true)
  }),
  acronym: stryMutAct_9fa48("4476") ? {} : (stryCov_9fa48("4476"), {
    type: String
  }),
  startDate: stryMutAct_9fa48("4477") ? {} : (stryCov_9fa48("4477"), {
    type: Date
  }),
  endDate: stryMutAct_9fa48("4478") ? {} : (stryCov_9fa48("4478"), {
    type: Date
  }),
  logoProgram: stryMutAct_9fa48("4479") ? {} : (stryCov_9fa48("4479"), {
    type: String
  }),
  coordinatorName: stryMutAct_9fa48("4480") ? {} : (stryCov_9fa48("4480"), {
    type: String
  }),
  description: stryMutAct_9fa48("4481") ? {} : (stryCov_9fa48("4481"), {
    type: String
  }),
  projectManagerName: stryMutAct_9fa48("4482") ? {} : (stryCov_9fa48("4482"), {
    type: String
  }),
  projectBeneficiaries: stryMutAct_9fa48("4483") ? {} : (stryCov_9fa48("4483"), {
    type: String
  }),
  executionLocation: stryMutAct_9fa48("4484") ? {} : (stryCov_9fa48("4484"), {
    type: String
  }),
  coordinatorSignature: stryMutAct_9fa48("4485") ? {} : (stryCov_9fa48("4485"), {
    type: String
  }),
  generalObjectives: stryMutAct_9fa48("4486") ? {} : (stryCov_9fa48("4486"), {
    type: String,
    required: stryMutAct_9fa48("4487") ? false : (stryCov_9fa48("4487"), true)
  }),
  specificObjectives: stryMutAct_9fa48("4488") ? {} : (stryCov_9fa48("4488"), {
    type: String
  }),
  imprintIds: stryMutAct_9fa48("4489") ? [] : (stryCov_9fa48("4489"), [stryMutAct_9fa48("4490") ? {} : (stryCov_9fa48("4490"), {
    type: Schema.Types.ObjectId,
    ref: "imprint"
  })]),
  targetInstitutionId: stryMutAct_9fa48("4492") ? {} : (stryCov_9fa48("4492"), {
    type: Schema.Types.ObjectId,
    ref: "institutions"
  }),
  numberOfEvaluationsForParticipant: stryMutAct_9fa48("4494") ? {} : (stryCov_9fa48("4494"), {
    type: Number,
    default: 0
  }),
  usagers: stryMutAct_9fa48("4495") ? [] : (stryCov_9fa48("4495"), [stryMutAct_9fa48("4496") ? {} : (stryCov_9fa48("4496"), {
    type: Schema.Types.ObjectId,
    ref: "Usager"
  })])
}), stryMutAct_9fa48("4498") ? {} : (stryCov_9fa48("4498"), {
  timestamps: stryMutAct_9fa48("4499") ? false : (stryCov_9fa48("4499"), true)
}));
function generateRandomString(length) {
  if (stryMutAct_9fa48("4500")) {
    {}
  } else {
    stryCov_9fa48("4500");
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; stryMutAct_9fa48("4505") ? i >= length : stryMutAct_9fa48("4504") ? i <= length : stryMutAct_9fa48("4503") ? false : (stryCov_9fa48("4503", "4504", "4505"), i < length); stryMutAct_9fa48("4506") ? i-- : (stryCov_9fa48("4506"), i++)) {
      if (stryMutAct_9fa48("4507")) {
        {}
      } else {
        stryCov_9fa48("4507");
        const randomIndex = Math.floor(stryMutAct_9fa48("4508") ? Math.random() / chars.length : (stryCov_9fa48("4508"), Math.random() * chars.length));
        stryMutAct_9fa48("4509") ? result -= chars.charAt(randomIndex) : (stryCov_9fa48("4509"), result += stryMutAct_9fa48("4510") ? chars : (stryCov_9fa48("4510"), chars.charAt(randomIndex)));
      }
    }
    return result;
  }
}
programSchema.pre("save", async function (next) {
  if (stryMutAct_9fa48("4512")) {
    {}
  } else {
    stryCov_9fa48("4512");
    if (stryMutAct_9fa48("4515") ? false : stryMutAct_9fa48("4514") ? true : stryMutAct_9fa48("4513") ? this.code : (stryCov_9fa48("4513", "4514", "4515"), !this.code)) {
      if (stryMutAct_9fa48("4516")) {
        {}
      } else {
        stryCov_9fa48("4516");
        let uniqueCode = generateRandomString(10);
        const count = await this.constructor.countDocuments(stryMutAct_9fa48("4517") ? {} : (stryCov_9fa48("4517"), {
          code: uniqueCode
        }));
        if (stryMutAct_9fa48("4520") ? count !== 0 : stryMutAct_9fa48("4519") ? false : stryMutAct_9fa48("4518") ? true : (stryCov_9fa48("4518", "4519", "4520"), count === 0)) {
          if (stryMutAct_9fa48("4521")) {
            {}
          } else {
            stryCov_9fa48("4521");
            this.code = uniqueCode;
          }
        } else {
          if (stryMutAct_9fa48("4522")) {
            {}
          } else {
            stryCov_9fa48("4522");
            while (stryMutAct_9fa48("4524") ? false : stryMutAct_9fa48("4523") ? false : (stryCov_9fa48("4523", "4524"), true)) {
              if (stryMutAct_9fa48("4525")) {
                {}
              } else {
                stryCov_9fa48("4525");
                uniqueCode = generateRandomString(10);
                const newCount = await this.constructor.countDocuments(stryMutAct_9fa48("4526") ? {} : (stryCov_9fa48("4526"), {
                  code: uniqueCode
                }));
                if (stryMutAct_9fa48("4529") ? newCount !== 0 : stryMutAct_9fa48("4528") ? false : stryMutAct_9fa48("4527") ? true : (stryCov_9fa48("4527", "4528", "4529"), newCount === 0)) {
                  if (stryMutAct_9fa48("4530")) {
                    {}
                  } else {
                    stryCov_9fa48("4530");
                    this.code = uniqueCode;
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
programSchema.plugin(aggregatePaginate);
const Program = mongoose.model("program", programSchema);
module.exports = Program;