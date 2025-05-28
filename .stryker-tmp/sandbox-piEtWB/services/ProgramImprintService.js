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
const programImprintRepository = require('../repositories/ProgramImprintRepository');
const Exam = require('../models/Exam');
const Person = require('../models/Person');
const Company = require('../models/Company');
const UsagerRepository = require('../repositories/UsagerRepository');
const CompanyRepository = require('../repositories/CompanyRepository');
const UserRepository = require('../repositories/UserRepository');
const ProgramImprintCreationFailedError = require('../exceptions/ProgramImprintCreationFailedError');
const ProgramImprintInvalidDataError = require('../exceptions/ProgramImprintInvalidDataError');
const logger = require('../logger');
const ProgramImprintCompaniesFetchFailedError = require('../exceptions/ProgramImprintCompaniesFetchFailedError');
class ProgramImprintService {
  async create(payload) {
    if (stryMutAct_9fa48("8577")) {
      {}
    } else {
      stryCov_9fa48("8577");
      try {
        if (stryMutAct_9fa48("8578")) {
          {}
        } else {
          stryCov_9fa48("8578");
          if (stryMutAct_9fa48("8581") ? !payload && typeof payload !== 'object' : stryMutAct_9fa48("8580") ? false : stryMutAct_9fa48("8579") ? true : (stryCov_9fa48("8579", "8580", "8581"), (stryMutAct_9fa48("8582") ? payload : (stryCov_9fa48("8582"), !payload)) || (stryMutAct_9fa48("8584") ? typeof payload === 'object' : stryMutAct_9fa48("8583") ? false : (stryCov_9fa48("8583", "8584"), typeof payload !== 'object')))) {
            if (stryMutAct_9fa48("8586")) {
              {}
            } else {
              stryCov_9fa48("8586");
              throw new ProgramImprintInvalidDataError();
            }
          }
          return await programImprintRepository.create(payload);
        }
      } catch (error) {
        if (stryMutAct_9fa48("8587")) {
          {}
        } else {
          stryCov_9fa48("8587");
          if (stryMutAct_9fa48("8589") ? false : stryMutAct_9fa48("8588") ? true : (stryCov_9fa48("8588", "8589"), error instanceof ProgramImprintInvalidDataError)) {
            if (stryMutAct_9fa48("8590")) {
              {}
            } else {
              stryCov_9fa48("8590");
              throw error; // Re-throw known errors
            }
          }
          throw new ProgramImprintCreationFailedError();
        }
      }
    }
  }
  async getParticipantsAndCompaniesByProgram(programId, options) {
    if (stryMutAct_9fa48("8591")) {
      {}
    } else {
      stryCov_9fa48("8591");
      try {
        if (stryMutAct_9fa48("8592")) {
          {}
        } else {
          stryCov_9fa48("8592");
          // 1. Create a RegExp for searching the user's name if needed
          const searchRegex = new RegExp(options.search, 'i'); // Used to search participant's user name

          // 2. Calculate the number of documents to skip for pagination
          const skip = stryMutAct_9fa48("8594") ? (options.page - 1) / options.limit : (stryCov_9fa48("8594"), (stryMutAct_9fa48("8595") ? options.page + 1 : (stryCov_9fa48("8595"), options.page - 1)) * options.limit);

          // 3. Find all exams linked to the program (paginated)
          //    We are NOT filtering by user name here because Exam does NOT store `user.name`.
          const exams = await Exam.find(stryMutAct_9fa48("8596") ? {} : (stryCov_9fa48("8596"), {
            programId
          })).select('usagerId').skip(skip).limit(options.limit).lean();

          // 4. Extract the IDs of the usagers from the retrieved exams
          const usagerIds = exams.map(stryMutAct_9fa48("8598") ? () => undefined : (stryCov_9fa48("8598"), exam => exam.usagerId));

          // 5. Retrieve the details of the usagers from your repository
          //    (Assuming `getUsagerByIds` or a similar method exists in UsagerRepository)
          const participants = await UsagerRepository.getUsagerByIds(usagerIds);

          // 6. If we want to search by the user's name, we need to fetch the `user` document
          //    for each `usager` and filter manually here:
          let filteredParticipants = stryMutAct_9fa48("8599") ? ["Stryker was here"] : (stryCov_9fa48("8599"), []);
          if (stryMutAct_9fa48("8601") ? false : stryMutAct_9fa48("8600") ? true : (stryCov_9fa48("8600", "8601"), options.search)) {
            if (stryMutAct_9fa48("8602")) {
              {}
            } else {
              stryCov_9fa48("8602");
              for (const participant of participants) {
                if (stryMutAct_9fa48("8603")) {
                  {}
                } else {
                  stryCov_9fa48("8603");
                  // participant.user_id might be an array (e.g., [ObjectId]), so adjust accordingly
                  // Here we assume the first entry in `user_id` is the user's ObjectId
                  const userId = Array.isArray(participant.user_id) ? participant.user_id[0] : participant.user_id;

                  // Fetch the user document (assuming UserRepository or a similar method)
                  const userDoc = await UserRepository.getUserById(userId);

                  // Check if the user's name matches the search regex
                  if (stryMutAct_9fa48("8606") ? userDoc || searchRegex.test(userDoc.name) : stryMutAct_9fa48("8605") ? false : stryMutAct_9fa48("8604") ? true : (stryCov_9fa48("8604", "8605", "8606"), userDoc && searchRegex.test(userDoc.name))) {
                    if (stryMutAct_9fa48("8607")) {
                      {}
                    } else {
                      stryCov_9fa48("8607");
                      filteredParticipants.push(participant);
                    }
                  }
                }
              }
            }
          } else {
            if (stryMutAct_9fa48("8608")) {
              {}
            } else {
              stryCov_9fa48("8608");
              // If there is no search, all participants pass
              filteredParticipants = participants;
            }
          }

          // 7. For each participant, retrieve the company info
          const participantsWithCompany = await Promise.all(filteredParticipants.map(async participant => {
            if (stryMutAct_9fa48("8609")) {
              {}
            } else {
              stryCov_9fa48("8609");
              const company = await CompanyRepository.getCompany(participant.company_id);
              return stryMutAct_9fa48("8610") ? {} : (stryCov_9fa48("8610"), {
                participant,
                company
              });
            }
          }));

          // 8. Count the total number of matching participants for pagination
          //    (If you need to accurately reflect the search filter in totalDocs,
          //     you would have to do a similar filtering process for the count or use an aggregate query.)
          const totalParticipants = await Exam.countDocuments(stryMutAct_9fa48("8611") ? {} : (stryCov_9fa48("8611"), {
            programId
          }));

          // 9. Calculate total number of pages
          const totalPages = Math.ceil(stryMutAct_9fa48("8612") ? totalParticipants * options.limit : (stryCov_9fa48("8612"), totalParticipants / options.limit));

          // 10. Determine next or previous page
          const hasNextPage = stryMutAct_9fa48("8616") ? options.page >= totalPages : stryMutAct_9fa48("8615") ? options.page <= totalPages : stryMutAct_9fa48("8614") ? false : stryMutAct_9fa48("8613") ? true : (stryCov_9fa48("8613", "8614", "8615", "8616"), options.page < totalPages);
          const hasPrevPage = stryMutAct_9fa48("8620") ? options.page <= 1 : stryMutAct_9fa48("8619") ? options.page >= 1 : stryMutAct_9fa48("8618") ? false : stryMutAct_9fa48("8617") ? true : (stryCov_9fa48("8617", "8618", "8619", "8620"), options.page > 1);
          const nextPage = hasNextPage ? stryMutAct_9fa48("8621") ? options.page - 1 : (stryCov_9fa48("8621"), options.page + 1) : null;
          const prevPage = hasPrevPage ? stryMutAct_9fa48("8622") ? options.page + 1 : (stryCov_9fa48("8622"), options.page - 1) : null;
          return stryMutAct_9fa48("8623") ? {} : (stryCov_9fa48("8623"), {
            participantsWithCompany,
            pagination: stryMutAct_9fa48("8624") ? {} : (stryCov_9fa48("8624"), {
              hasNextPage,
              hasPrevPage,
              limit: options.limit,
              nextPage,
              page: options.page,
              pagingCounter: stryMutAct_9fa48("8625") ? skip - 1 : (stryCov_9fa48("8625"), skip + 1),
              prevPage,
              totalDocs: totalParticipants,
              totalPages
            })
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8626")) {
          {}
        } else {
          stryCov_9fa48("8626");
          logger.error('Error fetching participants and companies:', error);
          throw new ProgramImprintCompaniesFetchFailedError();
        }
      }
    }
  }
  async getImprintsForProgram(programId) {
    if (stryMutAct_9fa48("8628")) {
      {}
    } else {
      stryCov_9fa48("8628");
      try {
        if (stryMutAct_9fa48("8629")) {
          {}
        } else {
          stryCov_9fa48("8629");
          const programImprints = await programImprintRepository.findImprintsByProgramId(programId);
          return programImprints;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8630")) {
          {}
        } else {
          stryCov_9fa48("8630");
          logger.error('Error fetching imprint For Program', error);
          throw new ProgramImprintInvalidDataError();
        }
      }
    }
  }
  async createMultiple(payloadArray) {
    if (stryMutAct_9fa48("8632")) {
      {}
    } else {
      stryCov_9fa48("8632");
      try {
        if (stryMutAct_9fa48("8633")) {
          {}
        } else {
          stryCov_9fa48("8633");
          if (stryMutAct_9fa48("8636") ? !Array.isArray(payloadArray) && payloadArray.length === 0 : stryMutAct_9fa48("8635") ? false : stryMutAct_9fa48("8634") ? true : (stryCov_9fa48("8634", "8635", "8636"), (stryMutAct_9fa48("8637") ? Array.isArray(payloadArray) : (stryCov_9fa48("8637"), !Array.isArray(payloadArray))) || (stryMutAct_9fa48("8639") ? payloadArray.length !== 0 : stryMutAct_9fa48("8638") ? false : (stryCov_9fa48("8638", "8639"), payloadArray.length === 0)))) {
            if (stryMutAct_9fa48("8640")) {
              {}
            } else {
              stryCov_9fa48("8640");
              throw new ProgramImprintInvalidDataError();
            }
          }
          return await programImprintRepository.insertMany(payloadArray);
        }
      } catch (error) {
        if (stryMutAct_9fa48("8641")) {
          {}
        } else {
          stryCov_9fa48("8641");
          if (stryMutAct_9fa48("8643") ? false : stryMutAct_9fa48("8642") ? true : (stryCov_9fa48("8642", "8643"), error instanceof ProgramImprintInvalidDataError)) {
            if (stryMutAct_9fa48("8644")) {
              {}
            } else {
              stryCov_9fa48("8644");
              throw error;
            }
          }
          throw new ProgramImprintCreationFailedError();
        }
      }
    }
  }
}
const programImprintService = new ProgramImprintService();
module.exports = programImprintService;