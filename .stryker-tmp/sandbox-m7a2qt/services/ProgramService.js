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
require("dotenv").config();
const institutionRepository = require("../repositories/InstitutionRepository");
const programRepository = require("../repositories/ProgramRepository");
const INSTITUTIONNAME = require("../config/institution");
const Program = require("../models/Program");
const Institution = require("../models/Institution");
const programImprintService = require("../services/ProgramImprintService");
const {
  ObjectId
} = require("mongodb");
const logger = require("../logger");
const InstitutionNotFoundError = require("../exceptions/Institution/InstitutionNotFoundError");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const ProgramUpdateFailedError = require("../exceptions/programs/ProgramUpdateFailedError");
const ProgramDeleteFailedError = require("../exceptions/programs/ProgramDeleteFailedError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProgramAlreadyExistsError = require("../exceptions/programs/ProgramAlreadyExistsError");
const {
  ProgramStatus
} = require("../utils/enum");
const UsagerRepository = require("../repositories/UsagerRepository");
const NoOpenProgramsFoundError = require("../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../exceptions/programs/OpenProgramsFetchFailedError");
const CriteriaEligibility = require("../models/CriteriaEligibility");
const CriteriaAssessment = require("../models/CriteriaAssessment");
const PhaseProgram = require("../models/PhaseProgram");
const Imprint = require("../models/Imprint");
const InvalidIdError = require("../exceptions/InvalidIdError");
const mongoose = require("mongoose");
class ProgramService {
  async create(payload) {
    if (stryMutAct_9fa48("9150")) {
      {}
    } else {
      stryCov_9fa48("9150");
      try {
        if (stryMutAct_9fa48("9151")) {
          {}
        } else {
          stryCov_9fa48("9151");
          const institution = await institutionRepository.findById(payload.institutionId);
          if (stryMutAct_9fa48("9154") ? false : stryMutAct_9fa48("9153") ? true : stryMutAct_9fa48("9152") ? institution : (stryCov_9fa48("9152", "9153", "9154"), !institution)) {
            if (stryMutAct_9fa48("9155")) {
              {}
            } else {
              stryCov_9fa48("9155");
              throw new InstitutionNotFoundError();
            }
          }
          const program = await programRepository.findOneByName(payload.name);
          if (stryMutAct_9fa48("9157") ? false : stryMutAct_9fa48("9156") ? true : (stryCov_9fa48("9156", "9157"), program)) {
            if (stryMutAct_9fa48("9158")) {
              {}
            } else {
              stryCov_9fa48("9158");
              throw new ProgramAlreadyExistsError();
            }
          }
          if (stryMutAct_9fa48("9161") ? payload.targetInstitutionId !== "Nothing" : stryMutAct_9fa48("9160") ? false : stryMutAct_9fa48("9159") ? true : (stryCov_9fa48("9159", "9160", "9161"), payload.targetInstitutionId === "Nothing")) {
            if (stryMutAct_9fa48("9163")) {
              {}
            } else {
              stryCov_9fa48("9163");
              const defaultInstitution = await institutionRepository.findByName(INSTITUTIONNAME.NAME);
              payload.targetInstitutionId = defaultInstitution._id;
            }
          }
          payload.status = ProgramStatus.CLOSED;
          const newProgram = await programRepository.save(payload);
          if (stryMutAct_9fa48("9166") ? payload.imprintIds || Array.isArray(payload.imprintIds) : stryMutAct_9fa48("9165") ? false : stryMutAct_9fa48("9164") ? true : (stryCov_9fa48("9164", "9165", "9166"), payload.imprintIds && Array.isArray(payload.imprintIds))) {
            if (stryMutAct_9fa48("9167")) {
              {}
            } else {
              stryCov_9fa48("9167");
              await Promise.all(payload.imprintIds.map(async imprintId => {
                if (stryMutAct_9fa48("9168")) {
                  {}
                } else {
                  stryCov_9fa48("9168");
                  return await programImprintService.create(stryMutAct_9fa48("9169") ? {} : (stryCov_9fa48("9169"), {
                    imprintId,
                    programId: newProgram._id
                  }));
                }
              }));
            }
          }
          return newProgram;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9170")) {
          {}
        } else {
          stryCov_9fa48("9170");
          logger.error(`Error creating program: ${error.message}`, error);
          const knownErrors = stryMutAct_9fa48("9172") ? [] : (stryCov_9fa48("9172"), [ProgramNotFoundError, InstitutionNotFoundError, ProgramAlreadyExistsError]);
          if (stryMutAct_9fa48("9175") ? knownErrors.every(err => error instanceof err) : stryMutAct_9fa48("9174") ? false : stryMutAct_9fa48("9173") ? true : (stryCov_9fa48("9173", "9174", "9175"), knownErrors.some(stryMutAct_9fa48("9176") ? () => undefined : (stryCov_9fa48("9176"), err => error instanceof err)))) {
            if (stryMutAct_9fa48("9177")) {
              {}
            } else {
              stryCov_9fa48("9177");
              throw error;
            }
          }
          throw error; // Rethrow other errors
        }
      }
    }
  }
  async update(id, payload) {
    if (stryMutAct_9fa48("9178")) {
      {}
    } else {
      stryCov_9fa48("9178");
      try {
        if (stryMutAct_9fa48("9179")) {
          {}
        } else {
          stryCov_9fa48("9179");
          const updatedProgram = await programRepository.updateOne(id, payload);
          if (stryMutAct_9fa48("9182") ? false : stryMutAct_9fa48("9181") ? true : stryMutAct_9fa48("9180") ? updatedProgram : (stryCov_9fa48("9180", "9181", "9182"), !updatedProgram)) {
            if (stryMutAct_9fa48("9183")) {
              {}
            } else {
              stryCov_9fa48("9183");
              throw new ProgramNotFoundError();
            }
          }
          return updatedProgram;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9184")) {
          {}
        } else {
          stryCov_9fa48("9184");
          logger.error("Error updating program:", error);
          throw new ProgramUpdateFailedError();
        }
      }
    }
  }
  async getAll() {
    if (stryMutAct_9fa48("9186")) {
      {}
    } else {
      stryCov_9fa48("9186");
      try {
        if (stryMutAct_9fa48("9187")) {
          {}
        } else {
          stryCov_9fa48("9187");
          return await programRepository.find();
        }
      } catch (error) {
        if (stryMutAct_9fa48("9188")) {
          {}
        } else {
          stryCov_9fa48("9188");
          throw error;
        }
      }
    }
  }
  async getByName(name) {
    if (stryMutAct_9fa48("9189")) {
      {}
    } else {
      stryCov_9fa48("9189");
      try {
        if (stryMutAct_9fa48("9190")) {
          {}
        } else {
          stryCov_9fa48("9190");
          return await programRepository.findOneByName(name);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9191")) {
          {}
        } else {
          stryCov_9fa48("9191");
          throw error;
        }
      }
    }
  }
  async getById(id) {
    if (stryMutAct_9fa48("9192")) {
      {}
    } else {
      stryCov_9fa48("9192");
      try {
        if (stryMutAct_9fa48("9193")) {
          {}
        } else {
          stryCov_9fa48("9193");
          const program = await programRepository.findById(id);
          if (stryMutAct_9fa48("9196") ? false : stryMutAct_9fa48("9195") ? true : stryMutAct_9fa48("9194") ? program : (stryCov_9fa48("9194", "9195", "9196"), !program)) {
            if (stryMutAct_9fa48("9197")) {
              {}
            } else {
              stryCov_9fa48("9197");
              throw new ProgramNotFoundError();
            }
          }
          return program;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9198")) {
          {}
        } else {
          stryCov_9fa48("9198");
          logger.error("Error fetching program by ID:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getByIds(programIds) {
    if (stryMutAct_9fa48("9200")) {
      {}
    } else {
      stryCov_9fa48("9200");
      // Fetch all programs where _id is in the list of programIds
      return Program.find(stryMutAct_9fa48("9201") ? {} : (stryCov_9fa48("9201"), {
        _id: stryMutAct_9fa48("9202") ? {} : (stryCov_9fa48("9202"), {
          $in: programIds
        })
      }));
    }
  }
  async listProgramsByInstitutionWithoutPagination(institutionId) {
    if (stryMutAct_9fa48("9203")) {
      {}
    } else {
      stryCov_9fa48("9203");
      try {
        if (stryMutAct_9fa48("9204")) {
          {}
        } else {
          stryCov_9fa48("9204");
          return await programRepository.findByInstitutionWithoutPagination(institutionId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9205")) {
          {}
        } else {
          stryCov_9fa48("9205");
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async listProgramsByInstitution(institutionId, options) {
    if (stryMutAct_9fa48("9206")) {
      {}
    } else {
      stryCov_9fa48("9206");
      try {
        if (stryMutAct_9fa48("9207")) {
          {}
        } else {
          stryCov_9fa48("9207");
          const searchRegex = new RegExp(options.search, "i");

          // Calculate the number of documents to skip for pagination
          const skip = stryMutAct_9fa48("9209") ? (options.page - 1) / options.limit : (stryCov_9fa48("9209"), (stryMutAct_9fa48("9210") ? options.page + 1 : (stryCov_9fa48("9210"), options.page - 1)) * options.limit);

          // Search for programs by institutionId and name with pagination and sorting
          const programs = await (stryMutAct_9fa48("9211") ? Program.find({
            institutionId: new ObjectId(institutionId),
            $or: [{
              name: {
                $regex: searchRegex
              }
            }, {
              targetName: {
                $regex: searchRegex
              }
            }]
          }).select("code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount")
          // Sort based on options
          .skip(skip) // Skip documents for pagination
          .limit(options.limit) : (stryCov_9fa48("9211"), Program.find(stryMutAct_9fa48("9212") ? {} : (stryCov_9fa48("9212"), {
            institutionId: new ObjectId(institutionId),
            $or: stryMutAct_9fa48("9213") ? [] : (stryCov_9fa48("9213"), [stryMutAct_9fa48("9214") ? {} : (stryCov_9fa48("9214"), {
              name: stryMutAct_9fa48("9215") ? {} : (stryCov_9fa48("9215"), {
                $regex: searchRegex
              })
            }), stryMutAct_9fa48("9216") ? {} : (stryCov_9fa48("9216"), {
              targetName: stryMutAct_9fa48("9217") ? {} : (stryCov_9fa48("9217"), {
                $regex: searchRegex
              })
            })])
          })).select("code name archived createdAt updatedAt targetInstitutionId numberOfParticipants amount").sort(stryMutAct_9fa48("9219") ? {} : (stryCov_9fa48("9219"), {
            [options.sortBy]: options.sortDirection
          })) // Sort based on options
          .skip(skip) // Skip documents for pagination
          .limit(options.limit))); // Limit the results

          // If programs are found, fetch target institution information
          const institutionIds = stryMutAct_9fa48("9220") ? programs.map(program => program.targetInstitutionId) : (stryCov_9fa48("9220"), programs.map(stryMutAct_9fa48("9221") ? () => undefined : (stryCov_9fa48("9221"), program => program.targetInstitutionId)).filter(stryMutAct_9fa48("9222") ? () => undefined : (stryCov_9fa48("9222"), id => id)));

          // Find the corresponding institutions
          const institutions = await Institution.find(stryMutAct_9fa48("9223") ? {} : (stryCov_9fa48("9223"), {
            _id: stryMutAct_9fa48("9224") ? {} : (stryCov_9fa48("9224"), {
              $in: institutionIds
            })
          })).select("name _id");

          // Associate institution data with programs
          const programsWithInstitutionData = programs.map(program => {
            if (stryMutAct_9fa48("9226")) {
              {}
            } else {
              stryCov_9fa48("9226");
              const targetInstitution = institutions.find(stryMutAct_9fa48("9227") ? () => undefined : (stryCov_9fa48("9227"), inst => inst._id.equals(program.targetInstitutionId)));
              return stryMutAct_9fa48("9228") ? {} : (stryCov_9fa48("9228"), {
                ...program._doc,
                targetInstitution: targetInstitution ? stryMutAct_9fa48("9229") ? {} : (stryCov_9fa48("9229"), {
                  _id: targetInstitution._id,
                  name: targetInstitution.name
                }) : null
              });
            }
          });

          // Calculate the total number of programs for pagination
          const totalPrograms = await Program.countDocuments(stryMutAct_9fa48("9230") ? {} : (stryCov_9fa48("9230"), {
            institutionId: new ObjectId(institutionId),
            $or: stryMutAct_9fa48("9231") ? [] : (stryCov_9fa48("9231"), [stryMutAct_9fa48("9232") ? {} : (stryCov_9fa48("9232"), {
              name: stryMutAct_9fa48("9233") ? {} : (stryCov_9fa48("9233"), {
                $regex: searchRegex
              })
            }), stryMutAct_9fa48("9234") ? {} : (stryCov_9fa48("9234"), {
              targetName: stryMutAct_9fa48("9235") ? {} : (stryCov_9fa48("9235"), {
                $regex: searchRegex
              })
            })])
          }));

          // Calculate the total number of pages
          const totalPages = Math.ceil(stryMutAct_9fa48("9236") ? totalPrograms * options.limit : (stryCov_9fa48("9236"), totalPrograms / options.limit));

          // Determine if there is a next or previous page
          const hasNextPage = stryMutAct_9fa48("9240") ? options.page >= totalPages : stryMutAct_9fa48("9239") ? options.page <= totalPages : stryMutAct_9fa48("9238") ? false : stryMutAct_9fa48("9237") ? true : (stryCov_9fa48("9237", "9238", "9239", "9240"), options.page < totalPages);
          const hasPrevPage = stryMutAct_9fa48("9244") ? options.page <= 1 : stryMutAct_9fa48("9243") ? options.page >= 1 : stryMutAct_9fa48("9242") ? false : stryMutAct_9fa48("9241") ? true : (stryCov_9fa48("9241", "9242", "9243", "9244"), options.page > 1);

          // Determine the next and previous pages
          const nextPage = hasNextPage ? stryMutAct_9fa48("9245") ? options.page - 1 : (stryCov_9fa48("9245"), options.page + 1) : null;
          const prevPage = hasPrevPage ? stryMutAct_9fa48("9246") ? options.page + 1 : (stryCov_9fa48("9246"), options.page - 1) : null;

          // Return the results with pagination
          return stryMutAct_9fa48("9247") ? {} : (stryCov_9fa48("9247"), {
            programs: programsWithInstitutionData,
            pagination: stryMutAct_9fa48("9248") ? {} : (stryCov_9fa48("9248"), {
              hasNextPage,
              hasPrevPage,
              limit: options.limit,
              nextPage,
              page: options.page,
              // Current page
              pagingCounter: stryMutAct_9fa48("9249") ? skip - 1 : (stryCov_9fa48("9249"), skip + 1),
              // Pagination counter
              prevPage,
              totalDocs: totalPrograms,
              // Total number of documents
              totalPages
            })
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("9250")) {
          {}
        } else {
          stryCov_9fa48("9250");
          logger.error("Error listing programs:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async listProgramsByInstitutionWithPagination(institutionId, options) {
    if (stryMutAct_9fa48("9252")) {
      {}
    } else {
      stryCov_9fa48("9252");
      try {
        if (stryMutAct_9fa48("9253")) {
          {}
        } else {
          stryCov_9fa48("9253");
          const result = await programRepository.findByInstitutionWithPagination(institutionId, options);

          // If we need to enrich the results with information on the target institutions
          if (stryMutAct_9fa48("9256") ? result.programs || result.programs.length > 0 : stryMutAct_9fa48("9255") ? false : stryMutAct_9fa48("9254") ? true : (stryCov_9fa48("9254", "9255", "9256"), result.programs && (stryMutAct_9fa48("9259") ? result.programs.length <= 0 : stryMutAct_9fa48("9258") ? result.programs.length >= 0 : stryMutAct_9fa48("9257") ? true : (stryCov_9fa48("9257", "9258", "9259"), result.programs.length > 0)))) {
            if (stryMutAct_9fa48("9260")) {
              {}
            } else {
              stryCov_9fa48("9260");
              const targetInstitutionIds = stryMutAct_9fa48("9261") ? result.programs.map(program => program.targetInstitutionId) : (stryCov_9fa48("9261"), result.programs.map(stryMutAct_9fa48("9262") ? () => undefined : (stryCov_9fa48("9262"), program => program.targetInstitutionId)).filter(stryMutAct_9fa48("9263") ? () => undefined : (stryCov_9fa48("9263"), id => id)));
              if (stryMutAct_9fa48("9267") ? targetInstitutionIds.length <= 0 : stryMutAct_9fa48("9266") ? targetInstitutionIds.length >= 0 : stryMutAct_9fa48("9265") ? false : stryMutAct_9fa48("9264") ? true : (stryCov_9fa48("9264", "9265", "9266", "9267"), targetInstitutionIds.length > 0)) {
                if (stryMutAct_9fa48("9268")) {
                  {}
                } else {
                  stryCov_9fa48("9268");
                  const institutions = await Institution.find(stryMutAct_9fa48("9269") ? {} : (stryCov_9fa48("9269"), {
                    _id: stryMutAct_9fa48("9270") ? {} : (stryCov_9fa48("9270"), {
                      $in: targetInstitutionIds
                    })
                  })).select("name _id");

                  // Associate institution data to programs
                  result.programs = result.programs.map(program => {
                    if (stryMutAct_9fa48("9272")) {
                      {}
                    } else {
                      stryCov_9fa48("9272");
                      const targetInstitution = institutions.find(stryMutAct_9fa48("9273") ? () => undefined : (stryCov_9fa48("9273"), inst => inst._id.equals(program.targetInstitutionId)));
                      return stryMutAct_9fa48("9274") ? {} : (stryCov_9fa48("9274"), {
                        ...program,
                        targetInstitution: targetInstitution ? stryMutAct_9fa48("9275") ? {} : (stryCov_9fa48("9275"), {
                          _id: targetInstitution._id,
                          name: targetInstitution.name
                        }) : null
                      });
                    }
                  });
                }
              }
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9276")) {
          {}
        } else {
          stryCov_9fa48("9276");
          logger.error("Error listing programs with pagination:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getDetailsByCode(codeId) {
    if (stryMutAct_9fa48("9278")) {
      {}
    } else {
      stryCov_9fa48("9278");
      try {
        if (stryMutAct_9fa48("9279")) {
          {}
        } else {
          stryCov_9fa48("9279");
          return await programRepository.findByCode(codeId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9280")) {
          {}
        } else {
          stryCov_9fa48("9280");
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async getDetails(programId, options) {
    if (stryMutAct_9fa48("9281")) {
      {}
    } else {
      stryCov_9fa48("9281");
      try {
        if (stryMutAct_9fa48("9282")) {
          {}
        } else {
          stryCov_9fa48("9282");
          return await programRepository.get;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9283")) {
          {}
        } else {
          stryCov_9fa48("9283");
          throw error;
        }
      }
    }
  }
  async archivedProgram(id) {
    if (stryMutAct_9fa48("9284")) {
      {}
    } else {
      stryCov_9fa48("9284");
      try {
        if (stryMutAct_9fa48("9285")) {
          {}
        } else {
          stryCov_9fa48("9285");
          return await programRepository.archiveProgram(id);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9286")) {
          {}
        } else {
          stryCov_9fa48("9286");
          throw error;
        }
      }
    }
  }
  async delete(id) {
    if (stryMutAct_9fa48("9287")) {
      {}
    } else {
      stryCov_9fa48("9287");
      try {
        if (stryMutAct_9fa48("9288")) {
          {}
        } else {
          stryCov_9fa48("9288");
          const result = await programRepository.deleteOne(id);
          if (stryMutAct_9fa48("9291") ? false : stryMutAct_9fa48("9290") ? true : stryMutAct_9fa48("9289") ? result : (stryCov_9fa48("9289", "9290", "9291"), !result)) {
            if (stryMutAct_9fa48("9292")) {
              {}
            } else {
              stryCov_9fa48("9292");
              throw new ProgramNotFoundError();
            }
          }
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9293")) {
          {}
        } else {
          stryCov_9fa48("9293");
          logger.error("Error deleting program:", error);
          throw new ProgramDeleteFailedError();
        }
      }
    }
  }
  async getProgramsAffiliatedByUsagerId(usagerId) {
    if (stryMutAct_9fa48("9295")) {
      {}
    } else {
      stryCov_9fa48("9295");
      try {
        if (stryMutAct_9fa48("9296")) {
          {}
        } else {
          stryCov_9fa48("9296");
          // 1. Check if the user (usager) exists
          const usager = await UsagerRepository.getUsagerById(usagerId);
          if (stryMutAct_9fa48("9299") ? false : stryMutAct_9fa48("9298") ? true : stryMutAct_9fa48("9297") ? usager : (stryCov_9fa48("9297", "9298", "9299"), !usager)) {
            if (stryMutAct_9fa48("9300")) {
              {}
            } else {
              stryCov_9fa48("9300");
              throw new UsagerNotFoundError();
            }
          }

          // 2. Retrieve all distinct program IDs from exams linked to the user
          const programIds = await programRepository.findDistinctProgramIdsByUsagerId(usagerId);
          if (stryMutAct_9fa48("9303") ? false : stryMutAct_9fa48("9302") ? true : stryMutAct_9fa48("9301") ? programIds.length : (stryCov_9fa48("9301", "9302", "9303"), !programIds.length)) {
            if (stryMutAct_9fa48("9304")) {
              {}
            } else {
              stryCov_9fa48("9304");
              // Return an empty object if no programs are found
              return {};
            }
          }

          // 3. Fetch the list of programs corresponding to the retrieved IDs
          const programs = await this.getByIds(programIds);

          // 4. Organize programs by status
          const groupedPrograms = programs.reduce((acc, program) => {
            if (stryMutAct_9fa48("9305")) {
              {}
            } else {
              stryCov_9fa48("9305");
              const status = stryMutAct_9fa48("9308") ? program.status && "UNKNOWN" : stryMutAct_9fa48("9307") ? false : stryMutAct_9fa48("9306") ? true : (stryCov_9fa48("9306", "9307", "9308"), program.status || "UNKNOWN"); // Default status if missing
              if (stryMutAct_9fa48("9312") ? false : stryMutAct_9fa48("9311") ? true : stryMutAct_9fa48("9310") ? acc[status] : (stryCov_9fa48("9310", "9311", "9312"), !acc[status])) {
                if (stryMutAct_9fa48("9313")) {
                  {}
                } else {
                  stryCov_9fa48("9313");
                  acc[status] = stryMutAct_9fa48("9314") ? ["Stryker was here"] : (stryCov_9fa48("9314"), []);
                }
              }
              acc[status].push(program);
              return acc;
            }
          }, {});
          return groupedPrograms;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9315")) {
          {}
        } else {
          stryCov_9fa48("9315");
          logger.error(`Error in getProgramsAffiliatedByUsagerId: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Adds a user to a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async addUsagerToProgram(programId, usagerId) {
    if (stryMutAct_9fa48("9317")) {
      {}
    } else {
      stryCov_9fa48("9317");
      try {
        if (stryMutAct_9fa48("9318")) {
          {}
        } else {
          stryCov_9fa48("9318");
          logger.info(`Adding usager ${usagerId} to program ${programId}`);

          // Check if program exists
          const program = await this.getById(programId);
          if (stryMutAct_9fa48("9322") ? false : stryMutAct_9fa48("9321") ? true : stryMutAct_9fa48("9320") ? program : (stryCov_9fa48("9320", "9321", "9322"), !program)) {
            if (stryMutAct_9fa48("9323")) {
              {}
            } else {
              stryCov_9fa48("9323");
              throw new ProgramNotFoundError();
            }
          }

          // Add user if not already present
          if (stryMutAct_9fa48("9326") ? false : stryMutAct_9fa48("9325") ? true : stryMutAct_9fa48("9324") ? program.usagers : (stryCov_9fa48("9324", "9325", "9326"), !program.usagers)) {
            if (stryMutAct_9fa48("9327")) {
              {}
            } else {
              stryCov_9fa48("9327");
              program.usagers = stryMutAct_9fa48("9328") ? ["Stryker was here"] : (stryCov_9fa48("9328"), []);
            }
          }

          // Check if user is already associated with the program
          if (stryMutAct_9fa48("9330") ? false : stryMutAct_9fa48("9329") ? true : (stryCov_9fa48("9329", "9330"), program.usagers.includes(usagerId))) {
            if (stryMutAct_9fa48("9331")) {
              {}
            } else {
              stryCov_9fa48("9331");
              return program; // User is already associated with the program
            }
          }

          // Add the user
          program.usagers.push(usagerId);
          await program.save();
          logger.info(`Usager ${usagerId} added to program ${programId}`);
          return program;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9333")) {
          {}
        } else {
          stryCov_9fa48("9333");
          logger.error(`Error adding usager to program: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Removes a user from a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated program
   */
  async removeUsagerFromProgram(programId, usagerId) {
    if (stryMutAct_9fa48("9335")) {
      {}
    } else {
      stryCov_9fa48("9335");
      try {
        if (stryMutAct_9fa48("9336")) {
          {}
        } else {
          stryCov_9fa48("9336");
          logger.info(`Removing usager ${usagerId} from program ${programId}`);

          // Check if program exists
          const program = await this.getById(programId);
          if (stryMutAct_9fa48("9340") ? false : stryMutAct_9fa48("9339") ? true : stryMutAct_9fa48("9338") ? program : (stryCov_9fa48("9338", "9339", "9340"), !program)) {
            if (stryMutAct_9fa48("9341")) {
              {}
            } else {
              stryCov_9fa48("9341");
              throw new ProgramNotFoundError();
            }
          }

          // Check if program has users
          if (stryMutAct_9fa48("9344") ? !program.usagers && program.usagers.length === 0 : stryMutAct_9fa48("9343") ? false : stryMutAct_9fa48("9342") ? true : (stryCov_9fa48("9342", "9343", "9344"), (stryMutAct_9fa48("9345") ? program.usagers : (stryCov_9fa48("9345"), !program.usagers)) || (stryMutAct_9fa48("9347") ? program.usagers.length !== 0 : stryMutAct_9fa48("9346") ? false : (stryCov_9fa48("9346", "9347"), program.usagers.length === 0)))) {
            if (stryMutAct_9fa48("9348")) {
              {}
            } else {
              stryCov_9fa48("9348");
              return program; // No users to remove
            }
          }

          // Remove the user
          program.usagers = stryMutAct_9fa48("9349") ? program.usagers : (stryCov_9fa48("9349"), program.usagers.filter(stryMutAct_9fa48("9350") ? () => undefined : (stryCov_9fa48("9350"), id => stryMutAct_9fa48("9353") ? id.toString() === usagerId.toString() : stryMutAct_9fa48("9352") ? false : stryMutAct_9fa48("9351") ? true : (stryCov_9fa48("9351", "9352", "9353"), id.toString() !== usagerId.toString()))));
          await program.save();
          logger.info(`Usager ${usagerId} removed from program ${programId}`);
          return program;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9355")) {
          {}
        } else {
          stryCov_9fa48("9355");
          logger.error(`Error removing usager from program: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Retrieves all programs with their associated users
   * @param {Object} query - Search filter
   * @returns {Promise<Array>} List of programs with their users
   */
  async getProgramsWithUsagers(query = {}) {
    if (stryMutAct_9fa48("9357")) {
      {}
    } else {
      stryCov_9fa48("9357");
      try {
        if (stryMutAct_9fa48("9358")) {
          {}
        } else {
          stryCov_9fa48("9358");
          const programs = await Program.find(query).populate("usagers");
          return programs;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9360")) {
          {}
        } else {
          stryCov_9fa48("9360");
          logger.error(`Error getting programs with usagers: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Updates the evaluation counter for a specific participant in a program
   * @param {string} programId - Program ID
   * @param {string} participantId - Participant ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementParticipantEvaluationCount(programId, participantId, increment = 1) {
    if (stryMutAct_9fa48("9362")) {
      {}
    } else {
      stryCov_9fa48("9362");
      try {
        if (stryMutAct_9fa48("9363")) {
          {}
        } else {
          stryCov_9fa48("9363");
          const program = await this.getById(programId);
          if (stryMutAct_9fa48("9366") ? false : stryMutAct_9fa48("9365") ? true : stryMutAct_9fa48("9364") ? program : (stryCov_9fa48("9364", "9365", "9366"), !program)) {
            if (stryMutAct_9fa48("9367")) {
              {}
            } else {
              stryCov_9fa48("9367");
              throw new ProgramNotFoundError();
            }
          }

          // Initialize Map if it doesn't exist
          if (stryMutAct_9fa48("9370") ? false : stryMutAct_9fa48("9369") ? true : stryMutAct_9fa48("9368") ? program.participantEvaluations : (stryCov_9fa48("9368", "9369", "9370"), !program.participantEvaluations)) {
            if (stryMutAct_9fa48("9371")) {
              {}
            } else {
              stryCov_9fa48("9371");
              program.participantEvaluations = new Map();
            }
          }

          // Get current counter or initialize to 0
          const currentCount = stryMutAct_9fa48("9374") ? program.participantEvaluations.get(participantId.toString()) && 0 : stryMutAct_9fa48("9373") ? false : stryMutAct_9fa48("9372") ? true : (stryCov_9fa48("9372", "9373", "9374"), program.participantEvaluations.get(participantId.toString()) || 0);

          // Update the counter
          program.participantEvaluations.set(participantId.toString(), stryMutAct_9fa48("9375") ? currentCount - increment : (stryCov_9fa48("9375"), currentCount + increment));

          // Also update the general evaluation counter
          program.evaluationCount = stryMutAct_9fa48("9376") ? (program.evaluationCount || 0) - increment : (stryCov_9fa48("9376"), (stryMutAct_9fa48("9379") ? program.evaluationCount && 0 : stryMutAct_9fa48("9378") ? false : stryMutAct_9fa48("9377") ? true : (stryCov_9fa48("9377", "9378", "9379"), program.evaluationCount || 0)) + increment);
          await program.save();
          logger.info(`Incremented evaluation count for participant ${participantId} in program ${programId}`);
          return program;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9381")) {
          {}
        } else {
          stryCov_9fa48("9381");
          logger.error(`Error incrementing participant evaluation count: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Increments the general evaluation counter of a program
   * @param {string} programId - Program ID
   * @param {number} increment - Increment value (default 1)
   * @returns {Promise<Object>} Updated program
   */
  async incrementEvaluationCount(programId, increment = 1) {
    if (stryMutAct_9fa48("9383")) {
      {}
    } else {
      stryCov_9fa48("9383");
      try {
        if (stryMutAct_9fa48("9384")) {
          {}
        } else {
          stryCov_9fa48("9384");
          const program = await this.getById(programId);
          if (stryMutAct_9fa48("9387") ? false : stryMutAct_9fa48("9386") ? true : stryMutAct_9fa48("9385") ? program : (stryCov_9fa48("9385", "9386", "9387"), !program)) {
            if (stryMutAct_9fa48("9388")) {
              {}
            } else {
              stryCov_9fa48("9388");
              throw new ProgramNotFoundError();
            }
          }

          // Update the general evaluation counter
          program.evaluationCount = stryMutAct_9fa48("9389") ? (program.evaluationCount || 0) - increment : (stryCov_9fa48("9389"), (stryMutAct_9fa48("9392") ? program.evaluationCount && 0 : stryMutAct_9fa48("9391") ? false : stryMutAct_9fa48("9390") ? true : (stryCov_9fa48("9390", "9391", "9392"), program.evaluationCount || 0)) + increment);
          await program.save();
          logger.info(`Incremented general evaluation count for program ${programId}`);
          return program;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9394")) {
          {}
        } else {
          stryCov_9fa48("9394");
          logger.error(`Error incrementing general evaluation count: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all open programs with specific information
   * @returns {Promise<Array>} List of open programs with specific details
   */
  async getOpenPrograms() {
    if (stryMutAct_9fa48("9396")) {
      {}
    } else {
      stryCov_9fa48("9396");
      try {
        if (stryMutAct_9fa48("9397")) {
          {}
        } else {
          stryCov_9fa48("9397");
          const programs = await programRepository.findByStatus(ProgramStatus.OPEN);
          if (stryMutAct_9fa48("9400") ? !programs && programs.length === 0 : stryMutAct_9fa48("9399") ? false : stryMutAct_9fa48("9398") ? true : (stryCov_9fa48("9398", "9399", "9400"), (stryMutAct_9fa48("9401") ? programs : (stryCov_9fa48("9401"), !programs)) || (stryMutAct_9fa48("9403") ? programs.length !== 0 : stryMutAct_9fa48("9402") ? false : (stryCov_9fa48("9402", "9403"), programs.length === 0)))) {
            if (stryMutAct_9fa48("9404")) {
              {}
            } else {
              stryCov_9fa48("9404");
              throw new NoOpenProgramsFoundError();
            }
          }

          // Format the programs to include only required information
          const formattedPrograms = programs.map(stryMutAct_9fa48("9405") ? () => undefined : (stryCov_9fa48("9405"), program => stryMutAct_9fa48("9406") ? {} : (stryCov_9fa48("9406"), {
            id: program._id,
            name: program.name,
            status: program.status,
            acronym: stryMutAct_9fa48("9409") ? program.acronym && "" : stryMutAct_9fa48("9408") ? false : stryMutAct_9fa48("9407") ? true : (stryCov_9fa48("9407", "9408", "9409"), program.acronym || ""),
            description: stryMutAct_9fa48("9413") ? program.description && "" : stryMutAct_9fa48("9412") ? false : stryMutAct_9fa48("9411") ? true : (stryCov_9fa48("9411", "9412", "9413"), program.description || ""),
            numberOfParticipants: program.numberOfParticipants,
            amount: program.amount,
            endDate: program.endDate,
            logoProgram: program.logoProgram,
            specificObjectives: stryMutAct_9fa48("9417") ? program.specificObjectives && "" : stryMutAct_9fa48("9416") ? false : stryMutAct_9fa48("9415") ? true : (stryCov_9fa48("9415", "9416", "9417"), program.specificObjectives || ""),
            projectManagerName: stryMutAct_9fa48("9421") ? program.projectManagerName && "" : stryMutAct_9fa48("9420") ? false : stryMutAct_9fa48("9419") ? true : (stryCov_9fa48("9419", "9420", "9421"), program.projectManagerName || ""),
            coordinatorName: stryMutAct_9fa48("9425") ? program.coordinatorName && "" : stryMutAct_9fa48("9424") ? false : stryMutAct_9fa48("9423") ? true : (stryCov_9fa48("9423", "9424", "9425"), program.coordinatorName || ""),
            generalObjectives: stryMutAct_9fa48("9429") ? program.generalObjectives && "" : stryMutAct_9fa48("9428") ? false : stryMutAct_9fa48("9427") ? true : (stryCov_9fa48("9427", "9428", "9429"), program.generalObjectives || "")
          })));
          return formattedPrograms;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9431")) {
          {}
        } else {
          stryCov_9fa48("9431");
          logger.error(`Error getting open programs: ${error.message}`);
          if (stryMutAct_9fa48("9434") ? false : stryMutAct_9fa48("9433") ? true : (stryCov_9fa48("9433", "9434"), error instanceof NoOpenProgramsFoundError)) {
            if (stryMutAct_9fa48("9435")) {
              {}
            } else {
              stryCov_9fa48("9435");
              throw error;
            }
          }
          throw new OpenProgramsFetchFailedError();
        }
      }
    }
  }

  /**
   * Get complete program details by ID with all related data
   * @param {string} programId - Program ID
   * @returns {Object} Complete program details with eligibility criteria, assessment criteria, and phases
   */
  async getProgramCompleteDetails(programId) {
    if (stryMutAct_9fa48("9436")) {
      {}
    } else {
      stryCov_9fa48("9436");
      try {
        if (stryMutAct_9fa48("9437")) {
          {}
        } else {
          stryCov_9fa48("9437");
          // Get base program data
          const program = await programRepository.findById(programId);
          if (stryMutAct_9fa48("9440") ? false : stryMutAct_9fa48("9439") ? true : stryMutAct_9fa48("9438") ? program : (stryCov_9fa48("9438", "9439", "9440"), !program)) {
            if (stryMutAct_9fa48("9441")) {
              {}
            } else {
              stryCov_9fa48("9441");
              throw new ProgramNotFoundError();
            }
          }

          // Vérifier que toutes les informations demandées sont accessibles
          const programData = stryMutAct_9fa48("9442") ? {} : (stryCov_9fa48("9442"), {
            ...program.toObject(),
            // S'assurer que ces champs sont bien présents, même s'ils sont null ou vides
            logoProgram: stryMutAct_9fa48("9445") ? program.logoProgram && "" : stryMutAct_9fa48("9444") ? false : stryMutAct_9fa48("9443") ? true : (stryCov_9fa48("9443", "9444", "9445"), program.logoProgram || ""),
            specificObjectives: stryMutAct_9fa48("9449") ? program.specificObjectives && "" : stryMutAct_9fa48("9448") ? false : stryMutAct_9fa48("9447") ? true : (stryCov_9fa48("9447", "9448", "9449"), program.specificObjectives || ""),
            projectManagerName: stryMutAct_9fa48("9453") ? program.projectManagerName && "" : stryMutAct_9fa48("9452") ? false : stryMutAct_9fa48("9451") ? true : (stryCov_9fa48("9451", "9452", "9453"), program.projectManagerName || ""),
            coordinatorName: stryMutAct_9fa48("9457") ? program.coordinatorName && "" : stryMutAct_9fa48("9456") ? false : stryMutAct_9fa48("9455") ? true : (stryCov_9fa48("9455", "9456", "9457"), program.coordinatorName || "")
          });

          // Get eligibility criteria
          const eligibilityCriteria = await CriteriaEligibility.find(stryMutAct_9fa48("9459") ? {} : (stryCov_9fa48("9459"), {
            programId: programId
          })).populate("standardFieldId");

          // Get assessment criteria
          const assessmentCriteria = await CriteriaAssessment.find(stryMutAct_9fa48("9461") ? {} : (stryCov_9fa48("9461"), {
            programId: programId
          })).populate("optionId");

          // Get program phases with steps
          const phasePrograms = await (stryMutAct_9fa48("9463") ? PhaseProgram.find({
            programId: programId
          }).populate({
            path: "phaseId",
            model: "Phase"
          }).populate({
            path: "steps.stepId",
            model: "Step"
          }) : (stryCov_9fa48("9463"), PhaseProgram.find(stryMutAct_9fa48("9464") ? {} : (stryCov_9fa48("9464"), {
            programId: programId
          })).populate(stryMutAct_9fa48("9465") ? {} : (stryCov_9fa48("9465"), {
            path: "phaseId",
            model: "Phase"
          })).populate(stryMutAct_9fa48("9468") ? {} : (stryCov_9fa48("9468"), {
            path: "steps.stepId",
            model: "Step"
          })).sort(stryMutAct_9fa48("9471") ? {} : (stryCov_9fa48("9471"), {
            startDate: 1
          }))));

          // Get imprints data
          let imprints = stryMutAct_9fa48("9472") ? ["Stryker was here"] : (stryCov_9fa48("9472"), []);
          if (stryMutAct_9fa48("9475") ? program.imprintIds || program.imprintIds.length > 0 : stryMutAct_9fa48("9474") ? false : stryMutAct_9fa48("9473") ? true : (stryCov_9fa48("9473", "9474", "9475"), program.imprintIds && (stryMutAct_9fa48("9478") ? program.imprintIds.length <= 0 : stryMutAct_9fa48("9477") ? program.imprintIds.length >= 0 : stryMutAct_9fa48("9476") ? true : (stryCov_9fa48("9476", "9477", "9478"), program.imprintIds.length > 0)))) {
            if (stryMutAct_9fa48("9479")) {
              {}
            } else {
              stryCov_9fa48("9479");
              imprints = await Imprint.find(stryMutAct_9fa48("9480") ? {} : (stryCov_9fa48("9480"), {
                _id: stryMutAct_9fa48("9481") ? {} : (stryCov_9fa48("9481"), {
                  $in: program.imprintIds
                })
              }));
            }
          }

          // Get institution data
          const institution = await Institution.findById(program.institutionId);

          // Format phases for frontend display with current status
          const formattedPhases = phasePrograms.map(phaseProgram => {
            if (stryMutAct_9fa48("9482")) {
              {}
            } else {
              stryCov_9fa48("9482");
              // Determine phase status (Current, Locked, Completed)
              let status = "Locked";
              const now = new Date();
              if (stryMutAct_9fa48("9486") ? now >= phaseProgram.startDate || now <= phaseProgram.endDate : stryMutAct_9fa48("9485") ? false : stryMutAct_9fa48("9484") ? true : (stryCov_9fa48("9484", "9485", "9486"), (stryMutAct_9fa48("9489") ? now < phaseProgram.startDate : stryMutAct_9fa48("9488") ? now > phaseProgram.startDate : stryMutAct_9fa48("9487") ? true : (stryCov_9fa48("9487", "9488", "9489"), now >= phaseProgram.startDate)) && (stryMutAct_9fa48("9492") ? now > phaseProgram.endDate : stryMutAct_9fa48("9491") ? now < phaseProgram.endDate : stryMutAct_9fa48("9490") ? true : (stryCov_9fa48("9490", "9491", "9492"), now <= phaseProgram.endDate)))) {
                if (stryMutAct_9fa48("9493")) {
                  {}
                } else {
                  stryCov_9fa48("9493");
                  status = "Current";
                }
              } else if (stryMutAct_9fa48("9498") ? now <= phaseProgram.endDate : stryMutAct_9fa48("9497") ? now >= phaseProgram.endDate : stryMutAct_9fa48("9496") ? false : stryMutAct_9fa48("9495") ? true : (stryCov_9fa48("9495", "9496", "9497", "9498"), now > phaseProgram.endDate)) {
                if (stryMutAct_9fa48("9499")) {
                  {}
                } else {
                  stryCov_9fa48("9499");
                  status = "Completed";
                }
              }

              // Format steps with status
              const formattedSteps = phaseProgram.steps.map(step => {
                if (stryMutAct_9fa48("9501")) {
                  {}
                } else {
                  stryCov_9fa48("9501");
                  let stepStatus = "Locked";
                  if (stryMutAct_9fa48("9505") ? now >= step.startDate || now <= step.endDate : stryMutAct_9fa48("9504") ? false : stryMutAct_9fa48("9503") ? true : (stryCov_9fa48("9503", "9504", "9505"), (stryMutAct_9fa48("9508") ? now < step.startDate : stryMutAct_9fa48("9507") ? now > step.startDate : stryMutAct_9fa48("9506") ? true : (stryCov_9fa48("9506", "9507", "9508"), now >= step.startDate)) && (stryMutAct_9fa48("9511") ? now > step.endDate : stryMutAct_9fa48("9510") ? now < step.endDate : stryMutAct_9fa48("9509") ? true : (stryCov_9fa48("9509", "9510", "9511"), now <= step.endDate)))) {
                    if (stryMutAct_9fa48("9512")) {
                      {}
                    } else {
                      stryCov_9fa48("9512");
                      stepStatus = "No Start"; // Default when in timeframe but not started
                      // Logic for determining if in progress or completed would be added here
                      // based on application data or other factors
                    }
                  } else if (stryMutAct_9fa48("9517") ? now <= step.endDate : stryMutAct_9fa48("9516") ? now >= step.endDate : stryMutAct_9fa48("9515") ? false : stryMutAct_9fa48("9514") ? true : (stryCov_9fa48("9514", "9515", "9516", "9517"), now > step.endDate)) {
                    if (stryMutAct_9fa48("9518")) {
                      {}
                    } else {
                      stryCov_9fa48("9518");
                      stepStatus = "Completed";
                    }
                  }
                  return stryMutAct_9fa48("9520") ? {} : (stryCov_9fa48("9520"), {
                    ...step.toObject(),
                    status: stepStatus
                  });
                }
              });
              return stryMutAct_9fa48("9521") ? {} : (stryCov_9fa48("9521"), {
                ...phaseProgram.toObject(),
                status,
                steps: formattedSteps
              });
            }
          });
          return stryMutAct_9fa48("9522") ? {} : (stryCov_9fa48("9522"), {
            program: programData,
            eligibilityCriteria,
            assessmentCriteria,
            phases: formattedPhases,
            imprints,
            institution: stryMutAct_9fa48("9525") ? institution && null : stryMutAct_9fa48("9524") ? false : stryMutAct_9fa48("9523") ? true : (stryCov_9fa48("9523", "9524", "9525"), institution || null),
            targetInstitution: program.targetInstitutionId ? await Institution.findById(program.targetInstitutionId) : null
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("9526")) {
          {}
        } else {
          stryCov_9fa48("9526");
          logger.error(`Error fetching complete program details: ${error.message}`, error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get detailed information about a specific candidature (application)
   * @param {string} programProjectId - The ID of the program-project relationship
   * @returns {Object} Detailed information about the candidature
   */
  async getCandidatureDetail(programProjectId) {
    if (stryMutAct_9fa48("9528")) {
      {}
    } else {
      stryCov_9fa48("9528");
      try {
        if (stryMutAct_9fa48("9529")) {
          {}
        } else {
          stryCov_9fa48("9529");
          // Get candidature details from repository
          const candidatureDetail = await programRepository.getCandidatureDetail(programProjectId);

          // Get program details, but only select what we need
          const programDetails = await this.getProgramDetailsForCandidature(candidatureDetail.program._id);

          // Combine the information without duplicate phases
          return stryMutAct_9fa48("9530") ? {} : (stryCov_9fa48("9530"), {
            ...candidatureDetail,
            programDetail: programDetails
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("9531")) {
          {}
        } else {
          stryCov_9fa48("9531");
          logger.error(`Error getting candidature details: ${error.message}`);
          throw error; // Propagate the error to be handled by the controller
        }
      }
    }
  }

  /**
   * Get program details specifically for a candidature, excluding phases
   * @param {string} programId - Program ID
   * @returns {Object} Program details without phases
   */
  async getProgramDetailsForCandidature(programId) {
    if (stryMutAct_9fa48("9533")) {
      {}
    } else {
      stryCov_9fa48("9533");
      try {
        if (stryMutAct_9fa48("9534")) {
          {}
        } else {
          stryCov_9fa48("9534");
          // Get base program data
          const program = await programRepository.findById(programId);
          if (stryMutAct_9fa48("9537") ? false : stryMutAct_9fa48("9536") ? true : stryMutAct_9fa48("9535") ? program : (stryCov_9fa48("9535", "9536", "9537"), !program)) {
            if (stryMutAct_9fa48("9538")) {
              {}
            } else {
              stryCov_9fa48("9538");
              throw new ProgramNotFoundError();
            }
          }

          // Format the program data
          const programData = stryMutAct_9fa48("9539") ? {} : (stryCov_9fa48("9539"), {
            ...program.toObject(),
            logoProgram: stryMutAct_9fa48("9542") ? program.logoProgram && "" : stryMutAct_9fa48("9541") ? false : stryMutAct_9fa48("9540") ? true : (stryCov_9fa48("9540", "9541", "9542"), program.logoProgram || ""),
            specificObjectives: stryMutAct_9fa48("9546") ? program.specificObjectives && "" : stryMutAct_9fa48("9545") ? false : stryMutAct_9fa48("9544") ? true : (stryCov_9fa48("9544", "9545", "9546"), program.specificObjectives || ""),
            projectManagerName: stryMutAct_9fa48("9550") ? program.projectManagerName && "" : stryMutAct_9fa48("9549") ? false : stryMutAct_9fa48("9548") ? true : (stryCov_9fa48("9548", "9549", "9550"), program.projectManagerName || ""),
            coordinatorName: stryMutAct_9fa48("9554") ? program.coordinatorName && "" : stryMutAct_9fa48("9553") ? false : stryMutAct_9fa48("9552") ? true : (stryCov_9fa48("9552", "9553", "9554"), program.coordinatorName || "")
          });

          // Get eligibility criteria
          const eligibilityCriteria = await CriteriaEligibility.find(stryMutAct_9fa48("9556") ? {} : (stryCov_9fa48("9556"), {
            programId: programId
          })).populate("standardFieldId");

          // Get assessment criteria
          const assessmentCriteria = await CriteriaAssessment.find(stryMutAct_9fa48("9558") ? {} : (stryCov_9fa48("9558"), {
            programId: programId
          })).populate("optionId");

          // Get imprints data
          let imprints = stryMutAct_9fa48("9560") ? ["Stryker was here"] : (stryCov_9fa48("9560"), []);
          if (stryMutAct_9fa48("9563") ? program.imprintIds || program.imprintIds.length > 0 : stryMutAct_9fa48("9562") ? false : stryMutAct_9fa48("9561") ? true : (stryCov_9fa48("9561", "9562", "9563"), program.imprintIds && (stryMutAct_9fa48("9566") ? program.imprintIds.length <= 0 : stryMutAct_9fa48("9565") ? program.imprintIds.length >= 0 : stryMutAct_9fa48("9564") ? true : (stryCov_9fa48("9564", "9565", "9566"), program.imprintIds.length > 0)))) {
            if (stryMutAct_9fa48("9567")) {
              {}
            } else {
              stryCov_9fa48("9567");
              imprints = await Imprint.find(stryMutAct_9fa48("9568") ? {} : (stryCov_9fa48("9568"), {
                _id: stryMutAct_9fa48("9569") ? {} : (stryCov_9fa48("9569"), {
                  $in: program.imprintIds
                })
              }));
            }
          }

          // Get institution data
          const institution = await Institution.findById(program.institutionId);

          // Return program details WITHOUT phases
          return stryMutAct_9fa48("9570") ? {} : (stryCov_9fa48("9570"), {
            program: programData,
            eligibilityCriteria,
            assessmentCriteria,
            phases: stryMutAct_9fa48("9571") ? ["Stryker was here"] : (stryCov_9fa48("9571"), []),
            // Explicitly set to empty array
            imprints,
            institution: stryMutAct_9fa48("9574") ? institution && null : stryMutAct_9fa48("9573") ? false : stryMutAct_9fa48("9572") ? true : (stryCov_9fa48("9572", "9573", "9574"), institution || null),
            targetInstitution: program.targetInstitutionId ? await Institution.findById(program.targetInstitutionId) : null
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("9575")) {
          {}
        } else {
          stryCov_9fa48("9575");
          logger.error(`Error fetching program details for candidature: ${error.message}`, error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get candidatures of a user for a program
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Array} List of candidatures with detailed information
   */
  async getUserCandidatures(programId, usagerId) {
    if (stryMutAct_9fa48("9577")) {
      {}
    } else {
      stryCov_9fa48("9577");
      return await programRepository.getUserCandidatures(programId, usagerId);
    }
  }

  /**
   * Get all candidatures of a user across all programs
   * @param {string} usagerId - User ID
   * @returns {Array} List of all candidatures with detailed information
   */
  async getAllUserCandidatures(usagerId) {
    if (stryMutAct_9fa48("9578")) {
      {}
    } else {
      stryCov_9fa48("9578");
      try {
        if (stryMutAct_9fa48("9579")) {
          {}
        } else {
          stryCov_9fa48("9579");
          return await programRepository.getAllUserCandidatures(usagerId);
        }
      } catch (error) {
        if (stryMutAct_9fa48("9580")) {
          {}
        } else {
          stryCov_9fa48("9580");
          logger.error(`Error getting user candidatures: ${error.message}`);
          throw error; // Propagate the error to be handled by the controller
        }
      }
    }
  }

  /**
   * Count active programs for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<number>} Count of active programs
   */
  async getActivePrograms(institutionId) {
    if (stryMutAct_9fa48("9582")) {
      {}
    } else {
      stryCov_9fa48("9582");
      try {
        if (stryMutAct_9fa48("9583")) {
          {}
        } else {
          stryCov_9fa48("9583");
          // Validation of ID
          if (stryMutAct_9fa48("9586") ? false : stryMutAct_9fa48("9585") ? true : stryMutAct_9fa48("9584") ? mongoose.Types.ObjectId.isValid(institutionId) : (stryCov_9fa48("9584", "9585", "9586"), !mongoose.Types.ObjectId.isValid(institutionId))) {
            if (stryMutAct_9fa48("9587")) {
              {}
            } else {
              stryCov_9fa48("9587");
              logger.error(`Invalid institution ID: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Counting active programs for institution: ${institutionId}`);

          // Count programs with status OPEN
          const activeCount = await Program.countDocuments(stryMutAct_9fa48("9590") ? {} : (stryCov_9fa48("9590"), {
            institutionId,
            status: ProgramStatus.OPEN
          }));
          logger.info(`Found ${activeCount} active programs for institution: ${institutionId}`);
          return activeCount;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9592")) {
          {}
        } else {
          stryCov_9fa48("9592");
          logger.error(`Error counting active programs: ${error.stack}`);
          if (stryMutAct_9fa48("9595") ? false : stryMutAct_9fa48("9594") ? true : (stryCov_9fa48("9594", "9595"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("9596")) {
              {}
            } else {
              stryCov_9fa48("9596");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get important variables for a program and user (OPTIMIZED VERSION)
   * @param {string} programId - Program ID
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Important variables grouped by imprint and dimension
   */
  async getImportantVariables(programId, usagerId) {
    if (stryMutAct_9fa48("9597")) {
      {}
    } else {
      stryCov_9fa48("9597");
      try {
        if (stryMutAct_9fa48("9598")) {
          {}
        } else {
          stryCov_9fa48("9598");
          logger.info(`Getting important variables for program: ${programId}, user: ${usagerId}`);

          // Get the program and verify it exists
          const program = await this.getById(programId);
          if (stryMutAct_9fa48("9602") ? false : stryMutAct_9fa48("9601") ? true : stryMutAct_9fa48("9600") ? program : (stryCov_9fa48("9600", "9601", "9602"), !program)) {
            if (stryMutAct_9fa48("9603")) {
              {}
            } else {
              stryCov_9fa48("9603");
              throw new ProgramNotFoundError();
            }
          }

          // 1. Get all program-project relationships for this program in one query
          const ProgramProject = require("../models/ProgramProject");
          const programProjects = await ProgramProject.find(stryMutAct_9fa48("9604") ? {} : (stryCov_9fa48("9604"), {
            programId
          })).select("projectId").lean();
          if (stryMutAct_9fa48("9608") ? !programProjects && programProjects.length === 0 : stryMutAct_9fa48("9607") ? false : stryMutAct_9fa48("9606") ? true : (stryCov_9fa48("9606", "9607", "9608"), (stryMutAct_9fa48("9609") ? programProjects : (stryCov_9fa48("9609"), !programProjects)) || (stryMutAct_9fa48("9611") ? programProjects.length !== 0 : stryMutAct_9fa48("9610") ? false : (stryCov_9fa48("9610", "9611"), programProjects.length === 0)))) {
            if (stryMutAct_9fa48("9612")) {
              {}
            } else {
              stryCov_9fa48("9612");
              return stryMutAct_9fa48("9613") ? {} : (stryCov_9fa48("9613"), {
                program: stryMutAct_9fa48("9614") ? {} : (stryCov_9fa48("9614"), {
                  id: program._id,
                  name: program.name
                }),
                imprints: stryMutAct_9fa48("9615") ? ["Stryker was here"] : (stryCov_9fa48("9615"), [])
              });
            }
          }
          const projectIds = programProjects.map(stryMutAct_9fa48("9616") ? () => undefined : (stryCov_9fa48("9616"), pp => pp.projectId));

          // 2. Get all exams for these projects and this user in one query
          const Exam = require("../models/Exam");
          const exams = await Exam.find(stryMutAct_9fa48("9617") ? {} : (stryCov_9fa48("9617"), {
            projectId: stryMutAct_9fa48("9618") ? {} : (stryCov_9fa48("9618"), {
              $in: projectIds
            }),
            usagerId: usagerId
          })).select("_id").lean();
          if (stryMutAct_9fa48("9622") ? !exams && exams.length === 0 : stryMutAct_9fa48("9621") ? false : stryMutAct_9fa48("9620") ? true : (stryCov_9fa48("9620", "9621", "9622"), (stryMutAct_9fa48("9623") ? exams : (stryCov_9fa48("9623"), !exams)) || (stryMutAct_9fa48("9625") ? exams.length !== 0 : stryMutAct_9fa48("9624") ? false : (stryCov_9fa48("9624", "9625"), exams.length === 0)))) {
            if (stryMutAct_9fa48("9626")) {
              {}
            } else {
              stryCov_9fa48("9626");
              return stryMutAct_9fa48("9627") ? {} : (stryCov_9fa48("9627"), {
                program: stryMutAct_9fa48("9628") ? {} : (stryCov_9fa48("9628"), {
                  id: program._id,
                  name: program.name
                }),
                imprints: stryMutAct_9fa48("9629") ? ["Stryker was here"] : (stryCov_9fa48("9629"), [])
              });
            }
          }
          const examIds = exams.map(stryMutAct_9fa48("9630") ? () => undefined : (stryCov_9fa48("9630"), exam => exam._id));

          // 3. Get answers with their basic information
          const Answer = require("../models/Answer");
          const answers = await Answer.find(stryMutAct_9fa48("9631") ? {} : (stryCov_9fa48("9631"), {
            examId: stryMutAct_9fa48("9632") ? {} : (stryCov_9fa48("9632"), {
              $in: examIds
            })
          })).select("optionId questionId").lean();

          // 4. Get all unique questionIds and optionIds
          const questionIds = stryMutAct_9fa48("9634") ? [] : (stryCov_9fa48("9634"), [...new Set(answers.map(stryMutAct_9fa48("9635") ? () => undefined : (stryCov_9fa48("9635"), a => a.questionId)))]);
          const optionIds = stryMutAct_9fa48("9636") ? [] : (stryCov_9fa48("9636"), [...new Set(stryMutAct_9fa48("9637") ? answers.map(a => a.optionId) : (stryCov_9fa48("9637"), answers.map(stryMutAct_9fa48("9638") ? () => undefined : (stryCov_9fa48("9638"), a => a.optionId)).filter(stryMutAct_9fa48("9639") ? () => undefined : (stryCov_9fa48("9639"), id => id))))]);

          // 5. Get all questions in a separate query
          const Question = require("../models/Question");
          const questions = await Question.find(stryMutAct_9fa48("9640") ? {} : (stryCov_9fa48("9640"), {
            _id: stryMutAct_9fa48("9641") ? {} : (stryCov_9fa48("9641"), {
              $in: questionIds
            })
          })).select("variableId").lean();

          // Create a map of questions for easy lookup
          const questionsMap = questions.reduce((map, question) => {
            if (stryMutAct_9fa48("9643")) {
              {}
            } else {
              stryCov_9fa48("9643");
              map[question._id.toString()] = question;
              return map;
            }
          }, {});

          // 6. Get all variables for these questions
          const variableIds = stryMutAct_9fa48("9644") ? questions.map(q => q.variableId) : (stryCov_9fa48("9644"), questions.map(stryMutAct_9fa48("9645") ? () => undefined : (stryCov_9fa48("9645"), q => q.variableId)).filter(stryMutAct_9fa48("9646") ? () => undefined : (stryCov_9fa48("9646"), id => id)));
          const Variable = require("../models/Variable");
          const variables = await Variable.find(stryMutAct_9fa48("9647") ? {} : (stryCov_9fa48("9647"), {
            _id: stryMutAct_9fa48("9648") ? {} : (stryCov_9fa48("9648"), {
              $in: variableIds
            }),
            children: stryMutAct_9fa48("9649") ? {} : (stryCov_9fa48("9649"), {
              $size: 0
            }) // Only leaf variables
          })).select("name parent children imprintId").lean();

          // Create a map of variables
          const variablesMap = variables.reduce((map, variable) => {
            if (stryMutAct_9fa48("9651")) {
              {}
            } else {
              stryCov_9fa48("9651");
              map[variable._id.toString()] = variable;
              return map;
            }
          }, {});

          // 7. Get all imprints for these variables
          const imprintIds = stryMutAct_9fa48("9652") ? variables.map(v => v.imprintId) : (stryCov_9fa48("9652"), variables.map(stryMutAct_9fa48("9653") ? () => undefined : (stryCov_9fa48("9653"), v => v.imprintId)).filter(stryMutAct_9fa48("9654") ? () => undefined : (stryCov_9fa48("9654"), id => id)));
          const Imprint = require("../models/Imprint");
          const imprintDocuments = await Imprint.find(stryMutAct_9fa48("9655") ? {} : (stryCov_9fa48("9655"), {
            _id: stryMutAct_9fa48("9656") ? {} : (stryCov_9fa48("9656"), {
              $in: imprintIds
            })
          })).select("name").lean();

          // Create a map of imprints
          const imprintsMap = imprintDocuments.reduce((map, imprint) => {
            if (stryMutAct_9fa48("9658")) {
              {}
            } else {
              stryCov_9fa48("9658");
              map[imprint._id.toString()] = imprint;
              return map;
            }
          }, {});

          // 8. Get all options in a separate query
          const Option = require("../models/Option");
          const options = await Option.find(stryMutAct_9fa48("9659") ? {} : (stryCov_9fa48("9659"), {
            _id: stryMutAct_9fa48("9660") ? {} : (stryCov_9fa48("9660"), {
              $in: optionIds
            }),
            value: stryMutAct_9fa48("9661") ? {} : (stryCov_9fa48("9661"), {
              $gte: 5
            }),
            isItImportant: stryMutAct_9fa48("9662") ? false : (stryCov_9fa48("9662"), true)
          })).lean();

          // Create a map of options
          const optionsMap = options.reduce((map, option) => {
            if (stryMutAct_9fa48("9663")) {
              {}
            } else {
              stryCov_9fa48("9663");
              map[option._id.toString()] = option;
              return map;
            }
          }, {});

          // 9. Combine all the data
          const validAnswers = stryMutAct_9fa48("9664") ? answers.map(answer => {
            const question = questionsMap[answer.questionId.toString()];
            const variable = variablesMap[question.variableId.toString()];
            const imprint = imprintsMap[variable.imprintId.toString()];
            const option = optionsMap[answer.optionId.toString()];
            return {
              variable,
              imprint,
              option
            };
          }) : (stryCov_9fa48("9664"), answers.filter(answer => {
            if (stryMutAct_9fa48("9665")) {
              {}
            } else {
              stryCov_9fa48("9665");
              const question = questionsMap[answer.questionId.toString()];
              if (stryMutAct_9fa48("9668") ? false : stryMutAct_9fa48("9667") ? true : stryMutAct_9fa48("9666") ? question : (stryCov_9fa48("9666", "9667", "9668"), !question)) return stryMutAct_9fa48("9669") ? true : (stryCov_9fa48("9669"), false);
              const variable = question.variableId ? variablesMap[question.variableId.toString()] : null;
              if (stryMutAct_9fa48("9672") ? !variable && !variable.imprintId : stryMutAct_9fa48("9671") ? false : stryMutAct_9fa48("9670") ? true : (stryCov_9fa48("9670", "9671", "9672"), (stryMutAct_9fa48("9673") ? variable : (stryCov_9fa48("9673"), !variable)) || (stryMutAct_9fa48("9674") ? variable.imprintId : (stryCov_9fa48("9674"), !variable.imprintId)))) return stryMutAct_9fa48("9675") ? true : (stryCov_9fa48("9675"), false);
              const option = answer.optionId ? optionsMap[answer.optionId.toString()] : null;
              if (stryMutAct_9fa48("9678") ? false : stryMutAct_9fa48("9677") ? true : stryMutAct_9fa48("9676") ? option : (stryCov_9fa48("9676", "9677", "9678"), !option)) return stryMutAct_9fa48("9679") ? true : (stryCov_9fa48("9679"), false);
              return stryMutAct_9fa48("9680") ? false : (stryCov_9fa48("9680"), true);
            }
          }).map(answer => {
            if (stryMutAct_9fa48("9681")) {
              {}
            } else {
              stryCov_9fa48("9681");
              const question = questionsMap[answer.questionId.toString()];
              const variable = variablesMap[question.variableId.toString()];
              const imprint = imprintsMap[variable.imprintId.toString()];
              const option = optionsMap[answer.optionId.toString()];
              return stryMutAct_9fa48("9682") ? {} : (stryCov_9fa48("9682"), {
                variable,
                imprint,
                option
              });
            }
          }));
          if (stryMutAct_9fa48("9685") ? validAnswers.length !== 0 : stryMutAct_9fa48("9684") ? false : stryMutAct_9fa48("9683") ? true : (stryCov_9fa48("9683", "9684", "9685"), validAnswers.length === 0)) {
            if (stryMutAct_9fa48("9686")) {
              {}
            } else {
              stryCov_9fa48("9686");
              return stryMutAct_9fa48("9687") ? {} : (stryCov_9fa48("9687"), {
                program: stryMutAct_9fa48("9688") ? {} : (stryCov_9fa48("9688"), {
                  id: program._id,
                  name: program.name
                }),
                imprints: stryMutAct_9fa48("9689") ? ["Stryker was here"] : (stryCov_9fa48("9689"), [])
              });
            }
          }

          // 10. Get all parent variables (dimensions) in one batch query
          const parentIds = stryMutAct_9fa48("9690") ? [] : (stryCov_9fa48("9690"), [...new Set(stryMutAct_9fa48("9691") ? validAnswers.map(answer => answer.variable.parent) : (stryCov_9fa48("9691"), validAnswers.map(stryMutAct_9fa48("9692") ? () => undefined : (stryCov_9fa48("9692"), answer => answer.variable.parent)).filter(stryMutAct_9fa48("9693") ? () => undefined : (stryCov_9fa48("9693"), id => id))))]);
          const parentVariables = {};
          if (stryMutAct_9fa48("9697") ? parentIds.length <= 0 : stryMutAct_9fa48("9696") ? parentIds.length >= 0 : stryMutAct_9fa48("9695") ? false : stryMutAct_9fa48("9694") ? true : (stryCov_9fa48("9694", "9695", "9696", "9697"), parentIds.length > 0)) {
            if (stryMutAct_9fa48("9698")) {
              {}
            } else {
              stryCov_9fa48("9698");
              const parents = await Variable.find(stryMutAct_9fa48("9699") ? {} : (stryCov_9fa48("9699"), {
                _id: stryMutAct_9fa48("9700") ? {} : (stryCov_9fa48("9700"), {
                  $in: parentIds
                }),
                parent: null // Only root parents (dimensions)
              })).select("_id name").lean();
              parents.forEach(parent => {
                if (stryMutAct_9fa48("9702")) {
                  {}
                } else {
                  stryCov_9fa48("9702");
                  parentVariables[parent._id.toString()] = parent;
                }
              });
            }
          }

          // 11. Group results efficiently
          const result = {};
          validAnswers.forEach(answer => {
            if (stryMutAct_9fa48("9703")) {
              {}
            } else {
              stryCov_9fa48("9703");
              const variable = answer.variable;
              const imprint = answer.imprint;
              const option = answer.option;
              const imprintId = imprint._id.toString();

              // Initialize imprint if not exists
              if (stryMutAct_9fa48("9706") ? false : stryMutAct_9fa48("9705") ? true : stryMutAct_9fa48("9704") ? result[imprintId] : (stryCov_9fa48("9704", "9705", "9706"), !result[imprintId])) {
                if (stryMutAct_9fa48("9707")) {
                  {}
                } else {
                  stryCov_9fa48("9707");
                  result[imprintId] = stryMutAct_9fa48("9708") ? {} : (stryCov_9fa48("9708"), {
                    imprint: stryMutAct_9fa48("9709") ? {} : (stryCov_9fa48("9709"), {
                      id: imprint._id,
                      name: stryMutAct_9fa48("9712") ? imprint.name && "Unknown Imprint" : stryMutAct_9fa48("9711") ? false : stryMutAct_9fa48("9710") ? true : (stryCov_9fa48("9710", "9711", "9712"), imprint.name || "Unknown Imprint")
                    }),
                    dimensions: {}
                  });
                }
              }

              // Determine dimension (use parent if exists, otherwise the variable itself)
              let dimensionVariable = variable;
              if (stryMutAct_9fa48("9716") ? variable.parent || parentVariables[variable.parent.toString()] : stryMutAct_9fa48("9715") ? false : stryMutAct_9fa48("9714") ? true : (stryCov_9fa48("9714", "9715", "9716"), variable.parent && parentVariables[variable.parent.toString()])) {
                if (stryMutAct_9fa48("9717")) {
                  {}
                } else {
                  stryCov_9fa48("9717");
                  dimensionVariable = parentVariables[variable.parent.toString()];
                }
              }
              const dimensionId = dimensionVariable._id.toString();

              // Initialize dimension if not exists
              if (stryMutAct_9fa48("9720") ? false : stryMutAct_9fa48("9719") ? true : stryMutAct_9fa48("9718") ? result[imprintId].dimensions[dimensionId] : (stryCov_9fa48("9718", "9719", "9720"), !result[imprintId].dimensions[dimensionId])) {
                if (stryMutAct_9fa48("9721")) {
                  {}
                } else {
                  stryCov_9fa48("9721");
                  result[imprintId].dimensions[dimensionId] = stryMutAct_9fa48("9722") ? {} : (stryCov_9fa48("9722"), {
                    dimension: stryMutAct_9fa48("9723") ? {} : (stryCov_9fa48("9723"), {
                      id: dimensionVariable._id,
                      name: stryMutAct_9fa48("9726") ? dimensionVariable.name && "Unknown Dimension" : stryMutAct_9fa48("9725") ? false : stryMutAct_9fa48("9724") ? true : (stryCov_9fa48("9724", "9725", "9726"), dimensionVariable.name || "Unknown Dimension")
                    }),
                    importantVariables: stryMutAct_9fa48("9728") ? ["Stryker was here"] : (stryCov_9fa48("9728"), [])
                  });
                }
              }

              // Check if variable already exists to avoid duplicates
              const existingVariable = result[imprintId].dimensions[dimensionId].importantVariables.find(stryMutAct_9fa48("9729") ? () => undefined : (stryCov_9fa48("9729"), v => stryMutAct_9fa48("9732") ? v.id.toString() !== variable._id.toString() : stryMutAct_9fa48("9731") ? false : stryMutAct_9fa48("9730") ? true : (stryCov_9fa48("9730", "9731", "9732"), v.id.toString() === variable._id.toString())));
              if (stryMutAct_9fa48("9735") ? false : stryMutAct_9fa48("9734") ? true : stryMutAct_9fa48("9733") ? existingVariable : (stryCov_9fa48("9733", "9734", "9735"), !existingVariable)) {
                if (stryMutAct_9fa48("9736")) {
                  {}
                } else {
                  stryCov_9fa48("9736");
                  result[imprintId].dimensions[dimensionId].importantVariables.push(stryMutAct_9fa48("9737") ? {} : (stryCov_9fa48("9737"), {
                    id: variable._id,
                    name: stryMutAct_9fa48("9740") ? variable.name && "Unknown Variable" : stryMutAct_9fa48("9739") ? false : stryMutAct_9fa48("9738") ? true : (stryCov_9fa48("9738", "9739", "9740"), variable.name || "Unknown Variable"),
                    value: option.value,
                    isItImportant: option.isItImportant
                  }));
                }
              }
            }
          });

          // 12. Convert to array format
          const imprints = Object.values(result).map(stryMutAct_9fa48("9742") ? () => undefined : (stryCov_9fa48("9742"), imprintData => stryMutAct_9fa48("9743") ? {} : (stryCov_9fa48("9743"), {
            ...imprintData,
            dimensions: Object.values(imprintData.dimensions)
          })));
          return stryMutAct_9fa48("9744") ? {} : (stryCov_9fa48("9744"), {
            program: stryMutAct_9fa48("9745") ? {} : (stryCov_9fa48("9745"), {
              id: program._id,
              name: program.name
            }),
            imprints
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("9746")) {
          {}
        } else {
          stryCov_9fa48("9746");
          logger.error(`Error getting important variables: ${error.message}`);
          throw error;
        }
      }
    }
  }
}
module.exports = new ProgramService();