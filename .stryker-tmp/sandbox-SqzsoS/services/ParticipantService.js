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
const Participant = require("../models/Participant");
const Program = require("../models/Program");
const {
  v4: uuidv4
} = require("uuid");
const logger = require("../logger");
const emailService = require("./emailService");
const {
  ParticipantStatus
} = require("../utils/enum");
const mongoose = require('mongoose');
const {
  ParticipantNotFoundError,
  ParticipantCreationFailedError,
  ParticipantAlreadyExistsError,
  InvalidCSVFormatError,
  InvalidStatusTransitionError
} = require("../exceptions/index");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const CustomError = require("../exceptions/CustomError");
const Exam = require("../models/Exam");
const Usager = require("../models/Usager");
const User = require("../models/User");
const ProgramNotFoundError = require("../exceptions/programs/ProgramNotFoundError");
const MissingRequiredFieldError = require("../exceptions/participant/MissingRequiredFieldError");

// Importation of the new error classes
const InvalidIdError = require("../exceptions/participant/InvalidIdError").default;
const ProgramServiceUnavailableError = require("../exceptions/participant/ProgramServiceUnavailableError");
const ParticipantsFetchError = require("../exceptions/participant/ParticipantsFetchError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const UserNotAffiliatedError = require("../exceptions/exam/UserNotAffiliatedError");
const MaxEvaluationsReachedError = require("../exceptions/exam/MaxEvaluationsReachedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const ProgramProject = require("../models/ProgramProject");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ParticipantRepository = require("../repositories/ParticipantRepository");
const ProgramRepository = require("../repositories/ProgramRepository");
const programService = require("./ParticipantService");
const Institution = require("../models/Institution");
const isValidObjectId = id => {
  if (stryMutAct_9fa48("7577")) {
    {}
  } else {
    stryCov_9fa48("7577");
    return mongoose.Types.ObjectId.isValid(id);
  }
};
class ParticipantService {
  /**
   * Creates a new participant
   * @param {Object} participantData - Participant data
   * @param {string} baseUrl - Application base URL for registration link
   * @returns {Promise<Object>} Created participant
   * @throws {ParticipantCreationFailedError} If creation fails
   * @throws {ParticipantAlreadyExistsError} If participant already exists for this program
   */
  async createParticipant(participantData) {
    if (stryMutAct_9fa48("7578")) {
      {}
    } else {
      stryCov_9fa48("7578");
      try {
        if (stryMutAct_9fa48("7579")) {
          {}
        } else {
          stryCov_9fa48("7579");
          // Check if program exists
          const program = await Program.findById(participantData.programId);
          if (stryMutAct_9fa48("7582") ? false : stryMutAct_9fa48("7581") ? true : stryMutAct_9fa48("7580") ? program : (stryCov_9fa48("7580", "7581", "7582"), !program)) {
            if (stryMutAct_9fa48("7583")) {
              {}
            } else {
              stryCov_9fa48("7583");
              throw new Error("Program not found");
            }
          }

          // Check if participant with this email already exists for the program
          const existingParticipant = await Participant.findOne(stryMutAct_9fa48("7585") ? {} : (stryCov_9fa48("7585"), {
            email: participantData.email,
            programId: participantData.programId
          }));
          if (stryMutAct_9fa48("7587") ? false : stryMutAct_9fa48("7586") ? true : (stryCov_9fa48("7586", "7587"), existingParticipant)) {
            if (stryMutAct_9fa48("7588")) {
              {}
            } else {
              stryCov_9fa48("7588");
              throw new ParticipantAlreadyExistsError();
            }
          }

          // Create participant
          const participant = new Participant(stryMutAct_9fa48("7589") ? {} : (stryCov_9fa48("7589"), {
            ...participantData,
            code: stryMutAct_9fa48("7591") ? uuidv4().toUpperCase() : stryMutAct_9fa48("7590") ? uuidv4().substring(0, 8).toLowerCase() : (stryCov_9fa48("7590", "7591"), uuidv4().substring(0, 8).toUpperCase()),
            status: ParticipantStatus.PENDING,
            promoterName: stryMutAct_9fa48("7594") ? participantData.promoterName && null : stryMutAct_9fa48("7593") ? false : stryMutAct_9fa48("7592") ? true : (stryCov_9fa48("7592", "7593", "7594"), participantData.promoterName || null),
            companyName: stryMutAct_9fa48("7597") ? participantData.companyName && null : stryMutAct_9fa48("7596") ? false : stryMutAct_9fa48("7595") ? true : (stryCov_9fa48("7595", "7596", "7597"), participantData.companyName || null)
          }));
          await participant.save();
          logger.info(`Participant created with ID: ${participant._id}`);
          try {
            if (stryMutAct_9fa48("7599")) {
              {}
            } else {
              stryCov_9fa48("7599");
              // Build registration URL
              const signupUrl = `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${participant.code}`;

              // Send invitation email
              await emailService.sendMailForInvitation(stryMutAct_9fa48("7601") ? {} : (stryCov_9fa48("7601"), {
                email: participant.email,
                programName: program.name,
                signupUrl,
                code: participant.code
              }));

              // Update participant status after email sent
              await this.updateParticipantStatus(participant._id, ParticipantStatus.INVITED);
              logger.info(`Invitation email sent to participant ${participant._id}`);
            }
          } catch (emailError) {
            if (stryMutAct_9fa48("7603")) {
              {}
            } else {
              stryCov_9fa48("7603");
              logger.error(`Failed to send invitation email: ${emailError.message}`);
              // Don't fail creation if email fails
              // Email can be sent later with sendInvitationEmail
            }
          }
          return participant;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7605")) {
          {}
        } else {
          stryCov_9fa48("7605");
          logger.error(`Failed to create participant: ${error.message}`);
          if (stryMutAct_9fa48("7608") ? false : stryMutAct_9fa48("7607") ? true : (stryCov_9fa48("7607", "7608"), error instanceof ParticipantAlreadyExistsError)) {
            if (stryMutAct_9fa48("7609")) {
              {}
            } else {
              stryCov_9fa48("7609");
              throw error;
            }
          }
          throw new ParticipantCreationFailedError();
        }
      }
    }
  }

  /**
   * retrieve participants by program
   * @param {string} programId - Program ID
   * @returns {Promise<Array>} list of participants
   */
  async getParticipantsByProgram(programId) {
    if (stryMutAct_9fa48("7610")) {
      {}
    } else {
      stryCov_9fa48("7610");
      try {
        if (stryMutAct_9fa48("7611")) {
          {}
        } else {
          stryCov_9fa48("7611");
          const participants = await (stryMutAct_9fa48("7612") ? Participant.find({
            programId
          }) : (stryCov_9fa48("7612"), Participant.find(stryMutAct_9fa48("7613") ? {} : (stryCov_9fa48("7613"), {
            programId
          })).sort(stryMutAct_9fa48("7614") ? {} : (stryCov_9fa48("7614"), {
            createdAt: stryMutAct_9fa48("7615") ? +1 : (stryCov_9fa48("7615"), -1)
          }))));
          return participants;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7616")) {
          {}
        } else {
          stryCov_9fa48("7616");
          logger.error(`Failed to get participants by program: ${error}`);
          throw error;
        }
      }
    }
  }

  /**
   * Creates multiple participants from an array of participant data
   * @param {Array<Object>} participantsDataArray - Array of participant data objects
   * @returns {Promise<Array<Object>>} Array of creation results with status and data
   */
  async createMultipleParticipants(participantsDataArray) {
    if (stryMutAct_9fa48("7618")) {
      {}
    } else {
      stryCov_9fa48("7618");
      const {
        validParticipants,
        errors
      } = await this.validateAndPrepareParticipants(participantsDataArray);
      if (stryMutAct_9fa48("7621") ? false : stryMutAct_9fa48("7620") ? true : stryMutAct_9fa48("7619") ? validParticipants.length : (stryCov_9fa48("7619", "7620", "7621"), !validParticipants.length)) return errors;
      try {
        if (stryMutAct_9fa48("7622")) {
          {}
        } else {
          stryCov_9fa48("7622");
          const createdParticipants = await ParticipantRepository.bulkCreate(validParticipants);
          this.sendInvitationsAsync(createdParticipants);
          return stryMutAct_9fa48("7623") ? [] : (stryCov_9fa48("7623"), [...this.formatSuccessResults(createdParticipants), ...errors]);
        }
      } catch (error) {
        if (stryMutAct_9fa48("7624")) {
          {}
        } else {
          stryCov_9fa48("7624");
          return stryMutAct_9fa48("7625") ? [] : (stryCov_9fa48("7625"), [...this.handleBulkCreateError(error, validParticipants), ...errors]);
        }
      }
    }
  }

  // ************Helpers**/
  async validateAndPrepareParticipants(participantsData) {
    if (stryMutAct_9fa48("7626")) {
      {}
    } else {
      stryCov_9fa48("7626");
      const validParticipants = stryMutAct_9fa48("7627") ? ["Stryker was here"] : (stryCov_9fa48("7627"), []);
      const errors = stryMutAct_9fa48("7628") ? ["Stryker was here"] : (stryCov_9fa48("7628"), []);
      for (const data of participantsData) {
        if (stryMutAct_9fa48("7629")) {
          {}
        } else {
          stryCov_9fa48("7629");
          try {
            if (stryMutAct_9fa48("7630")) {
              {}
            } else {
              stryCov_9fa48("7630");
              const validated = await this.validateData(data);
              validParticipants.push(stryMutAct_9fa48("7631") ? {} : (stryCov_9fa48("7631"), {
                ...validated,
                code: stryMutAct_9fa48("7633") ? uuidv4().toUpperCase() : stryMutAct_9fa48("7632") ? uuidv4().substring(0, 8).toLowerCase() : (stryCov_9fa48("7632", "7633"), uuidv4().substring(0, 8).toUpperCase()),
                status: ParticipantStatus.PENDING
              }));
            }
          } catch (error) {
            if (stryMutAct_9fa48("7634")) {
              {}
            } else {
              stryCov_9fa48("7634");
              errors.push(this.formatError(error, data));
            }
          }
        }
      }
      return stryMutAct_9fa48("7635") ? {} : (stryCov_9fa48("7635"), {
        validParticipants,
        errors
      });
    }
  }
  async validateData(data) {
    if (stryMutAct_9fa48("7636")) {
      {}
    } else {
      stryCov_9fa48("7636");
      // Verification of the obligated fields
      if (stryMutAct_9fa48("7639") ? false : stryMutAct_9fa48("7638") ? true : stryMutAct_9fa48("7637") ? data.email : (stryCov_9fa48("7637", "7638", "7639"), !data.email)) throw new MissingRequiredFieldError('email');
      if (stryMutAct_9fa48("7643") ? false : stryMutAct_9fa48("7642") ? true : stryMutAct_9fa48("7641") ? data.programId : (stryCov_9fa48("7641", "7642", "7643"), !data.programId)) throw new MissingRequiredFieldError('programId');

      // Validation of the format of ObjectId
      if (stryMutAct_9fa48("7647") ? false : stryMutAct_9fa48("7646") ? true : stryMutAct_9fa48("7645") ? mongoose.Types.ObjectId.isValid(data.programId) : (stryCov_9fa48("7645", "7646", "7647"), !mongoose.Types.ObjectId.isValid(data.programId))) {
        if (stryMutAct_9fa48("7648")) {
          {}
        } else {
          stryCov_9fa48("7648");
          throw new InvalidProgramIdError(data.programId);
        }
      }

      // Verification the existence of the program
      const programExists = await ProgramRepository.findById(data.programId);
      if (stryMutAct_9fa48("7651") ? false : stryMutAct_9fa48("7650") ? true : stryMutAct_9fa48("7649") ? programExists : (stryCov_9fa48("7649", "7650", "7651"), !programExists)) throw new ProgramNotFoundError(data.programId);
      return stryMutAct_9fa48("7652") ? {} : (stryCov_9fa48("7652"), {
        email: data.email,
        programId: data.programId,
        tel: stryMutAct_9fa48("7655") ? data.tel && null : stryMutAct_9fa48("7654") ? false : stryMutAct_9fa48("7653") ? true : (stryCov_9fa48("7653", "7654", "7655"), data.tel || null),
        promoterName: stryMutAct_9fa48("7658") ? data.promoterName && null : stryMutAct_9fa48("7657") ? false : stryMutAct_9fa48("7656") ? true : (stryCov_9fa48("7656", "7657", "7658"), data.promoterName || null),
        companyName: stryMutAct_9fa48("7661") ? data.companyName && null : stryMutAct_9fa48("7660") ? false : stryMutAct_9fa48("7659") ? true : (stryCov_9fa48("7659", "7660", "7661"), data.companyName || null)
      });
    }
  }
  formatError(error, data) {
    if (stryMutAct_9fa48("7662")) {
      {}
    } else {
      stryCov_9fa48("7662");
      const baseError = stryMutAct_9fa48("7663") ? {} : (stryCov_9fa48("7663"), {
        status: 'error',
        email: stryMutAct_9fa48("7667") ? data?.email && 'unknown' : stryMutAct_9fa48("7666") ? false : stryMutAct_9fa48("7665") ? true : (stryCov_9fa48("7665", "7666", "7667"), (stryMutAct_9fa48("7668") ? data.email : (stryCov_9fa48("7668"), data?.email)) || 'unknown'),
        programId: stryMutAct_9fa48("7672") ? data?.programId && 'unknown' : stryMutAct_9fa48("7671") ? false : stryMutAct_9fa48("7670") ? true : (stryCov_9fa48("7670", "7671", "7672"), (stryMutAct_9fa48("7673") ? data.programId : (stryCov_9fa48("7673"), data?.programId)) || 'unknown'),
        details: error.message
      });
      if (stryMutAct_9fa48("7677") ? error instanceof MissingRequiredFieldError && error instanceof ProgramNotFoundError : stryMutAct_9fa48("7676") ? false : stryMutAct_9fa48("7675") ? true : (stryCov_9fa48("7675", "7676", "7677"), error instanceof MissingRequiredFieldError || error instanceof ProgramNotFoundError)) {
        if (stryMutAct_9fa48("7678")) {
          {}
        } else {
          stryCov_9fa48("7678");
          return stryMutAct_9fa48("7679") ? {} : (stryCov_9fa48("7679"), {
            ...baseError,
            error: error.message
          });
        }
      }
      return stryMutAct_9fa48("7680") ? {} : (stryCov_9fa48("7680"), {
        ...baseError,
        error: 'Validation failed',
        stack: (stryMutAct_9fa48("7684") ? process.env.NODE_ENV !== 'development' : stryMutAct_9fa48("7683") ? false : stryMutAct_9fa48("7682") ? true : (stryCov_9fa48("7682", "7683", "7684"), process.env.NODE_ENV === 'development')) ? error.stack : undefined
      });
    }
  }
  formatSuccessResults(participants) {
    if (stryMutAct_9fa48("7686")) {
      {}
    } else {
      stryCov_9fa48("7686");
      return participants.map(stryMutAct_9fa48("7687") ? () => undefined : (stryCov_9fa48("7687"), p => stryMutAct_9fa48("7688") ? {} : (stryCov_9fa48("7688"), {
        status: 'success',
        data: p,
        email: p.email,
        message: 'Participant created successfully'
      })));
    }
  }
  handleBulkCreateError(error, participants) {
    if (stryMutAct_9fa48("7691")) {
      {}
    } else {
      stryCov_9fa48("7691");
      return (stryMutAct_9fa48("7694") ? error.code !== 11000 : stryMutAct_9fa48("7693") ? false : stryMutAct_9fa48("7692") ? true : (stryCov_9fa48("7692", "7693", "7694"), error.code === 11000)) ? participants.map(stryMutAct_9fa48("7695") ? () => undefined : (stryCov_9fa48("7695"), p => this.formatDuplicateError(p))) : participants.map(stryMutAct_9fa48("7696") ? () => undefined : (stryCov_9fa48("7696"), p => this.formatDatabaseError(p, error)));
    }
  }
  formatDuplicateError(participant) {
    if (stryMutAct_9fa48("7697")) {
      {}
    } else {
      stryCov_9fa48("7697");
      return stryMutAct_9fa48("7698") ? {} : (stryCov_9fa48("7698"), {
        status: 'error',
        email: participant.email,
        error: 'Participant already exists',
        details: 'Duplicate key error'
      });
    }
  }
  formatDatabaseError(participant, error) {
    if (stryMutAct_9fa48("7702")) {
      {}
    } else {
      stryCov_9fa48("7702");
      return stryMutAct_9fa48("7703") ? {} : (stryCov_9fa48("7703"), {
        status: 'error',
        email: participant.email,
        error: 'Database operation failed',
        details: error.message
      });
    }
  }
  async sendInvitationsAsync(participants) {
    if (stryMutAct_9fa48("7706")) {
      {}
    } else {
      stryCov_9fa48("7706");
      try {
        if (stryMutAct_9fa48("7707")) {
          {}
        } else {
          stryCov_9fa48("7707");
          await Promise.all(participants.map(stryMutAct_9fa48("7708") ? () => undefined : (stryCov_9fa48("7708"), p => emailService.sendMailForInvitation(stryMutAct_9fa48("7709") ? {} : (stryCov_9fa48("7709"), {
            email: p.email,
            signupUrl: `${process.env.CONFIRM_ACCOUNT_LINK}/register?code=${p.code}`
          })))));
        }
      } catch (emailError) {
        if (stryMutAct_9fa48("7711")) {
          {}
        } else {
          stryCov_9fa48("7711");
          logger.error('Batch email sending failed', emailError);
        }
      }
    }
  }
  //******Helpers end **/

  /**
   * retrieve participant by code
   * @param {string} code - unique code of participant
   * @returns {Promise<Object>} participant
   * @throws {ParticipantNotFoundError} if participant not found
   * @throws {ProgramNotFoundError} if the program associated doesn't exist
   */
  async getParticipantByCode(code) {
    if (stryMutAct_9fa48("7713")) {
      {}
    } else {
      stryCov_9fa48("7713");
      try {
        if (stryMutAct_9fa48("7714")) {
          {}
        } else {
          stryCov_9fa48("7714");
          // Check that the code is valid (not empty or undefined)
          if (stryMutAct_9fa48("7717") ? false : stryMutAct_9fa48("7716") ? true : stryMutAct_9fa48("7715") ? code : (stryCov_9fa48("7715", "7716", "7717"), !code)) {
            if (stryMutAct_9fa48("7718")) {
              {}
            } else {
              stryCov_9fa48("7718");
              throw new ParticipantNotFoundError();
            }
          }
          const participant = await Participant.findOne(stryMutAct_9fa48("7719") ? {} : (stryCov_9fa48("7719"), {
            code
          }));
          if (stryMutAct_9fa48("7722") ? false : stryMutAct_9fa48("7721") ? true : stryMutAct_9fa48("7720") ? participant : (stryCov_9fa48("7720", "7721", "7722"), !participant)) {
            if (stryMutAct_9fa48("7723")) {
              {}
            } else {
              stryCov_9fa48("7723");
              throw new ParticipantNotFoundError();
            }
          }

          // Check that the associated program exists
          if (stryMutAct_9fa48("7725") ? false : stryMutAct_9fa48("7724") ? true : (stryCov_9fa48("7724", "7725"), participant.programId)) {
            if (stryMutAct_9fa48("7726")) {
              {}
            } else {
              stryCov_9fa48("7726");
              const program = await Program.findById(participant.programId);
              if (stryMutAct_9fa48("7729") ? false : stryMutAct_9fa48("7728") ? true : stryMutAct_9fa48("7727") ? program : (stryCov_9fa48("7727", "7728", "7729"), !program)) {
                if (stryMutAct_9fa48("7730")) {
                  {}
                } else {
                  stryCov_9fa48("7730");
                  logger.warn(`Program with ID ${participant.programId} not found for participant with code ${code}`);
                  throw new ProgramNotFoundError();
                }
              }
            }
          }
          return participant;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7732")) {
          {}
        } else {
          stryCov_9fa48("7732");
          logger.error(`Failed to get participant by code: ${error.message}`);

          // Propagate specific errors
          if (stryMutAct_9fa48("7736") ? error instanceof ParticipantNotFoundError && error instanceof ProgramNotFoundError : stryMutAct_9fa48("7735") ? false : stryMutAct_9fa48("7734") ? true : (stryCov_9fa48("7734", "7735", "7736"), error instanceof ParticipantNotFoundError || error instanceof ProgramNotFoundError)) {
            if (stryMutAct_9fa48("7737")) {
              {}
            } else {
              stryCov_9fa48("7737");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Checks if status transition is valid
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   * @returns {boolean} True if transition is valid, false otherwise
   */
  isValidStatusTransition(currentStatus, newStatus) {
    if (stryMutAct_9fa48("7738")) {
      {}
    } else {
      stryCov_9fa48("7738");
      const validTransitions = stryMutAct_9fa48("7739") ? {} : (stryCov_9fa48("7739"), {
        [ParticipantStatus.PENDING]: stryMutAct_9fa48("7740") ? [] : (stryCov_9fa48("7740"), [ParticipantStatus.INVITED]),
        [ParticipantStatus.INVITED]: stryMutAct_9fa48("7741") ? [] : (stryCov_9fa48("7741"), [ParticipantStatus.REGISTERED]),
        [ParticipantStatus.REGISTERED]: stryMutAct_9fa48("7742") ? [] : (stryCov_9fa48("7742"), [ParticipantStatus.COMPLETED]),
        [ParticipantStatus.COMPLETED]: stryMutAct_9fa48("7743") ? ["Stryker was here"] : (stryCov_9fa48("7743"), [])
      });
      return stryMutAct_9fa48("7746") ? validTransitions[currentStatus]?.includes(newStatus) && false : stryMutAct_9fa48("7745") ? false : stryMutAct_9fa48("7744") ? true : (stryCov_9fa48("7744", "7745", "7746"), (stryMutAct_9fa48("7747") ? validTransitions[currentStatus].includes(newStatus) : (stryCov_9fa48("7747"), validTransitions[currentStatus]?.includes(newStatus))) || (stryMutAct_9fa48("7748") ? true : (stryCov_9fa48("7748"), false)));
    }
  }

  /**
   * Updates participant status
   * @param {string} participantId - Participant ID
   * @param {string} newStatus - New status
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   * @throws {InvalidStatusTransitionError} If status transition is invalid
   */
  async updateParticipantStatus(participantId, newStatus) {
    if (stryMutAct_9fa48("7749")) {
      {}
    } else {
      stryCov_9fa48("7749");
      try {
        if (stryMutAct_9fa48("7750")) {
          {}
        } else {
          stryCov_9fa48("7750");
          const participant = await Participant.findById(participantId);
          if (stryMutAct_9fa48("7753") ? false : stryMutAct_9fa48("7752") ? true : stryMutAct_9fa48("7751") ? participant : (stryCov_9fa48("7751", "7752", "7753"), !participant)) {
            if (stryMutAct_9fa48("7754")) {
              {}
            } else {
              stryCov_9fa48("7754");
              throw new ParticipantNotFoundError();
            }
          }

          // Check if status transition is valid
          if (stryMutAct_9fa48("7757") ? false : stryMutAct_9fa48("7756") ? true : stryMutAct_9fa48("7755") ? this.isValidStatusTransition(participant.status, newStatus) : (stryCov_9fa48("7755", "7756", "7757"), !this.isValidStatusTransition(participant.status, newStatus))) {
            if (stryMutAct_9fa48("7758")) {
              {}
            } else {
              stryCov_9fa48("7758");
              throw new InvalidStatusTransitionError(participant.status, newStatus);
            }
          }

          // Update status and associated timestamps
          participant.status = newStatus;

          // Update timestamps based on new status
          if (stryMutAct_9fa48("7761") ? newStatus !== ParticipantStatus.INVITED : stryMutAct_9fa48("7760") ? false : stryMutAct_9fa48("7759") ? true : (stryCov_9fa48("7759", "7760", "7761"), newStatus === ParticipantStatus.INVITED)) {
            if (stryMutAct_9fa48("7762")) {
              {}
            } else {
              stryCov_9fa48("7762");
              participant.invitationSentAt = new Date();
            }
          } else if (stryMutAct_9fa48("7765") ? newStatus !== ParticipantStatus.REGISTERED : stryMutAct_9fa48("7764") ? false : stryMutAct_9fa48("7763") ? true : (stryCov_9fa48("7763", "7764", "7765"), newStatus === ParticipantStatus.REGISTERED)) {
            if (stryMutAct_9fa48("7766")) {
              {}
            } else {
              stryCov_9fa48("7766");
              participant.registeredAt = new Date();
            }
          } else if (stryMutAct_9fa48("7769") ? newStatus !== ParticipantStatus.COMPLETED : stryMutAct_9fa48("7768") ? false : stryMutAct_9fa48("7767") ? true : (stryCov_9fa48("7767", "7768", "7769"), newStatus === ParticipantStatus.COMPLETED)) {
            if (stryMutAct_9fa48("7770")) {
              {}
            } else {
              stryCov_9fa48("7770");
              participant.completedAt = new Date();
            }
          }
          await participant.save();
          logger.info(`Participant ${participantId} status updated to ${newStatus}`);
          return participant;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7772")) {
          {}
        } else {
          stryCov_9fa48("7772");
          logger.error(`Failed to update participant status: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Links a user to a participant
   * @param {string} code - Participant code
   * @param {string} usagerId - User ID
   * @returns {Promise<Object>} Updated participant
   * @throws {ParticipantNotFoundError} If participant not found
   */
  async linkUsagerToParticipant(code, usagerId) {
    if (stryMutAct_9fa48("7774")) {
      {}
    } else {
      stryCov_9fa48("7774");
      try {
        if (stryMutAct_9fa48("7775")) {
          {}
        } else {
          stryCov_9fa48("7775");
          const participant = await Participant.findOne(stryMutAct_9fa48("7776") ? {} : (stryCov_9fa48("7776"), {
            code
          }));
          if (stryMutAct_9fa48("7779") ? false : stryMutAct_9fa48("7778") ? true : stryMutAct_9fa48("7777") ? participant : (stryCov_9fa48("7777", "7778", "7779"), !participant)) {
            if (stryMutAct_9fa48("7780")) {
              {}
            } else {
              stryCov_9fa48("7780");
              throw new ParticipantNotFoundError();
            }
          }

          // Update the participant
          participant.usagerId = usagerId;

          // Update status if necessary
          if (stryMutAct_9fa48("7783") ? participant.status === ParticipantStatus.INVITED && participant.status === ParticipantStatus.PENDING : stryMutAct_9fa48("7782") ? false : stryMutAct_9fa48("7781") ? true : (stryCov_9fa48("7781", "7782", "7783"), (stryMutAct_9fa48("7785") ? participant.status !== ParticipantStatus.INVITED : stryMutAct_9fa48("7784") ? false : (stryCov_9fa48("7784", "7785"), participant.status === ParticipantStatus.INVITED)) || (stryMutAct_9fa48("7787") ? participant.status !== ParticipantStatus.PENDING : stryMutAct_9fa48("7786") ? false : (stryCov_9fa48("7786", "7787"), participant.status === ParticipantStatus.PENDING)))) {
            if (stryMutAct_9fa48("7788")) {
              {}
            } else {
              stryCov_9fa48("7788");
              await this.updateParticipantStatus(participant._id, ParticipantStatus.REGISTERED);
            }
          } else {
            if (stryMutAct_9fa48("7789")) {
              {}
            } else {
              stryCov_9fa48("7789");
              await participant.save();
            }
          }
          logger.info(`Linked usager ${usagerId} to participant ${participant._id}`);
          return participant;
        }
      } catch (error) {
        if (stryMutAct_9fa48("7791")) {
          {}
        } else {
          stryCov_9fa48("7791");
          logger.error(`Failed to link usager to participant: ${error.message}`);
          throw error;
        }
      }
    }
  }
  /**
   * Checks if a user can take an exam for a given project
   * @param {string} usagerId - User ID
   * @param {string} projectId - Project ID
   * @returns {Promise<Object>} Information about remaining evaluations
   * @throws {UsagerNotFoundError} If the user doesn't exist
   */
  async canUserTakeExam(usagerId, projectId) {
    if (stryMutAct_9fa48("7793")) {
      {}
    } else {
      stryCov_9fa48("7793");
      try {
        if (stryMutAct_9fa48("7794")) {
          {}
        } else {
          stryCov_9fa48("7794");
          // Get the user
          const usager = await UsagerRepository.getUsagerById(usagerId);
          if (stryMutAct_9fa48("7797") ? false : stryMutAct_9fa48("7796") ? true : stryMutAct_9fa48("7795") ? usager : (stryCov_9fa48("7795", "7796", "7797"), !usager)) {
            if (stryMutAct_9fa48("7798")) {
              {}
            } else {
              stryCov_9fa48("7798");
              logger.warn(`User not found: ${usagerId}`);
              throw new UsagerNotFoundError();
            }
          }

          // Get the user account associated with the usager to get the email
          const user = await User.findById(usager.user_id[0]._id);
          if (stryMutAct_9fa48("7802") ? false : stryMutAct_9fa48("7801") ? true : stryMutAct_9fa48("7800") ? user : (stryCov_9fa48("7800", "7801", "7802"), !user)) {
            if (stryMutAct_9fa48("7803")) {
              {}
            } else {
              stryCov_9fa48("7803");
              logger.warn(`User account associated with usager ${usagerId} not found`);
              throw new UsagerNotFoundError("User account associated with usager not found");
            }
          }

          // Get all program-project relationships for this project
          const programProjects = await ProgramProject.find(stryMutAct_9fa48("7806") ? {} : (stryCov_9fa48("7806"), {
            projectId
          }));

          // if the project is not associated with any program, allow the exam without limit
          if (stryMutAct_9fa48("7809") ? !programProjects && programProjects.length === 0 : stryMutAct_9fa48("7808") ? false : stryMutAct_9fa48("7807") ? true : (stryCov_9fa48("7807", "7808", "7809"), (stryMutAct_9fa48("7810") ? programProjects : (stryCov_9fa48("7810"), !programProjects)) || (stryMutAct_9fa48("7812") ? programProjects.length !== 0 : stryMutAct_9fa48("7811") ? false : (stryCov_9fa48("7811", "7812"), programProjects.length === 0)))) {
            if (stryMutAct_9fa48("7813")) {
              {}
            } else {
              stryCov_9fa48("7813");
              return stryMutAct_9fa48("7814") ? {} : (stryCov_9fa48("7814"), {
                remainingEvaluations: stryMutAct_9fa48("7815") ? +1 : (stryCov_9fa48("7815"), -1),
                // Unlimited
                message: "Project not associated with any program, no evaluation limit"
              });
            }
          }

          // Get all programs associated with this project
          const programIds = programProjects.map(stryMutAct_9fa48("7817") ? () => undefined : (stryCov_9fa48("7817"), pp => pp.programId));
          const programs = await Program.find(stryMutAct_9fa48("7818") ? {} : (stryCov_9fa48("7818"), {
            _id: stryMutAct_9fa48("7819") ? {} : (stryCov_9fa48("7819"), {
              $in: programIds
            })
          }));

          // Check if the user is a participant in any of these programs
          let userProgram = null;
          let participant = null;
          for (const program of programs) {
            if (stryMutAct_9fa48("7820")) {
              {}
            } else {
              stryCov_9fa48("7820");
              const tempParticipant = await Participant.findOne(stryMutAct_9fa48("7821") ? {} : (stryCov_9fa48("7821"), {
                email: user.email,
                programId: program._id
              }));
              if (stryMutAct_9fa48("7823") ? false : stryMutAct_9fa48("7822") ? true : (stryCov_9fa48("7822", "7823"), tempParticipant)) {
                if (stryMutAct_9fa48("7824")) {
                  {}
                } else {
                  stryCov_9fa48("7824");
                  userProgram = program;
                  participant = tempParticipant;
                  break;
                }
              }
            }
          }

          // if the user is not affiliated with any program, allow the exam without limit
          if (stryMutAct_9fa48("7827") ? false : stryMutAct_9fa48("7826") ? true : stryMutAct_9fa48("7825") ? participant : (stryCov_9fa48("7825", "7826", "7827"), !participant)) {
            if (stryMutAct_9fa48("7828")) {
              {}
            } else {
              stryCov_9fa48("7828");
              return stryMutAct_9fa48("7829") ? {} : (stryCov_9fa48("7829"), {
                remainingEvaluations: stryMutAct_9fa48("7830") ? +1 : (stryCov_9fa48("7830"), -1),
                // Unlimited
                message: "User not affiliated with any program, no evaluation limit"
              });
            }
          }

          // Get the maximum number of evaluations allowed from the program
          const maxEvaluations = userProgram.numberOfEvaluationsForParticipant;

          // If the limit is 0 or negative, consider there is no limit
          if (stryMutAct_9fa48("7835") ? maxEvaluations > 0 : stryMutAct_9fa48("7834") ? maxEvaluations < 0 : stryMutAct_9fa48("7833") ? false : stryMutAct_9fa48("7832") ? true : (stryCov_9fa48("7832", "7833", "7834", "7835"), maxEvaluations <= 0)) {
            if (stryMutAct_9fa48("7836")) {
              {}
            } else {
              stryCov_9fa48("7836");
              return stryMutAct_9fa48("7837") ? {} : (stryCov_9fa48("7837"), {
                remainingEvaluations: stryMutAct_9fa48("7838") ? +1 : (stryCov_9fa48("7838"), -1),
                // Unlimited
                message: "No evaluation limit defined for this program"
              });
            }
          }

          // Count the number of exams already taken by the user for this project
          const examCount = await Exam.countDocuments(stryMutAct_9fa48("7840") ? {} : (stryCov_9fa48("7840"), {
            usagerId: usagerId,
            projectId: projectId
          }));

          // Check if the user can take another exam
          if (stryMutAct_9fa48("7844") ? examCount < maxEvaluations : stryMutAct_9fa48("7843") ? examCount > maxEvaluations : stryMutAct_9fa48("7842") ? false : stryMutAct_9fa48("7841") ? true : (stryCov_9fa48("7841", "7842", "7843", "7844"), examCount >= maxEvaluations)) {
            if (stryMutAct_9fa48("7845")) {
              {}
            } else {
              stryCov_9fa48("7845");
              const message = `User has already taken the maximum number of evaluations (${maxEvaluations}) for this project`;
              logger.warn(message);
              throw new MaxEvaluationsReachedError(message);
            }
          }
          return stryMutAct_9fa48("7847") ? {} : (stryCov_9fa48("7847"), {
            remainingEvaluations: stryMutAct_9fa48("7848") ? maxEvaluations + examCount : (stryCov_9fa48("7848"), maxEvaluations - examCount),
            message: `User can take an evaluation (${examCount}/${maxEvaluations} completed)`
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("7850")) {
          {}
        } else {
          stryCov_9fa48("7850");
          logger.error(`Error checking user exams: ${error.message}`);
          throw error; // Propagate the error to be handled by the controller
        }
      }
    }
  }

  /**
   * Get all participants from programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Array>} List of participants
   */
  async getParticipantsByInstitutionId(institutionId) {
    if (stryMutAct_9fa48("7852")) {
      {}
    } else {
      stryCov_9fa48("7852");
      try {
        if (stryMutAct_9fa48("7853")) {
          {}
        } else {
          stryCov_9fa48("7853");
          // Validation ID
          if (stryMutAct_9fa48("7856") ? false : stryMutAct_9fa48("7855") ? true : stryMutAct_9fa48("7854") ? isValidObjectId(institutionId) : (stryCov_9fa48("7854", "7855", "7856"), !isValidObjectId(institutionId))) {
            if (stryMutAct_9fa48("7857")) {
              {}
            } else {
              stryCov_9fa48("7857");
              logger.error(`Invalid institution ID format: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Getting participants for institution ID: ${institutionId}`);

          // Get programs
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("7862") ? false : stryMutAct_9fa48("7861") ? true : stryMutAct_9fa48("7860") ? programs : (stryCov_9fa48("7860", "7861", "7862"), !programs)) {
            if (stryMutAct_9fa48("7863")) {
              {}
            } else {
              stryCov_9fa48("7863");
              logger.error(`Program service returned null for institution: ${institutionId}`);
              throw new ProgramServiceUnavailableError();
            }
          }
          if (stryMutAct_9fa48("7867") ? programs.length !== 0 : stryMutAct_9fa48("7866") ? false : stryMutAct_9fa48("7865") ? true : (stryCov_9fa48("7865", "7866", "7867"), programs.length === 0)) {
            if (stryMutAct_9fa48("7868")) {
              {}
            } else {
              stryCov_9fa48("7868");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("7870") ? ["Stryker was here"] : (stryCov_9fa48("7870"), []);
            }
          }
          logger.info(`Found ${programs.length} programs for institution: ${institutionId}`);

          // Retrieving participants
          try {
            if (stryMutAct_9fa48("7872")) {
              {}
            } else {
              stryCov_9fa48("7872");
              const participantsArrays = await Promise.all(programs.map(program => {
                if (stryMutAct_9fa48("7873")) {
                  {}
                } else {
                  stryCov_9fa48("7873");
                  logger.info(`Fetching participants for program: ${program._id}`);
                  return this.getParticipantsByProgram(program._id);
                }
              }));
              const allParticipants = participantsArrays.flat();
              logger.info(`Found ${allParticipants.length} total participants for institution: ${institutionId}`);
              return allParticipants;
            }
          } catch (fetchError) {
            if (stryMutAct_9fa48("7876")) {
              {}
            } else {
              stryCov_9fa48("7876");
              logger.error(`Error fetching participants: ${fetchError.message}`);
              throw new ParticipantsFetchError();
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("7878")) {
          {}
        } else {
          stryCov_9fa48("7878");
          logger.error(`Failed to get participants: ${error.stack}`);
          if (stryMutAct_9fa48("7881") ? false : stryMutAct_9fa48("7880") ? true : (stryCov_9fa48("7880", "7881"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("7882")) {
              {}
            } else {
              stryCov_9fa48("7882");
              throw error; // Propagate custom errors
            }
          }
          throw new ParticipantsFetchError(); // Capture unexpected errors
        }
      }
    }
  }

  /**
   * Get participant count evolution for an institution
   * @param {string} institutionId - Institution ID
   * @param {number} daysInterval - Number of days to compare (default: 1 day)
   * @returns {Promise<Object>} Evolution data
   */
  async getParticipantCountEvolution(institutionId, daysInterval = 1) {
    if (stryMutAct_9fa48("7883")) {
      {}
    } else {
      stryCov_9fa48("7883");
      try {
        if (stryMutAct_9fa48("7884")) {
          {}
        } else {
          stryCov_9fa48("7884");
          logger.info(`Getting participant count evolution for institution ID: ${institutionId}`);

          // Get current date and previous date
          const currentDate = new Date();
          const previousDate = new Date();
          stryMutAct_9fa48("7886") ? previousDate.setTime(previousDate.getDate() - daysInterval) : (stryCov_9fa48("7886"), previousDate.setDate(stryMutAct_9fa48("7887") ? previousDate.getDate() + daysInterval : (stryCov_9fa48("7887"), previousDate.getDate() - daysInterval)));

          // Format dates to start/end of days
          const today = new Date(stryMutAct_9fa48("7888") ? currentDate.setMinutes(23, 59, 59, 999) : (stryCov_9fa48("7888"), currentDate.setHours(23, 59, 59, 999)));
          const startOfToday = new Date(currentDate);
          stryMutAct_9fa48("7889") ? startOfToday.setMinutes(0, 0, 0, 0) : (stryCov_9fa48("7889"), startOfToday.setHours(0, 0, 0, 0));
          const previousDay = new Date(stryMutAct_9fa48("7890") ? previousDate.setMinutes(23, 59, 59, 999) : (stryCov_9fa48("7890"), previousDate.setHours(23, 59, 59, 999)));
          const startOfPreviousDay = new Date(previousDate);
          stryMutAct_9fa48("7891") ? startOfPreviousDay.setMinutes(0, 0, 0, 0) : (stryCov_9fa48("7891"), startOfPreviousDay.setHours(0, 0, 0, 0));

          // Get programs of the institution
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("7894") ? !programs && programs.length === 0 : stryMutAct_9fa48("7893") ? false : stryMutAct_9fa48("7892") ? true : (stryCov_9fa48("7892", "7893", "7894"), (stryMutAct_9fa48("7895") ? programs : (stryCov_9fa48("7895"), !programs)) || (stryMutAct_9fa48("7897") ? programs.length !== 0 : stryMutAct_9fa48("7896") ? false : (stryCov_9fa48("7896", "7897"), programs.length === 0)))) {
            if (stryMutAct_9fa48("7898")) {
              {}
            } else {
              stryCov_9fa48("7898");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("7900") ? {} : (stryCov_9fa48("7900"), {
                currentCount: 0,
                previousCount: 0,
                difference: 0,
                percentageChange: 0,
                trend: 'stable'
              });
            }
          }
          const programIds = programs.map(stryMutAct_9fa48("7902") ? () => undefined : (stryCov_9fa48("7902"), program => program._id));

          // Count all participants until today
          const currentTotalCount = await Participant.countDocuments(stryMutAct_9fa48("7903") ? {} : (stryCov_9fa48("7903"), {
            programId: stryMutAct_9fa48("7904") ? {} : (stryCov_9fa48("7904"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("7905") ? {} : (stryCov_9fa48("7905"), {
              $lte: today
            })
          }));

          // Count all participants until previous day
          const previousTotalCount = await Participant.countDocuments(stryMutAct_9fa48("7906") ? {} : (stryCov_9fa48("7906"), {
            programId: stryMutAct_9fa48("7907") ? {} : (stryCov_9fa48("7907"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("7908") ? {} : (stryCov_9fa48("7908"), {
              $lte: previousDay
            })
          }));

          // Count participants added today
          const todayCount = await Participant.countDocuments(stryMutAct_9fa48("7909") ? {} : (stryCov_9fa48("7909"), {
            programId: stryMutAct_9fa48("7910") ? {} : (stryCov_9fa48("7910"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("7911") ? {} : (stryCov_9fa48("7911"), {
              $gte: startOfToday,
              $lte: today
            })
          }));

          // Count participants added on previous day
          const previousDayCount = await Participant.countDocuments(stryMutAct_9fa48("7912") ? {} : (stryCov_9fa48("7912"), {
            programId: stryMutAct_9fa48("7913") ? {} : (stryCov_9fa48("7913"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("7914") ? {} : (stryCov_9fa48("7914"), {
              $gte: startOfPreviousDay,
              $lte: previousDay
            })
          }));

          // Calculate difference and percentage change
          const difference = stryMutAct_9fa48("7915") ? todayCount + previousDayCount : (stryCov_9fa48("7915"), todayCount - previousDayCount);
          let percentageChange = 0;
          if (stryMutAct_9fa48("7919") ? previousDayCount <= 0 : stryMutAct_9fa48("7918") ? previousDayCount >= 0 : stryMutAct_9fa48("7917") ? false : stryMutAct_9fa48("7916") ? true : (stryCov_9fa48("7916", "7917", "7918", "7919"), previousDayCount > 0)) {
            if (stryMutAct_9fa48("7920")) {
              {}
            } else {
              stryCov_9fa48("7920");
              percentageChange = stryMutAct_9fa48("7921") ? (todayCount - previousDayCount) / previousDayCount / 100 : (stryCov_9fa48("7921"), (stryMutAct_9fa48("7922") ? (todayCount - previousDayCount) * previousDayCount : (stryCov_9fa48("7922"), (stryMutAct_9fa48("7923") ? todayCount + previousDayCount : (stryCov_9fa48("7923"), todayCount - previousDayCount)) / previousDayCount)) * 100);
            }
          } else if (stryMutAct_9fa48("7927") ? todayCount <= 0 : stryMutAct_9fa48("7926") ? todayCount >= 0 : stryMutAct_9fa48("7925") ? false : stryMutAct_9fa48("7924") ? true : (stryCov_9fa48("7924", "7925", "7926", "7927"), todayCount > 0)) {
            if (stryMutAct_9fa48("7928")) {
              {}
            } else {
              stryCov_9fa48("7928");
              percentageChange = 100; // If previous day had 0, and today has some, that's 100% increase
            }
          }

          // Determine trend
          let trend = 'stable';
          if (stryMutAct_9fa48("7933") ? percentageChange <= 0 : stryMutAct_9fa48("7932") ? percentageChange >= 0 : stryMutAct_9fa48("7931") ? false : stryMutAct_9fa48("7930") ? true : (stryCov_9fa48("7930", "7931", "7932", "7933"), percentageChange > 0)) {
            if (stryMutAct_9fa48("7934")) {
              {}
            } else {
              stryCov_9fa48("7934");
              trend = 'increasing';
            }
          } else if (stryMutAct_9fa48("7939") ? percentageChange >= 0 : stryMutAct_9fa48("7938") ? percentageChange <= 0 : stryMutAct_9fa48("7937") ? false : stryMutAct_9fa48("7936") ? true : (stryCov_9fa48("7936", "7937", "7938", "7939"), percentageChange < 0)) {
            if (stryMutAct_9fa48("7940")) {
              {}
            } else {
              stryCov_9fa48("7940");
              trend = 'decreasing';
            }
          }
          return stryMutAct_9fa48("7942") ? {} : (stryCov_9fa48("7942"), {
            currentTotalCount,
            previousTotalCount,
            todayCount,
            previousDayCount,
            difference,
            percentageChange: parseFloat(percentageChange.toFixed(2)),
            trend
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("7943")) {
          {}
        } else {
          stryCov_9fa48("7943");
          logger.error(`Error in getParticipantCountEvolution: ${error.stack}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get selection rate of participants for all programs of an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Object>} Selection rate data
   */
  async getParticipantSelectionRate(institutionId, includeDetails = stryMutAct_9fa48("7945") ? true : (stryCov_9fa48("7945"), false)) {
    if (stryMutAct_9fa48("7946")) {
      {}
    } else {
      stryCov_9fa48("7946");
      try {
        if (stryMutAct_9fa48("7947")) {
          {}
        } else {
          stryCov_9fa48("7947");
          logger.info(`Getting participant selection rate for institution ID: ${institutionId}`);

          // Get programs of the institution
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("7951") ? !programs && programs.length === 0 : stryMutAct_9fa48("7950") ? false : stryMutAct_9fa48("7949") ? true : (stryCov_9fa48("7949", "7950", "7951"), (stryMutAct_9fa48("7952") ? programs : (stryCov_9fa48("7952"), !programs)) || (stryMutAct_9fa48("7954") ? programs.length !== 0 : stryMutAct_9fa48("7953") ? false : (stryCov_9fa48("7953", "7954"), programs.length === 0)))) {
            if (stryMutAct_9fa48("7955")) {
              {}
            } else {
              stryCov_9fa48("7955");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("7957") ? {} : (stryCov_9fa48("7957"), {
                totalParticipants: 0,
                selectedParticipants: 0,
                selectionRate: 0,
                programsAnalyzed: 0
              });
            }
          }
          const programIds = programs.map(stryMutAct_9fa48("7958") ? () => undefined : (stryCov_9fa48("7958"), program => program._id));

          // Count total registered participants (those who have at least started the process)
          const totalParticipants = await Participant.countDocuments(stryMutAct_9fa48("7959") ? {} : (stryCov_9fa48("7959"), {
            programId: stryMutAct_9fa48("7960") ? {} : (stryCov_9fa48("7960"), {
              $in: programIds
            }),
            status: stryMutAct_9fa48("7961") ? {} : (stryCov_9fa48("7961"), {
              $in: stryMutAct_9fa48("7962") ? [] : (stryCov_9fa48("7962"), [ParticipantStatus.REGISTERED, ParticipantStatus.PROCESSING, ParticipantStatus.SELECTED, ParticipantStatus.REJECTED, ParticipantStatus.COMPLETED])
            })
          }));

          // Count selected participants (those who have been selected after evaluation)
          const selectedParticipants = await Participant.countDocuments(stryMutAct_9fa48("7963") ? {} : (stryCov_9fa48("7963"), {
            programId: stryMutAct_9fa48("7964") ? {} : (stryCov_9fa48("7964"), {
              $in: programIds
            }),
            status: stryMutAct_9fa48("7965") ? {} : (stryCov_9fa48("7965"), {
              $in: stryMutAct_9fa48("7966") ? [] : (stryCov_9fa48("7966"), [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED])
            })
          }));

          // Calculate selection rate
          let selectionRate = 0;
          if (stryMutAct_9fa48("7970") ? totalParticipants <= 0 : stryMutAct_9fa48("7969") ? totalParticipants >= 0 : stryMutAct_9fa48("7968") ? false : stryMutAct_9fa48("7967") ? true : (stryCov_9fa48("7967", "7968", "7969", "7970"), totalParticipants > 0)) {
            if (stryMutAct_9fa48("7971")) {
              {}
            } else {
              stryCov_9fa48("7971");
              selectionRate = stryMutAct_9fa48("7972") ? selectedParticipants / totalParticipants / 100 : (stryCov_9fa48("7972"), (stryMutAct_9fa48("7973") ? selectedParticipants * totalParticipants : (stryCov_9fa48("7973"), selectedParticipants / totalParticipants)) * 100);
            }
          }

          // Get monthly comparison for trend analysis
          const currentDate = new Date();
          const lastMonthDate = new Date();
          stryMutAct_9fa48("7974") ? lastMonthDate.setFullYear(lastMonthDate.getMonth() - 1) : (stryCov_9fa48("7974"), lastMonthDate.setMonth(stryMutAct_9fa48("7975") ? lastMonthDate.getMonth() + 1 : (stryCov_9fa48("7975"), lastMonthDate.getMonth() - 1)));

          // Selection rate for previous month
          const lastMonthTotalParticipants = await Participant.countDocuments(stryMutAct_9fa48("7976") ? {} : (stryCov_9fa48("7976"), {
            programId: stryMutAct_9fa48("7977") ? {} : (stryCov_9fa48("7977"), {
              $in: programIds
            }),
            status: stryMutAct_9fa48("7978") ? {} : (stryCov_9fa48("7978"), {
              $in: stryMutAct_9fa48("7979") ? [] : (stryCov_9fa48("7979"), [ParticipantStatus.REGISTERED, ParticipantStatus.PROCESSING, ParticipantStatus.SELECTED, ParticipantStatus.REJECTED, ParticipantStatus.COMPLETED])
            }),
            createdAt: stryMutAct_9fa48("7980") ? {} : (stryCov_9fa48("7980"), {
              $lte: lastMonthDate
            })
          }));
          const lastMonthSelectedParticipants = await Participant.countDocuments(stryMutAct_9fa48("7981") ? {} : (stryCov_9fa48("7981"), {
            programId: stryMutAct_9fa48("7982") ? {} : (stryCov_9fa48("7982"), {
              $in: programIds
            }),
            status: stryMutAct_9fa48("7983") ? {} : (stryCov_9fa48("7983"), {
              $in: stryMutAct_9fa48("7984") ? [] : (stryCov_9fa48("7984"), [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED])
            }),
            createdAt: stryMutAct_9fa48("7985") ? {} : (stryCov_9fa48("7985"), {
              $lte: lastMonthDate
            })
          }));
          let lastMonthSelectionRate = 0;
          if (stryMutAct_9fa48("7989") ? lastMonthTotalParticipants <= 0 : stryMutAct_9fa48("7988") ? lastMonthTotalParticipants >= 0 : stryMutAct_9fa48("7987") ? false : stryMutAct_9fa48("7986") ? true : (stryCov_9fa48("7986", "7987", "7988", "7989"), lastMonthTotalParticipants > 0)) {
            if (stryMutAct_9fa48("7990")) {
              {}
            } else {
              stryCov_9fa48("7990");
              lastMonthSelectionRate = stryMutAct_9fa48("7991") ? lastMonthSelectedParticipants / lastMonthTotalParticipants / 100 : (stryCov_9fa48("7991"), (stryMutAct_9fa48("7992") ? lastMonthSelectedParticipants * lastMonthTotalParticipants : (stryCov_9fa48("7992"), lastMonthSelectedParticipants / lastMonthTotalParticipants)) * 100);
            }
          }

          // Calculate change in selection rate
          const selectionRateChange = stryMutAct_9fa48("7993") ? selectionRate + lastMonthSelectionRate : (stryCov_9fa48("7993"), selectionRate - lastMonthSelectionRate);

          // Determine trend
          let trend = 'stable';
          if (stryMutAct_9fa48("7998") ? selectionRateChange <= 0 : stryMutAct_9fa48("7997") ? selectionRateChange >= 0 : stryMutAct_9fa48("7996") ? false : stryMutAct_9fa48("7995") ? true : (stryCov_9fa48("7995", "7996", "7997", "7998"), selectionRateChange > 0)) {
            if (stryMutAct_9fa48("7999")) {
              {}
            } else {
              stryCov_9fa48("7999");
              trend = 'increasing';
            }
          } else if (stryMutAct_9fa48("8004") ? selectionRateChange >= 0 : stryMutAct_9fa48("8003") ? selectionRateChange <= 0 : stryMutAct_9fa48("8002") ? false : stryMutAct_9fa48("8001") ? true : (stryCov_9fa48("8001", "8002", "8003", "8004"), selectionRateChange < 0)) {
            if (stryMutAct_9fa48("8005")) {
              {}
            } else {
              stryCov_9fa48("8005");
              trend = 'decreasing';
            }
          }

          // If details are requested, get the selection rates by program
          let programDetails = stryMutAct_9fa48("8007") ? ["Stryker was here"] : (stryCov_9fa48("8007"), []);
          if (stryMutAct_9fa48("8009") ? false : stryMutAct_9fa48("8008") ? true : (stryCov_9fa48("8008", "8009"), includeDetails)) {
            if (stryMutAct_9fa48("8010")) {
              {}
            } else {
              stryCov_9fa48("8010");
              const programDetailsPromises = programs.map(stryMutAct_9fa48("8011") ? () => undefined : (stryCov_9fa48("8011"), program => this.getSelectionRateByProgram(program._id)));
              programDetails = await Promise.all(programDetailsPromises);

              // Add program name for better readability
              programDetails = programDetails.map(stryMutAct_9fa48("8012") ? () => undefined : (stryCov_9fa48("8012"), (detail, index) => stryMutAct_9fa48("8013") ? {} : (stryCov_9fa48("8013"), {
                ...detail,
                programName: programs[index].name
              })));
            }
          }
          return stryMutAct_9fa48("8014") ? {} : (stryCov_9fa48("8014"), {
            totalParticipants,
            selectedParticipants,
            selectionRate: parseFloat(selectionRate.toFixed(2)),
            lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
            selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
            trend,
            programsAnalyzed: programs.length,
            programDetails: includeDetails ? programDetails : undefined
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8015")) {
          {}
        } else {
          stryCov_9fa48("8015");
          logger.error(`Error in getParticipantSelectionRate: ${error.stack}`);
          throw error;
        }
      }
    }
  }

  // Add this method to get the selection rates by program

  async getSelectionRateByProgram(programId) {
    if (stryMutAct_9fa48("8017")) {
      {}
    } else {
      stryCov_9fa48("8017");
      const totalParticipants = await Participant.countDocuments(stryMutAct_9fa48("8018") ? {} : (stryCov_9fa48("8018"), {
        programId: programId,
        status: stryMutAct_9fa48("8019") ? {} : (stryCov_9fa48("8019"), {
          $in: stryMutAct_9fa48("8020") ? [] : (stryCov_9fa48("8020"), [ParticipantStatus.REGISTERED, ParticipantStatus.PROCESSING, ParticipantStatus.SELECTED, ParticipantStatus.REJECTED, ParticipantStatus.COMPLETED])
        })
      }));
      const selectedParticipants = await Participant.countDocuments(stryMutAct_9fa48("8021") ? {} : (stryCov_9fa48("8021"), {
        programId: programId,
        status: stryMutAct_9fa48("8022") ? {} : (stryCov_9fa48("8022"), {
          $in: stryMutAct_9fa48("8023") ? [] : (stryCov_9fa48("8023"), [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED])
        })
      }));
      let selectionRate = 0;
      if (stryMutAct_9fa48("8027") ? totalParticipants <= 0 : stryMutAct_9fa48("8026") ? totalParticipants >= 0 : stryMutAct_9fa48("8025") ? false : stryMutAct_9fa48("8024") ? true : (stryCov_9fa48("8024", "8025", "8026", "8027"), totalParticipants > 0)) {
        if (stryMutAct_9fa48("8028")) {
          {}
        } else {
          stryCov_9fa48("8028");
          selectionRate = stryMutAct_9fa48("8029") ? selectedParticipants / totalParticipants / 100 : (stryCov_9fa48("8029"), (stryMutAct_9fa48("8030") ? selectedParticipants * totalParticipants : (stryCov_9fa48("8030"), selectedParticipants / totalParticipants)) * 100);
        }
      }
      return stryMutAct_9fa48("8031") ? {} : (stryCov_9fa48("8031"), {
        programId,
        totalParticipants,
        selectedParticipants,
        selectionRate: parseFloat(selectionRate.toFixed(2))
      });
    }
  }

  /**
   * Get global selection rate of participants across all programs
   * @returns {Promise<Object>} Global selection rate data
   */
  async getGlobalParticipantSelectionRate() {
    if (stryMutAct_9fa48("8032")) {
      {}
    } else {
      stryCov_9fa48("8032");
      try {
        if (stryMutAct_9fa48("8033")) {
          {}
        } else {
          stryCov_9fa48("8033");
          logger.info('Getting global participant selection rate');

          // Count total registered participants (those who have at least started the process)
          const totalParticipants = await Participant.countDocuments(stryMutAct_9fa48("8035") ? {} : (stryCov_9fa48("8035"), {
            status: stryMutAct_9fa48("8036") ? {} : (stryCov_9fa48("8036"), {
              $in: stryMutAct_9fa48("8037") ? [] : (stryCov_9fa48("8037"), [ParticipantStatus.REGISTERED, ParticipantStatus.PROCESSING, ParticipantStatus.SELECTED, ParticipantStatus.REJECTED, ParticipantStatus.COMPLETED])
            })
          }));

          // Count selected participants (those who have been selected after evaluation)
          const selectedParticipants = await Participant.countDocuments(stryMutAct_9fa48("8038") ? {} : (stryCov_9fa48("8038"), {
            status: stryMutAct_9fa48("8039") ? {} : (stryCov_9fa48("8039"), {
              $in: stryMutAct_9fa48("8040") ? [] : (stryCov_9fa48("8040"), [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED])
            })
          }));

          // Calculate selection rate
          let selectionRate = 0;
          if (stryMutAct_9fa48("8044") ? totalParticipants <= 0 : stryMutAct_9fa48("8043") ? totalParticipants >= 0 : stryMutAct_9fa48("8042") ? false : stryMutAct_9fa48("8041") ? true : (stryCov_9fa48("8041", "8042", "8043", "8044"), totalParticipants > 0)) {
            if (stryMutAct_9fa48("8045")) {
              {}
            } else {
              stryCov_9fa48("8045");
              selectionRate = stryMutAct_9fa48("8046") ? selectedParticipants / totalParticipants / 100 : (stryCov_9fa48("8046"), (stryMutAct_9fa48("8047") ? selectedParticipants * totalParticipants : (stryCov_9fa48("8047"), selectedParticipants / totalParticipants)) * 100);
            }
          }

          // Get monthly comparison for trend analysis
          const currentDate = new Date();
          const lastMonthDate = new Date();
          stryMutAct_9fa48("8048") ? lastMonthDate.setFullYear(lastMonthDate.getMonth() - 1) : (stryCov_9fa48("8048"), lastMonthDate.setMonth(stryMutAct_9fa48("8049") ? lastMonthDate.getMonth() + 1 : (stryCov_9fa48("8049"), lastMonthDate.getMonth() - 1)));

          // Selection rate for previous month
          const lastMonthTotalParticipants = await Participant.countDocuments(stryMutAct_9fa48("8050") ? {} : (stryCov_9fa48("8050"), {
            status: stryMutAct_9fa48("8051") ? {} : (stryCov_9fa48("8051"), {
              $in: stryMutAct_9fa48("8052") ? [] : (stryCov_9fa48("8052"), [ParticipantStatus.REGISTERED, ParticipantStatus.PROCESSING, ParticipantStatus.SELECTED, ParticipantStatus.REJECTED, ParticipantStatus.COMPLETED])
            }),
            createdAt: stryMutAct_9fa48("8053") ? {} : (stryCov_9fa48("8053"), {
              $lte: lastMonthDate
            })
          }));
          const lastMonthSelectedParticipants = await Participant.countDocuments(stryMutAct_9fa48("8054") ? {} : (stryCov_9fa48("8054"), {
            status: stryMutAct_9fa48("8055") ? {} : (stryCov_9fa48("8055"), {
              $in: stryMutAct_9fa48("8056") ? [] : (stryCov_9fa48("8056"), [ParticipantStatus.SELECTED, ParticipantStatus.COMPLETED])
            }),
            createdAt: stryMutAct_9fa48("8057") ? {} : (stryCov_9fa48("8057"), {
              $lte: lastMonthDate
            })
          }));
          let lastMonthSelectionRate = 0;
          if (stryMutAct_9fa48("8061") ? lastMonthTotalParticipants <= 0 : stryMutAct_9fa48("8060") ? lastMonthTotalParticipants >= 0 : stryMutAct_9fa48("8059") ? false : stryMutAct_9fa48("8058") ? true : (stryCov_9fa48("8058", "8059", "8060", "8061"), lastMonthTotalParticipants > 0)) {
            if (stryMutAct_9fa48("8062")) {
              {}
            } else {
              stryCov_9fa48("8062");
              lastMonthSelectionRate = stryMutAct_9fa48("8063") ? lastMonthSelectedParticipants / lastMonthTotalParticipants / 100 : (stryCov_9fa48("8063"), (stryMutAct_9fa48("8064") ? lastMonthSelectedParticipants * lastMonthTotalParticipants : (stryCov_9fa48("8064"), lastMonthSelectedParticipants / lastMonthTotalParticipants)) * 100);
            }
          }

          // Calculate change in selection rate
          const selectionRateChange = stryMutAct_9fa48("8065") ? selectionRate + lastMonthSelectionRate : (stryCov_9fa48("8065"), selectionRate - lastMonthSelectionRate);

          // Determine trend
          let trend = 'stable';
          if (stryMutAct_9fa48("8070") ? selectionRateChange <= 0 : stryMutAct_9fa48("8069") ? selectionRateChange >= 0 : stryMutAct_9fa48("8068") ? false : stryMutAct_9fa48("8067") ? true : (stryCov_9fa48("8067", "8068", "8069", "8070"), selectionRateChange > 0)) {
            if (stryMutAct_9fa48("8071")) {
              {}
            } else {
              stryCov_9fa48("8071");
              trend = 'increasing';
            }
          } else if (stryMutAct_9fa48("8076") ? selectionRateChange >= 0 : stryMutAct_9fa48("8075") ? selectionRateChange <= 0 : stryMutAct_9fa48("8074") ? false : stryMutAct_9fa48("8073") ? true : (stryCov_9fa48("8073", "8074", "8075", "8076"), selectionRateChange < 0)) {
            if (stryMutAct_9fa48("8077")) {
              {}
            } else {
              stryCov_9fa48("8077");
              trend = 'decreasing';
            }
          }

          // Count total programs
          const totalPrograms = await Program.countDocuments({});
          return stryMutAct_9fa48("8079") ? {} : (stryCov_9fa48("8079"), {
            totalParticipants,
            selectedParticipants,
            selectionRate: parseFloat(selectionRate.toFixed(2)),
            lastMonthSelectionRate: parseFloat(lastMonthSelectionRate.toFixed(2)),
            selectionRateChange: parseFloat(selectionRateChange.toFixed(2)),
            trend,
            totalPrograms
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8080")) {
          {}
        } else {
          stryCov_9fa48("8080");
          logger.error(`Error in getGlobalParticipantSelectionRate: ${error.stack}`);
          throw error;
        }
      }
    }
  }

  /**
   * Compare selection rates between institutions
   * @param {number} limit - Number of top institutions to return (default: 10)
   * @returns {Promise<Array>} Comparison data between institutions
   */
  async compareInstitutionSelectionRates(limit = 10) {
    if (stryMutAct_9fa48("8082")) {
      {}
    } else {
      stryCov_9fa48("8082");
      try {
        if (stryMutAct_9fa48("8083")) {
          {}
        } else {
          stryCov_9fa48("8083");
          logger.info(`Comparing selection rates between institutions (limit: ${limit})`);

          // Get all institutions
          const institutions = await Institution.find({}).limit(limit);

          // Calculate selection rate for each institution
          const institutionRatesPromises = institutions.map(async institution => {
            if (stryMutAct_9fa48("8085")) {
              {}
            } else {
              stryCov_9fa48("8085");
              const selectionRateData = await this.getParticipantSelectionRate(institution._id);
              return stryMutAct_9fa48("8086") ? {} : (stryCov_9fa48("8086"), {
                institutionId: institution._id,
                institutionName: institution.name,
                selectionRate: selectionRateData.selectionRate,
                totalParticipants: selectionRateData.totalParticipants,
                selectedParticipants: selectionRateData.selectedParticipants,
                trend: selectionRateData.trend
              });
            }
          });
          let institutionRates = await Promise.all(institutionRatesPromises);

          // Sort by selection rate (highest first)
          institutionRates = stryMutAct_9fa48("8087") ? institutionRates : (stryCov_9fa48("8087"), institutionRates.sort(stryMutAct_9fa48("8088") ? () => undefined : (stryCov_9fa48("8088"), (a, b) => stryMutAct_9fa48("8089") ? b.selectionRate + a.selectionRate : (stryCov_9fa48("8089"), b.selectionRate - a.selectionRate))));

          // Calculate global average for comparison
          const globalData = await this.getGlobalParticipantSelectionRate();
          const globalAverage = globalData.selectionRate;
          return stryMutAct_9fa48("8090") ? {} : (stryCov_9fa48("8090"), {
            institutions: institutionRates,
            globalAverage,
            highestRate: (stryMutAct_9fa48("8094") ? institutionRates.length <= 0 : stryMutAct_9fa48("8093") ? institutionRates.length >= 0 : stryMutAct_9fa48("8092") ? false : stryMutAct_9fa48("8091") ? true : (stryCov_9fa48("8091", "8092", "8093", "8094"), institutionRates.length > 0)) ? institutionRates[0].selectionRate : 0,
            lowestRate: (stryMutAct_9fa48("8098") ? institutionRates.length <= 0 : stryMutAct_9fa48("8097") ? institutionRates.length >= 0 : stryMutAct_9fa48("8096") ? false : stryMutAct_9fa48("8095") ? true : (stryCov_9fa48("8095", "8096", "8097", "8098"), institutionRates.length > 0)) ? institutionRates[stryMutAct_9fa48("8099") ? institutionRates.length + 1 : (stryCov_9fa48("8099"), institutionRates.length - 1)].selectionRate : 0
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8100")) {
          {}
        } else {
          stryCov_9fa48("8100");
          logger.error(`Error in compareInstitutionSelectionRates: ${error.stack}`);
          throw error;
        }
      }
    }
  }

  /**
   * Calculate the growth rate of participants for an institution
   * @param {string} institutionId - ID of the institution
   * @param {number} periodInDays - Period to calculate growth rate (default: 30 days)
   * @returns {Promise<Object>} Growth rate data
   */
  async getParticipantGrowthRate(institutionId, periodInDays = 30) {
    if (stryMutAct_9fa48("8102")) {
      {}
    } else {
      stryCov_9fa48("8102");
      try {
        if (stryMutAct_9fa48("8103")) {
          {}
        } else {
          stryCov_9fa48("8103");
          // Validation of ID
          if (stryMutAct_9fa48("8106") ? false : stryMutAct_9fa48("8105") ? true : stryMutAct_9fa48("8104") ? isValidObjectId(institutionId) : (stryCov_9fa48("8104", "8105", "8106"), !isValidObjectId(institutionId))) {
            if (stryMutAct_9fa48("8107")) {
              {}
            } else {
              stryCov_9fa48("8107");
              logger.error(`Invalid institution ID format: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Calculating growth rate for institution ID: ${institutionId} over ${periodInDays} days`);

          // Retrieving institution programs
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("8112") ? false : stryMutAct_9fa48("8111") ? true : stryMutAct_9fa48("8110") ? programs : (stryCov_9fa48("8110", "8111", "8112"), !programs)) {
            if (stryMutAct_9fa48("8113")) {
              {}
            } else {
              stryCov_9fa48("8113");
              logger.error(`Program service returned null for institution: ${institutionId}`);
              throw new ProgramServiceUnavailableError();
            }
          }
          if (stryMutAct_9fa48("8117") ? programs.length !== 0 : stryMutAct_9fa48("8116") ? false : stryMutAct_9fa48("8115") ? true : (stryCov_9fa48("8115", "8116", "8117"), programs.length === 0)) {
            if (stryMutAct_9fa48("8118")) {
              {}
            } else {
              stryCov_9fa48("8118");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("8120") ? {} : (stryCov_9fa48("8120"), {
                growthRate: 0,
                currentCount: 0,
                previousCount: 0,
                periodInDays: periodInDays
              });
            }
          }
          const programIds = programs.map(stryMutAct_9fa48("8121") ? () => undefined : (stryCov_9fa48("8121"), program => program._id));

          // Current date
          const currentDate = new Date();

          // Previous date (periodInDays days ago)
          const previousDate = new Date();
          stryMutAct_9fa48("8122") ? previousDate.setTime(previousDate.getDate() - periodInDays) : (stryCov_9fa48("8122"), previousDate.setDate(stryMutAct_9fa48("8123") ? previousDate.getDate() + periodInDays : (stryCov_9fa48("8123"), previousDate.getDate() - periodInDays)));

          // Current number of participants
          const currentCount = await Participant.countDocuments(stryMutAct_9fa48("8124") ? {} : (stryCov_9fa48("8124"), {
            programId: stryMutAct_9fa48("8125") ? {} : (stryCov_9fa48("8125"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8126") ? {} : (stryCov_9fa48("8126"), {
              $lte: currentDate
            })
          }));

          // Number of participants at the previous date
          const previousCount = await Participant.countDocuments(stryMutAct_9fa48("8127") ? {} : (stryCov_9fa48("8127"), {
            programId: stryMutAct_9fa48("8128") ? {} : (stryCov_9fa48("8128"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8129") ? {} : (stryCov_9fa48("8129"), {
              $lte: previousDate
            })
          }));

          // Growth rate calculation
          let growthRate = 0;
          if (stryMutAct_9fa48("8133") ? previousCount <= 0 : stryMutAct_9fa48("8132") ? previousCount >= 0 : stryMutAct_9fa48("8131") ? false : stryMutAct_9fa48("8130") ? true : (stryCov_9fa48("8130", "8131", "8132", "8133"), previousCount > 0)) {
            if (stryMutAct_9fa48("8134")) {
              {}
            } else {
              stryCov_9fa48("8134");
              // Formula: ((current value - previous value) / previous value) * 100
              growthRate = stryMutAct_9fa48("8135") ? (currentCount - previousCount) / previousCount / 100 : (stryCov_9fa48("8135"), (stryMutAct_9fa48("8136") ? (currentCount - previousCount) * previousCount : (stryCov_9fa48("8136"), (stryMutAct_9fa48("8137") ? currentCount + previousCount : (stryCov_9fa48("8137"), currentCount - previousCount)) / previousCount)) * 100);
            }
          } else if (stryMutAct_9fa48("8141") ? currentCount <= 0 : stryMutAct_9fa48("8140") ? currentCount >= 0 : stryMutAct_9fa48("8139") ? false : stryMutAct_9fa48("8138") ? true : (stryCov_9fa48("8138", "8139", "8140", "8141"), currentCount > 0)) {
            if (stryMutAct_9fa48("8142")) {
              {}
            } else {
              stryCov_9fa48("8142");
              // If no participants before but there are now, growth is considered 100%
              growthRate = 100;
            }
          }

          // Round to 2 decimal places
          growthRate = stryMutAct_9fa48("8143") ? Math.round(growthRate * 100) * 100 : (stryCov_9fa48("8143"), Math.round(stryMutAct_9fa48("8144") ? growthRate / 100 : (stryCov_9fa48("8144"), growthRate * 100)) / 100);
          logger.info(`Growth rate calculated: ${growthRate}% for institution: ${institutionId}`);
          return stryMutAct_9fa48("8146") ? {} : (stryCov_9fa48("8146"), {
            growthRate,
            currentCount,
            previousCount,
            periodInDays
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8147")) {
          {}
        } else {
          stryCov_9fa48("8147");
          logger.error(`Failed to calculate growth rate: ${error.stack}`);
          if (stryMutAct_9fa48("8150") ? false : stryMutAct_9fa48("8149") ? true : (stryCov_9fa48("8149", "8150"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8151")) {
              {}
            } else {
              stryCov_9fa48("8151");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get count of selected participants for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<number>} Count of selected participants
   */
  async getSelectedParticipantsCount(institutionId) {
    if (stryMutAct_9fa48("8152")) {
      {}
    } else {
      stryCov_9fa48("8152");
      try {
        if (stryMutAct_9fa48("8153")) {
          {}
        } else {
          stryCov_9fa48("8153");
          // Validation of ID
          if (stryMutAct_9fa48("8156") ? false : stryMutAct_9fa48("8155") ? true : stryMutAct_9fa48("8154") ? isValidObjectId(institutionId) : (stryCov_9fa48("8154", "8155", "8156"), !isValidObjectId(institutionId))) {
            if (stryMutAct_9fa48("8157")) {
              {}
            } else {
              stryCov_9fa48("8157");
              logger.error(`Invalid institution ID format: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Getting selected participants count for institution ID: ${institutionId}`);

          // Retrieving institution programs
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("8162") ? false : stryMutAct_9fa48("8161") ? true : stryMutAct_9fa48("8160") ? programs : (stryCov_9fa48("8160", "8161", "8162"), !programs)) {
            if (stryMutAct_9fa48("8163")) {
              {}
            } else {
              stryCov_9fa48("8163");
              logger.error(`Program service returned null for institution: ${institutionId}`);
              throw new ProgramServiceUnavailableError();
            }
          }
          if (stryMutAct_9fa48("8167") ? programs.length !== 0 : stryMutAct_9fa48("8166") ? false : stryMutAct_9fa48("8165") ? true : (stryCov_9fa48("8165", "8166", "8167"), programs.length === 0)) {
            if (stryMutAct_9fa48("8168")) {
              {}
            } else {
              stryCov_9fa48("8168");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return 0;
            }
          }
          logger.info(`Found ${programs.length} programs for institution: ${institutionId}`);

          // Retrieve program IDs
          const programIds = programs.map(stryMutAct_9fa48("8171") ? () => undefined : (stryCov_9fa48("8171"), program => program._id));

          // Count active projects for each program
          const selectedCount = await ProgramProject.countDocuments(stryMutAct_9fa48("8172") ? {} : (stryCov_9fa48("8172"), {
            programId: stryMutAct_9fa48("8173") ? {} : (stryCov_9fa48("8173"), {
              $in: programIds
            }),
            // Check that the project has at least one active phase
            phases_status: stryMutAct_9fa48("8174") ? {} : (stryCov_9fa48("8174"), {
              $elemMatch: stryMutAct_9fa48("8175") ? {} : (stryCov_9fa48("8175"), {
                status: "in_progress",
                // Check that the phase has at least one active step
                steps: stryMutAct_9fa48("8177") ? {} : (stryCov_9fa48("8177"), {
                  $elemMatch: stryMutAct_9fa48("8178") ? {} : (stryCov_9fa48("8178"), {
                    status: "in_progress"
                  })
                })
              })
            })
          }));
          logger.info(`Found ${selectedCount} selected participants for institution: ${institutionId}`);
          return selectedCount;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8181")) {
          {}
        } else {
          stryCov_9fa48("8181");
          logger.error(`Failed to get selected participants count: ${error.stack}`);
          if (stryMutAct_9fa48("8184") ? false : stryMutAct_9fa48("8183") ? true : (stryCov_9fa48("8183", "8184"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8185")) {
              {}
            } else {
              stryCov_9fa48("8185");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Compare selection rate with previous month for an institution
   * @param {string} institutionId - ID of the institution
   * @returns {Promise<Object>} Selection rate comparison data
   */
  async getSelectionRateComparison(institutionId) {
    if (stryMutAct_9fa48("8186")) {
      {}
    } else {
      stryCov_9fa48("8186");
      try {
        if (stryMutAct_9fa48("8187")) {
          {}
        } else {
          stryCov_9fa48("8187");
          // Validation of ID
          if (stryMutAct_9fa48("8190") ? false : stryMutAct_9fa48("8189") ? true : stryMutAct_9fa48("8188") ? isValidObjectId(institutionId) : (stryCov_9fa48("8188", "8189", "8190"), !isValidObjectId(institutionId))) {
            if (stryMutAct_9fa48("8191")) {
              {}
            } else {
              stryCov_9fa48("8191");
              logger.error(`Invalid institution ID format: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Calculating selection rate comparison for institution: ${institutionId}`);

          // Retrieving institution programs
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("8196") ? false : stryMutAct_9fa48("8195") ? true : stryMutAct_9fa48("8194") ? programs : (stryCov_9fa48("8194", "8195", "8196"), !programs)) {
            if (stryMutAct_9fa48("8197")) {
              {}
            } else {
              stryCov_9fa48("8197");
              logger.error(`Program service returned null for institution: ${institutionId}`);
              throw new ProgramServiceUnavailableError();
            }
          }
          if (stryMutAct_9fa48("8201") ? programs.length !== 0 : stryMutAct_9fa48("8200") ? false : stryMutAct_9fa48("8199") ? true : (stryCov_9fa48("8199", "8200", "8201"), programs.length === 0)) {
            if (stryMutAct_9fa48("8202")) {
              {}
            } else {
              stryCov_9fa48("8202");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("8204") ? {} : (stryCov_9fa48("8204"), {
                variationPercentage: 0,
                currentRate: 0,
                previousRate: 0,
                currentMonth: new Date().toLocaleString('fr', stryMutAct_9fa48("8206") ? {} : (stryCov_9fa48("8206"), {
                  month: 'long',
                  year: 'numeric'
                })),
                previousMonth: new Date(stryMutAct_9fa48("8209") ? new Date().setFullYear(new Date().getMonth() - 1) : (stryCov_9fa48("8209"), new Date().setMonth(stryMutAct_9fa48("8210") ? new Date().getMonth() + 1 : (stryCov_9fa48("8210"), new Date().getMonth() - 1)))).toLocaleString('fr', stryMutAct_9fa48("8212") ? {} : (stryCov_9fa48("8212"), {
                  month: 'long',
                  year: 'numeric'
                }))
              });
            }
          }
          const programIds = programs.map(stryMutAct_9fa48("8215") ? () => undefined : (stryCov_9fa48("8215"), program => program._id));

          // Dates for the current month
          const currentDate = new Date();
          const firstDayCurrentMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
          const lastDayCurrentMonth = new Date(currentDate.getFullYear(), stryMutAct_9fa48("8216") ? currentDate.getMonth() - 1 : (stryCov_9fa48("8216"), currentDate.getMonth() + 1), 0);

          // Dates for the previous month
          const firstDayPreviousMonth = new Date(currentDate.getFullYear(), stryMutAct_9fa48("8217") ? currentDate.getMonth() + 1 : (stryCov_9fa48("8217"), currentDate.getMonth() - 1), 1);
          const lastDayPreviousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0);

          // Calculation of the selection rate for the current month
          const currentTotalParticipants = await Participant.countDocuments(stryMutAct_9fa48("8218") ? {} : (stryCov_9fa48("8218"), {
            programId: stryMutAct_9fa48("8219") ? {} : (stryCov_9fa48("8219"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8220") ? {} : (stryCov_9fa48("8220"), {
              $lte: lastDayCurrentMonth
            })
          }));
          const currentSelectedParticipants = await ProgramProject.countDocuments(stryMutAct_9fa48("8221") ? {} : (stryCov_9fa48("8221"), {
            programId: stryMutAct_9fa48("8222") ? {} : (stryCov_9fa48("8222"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8223") ? {} : (stryCov_9fa48("8223"), {
              $lte: lastDayCurrentMonth
            }),
            phases_status: stryMutAct_9fa48("8224") ? {} : (stryCov_9fa48("8224"), {
              $elemMatch: stryMutAct_9fa48("8225") ? {} : (stryCov_9fa48("8225"), {
                status: "in_progress",
                steps: stryMutAct_9fa48("8227") ? {} : (stryCov_9fa48("8227"), {
                  $elemMatch: stryMutAct_9fa48("8228") ? {} : (stryCov_9fa48("8228"), {
                    status: "in_progress"
                  })
                })
              })
            })
          }));

          // Calculation of the selection rate for the previous month
          const previousTotalParticipants = await Participant.countDocuments(stryMutAct_9fa48("8230") ? {} : (stryCov_9fa48("8230"), {
            programId: stryMutAct_9fa48("8231") ? {} : (stryCov_9fa48("8231"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8232") ? {} : (stryCov_9fa48("8232"), {
              $lte: lastDayPreviousMonth
            })
          }));
          const previousSelectedParticipants = await ProgramProject.countDocuments(stryMutAct_9fa48("8233") ? {} : (stryCov_9fa48("8233"), {
            programId: stryMutAct_9fa48("8234") ? {} : (stryCov_9fa48("8234"), {
              $in: programIds
            }),
            createdAt: stryMutAct_9fa48("8235") ? {} : (stryCov_9fa48("8235"), {
              $lte: lastDayPreviousMonth
            }),
            phases_status: stryMutAct_9fa48("8236") ? {} : (stryCov_9fa48("8236"), {
              $elemMatch: stryMutAct_9fa48("8237") ? {} : (stryCov_9fa48("8237"), {
                status: "in_progress",
                steps: stryMutAct_9fa48("8239") ? {} : (stryCov_9fa48("8239"), {
                  $elemMatch: stryMutAct_9fa48("8240") ? {} : (stryCov_9fa48("8240"), {
                    status: "in_progress"
                  })
                })
              })
            })
          }));

          // Calculation of the selection rate
          const currentRate = (stryMutAct_9fa48("8245") ? currentTotalParticipants <= 0 : stryMutAct_9fa48("8244") ? currentTotalParticipants >= 0 : stryMutAct_9fa48("8243") ? false : stryMutAct_9fa48("8242") ? true : (stryCov_9fa48("8242", "8243", "8244", "8245"), currentTotalParticipants > 0)) ? stryMutAct_9fa48("8246") ? currentSelectedParticipants / currentTotalParticipants / 100 : (stryCov_9fa48("8246"), (stryMutAct_9fa48("8247") ? currentSelectedParticipants * currentTotalParticipants : (stryCov_9fa48("8247"), currentSelectedParticipants / currentTotalParticipants)) * 100) : 0;
          const previousRate = (stryMutAct_9fa48("8251") ? previousTotalParticipants <= 0 : stryMutAct_9fa48("8250") ? previousTotalParticipants >= 0 : stryMutAct_9fa48("8249") ? false : stryMutAct_9fa48("8248") ? true : (stryCov_9fa48("8248", "8249", "8250", "8251"), previousTotalParticipants > 0)) ? stryMutAct_9fa48("8252") ? previousSelectedParticipants / previousTotalParticipants / 100 : (stryCov_9fa48("8252"), (stryMutAct_9fa48("8253") ? previousSelectedParticipants * previousTotalParticipants : (stryCov_9fa48("8253"), previousSelectedParticipants / previousTotalParticipants)) * 100) : 0;

          // Calculation of the selection rate variation
          let variationPercentage = 0;
          if (stryMutAct_9fa48("8257") ? previousRate <= 0 : stryMutAct_9fa48("8256") ? previousRate >= 0 : stryMutAct_9fa48("8255") ? false : stryMutAct_9fa48("8254") ? true : (stryCov_9fa48("8254", "8255", "8256", "8257"), previousRate > 0)) {
            if (stryMutAct_9fa48("8258")) {
              {}
            } else {
              stryCov_9fa48("8258");
              variationPercentage = stryMutAct_9fa48("8259") ? (currentRate - previousRate) / previousRate / 100 : (stryCov_9fa48("8259"), (stryMutAct_9fa48("8260") ? (currentRate - previousRate) * previousRate : (stryCov_9fa48("8260"), (stryMutAct_9fa48("8261") ? currentRate + previousRate : (stryCov_9fa48("8261"), currentRate - previousRate)) / previousRate)) * 100);
            }
          } else if (stryMutAct_9fa48("8265") ? currentRate <= 0 : stryMutAct_9fa48("8264") ? currentRate >= 0 : stryMutAct_9fa48("8263") ? false : stryMutAct_9fa48("8262") ? true : (stryCov_9fa48("8262", "8263", "8264", "8265"), currentRate > 0)) {
            if (stryMutAct_9fa48("8266")) {
              {}
            } else {
              stryCov_9fa48("8266");
              variationPercentage = 100; // If the previous rate was 0, the variation is 100%
            }
          }

          // Round to 2 decimal places
          currentRate = stryMutAct_9fa48("8267") ? Math.round(currentRate * 100) * 100 : (stryCov_9fa48("8267"), Math.round(stryMutAct_9fa48("8268") ? currentRate / 100 : (stryCov_9fa48("8268"), currentRate * 100)) / 100);
          previousRate = stryMutAct_9fa48("8269") ? Math.round(previousRate * 100) * 100 : (stryCov_9fa48("8269"), Math.round(stryMutAct_9fa48("8270") ? previousRate / 100 : (stryCov_9fa48("8270"), previousRate * 100)) / 100);
          variationPercentage = stryMutAct_9fa48("8271") ? Math.round(variationPercentage * 100) * 100 : (stryCov_9fa48("8271"), Math.round(stryMutAct_9fa48("8272") ? variationPercentage / 100 : (stryCov_9fa48("8272"), variationPercentage * 100)) / 100);
          logger.info(`Selection rate comparison calculated: Current=${currentRate}%, Previous=${previousRate}%, Variation=${variationPercentage}%`);
          return stryMutAct_9fa48("8274") ? {} : (stryCov_9fa48("8274"), {
            variationPercentage,
            currentRate,
            previousRate,
            currentMonth: firstDayCurrentMonth.toLocaleString('fr', stryMutAct_9fa48("8276") ? {} : (stryCov_9fa48("8276"), {
              month: 'long',
              year: 'numeric'
            })),
            previousMonth: firstDayPreviousMonth.toLocaleString('fr', stryMutAct_9fa48("8280") ? {} : (stryCov_9fa48("8280"), {
              month: 'long',
              year: 'numeric'
            })),
            currentSelectedCount: currentSelectedParticipants,
            currentTotalCount: currentTotalParticipants,
            previousSelectedCount: previousSelectedParticipants,
            previousTotalCount: previousTotalParticipants
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("8283")) {
          {}
        } else {
          stryCov_9fa48("8283");
          logger.error(`Failed to calculate selection rate comparison: ${error.stack}`);
          if (stryMutAct_9fa48("8286") ? false : stryMutAct_9fa48("8285") ? true : (stryCov_9fa48("8285", "8286"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8287")) {
              {}
            } else {
              stryCov_9fa48("8287");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get participants count by phase and status for an institution
   * @param {string} institutionId - Institution ID
   * @returns {Promise<Array>} Detailed data of participants by phase and status
   */
  async getParticipantsByPhase(institutionId) {
    if (stryMutAct_9fa48("8288")) {
      {}
    } else {
      stryCov_9fa48("8288");
      try {
        if (stryMutAct_9fa48("8289")) {
          {}
        } else {
          stryCov_9fa48("8289");
          // ID validation
          if (stryMutAct_9fa48("8292") ? false : stryMutAct_9fa48("8291") ? true : stryMutAct_9fa48("8290") ? isValidObjectId(institutionId) : (stryCov_9fa48("8290", "8291", "8292"), !isValidObjectId(institutionId))) {
            if (stryMutAct_9fa48("8293")) {
              {}
            } else {
              stryCov_9fa48("8293");
              logger.error(`Invalid institution ID format: ${institutionId}`);
              throw new InvalidIdError();
            }
          }
          logger.info(`Retrieving participants by phase for institution: ${institutionId}`);

          // Get programs for the institution
          const programs = await programService.listProgramsByInstitutionWithoutPagination(institutionId);
          if (stryMutAct_9fa48("8298") ? !programs && programs.length === 0 : stryMutAct_9fa48("8297") ? false : stryMutAct_9fa48("8296") ? true : (stryCov_9fa48("8296", "8297", "8298"), (stryMutAct_9fa48("8299") ? programs : (stryCov_9fa48("8299"), !programs)) || (stryMutAct_9fa48("8301") ? programs.length !== 0 : stryMutAct_9fa48("8300") ? false : (stryCov_9fa48("8300", "8301"), programs.length === 0)))) {
            if (stryMutAct_9fa48("8302")) {
              {}
            } else {
              stryCov_9fa48("8302");
              logger.info(`No programs found for institution ID: ${institutionId}`);
              return stryMutAct_9fa48("8304") ? ["Stryker was here"] : (stryCov_9fa48("8304"), []);
            }
          }
          const programIds = programs.map(stryMutAct_9fa48("8305") ? () => undefined : (stryCov_9fa48("8305"), program => program._id));

          // Get all program phases for these programs
          const phasePrograms = await mongoose.model('PhaseProgram').find(stryMutAct_9fa48("8307") ? {} : (stryCov_9fa48("8307"), {
            programId: stryMutAct_9fa48("8308") ? {} : (stryCov_9fa48("8308"), {
              $in: programIds
            })
          })).populate('phaseId');

          // Group results by phase
          const resultsByPhase = {};

          // Initialize results structure
          for (const phaseProgram of phasePrograms) {
            if (stryMutAct_9fa48("8310")) {
              {}
            } else {
              stryCov_9fa48("8310");
              const phaseName = stryMutAct_9fa48("8313") ? phaseProgram.phaseId.name && `Phase ${phaseProgram.order}` : stryMutAct_9fa48("8312") ? false : stryMutAct_9fa48("8311") ? true : (stryCov_9fa48("8311", "8312", "8313"), phaseProgram.phaseId.name || `Phase ${phaseProgram.order}`);
              const phaseId = phaseProgram.phaseId._id.toString();
              if (stryMutAct_9fa48("8317") ? false : stryMutAct_9fa48("8316") ? true : stryMutAct_9fa48("8315") ? resultsByPhase[phaseId] : (stryCov_9fa48("8315", "8316", "8317"), !resultsByPhase[phaseId])) {
                if (stryMutAct_9fa48("8318")) {
                  {}
                } else {
                  stryCov_9fa48("8318");
                  resultsByPhase[phaseId] = stryMutAct_9fa48("8319") ? {} : (stryCov_9fa48("8319"), {
                    phaseId,
                    phaseName,
                    statuses: stryMutAct_9fa48("8320") ? {} : (stryCov_9fa48("8320"), {
                      'Current Phase': 0,
                      'Locked': 0,
                      'Completed': 0
                    }),
                    steps: {}
                  });
                }
              }

              // Increment counter for this phase status
              stryMutAct_9fa48("8321") ? resultsByPhase[phaseId].statuses[phaseProgram.status] -= 1 : (stryCov_9fa48("8321"), resultsByPhase[phaseId].statuses[phaseProgram.status] += 1);

              // Process the steps
              for (const step of phaseProgram.steps) {
                if (stryMutAct_9fa48("8322")) {
                  {}
                } else {
                  stryCov_9fa48("8322");
                  const stepId = step.stepId.toString();
                  if (stryMutAct_9fa48("8325") ? false : stryMutAct_9fa48("8324") ? true : stryMutAct_9fa48("8323") ? resultsByPhase[phaseId].steps[stepId] : (stryCov_9fa48("8323", "8324", "8325"), !resultsByPhase[phaseId].steps[stepId])) {
                    if (stryMutAct_9fa48("8326")) {
                      {}
                    } else {
                      stryCov_9fa48("8326");
                      resultsByPhase[phaseId].steps[stepId] = stryMutAct_9fa48("8327") ? {} : (stryCov_9fa48("8327"), {
                        stepId,
                        statuses: stryMutAct_9fa48("8328") ? {} : (stryCov_9fa48("8328"), {
                          'No Start': 0,
                          'In Progress': 0,
                          'Completed': 0,
                          'Locked': 0
                        })
                      });
                    }
                  }

                  // Increment counter for this step status
                  stryMutAct_9fa48("8329") ? resultsByPhase[phaseId].steps[stepId].statuses[step.status] -= 1 : (stryCov_9fa48("8329"), resultsByPhase[phaseId].steps[stepId].statuses[step.status] += 1);
                }
              }
            }
          }

          // Convert to array for final result
          const results = Object.values(resultsByPhase).map(stryMutAct_9fa48("8330") ? () => undefined : (stryCov_9fa48("8330"), phase => stryMutAct_9fa48("8331") ? {} : (stryCov_9fa48("8331"), {
            phaseId: phase.phaseId,
            phaseName: phase.phaseName,
            statuses: Object.entries(phase.statuses).map(stryMutAct_9fa48("8332") ? () => undefined : (stryCov_9fa48("8332"), ([status, count]) => stryMutAct_9fa48("8333") ? {} : (stryCov_9fa48("8333"), {
              status,
              count
            }))),
            steps: Object.values(phase.steps).map(stryMutAct_9fa48("8334") ? () => undefined : (stryCov_9fa48("8334"), step => stryMutAct_9fa48("8335") ? {} : (stryCov_9fa48("8335"), {
              stepId: step.stepId,
              statuses: Object.entries(step.statuses).map(stryMutAct_9fa48("8336") ? () => undefined : (stryCov_9fa48("8336"), ([status, count]) => stryMutAct_9fa48("8337") ? {} : (stryCov_9fa48("8337"), {
                status,
                count
              })))
            })))
          })));
          return results;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8338")) {
          {}
        } else {
          stryCov_9fa48("8338");
          logger.error(`Error retrieving participants by phase: ${error.stack}`);
          if (stryMutAct_9fa48("8341") ? false : stryMutAct_9fa48("8340") ? true : (stryCov_9fa48("8340", "8341"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8342")) {
              {}
            } else {
              stryCov_9fa48("8342");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  /**
   * Get monthly evolution of the number of participants for a specific phase of a program
   * @param {string} programId - Program ID
   * @param {string} phaseId - Phase ID
   * @returns {Promise<Array>} Monthly evolution data
   */
  async getParticipantEvolutionByProgramAndPhase(programId, phaseId) {
    if (stryMutAct_9fa48("8343")) {
      {}
    } else {
      stryCov_9fa48("8343");
      try {
        if (stryMutAct_9fa48("8344")) {
          {}
        } else {
          stryCov_9fa48("8344");
          // IDs validation
          if (stryMutAct_9fa48("8347") ? false : stryMutAct_9fa48("8346") ? true : stryMutAct_9fa48("8345") ? isValidObjectId(programId) : (stryCov_9fa48("8345", "8346", "8347"), !isValidObjectId(programId))) {
            if (stryMutAct_9fa48("8348")) {
              {}
            } else {
              stryCov_9fa48("8348");
              logger.error(`Invalid program ID format: ${programId}`);
              throw new InvalidIdError('programId');
            }
          }
          if (stryMutAct_9fa48("8353") ? false : stryMutAct_9fa48("8352") ? true : stryMutAct_9fa48("8351") ? isValidObjectId(phaseId) : (stryCov_9fa48("8351", "8352", "8353"), !isValidObjectId(phaseId))) {
            if (stryMutAct_9fa48("8354")) {
              {}
            } else {
              stryCov_9fa48("8354");
              logger.error(`Invalid phase ID format: ${phaseId}`);
              throw new InvalidIdError('phaseId');
            }
          }
          logger.info(`Retrieving participant evolution for program ${programId} and phase ${phaseId}`);

          // Check if program exists
          const program = await Program.findById(programId);
          if (stryMutAct_9fa48("8360") ? false : stryMutAct_9fa48("8359") ? true : stryMutAct_9fa48("8358") ? program : (stryCov_9fa48("8358", "8359", "8360"), !program)) {
            if (stryMutAct_9fa48("8361")) {
              {}
            } else {
              stryCov_9fa48("8361");
              logger.error(`Program not found: ${programId}`);
              throw new ProgramNotFoundError();
            }
          }

          // Get program-phases for this program and phase
          const phaseProgram = await mongoose.model('PhaseProgram').findOne(stryMutAct_9fa48("8364") ? {} : (stryCov_9fa48("8364"), {
            programId,
            phaseId
          }));
          if (stryMutAct_9fa48("8367") ? false : stryMutAct_9fa48("8366") ? true : stryMutAct_9fa48("8365") ? phaseProgram : (stryCov_9fa48("8365", "8366", "8367"), !phaseProgram)) {
            if (stryMutAct_9fa48("8368")) {
              {}
            } else {
              stryCov_9fa48("8368");
              logger.info(`No program-phase found for program ${programId} and phase ${phaseId}`);
              return stryMutAct_9fa48("8370") ? ["Stryker was here"] : (stryCov_9fa48("8370"), []);
            }
          }

          // Get start date (12 months back from today)
          const startDate = new Date();
          stryMutAct_9fa48("8371") ? startDate.setFullYear(startDate.getMonth() - 12) : (stryCov_9fa48("8371"), startDate.setMonth(stryMutAct_9fa48("8372") ? startDate.getMonth() + 12 : (stryCov_9fa48("8372"), startDate.getMonth() - 12)));

          // Get participants linked to this program
          const participants = await Participant.find(stryMutAct_9fa48("8373") ? {} : (stryCov_9fa48("8373"), {
            programId,
            createdAt: stryMutAct_9fa48("8374") ? {} : (stryCov_9fa48("8374"), {
              $gte: startDate
            })
          }));

          // Organize data by month
          const monthlyData = {};

          // Initialize last 12 months with 0 participants
          for (let i = 0; stryMutAct_9fa48("8377") ? i > 11 : stryMutAct_9fa48("8376") ? i < 11 : stryMutAct_9fa48("8375") ? false : (stryCov_9fa48("8375", "8376", "8377"), i <= 11); stryMutAct_9fa48("8378") ? i-- : (stryCov_9fa48("8378"), i++)) {
            if (stryMutAct_9fa48("8379")) {
              {}
            } else {
              stryCov_9fa48("8379");
              const date = new Date();
              stryMutAct_9fa48("8380") ? date.setFullYear(date.getMonth() - i) : (stryCov_9fa48("8380"), date.setMonth(stryMutAct_9fa48("8381") ? date.getMonth() + i : (stryCov_9fa48("8381"), date.getMonth() - i)));
              const monthKey = date.toLocaleString('en', stryMutAct_9fa48("8383") ? {} : (stryCov_9fa48("8383"), {
                month: 'long',
                year: 'numeric'
              }));
              monthlyData[monthKey] = 0;
            }
          }

          // Count participants by month
          participants.forEach(participant => {
            if (stryMutAct_9fa48("8386")) {
              {}
            } else {
              stryCov_9fa48("8386");
              const monthKey = participant.createdAt.toLocaleString('en', stryMutAct_9fa48("8388") ? {} : (stryCov_9fa48("8388"), {
                month: 'long',
                year: 'numeric'
              }));
              if (stryMutAct_9fa48("8393") ? monthlyData[monthKey] === undefined : stryMutAct_9fa48("8392") ? false : stryMutAct_9fa48("8391") ? true : (stryCov_9fa48("8391", "8392", "8393"), monthlyData[monthKey] !== undefined)) {
                if (stryMutAct_9fa48("8394")) {
                  {}
                } else {
                  stryCov_9fa48("8394");
                  stryMutAct_9fa48("8395") ? monthlyData[monthKey]-- : (stryCov_9fa48("8395"), monthlyData[monthKey]++);
                }
              }
            }
          });

          // Convert to array for final result
          const results = Object.entries(monthlyData).map(stryMutAct_9fa48("8396") ? () => undefined : (stryCov_9fa48("8396"), ([month, numberOfParticipants]) => stryMutAct_9fa48("8397") ? {} : (stryCov_9fa48("8397"), {
            month,
            numberOfParticipants
          })));

          // Sort by date (from oldest to newest)
          stryMutAct_9fa48("8398") ? results : (stryCov_9fa48("8398"), results.sort((a, b) => {
            if (stryMutAct_9fa48("8399")) {
              {}
            } else {
              stryCov_9fa48("8399");
              const [monthA, yearA] = a.month.split(' ');
              const [monthB, yearB] = b.month.split(' ');
              if (stryMutAct_9fa48("8404") ? yearA === yearB : stryMutAct_9fa48("8403") ? false : stryMutAct_9fa48("8402") ? true : (stryCov_9fa48("8402", "8403", "8404"), yearA !== yearB)) {
                if (stryMutAct_9fa48("8405")) {
                  {}
                } else {
                  stryCov_9fa48("8405");
                  return stryMutAct_9fa48("8406") ? parseInt(yearA) + parseInt(yearB) : (stryCov_9fa48("8406"), parseInt(yearA) - parseInt(yearB));
                }
              }
              const months = stryMutAct_9fa48("8407") ? [] : (stryCov_9fa48("8407"), ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']);
              return stryMutAct_9fa48("8420") ? months.indexOf(monthA) + months.indexOf(monthB) : (stryCov_9fa48("8420"), months.indexOf(monthA) - months.indexOf(monthB));
            }
          }));
          return results;
        }
      } catch (error) {
        if (stryMutAct_9fa48("8421")) {
          {}
        } else {
          stryCov_9fa48("8421");
          logger.error(`Error retrieving participant evolution: ${error.stack}`);
          if (stryMutAct_9fa48("8424") ? false : stryMutAct_9fa48("8423") ? true : (stryCov_9fa48("8423", "8424"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("8425")) {
              {}
            } else {
              stryCov_9fa48("8425");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
}
module.exports = new ParticipantService();