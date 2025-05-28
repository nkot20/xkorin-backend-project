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
const UserRepository = require("../repositories/UserRepository");
const KeycloakService = require("../services/keycloakService");
const RegistrationFactory = require("../strategies/RegistrationStrategy");
const User = require("../models/User");
const Helper = require("../common/Helper");
const emailService = require("./emailService");
const path = require("path");
const axios = require("axios");
const AuthMissingFieldError = require("../exceptions/AuthMissingFieldError");
const AuthUserExistsError = require("../exceptions/AuthUserExistsError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const AuthInvalidCredentialsError = require("../exceptions/AuthInvalidCredentialsError");
const PasswordResetUserNotFoundError = require("../exceptions/PasswordResetUserNotFoundError");
const AuthInvalidRegistrationTypeError = require("../exceptions/AuthInvalidRegistrationTypeError");
const logger = require("../logger");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const AuthInvalidTokenError = require("../exceptions/AuthInvalidTokenError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const RefreshTokenNotProvidedError = require("../exceptions/RefreshTokenNotProvidedError");
const UsagerRepository = require("../repositories/UsagerRepository");
const Roles = require("../config/role");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const AuthUserNotConfirmedError = require("../exceptions/AuthUserNotConfirmedError");
const crypto = require("crypto");
const {
  ERROR_CATALOG
} = require("../utils/errorCatalog");
const CompanyService = require("./CompanyService");
const InstitutionRepository = require("../repositories/InstitutionRepository");
const EmployeeRepository = require("../repositories/EmployeeRepository");
const InvalidGrantError = require("../exceptions/InvalidGrantError");
const CustomError = require("../exceptions/CustomError");
class AuthService {
  async updatePasswordInKeycloak(user, newPassword) {
    if (stryMutAct_9fa48("5238")) {
      {}
    } else {
      stryCov_9fa48("5238");
      try {
        if (stryMutAct_9fa48("5239")) {
          {}
        } else {
          stryCov_9fa48("5239");
          await KeycloakService.updatePasswordInKeycloak(user.email, newPassword);
        }
      } catch (error) {
        if (stryMutAct_9fa48("5240")) {
          {}
        } else {
          stryCov_9fa48("5240");
          logger.error("Error updating password in Keycloak:", stryMutAct_9fa48("5244") ? error.response?.data && error.message : stryMutAct_9fa48("5243") ? false : stryMutAct_9fa48("5242") ? true : (stryCov_9fa48("5242", "5243", "5244"), (stryMutAct_9fa48("5245") ? error.response.data : (stryCov_9fa48("5245"), error.response?.data)) || error.message));
          if (stryMutAct_9fa48("5248") ? error.code || error.status : stryMutAct_9fa48("5247") ? false : stryMutAct_9fa48("5246") ? true : (stryCov_9fa48("5246", "5247", "5248"), error.code && error.status)) {
            if (stryMutAct_9fa48("5249")) {
              {}
            } else {
              stryCov_9fa48("5249");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async register(datas, ownerId) {
    if (stryMutAct_9fa48("5250")) {
      {}
    } else {
      stryCov_9fa48("5250");
      try {
        if (stryMutAct_9fa48("5251")) {
          {}
        } else {
          stryCov_9fa48("5251");
          let entityId;
          let entityExists = stryMutAct_9fa48("5252") ? true : (stryCov_9fa48("5252"), false);
          if (stryMutAct_9fa48("5255") ? datas.type !== "company" : stryMutAct_9fa48("5254") ? false : stryMutAct_9fa48("5253") ? true : (stryCov_9fa48("5253", "5254", "5255"), datas.type === "company")) {
            if (stryMutAct_9fa48("5257")) {
              {}
            } else {
              stryCov_9fa48("5257");
              // Check if the company already exists
              const existingCompany = await CompanyService.getCompanyByName(datas.company);
              if (stryMutAct_9fa48("5259") ? false : stryMutAct_9fa48("5258") ? true : (stryCov_9fa48("5258", "5259"), existingCompany)) {
                if (stryMutAct_9fa48("5260")) {
                  {}
                } else {
                  stryCov_9fa48("5260");
                  entityId = existingCompany._id;
                  entityExists = stryMutAct_9fa48("5261") ? false : (stryCov_9fa48("5261"), true);
                }
              } else {
                if (stryMutAct_9fa48("5262")) {
                  {}
                } else {
                  stryCov_9fa48("5262");
                  // Create the company using the factory
                  const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
                  const result = await registrationStrategy.register(datas, ownerId);
                  entityId = result._id;
                }
              }
            }
          } else if (stryMutAct_9fa48("5265") ? datas.type !== "institution" : stryMutAct_9fa48("5264") ? false : stryMutAct_9fa48("5263") ? true : (stryCov_9fa48("5263", "5264", "5265"), datas.type === "institution")) {
            if (stryMutAct_9fa48("5267")) {
              {}
            } else {
              stryCov_9fa48("5267");
              // Check if the institution already exists
              const existingInstitution = await InstitutionRepository.findByName(datas.company);
              if (stryMutAct_9fa48("5269") ? false : stryMutAct_9fa48("5268") ? true : (stryCov_9fa48("5268", "5269"), existingInstitution)) {
                if (stryMutAct_9fa48("5270")) {
                  {}
                } else {
                  stryCov_9fa48("5270");
                  entityId = existingInstitution._id;
                  entityExists = stryMutAct_9fa48("5271") ? false : (stryCov_9fa48("5271"), true);
                }
              } else {
                if (stryMutAct_9fa48("5272")) {
                  {}
                } else {
                  stryCov_9fa48("5272");
                  // Create the institution using the factory
                  const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
                  const result = await registrationStrategy.register(datas, ownerId);
                  entityId = result._id;
                }
              }
            }
          } else {
            if (stryMutAct_9fa48("5273")) {
              {}
            } else {
              stryCov_9fa48("5273");
              throw new AuthInvalidRegistrationTypeError();
            }
          }
          return stryMutAct_9fa48("5274") ? {} : (stryCov_9fa48("5274"), {
            entityId,
            entityExists
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5275")) {
          {}
        } else {
          stryCov_9fa48("5275");
          if (stryMutAct_9fa48("5278") ? error.code || error.status : stryMutAct_9fa48("5277") ? false : stryMutAct_9fa48("5276") ? true : (stryCov_9fa48("5276", "5277", "5278"), error.code && error.status)) throw error; // Re-throw known errors
          logger.error("An error occurred during registration:", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async signup(userData) {
    if (stryMutAct_9fa48("5280")) {
      {}
    } else {
      stryCov_9fa48("5280");
      let kcUser = null;
      let adminAccessToken = null;
      let newUser = null;
      let newUsager = null;
      try {
        if (stryMutAct_9fa48("5281")) {
          {}
        } else {
          stryCov_9fa48("5281");
          this.validateSignupData(userData);
          const {
            username,
            email,
            password,
            type,
            profil
          } = userData;
          await this.checkExistingUser(email);

          // 1. First, create the user in Keycloak
          adminAccessToken = await KeycloakService.getAdminAccessToken();
          kcUser = await this.createUserInKeycloak(email, password, adminAccessToken);

          // 2. Create the user in MongoDB
          newUser = await this.createMongoUser(username, email, kcUser.id);

          // 3. If it's not an institution, create a "Usager"
          let ownerId = newUser._id; // By default, for institutions, use the user ID
          if (stryMutAct_9fa48("5284") ? type === "institution" : stryMutAct_9fa48("5283") ? false : stryMutAct_9fa48("5282") ? true : (stryCov_9fa48("5282", "5283", "5284"), type !== "institution")) {
            if (stryMutAct_9fa48("5286")) {
              {}
            } else {
              stryCov_9fa48("5286");
              newUsager = await this.createUsager(newUser._id, profil);
              ownerId = newUsager._id; // For a company, the ownerId will be the Usager's ID
            }
          }

          // 4. Call register, passing the ownerId (user._id or usager._id)
          const {
            entityId,
            entityExists
          } = await this.register(userData, ownerId);

          // 5. Assign Keycloak roles and handle specific logic
          if (stryMutAct_9fa48("5289") ? type !== "company" : stryMutAct_9fa48("5288") ? false : stryMutAct_9fa48("5287") ? true : (stryCov_9fa48("5287", "5288", "5289"), type === "company")) {
            if (stryMutAct_9fa48("5291")) {
              {}
            } else {
              stryCov_9fa48("5291");
              await this.assignCompanyRole(newUser, kcUser.id, adminAccessToken, entityExists, entityId, ownerId // Here, it's the Usager's ID
              );
            }
          } else if (stryMutAct_9fa48("5294") ? type !== "institution" : stryMutAct_9fa48("5293") ? false : stryMutAct_9fa48("5292") ? true : (stryCov_9fa48("5292", "5293", "5294"), type === "institution")) {
            if (stryMutAct_9fa48("5296")) {
              {}
            } else {
              stryCov_9fa48("5296");
              await this.assignInstitutionRole(newUser, kcUser.id, adminAccessToken, entityExists, entityId);
            }
          }

          // 6. Authenticate the user to retrieve a token and send a validation email
          const token = await this.authenticateUser(email, password, newUser);
          await this.sendValidationEmail(username, email, token);
          return stryMutAct_9fa48("5297") ? {} : (stryCov_9fa48("5297"), {
            message: "User created",
            userId: kcUser.id
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5299")) {
          {}
        } else {
          stryCov_9fa48("5299");
          // Handle error by cleaning up partial data
          await this.handleSignupError(error, stryMutAct_9fa48("5300") ? {} : (stryCov_9fa48("5300"), {
            kcUser,
            adminAccessToken,
            newUser,
            newUsager
          }));
          throw error instanceof AuthUserExistsError ? error : new GeneralInternalServerError();
        }
      }
    }
  }
  async handleSignupError(error, {
    kcUser,
    adminAccessToken,
    newUser,
    newUsager
  }) {
    if (stryMutAct_9fa48("5301")) {
      {}
    } else {
      stryCov_9fa48("5301");
      logger.error("Error during signup process:", error);
      if (stryMutAct_9fa48("5305") ? kcUser && kcUser.id || adminAccessToken : stryMutAct_9fa48("5304") ? false : stryMutAct_9fa48("5303") ? true : (stryCov_9fa48("5303", "5304", "5305"), (stryMutAct_9fa48("5307") ? kcUser || kcUser.id : stryMutAct_9fa48("5306") ? true : (stryCov_9fa48("5306", "5307"), kcUser && kcUser.id)) && adminAccessToken)) {
        if (stryMutAct_9fa48("5308")) {
          {}
        } else {
          stryCov_9fa48("5308");
          try {
            if (stryMutAct_9fa48("5309")) {
              {}
            } else {
              stryCov_9fa48("5309");
              await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
              logger.info(`User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`);
            }
          } catch (deleteError) {
            if (stryMutAct_9fa48("5311")) {
              {}
            } else {
              stryCov_9fa48("5311");
              logger.error(`Failed to delete user from Keycloak:`, stryMutAct_9fa48("5315") ? deleteError.response?.data && deleteError : stryMutAct_9fa48("5314") ? false : stryMutAct_9fa48("5313") ? true : (stryCov_9fa48("5313", "5314", "5315"), (stryMutAct_9fa48("5316") ? deleteError.response.data : (stryCov_9fa48("5316"), deleteError.response?.data)) || deleteError));
            }
          }
        }
      }

      // Now newUsager and newUser are accessible here
      try {
        if (stryMutAct_9fa48("5317")) {
          {}
        } else {
          stryCov_9fa48("5317");
          if (stryMutAct_9fa48("5320") ? newUsager || newUsager._id : stryMutAct_9fa48("5319") ? false : stryMutAct_9fa48("5318") ? true : (stryCov_9fa48("5318", "5319", "5320"), newUsager && newUsager._id)) {
            if (stryMutAct_9fa48("5321")) {
              {}
            } else {
              stryCov_9fa48("5321");
              await UsagerRepository.deleteUsager(newUsager._id);
              logger.info(`Usager with ID ${newUsager._id} deleted from Mongo due to failure during the process.`);
            }
          }
          if (stryMutAct_9fa48("5325") ? newUser || newUser._id : stryMutAct_9fa48("5324") ? false : stryMutAct_9fa48("5323") ? true : (stryCov_9fa48("5323", "5324", "5325"), newUser && newUser._id)) {
            if (stryMutAct_9fa48("5326")) {
              {}
            } else {
              stryCov_9fa48("5326");
              await UserRepository.deleteUser(newUser._id);
              logger.info(`User with ID ${newUser._id} deleted from Mongo due to failure during the process.`);
            }
          }
        }
      } catch (mongoDeleteError) {
        if (stryMutAct_9fa48("5328")) {
          {}
        } else {
          stryCov_9fa48("5328");
          logger.error(`Failed to delete user or usager from Mongo:`, mongoDeleteError);
        }
      }
    }
  }

  // Helper Methods

  validateSignupData(userData) {
    if (stryMutAct_9fa48("5330")) {
      {}
    } else {
      stryCov_9fa48("5330");
      const {
        username,
        email,
        password,
        type
      } = userData;
      if (stryMutAct_9fa48("5333") ? (!username || !email || !password) && !type : stryMutAct_9fa48("5332") ? false : stryMutAct_9fa48("5331") ? true : (stryCov_9fa48("5331", "5332", "5333"), (stryMutAct_9fa48("5335") ? (!username || !email) && !password : stryMutAct_9fa48("5334") ? false : (stryCov_9fa48("5334", "5335"), (stryMutAct_9fa48("5337") ? !username && !email : stryMutAct_9fa48("5336") ? false : (stryCov_9fa48("5336", "5337"), (stryMutAct_9fa48("5338") ? username : (stryCov_9fa48("5338"), !username)) || (stryMutAct_9fa48("5339") ? email : (stryCov_9fa48("5339"), !email)))) || (stryMutAct_9fa48("5340") ? password : (stryCov_9fa48("5340"), !password)))) || (stryMutAct_9fa48("5341") ? type : (stryCov_9fa48("5341"), !type)))) {
        if (stryMutAct_9fa48("5342")) {
          {}
        } else {
          stryCov_9fa48("5342");
          throw new AuthMissingFieldError();
        }
      }
    }
  }
  async checkExistingUser(email) {
    if (stryMutAct_9fa48("5343")) {
      {}
    } else {
      stryCov_9fa48("5343");
      const existingUser = await UserRepository.getUserByEmail(email);
      if (stryMutAct_9fa48("5345") ? false : stryMutAct_9fa48("5344") ? true : (stryCov_9fa48("5344", "5345"), existingUser)) {
        if (stryMutAct_9fa48("5346")) {
          {}
        } else {
          stryCov_9fa48("5346");
          throw new AuthUserExistsError();
        }
      }
    }
  }
  async createUserInKeycloak(email, password, adminAccessToken) {
    if (stryMutAct_9fa48("5347")) {
      {}
    } else {
      stryCov_9fa48("5347");
      await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);
      const kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);
      if (stryMutAct_9fa48("5350") ? false : stryMutAct_9fa48("5349") ? true : stryMutAct_9fa48("5348") ? kcUser?.id : (stryCov_9fa48("5348", "5349", "5350"), !(stryMutAct_9fa48("5351") ? kcUser.id : (stryCov_9fa48("5351"), kcUser?.id)))) {
        if (stryMutAct_9fa48("5352")) {
          {}
        } else {
          stryCov_9fa48("5352");
          throw new GeneralInternalServerError();
        }
      }
      return kcUser;
    }
  }
  async createMongoUser(username, email, keycloakId) {
    if (stryMutAct_9fa48("5353")) {
      {}
    } else {
      stryCov_9fa48("5353");
      return UserRepository.createUser(stryMutAct_9fa48("5354") ? {} : (stryCov_9fa48("5354"), {
        name: username,
        email: stryMutAct_9fa48("5355") ? email.toUpperCase() : (stryCov_9fa48("5355"), email.toLowerCase()),
        keycloakId,
        role: stryMutAct_9fa48("5356") ? [] : (stryCov_9fa48("5356"), [Roles.USER]),
        status: "Active",
        otp: "0",
        avatar: "",
        isValided: stryMutAct_9fa48("5360") ? true : (stryCov_9fa48("5360"), false),
        alreadyLogin: stryMutAct_9fa48("5361") ? true : (stryCov_9fa48("5361"), false)
      }));
    }
  }
  async createUsager(userId, profil) {
    if (stryMutAct_9fa48("5362")) {
      {}
    } else {
      stryCov_9fa48("5362");
      return UsagerRepository.createUsager(stryMutAct_9fa48("5363") ? {} : (stryCov_9fa48("5363"), {
        user_id: stryMutAct_9fa48("5364") ? [] : (stryCov_9fa48("5364"), [userId]),
        profil_id: stryMutAct_9fa48("5365") ? [] : (stryCov_9fa48("5365"), [profil])
      }));
    }
  }
  async assignCompanyRole(newUser, kcUserId, adminAccessToken, entityExists, entityId, ownerId // is usagerID
  ) {
    if (stryMutAct_9fa48("5366")) {
      {}
    } else {
      stryCov_9fa48("5366");
      const newRole = entityExists ? Roles.COMPANY_EMPLOYEE : Roles.COMPANY_ADMIN;
      newUser.role = stryMutAct_9fa48("5367") ? [] : (stryCov_9fa48("5367"), [newRole]);
      await UserRepository.updateUser(newUser._id, newUser);
      const kcRole = entityExists ? "company_employee" : "company_admin";
      await KeycloakService.assignRolesToUser(kcUserId, stryMutAct_9fa48("5370") ? [] : (stryCov_9fa48("5370"), [kcRole]), adminAccessToken);
      const isPromoter = stryMutAct_9fa48("5371") ? entityExists : (stryCov_9fa48("5371"), !entityExists);
      await UsagerCompanyRepository.createOrUpdateUsagerCompany(ownerId, entityId, isPromoter);
    }
  }

  /**
   * Assigns the role for an Institution user.
   */
  async assignInstitutionRole(newUser, kcUserId, adminAccessToken, entityExists, entityId) {
    if (stryMutAct_9fa48("5372")) {
      {}
    } else {
      stryCov_9fa48("5372");
      const newRole = entityExists ? Roles.INSTITUTION_EMPLOYEE : Roles.INSTITUTION_ADMIN;
      newUser.role = stryMutAct_9fa48("5373") ? [] : (stryCov_9fa48("5373"), [newRole]);
      await UserRepository.updateUser(newUser._id, newUser);
      const kcRole = entityExists ? "institution_employee" : "institution_admin";
      await KeycloakService.assignRolesToUser(kcUserId, stryMutAct_9fa48("5376") ? [] : (stryCov_9fa48("5376"), [kcRole]), adminAccessToken);
      const isAdmin = stryMutAct_9fa48("5377") ? entityExists : (stryCov_9fa48("5377"), !entityExists); // si l'institution N'EXISTE PAS => c'est un admin
      await EmployeeRepository.createOrUpdateEmployee(stryMutAct_9fa48("5378") ? {} : (stryCov_9fa48("5378"), {
        userId: newUser._id,
        institutionId: entityId,
        isAdmin
      }));
    }
  }
  async authenticateUser(email, password, newUser) {
    if (stryMutAct_9fa48("5379")) {
      {}
    } else {
      stryCov_9fa48("5379");
      const userTokenData = await KeycloakService.authenticateUser(email, password);
      const token = userTokenData.access_token;
      newUser.validationExpirationToken = new Date(stryMutAct_9fa48("5380") ? Date.now() - 3600000 : (stryCov_9fa48("5380"), Date.now() + 3600000));
      newUser.validationToken = token;
      newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
      await UserRepository.updateUser(newUser._id, newUser);
      return token;
    }
  }
  async sendValidationEmail(username, email, token) {
    if (stryMutAct_9fa48("5382")) {
      {}
    } else {
      stryCov_9fa48("5382");
      const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
      const base64String = await Helper.imageToBase64(imagePath);
      emailService.sendMailForValidateEmail(stryMutAct_9fa48("5384") ? {} : (stryCov_9fa48("5384"), {
        name: username,
        email,
        validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
        logoXkorin: base64String
      }));
    }
  }

  // SIGNIN SERVICE

  async signin(credentials, lang) {
    if (stryMutAct_9fa48("5386")) {
      {}
    } else {
      stryCov_9fa48("5386");
      try {
        if (stryMutAct_9fa48("5387")) {
          {}
        } else {
          stryCov_9fa48("5387");
          const {
            email,
            password
          } = credentials;
          const user = await User.findOne(stryMutAct_9fa48("5388") ? {} : (stryCov_9fa48("5388"), {
            email: stryMutAct_9fa48("5389") ? email.toUpperCase() : (stryCov_9fa48("5389"), email.toLowerCase())
          }));
          if (stryMutAct_9fa48("5392") ? false : stryMutAct_9fa48("5391") ? true : stryMutAct_9fa48("5390") ? user : (stryCov_9fa48("5390", "5391", "5392"), !user)) {
            if (stryMutAct_9fa48("5393")) {
              {}
            } else {
              stryCov_9fa48("5393");
              throw new UserNotFoundError();
            }
          }
          if (stryMutAct_9fa48("5396") ? false : stryMutAct_9fa48("5395") ? true : stryMutAct_9fa48("5394") ? user.isValided : (stryCov_9fa48("5394", "5395", "5396"), !user.isValided)) {
            if (stryMutAct_9fa48("5397")) {
              {}
            } else {
              stryCov_9fa48("5397");
              await this.resendConfirmationEmail(email);
              const errorDetails = ERROR_CATALOG.EMAIL_CONFIRMATION_SENT;
              return stryMutAct_9fa48("5398") ? {} : (stryCov_9fa48("5398"), {
                message: stryMutAct_9fa48("5401") ? errorDetails.messages[lang] && errorDetails.messages.en : stryMutAct_9fa48("5400") ? false : stryMutAct_9fa48("5399") ? true : (stryCov_9fa48("5399", "5400", "5401"), errorDetails.messages[lang] || errorDetails.messages.en)
              });
            }
          }
          const tokens = await this.authenticateUserWithKeycloak(email, password);
          let responseData = stryMutAct_9fa48("5402") ? {} : (stryCov_9fa48("5402"), {
            ...tokens,
            user: stryMutAct_9fa48("5403") ? {} : (stryCov_9fa48("5403"), {
              ...user._doc
            })
          });
          if (stryMutAct_9fa48("5406") ? user.role.includes(Roles.INSTITUTION_ADMIN) && user.role.includes(Roles.INSTITUTION_EMPLOYEE) : stryMutAct_9fa48("5405") ? false : stryMutAct_9fa48("5404") ? true : (stryCov_9fa48("5404", "5405", "5406"), user.role.includes(Roles.INSTITUTION_ADMIN) || user.role.includes(Roles.INSTITUTION_EMPLOYEE))) {
            if (stryMutAct_9fa48("5407")) {
              {}
            } else {
              stryCov_9fa48("5407");
              const institution = await InstitutionRepository.findByAdminId(user._id);
              if (stryMutAct_9fa48("5409") ? false : stryMutAct_9fa48("5408") ? true : (stryCov_9fa48("5408", "5409"), institution)) {
                if (stryMutAct_9fa48("5410")) {
                  {}
                } else {
                  stryCov_9fa48("5410");
                  responseData.user.institutionId = institution._id;
                }
              }
              const employee = await EmployeeRepository.getEmployeeByUserId(user._id);
              if (stryMutAct_9fa48("5412") ? false : stryMutAct_9fa48("5411") ? true : (stryCov_9fa48("5411", "5412"), employee)) {
                if (stryMutAct_9fa48("5413")) {
                  {}
                } else {
                  stryCov_9fa48("5413");
                  responseData.user.employeeId = employee._id;
                }
              }
            }
          } else if (stryMutAct_9fa48("5416") ? user.role.includes(Roles.COMPANY_ADMIN) && user.role.includes(Roles.COMPANY_EMPLOYEE) : stryMutAct_9fa48("5415") ? false : stryMutAct_9fa48("5414") ? true : (stryCov_9fa48("5414", "5415", "5416"), user.role.includes(Roles.COMPANY_ADMIN) || user.role.includes(Roles.COMPANY_EMPLOYEE))) {
            if (stryMutAct_9fa48("5417")) {
              {}
            } else {
              stryCov_9fa48("5417");
              const usagerCompany = await UsagerCompanyRepository.getCompanyByUserId(user._id);
              if (stryMutAct_9fa48("5420") ? usagerCompany || usagerCompany.company : stryMutAct_9fa48("5419") ? false : stryMutAct_9fa48("5418") ? true : (stryCov_9fa48("5418", "5419", "5420"), usagerCompany && usagerCompany.company)) {
                if (stryMutAct_9fa48("5421")) {
                  {}
                } else {
                  stryCov_9fa48("5421");
                  responseData.user.companyId = usagerCompany.company._id;
                }
              }
              const usager = await UsagerRepository.getUsagerByUserId(user._id);
              if (stryMutAct_9fa48("5423") ? false : stryMutAct_9fa48("5422") ? true : (stryCov_9fa48("5422", "5423"), usager)) {
                if (stryMutAct_9fa48("5424")) {
                  {}
                } else {
                  stryCov_9fa48("5424");
                  responseData.user.usagerId = usager._id;
                }
              }
            }
          }
          return responseData;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5425")) {
          {}
        } else {
          stryCov_9fa48("5425");
          const knownErrors = stryMutAct_9fa48("5426") ? [] : (stryCov_9fa48("5426"), [PasswordResetUserNotFoundError, AuthUserNotConfirmedError, AuthInvalidCredentialsError, UserNotFoundError, InvalidGrantError]);
          if (stryMutAct_9fa48("5429") ? knownErrors.every(err => error instanceof err) : stryMutAct_9fa48("5428") ? false : stryMutAct_9fa48("5427") ? true : (stryCov_9fa48("5427", "5428", "5429"), knownErrors.some(stryMutAct_9fa48("5430") ? () => undefined : (stryCov_9fa48("5430"), err => error instanceof err)))) {
            if (stryMutAct_9fa48("5431")) {
              {}
            } else {
              stryCov_9fa48("5431");
              throw error;
            }
          }
          logger.info("error", error);
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async authenticateUserWithKeycloak(email, password) {
    if (stryMutAct_9fa48("5433")) {
      {}
    } else {
      stryCov_9fa48("5433");
      const {
        baseUrl,
        realm,
        clientId,
        clientSecret
      } = require("../config/config").keycloak;
      try {
        if (stryMutAct_9fa48("5434")) {
          {}
        } else {
          stryCov_9fa48("5434");
          const tokenResponse = await axios.post(`${baseUrl}/realms/${realm}/protocol/openid-connect/token`, new URLSearchParams(stryMutAct_9fa48("5436") ? {} : (stryCov_9fa48("5436"), {
            grant_type: "password",
            client_id: clientId,
            client_secret: clientSecret,
            username: email,
            password: password
          })), stryMutAct_9fa48("5438") ? {} : (stryCov_9fa48("5438"), {
            headers: stryMutAct_9fa48("5439") ? {} : (stryCov_9fa48("5439"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          return tokenResponse.data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("5441")) {
          {}
        } else {
          stryCov_9fa48("5441");
          if (stryMutAct_9fa48("5444") ? error.response || error.response.status === 401 : stryMutAct_9fa48("5443") ? false : stryMutAct_9fa48("5442") ? true : (stryCov_9fa48("5442", "5443", "5444"), error.response && (stryMutAct_9fa48("5446") ? error.response.status !== 401 : stryMutAct_9fa48("5445") ? true : (stryCov_9fa48("5445", "5446"), error.response.status === 401)))) {
            if (stryMutAct_9fa48("5447")) {
              {}
            } else {
              stryCov_9fa48("5447");
              throw new AuthInvalidCredentialsError();
            }
          }
          throw error;
        }
      }
    }
  }

  //Confirm email service
  async isTokenValid(accessToken) {
    if (stryMutAct_9fa48("5448")) {
      {}
    } else {
      stryCov_9fa48("5448");
      try {
        if (stryMutAct_9fa48("5449")) {
          {}
        } else {
          stryCov_9fa48("5449");
          const introspectResult = await KeycloakService.introspectToken(accessToken);
          if (stryMutAct_9fa48("5452") ? false : stryMutAct_9fa48("5451") ? true : stryMutAct_9fa48("5450") ? introspectResult.active : (stryCov_9fa48("5450", "5451", "5452"), !introspectResult.active)) {
            if (stryMutAct_9fa48("5453")) {
              {}
            } else {
              stryCov_9fa48("5453");
              logger.warn("Token is inactive or expired");
              throw new AuthInvalidTokenError();
            }
          }
          const keycloakId = introspectResult.sub;
          if (stryMutAct_9fa48("5457") ? false : stryMutAct_9fa48("5456") ? true : stryMutAct_9fa48("5455") ? keycloakId : (stryCov_9fa48("5455", "5456", "5457"), !keycloakId)) {
            if (stryMutAct_9fa48("5458")) {
              {}
            } else {
              stryCov_9fa48("5458");
              logger.error("No subject (sub) found in token introspection");
              throw new GeneralInternalServerError();
            }
          }
          const user = await User.findOne(stryMutAct_9fa48("5460") ? {} : (stryCov_9fa48("5460"), {
            keycloakId
          }));
          if (stryMutAct_9fa48("5463") ? false : stryMutAct_9fa48("5462") ? true : stryMutAct_9fa48("5461") ? user : (stryCov_9fa48("5461", "5462", "5463"), !user)) {
            if (stryMutAct_9fa48("5464")) {
              {}
            } else {
              stryCov_9fa48("5464");
              logger.warn(`No user found in MongoDB for keycloakId: ${keycloakId}`);
              throw new UserNotFoundError();
            }
          }
          await UserRepository.updateUser(user._id, stryMutAct_9fa48("5466") ? {} : (stryCov_9fa48("5466"), {
            isValided: stryMutAct_9fa48("5467") ? false : (stryCov_9fa48("5467"), true)
          }));
          await KeycloakService.setEmailVerified(keycloakId);
          logger.info(`User ${user.email} validated successfully via Keycloak introspection`);
          return user;
        }
      } catch (err) {
        if (stryMutAct_9fa48("5469")) {
          {}
        } else {
          stryCov_9fa48("5469");
          if (stryMutAct_9fa48("5472") ? err instanceof AuthInvalidTokenError && err instanceof UserNotFoundError : stryMutAct_9fa48("5471") ? false : stryMutAct_9fa48("5470") ? true : (stryCov_9fa48("5470", "5471", "5472"), err instanceof AuthInvalidTokenError || err instanceof UserNotFoundError)) {
            if (stryMutAct_9fa48("5473")) {
              {}
            } else {
              stryCov_9fa48("5473");
              throw err;
            }
          }
          logger.error("Error validating token with Keycloak:", err);
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  // resend confirm email
  async resendConfirmationEmail(email) {
    if (stryMutAct_9fa48("5475")) {
      {}
    } else {
      stryCov_9fa48("5475");
      try {
        if (stryMutAct_9fa48("5476")) {
          {}
        } else {
          stryCov_9fa48("5476");
          const user = await User.findOne(stryMutAct_9fa48("5477") ? {} : (stryCov_9fa48("5477"), {
            email: stryMutAct_9fa48("5478") ? email.toUpperCase() : (stryCov_9fa48("5478"), email.toLowerCase())
          }));
          if (stryMutAct_9fa48("5481") ? false : stryMutAct_9fa48("5480") ? true : stryMutAct_9fa48("5479") ? user : (stryCov_9fa48("5479", "5480", "5481"), !user)) {
            if (stryMutAct_9fa48("5482")) {
              {}
            } else {
              stryCov_9fa48("5482");
              logger.warn(`No user found in MongoDB for email: ${email}`);
              throw new UserNotFoundError();
            }
          }
          if (stryMutAct_9fa48("5485") ? false : stryMutAct_9fa48("5484") ? true : (stryCov_9fa48("5484", "5485"), user.isValided)) {
            if (stryMutAct_9fa48("5486")) {
              {}
            } else {
              stryCov_9fa48("5486");
              logger.info(`User with email ${email} is already validated.`);
              return;
            }
          }
          const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
          const base64String = await Helper.imageToBase64(imagePath);

          // Generate a new validation token
          const newToken = await KeycloakService.getUserAccessTokenById(user.keycloakId);
          user.validationToken = newToken;
          user.validationExpirationToken = new Date(stryMutAct_9fa48("5489") ? Date.now() - 3600000 : (stryCov_9fa48("5489"), Date.now() + 3600000)); // 1 hour
          await user.save();
          const validLink = `${process.env.RECONFIRM_ACCOUNT_LINK}/${newToken}`;

          // Send the validation email
          emailService.sendMailForValidateEmail(stryMutAct_9fa48("5491") ? {} : (stryCov_9fa48("5491"), {
            name: user.name,
            email: user.email,
            validLink,
            logoXkorin: base64String
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("5492")) {
          {}
        } else {
          stryCov_9fa48("5492");
          logger.error("Error during resendConfirmation", error);
        }
      }
    }
  }

  /// logout
  async logout(refreshToken) {
    if (stryMutAct_9fa48("5494")) {
      {}
    } else {
      stryCov_9fa48("5494");
      try {
        if (stryMutAct_9fa48("5495")) {
          {}
        } else {
          stryCov_9fa48("5495");
          await KeycloakService.logoutUser(refreshToken);
        }
      } catch (error) {
        if (stryMutAct_9fa48("5496")) {
          {}
        } else {
          stryCov_9fa48("5496");
          logger.error("Error during logout:", stryMutAct_9fa48("5500") ? error.message && error : stryMutAct_9fa48("5499") ? false : stryMutAct_9fa48("5498") ? true : (stryCov_9fa48("5498", "5499", "5500"), error.message || error));

          // Check if the error is related to an invalid token
          if (stryMutAct_9fa48("5503") ? error.message === "Failed to logout from Keycloak." && error.response && error.response.status === 400 : stryMutAct_9fa48("5502") ? false : stryMutAct_9fa48("5501") ? true : (stryCov_9fa48("5501", "5502", "5503"), (stryMutAct_9fa48("5505") ? error.message !== "Failed to logout from Keycloak." : stryMutAct_9fa48("5504") ? false : (stryCov_9fa48("5504", "5505"), error.message === "Failed to logout from Keycloak.")) || (stryMutAct_9fa48("5508") ? error.response || error.response.status === 400 : stryMutAct_9fa48("5507") ? false : (stryCov_9fa48("5507", "5508"), error.response && (stryMutAct_9fa48("5510") ? error.response.status !== 400 : stryMutAct_9fa48("5509") ? true : (stryCov_9fa48("5509", "5510"), error.response.status === 400)))))) {
            if (stryMutAct_9fa48("5511")) {
              {}
            } else {
              stryCov_9fa48("5511");
              throw new AuthInvalidTokenError();
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  // reset Password
  async resetPassword(email, oldPassword, newPassword) {
    if (stryMutAct_9fa48("5512")) {
      {}
    } else {
      stryCov_9fa48("5512");
      try {
        if (stryMutAct_9fa48("5513")) {
          {}
        } else {
          stryCov_9fa48("5513");
          await KeycloakService.authenticateUser(email, oldPassword);
          const user = await UserRepository.getUserByEmail(stryMutAct_9fa48("5514") ? email.toUpperCase() : (stryCov_9fa48("5514"), email.toLowerCase()));
          if (stryMutAct_9fa48("5517") ? false : stryMutAct_9fa48("5516") ? true : stryMutAct_9fa48("5515") ? user : (stryCov_9fa48("5515", "5516", "5517"), !user)) {
            if (stryMutAct_9fa48("5518")) {
              {}
            } else {
              stryCov_9fa48("5518");
              throw new UserNotFoundError();
            }
          }
          const adminAccessToken = await KeycloakService.getAdminAccessToken();
          await KeycloakService.updatePassword(user.keycloakId, newPassword, adminAccessToken);
          logger.info(`Password reset successfully for user: ${email}`);
          return stryMutAct_9fa48("5520") ? {} : (stryCov_9fa48("5520"), {
            message: "Password reset successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5522")) {
          {}
        } else {
          stryCov_9fa48("5522");
          logger.error("Error during password reset:", error);
          const knownErrors = stryMutAct_9fa48("5524") ? [] : (stryCov_9fa48("5524"), [PasswordResetUserNotFoundError, AuthUserNotConfirmedError, AuthInvalidCredentialsError, UserNotFoundError, InvalidGrantError]);
          if (stryMutAct_9fa48("5527") ? knownErrors.every(err => error instanceof err) : stryMutAct_9fa48("5526") ? false : stryMutAct_9fa48("5525") ? true : (stryCov_9fa48("5525", "5526", "5527"), knownErrors.some(stryMutAct_9fa48("5528") ? () => undefined : (stryCov_9fa48("5528"), err => error instanceof err)))) {
            if (stryMutAct_9fa48("5529")) {
              {}
            } else {
              stryCov_9fa48("5529");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }

  //refresh Token
  async refreshToken(refreshToken) {
    if (stryMutAct_9fa48("5530")) {
      {}
    } else {
      stryCov_9fa48("5530");
      try {
        if (stryMutAct_9fa48("5531")) {
          {}
        } else {
          stryCov_9fa48("5531");
          if (stryMutAct_9fa48("5534") ? false : stryMutAct_9fa48("5533") ? true : stryMutAct_9fa48("5532") ? refreshToken : (stryCov_9fa48("5532", "5533", "5534"), !refreshToken)) {
            if (stryMutAct_9fa48("5535")) {
              {}
            } else {
              stryCov_9fa48("5535");
              throw new RefreshTokenNotProvidedError();
            }
          }
          const responseData = await KeycloakService.refreshToken(refreshToken);
          const {
            access_token,
            refresh_token
          } = responseData;
          return stryMutAct_9fa48("5536") ? {} : (stryCov_9fa48("5536"), {
            access_token,
            refresh_token
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5537")) {
          {}
        } else {
          stryCov_9fa48("5537");
          logger.error("Error while refreshing token Service:", error);
          if (stryMutAct_9fa48("5541") ? error instanceof RefreshTokenNotProvidedError && error instanceof KeycloakServiceUnavailableError : stryMutAct_9fa48("5540") ? false : stryMutAct_9fa48("5539") ? true : (stryCov_9fa48("5539", "5540", "5541"), error instanceof RefreshTokenNotProvidedError || error instanceof KeycloakServiceUnavailableError)) {
            if (stryMutAct_9fa48("5542")) {
              {}
            } else {
              stryCov_9fa48("5542");
              throw error;
            }
          }
          throw new KeycloakServiceUnavailableError();
        }
      }
    }
  }

  // sign In with token
  async signInWithToken(accessToken) {
    if (stryMutAct_9fa48("5543")) {
      {}
    } else {
      stryCov_9fa48("5543");
      try {
        if (stryMutAct_9fa48("5544")) {
          {}
        } else {
          stryCov_9fa48("5544");
          const introspectResult = await KeycloakService.introspectToken(accessToken);
          if (stryMutAct_9fa48("5547") ? false : stryMutAct_9fa48("5546") ? true : stryMutAct_9fa48("5545") ? introspectResult.active : (stryCov_9fa48("5545", "5546", "5547"), !introspectResult.active)) {
            if (stryMutAct_9fa48("5548")) {
              {}
            } else {
              stryCov_9fa48("5548");
              logger.warn("Token is inactive or expired in Keycloak introspection");
              throw new AuthInvalidTokenError();
            }
          }
          const keycloakId = introspectResult.sub;
          if (stryMutAct_9fa48("5552") ? false : stryMutAct_9fa48("5551") ? true : stryMutAct_9fa48("5550") ? keycloakId : (stryCov_9fa48("5550", "5551", "5552"), !keycloakId)) {
            if (stryMutAct_9fa48("5553")) {
              {}
            } else {
              stryCov_9fa48("5553");
              logger.error("No sub in Keycloak introspection");
              throw new GeneralInternalServerError("No keycloakId found in token");
            }
          }
          const user = await User.findOne(stryMutAct_9fa48("5556") ? {} : (stryCov_9fa48("5556"), {
            keycloakId
          }));
          if (stryMutAct_9fa48("5559") ? false : stryMutAct_9fa48("5558") ? true : stryMutAct_9fa48("5557") ? user : (stryCov_9fa48("5557", "5558", "5559"), !user)) {
            if (stryMutAct_9fa48("5560")) {
              {}
            } else {
              stryCov_9fa48("5560");
              logger.warn(`User with keycloakId ${keycloakId} not found in DB`);
              throw new GeneralInternalServerError("User not found in DB");
            }
          }
          return stryMutAct_9fa48("5563") ? {} : (stryCov_9fa48("5563"), {
            user
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5564")) {
          {}
        } else {
          stryCov_9fa48("5564");
          logger.error("Error in AuthService.signInWithToken:", error.message);
          if (stryMutAct_9fa48("5567") ? false : stryMutAct_9fa48("5566") ? true : (stryCov_9fa48("5566", "5567"), error instanceof AuthInvalidTokenError)) {
            if (stryMutAct_9fa48("5568")) {
              {}
            } else {
              stryCov_9fa48("5568");
              throw error;
            }
          }
          throw new GeneralInternalServerError(error.message);
        }
      }
    }
  }
  async requestPasswordReset(email) {
    if (stryMutAct_9fa48("5569")) {
      {}
    } else {
      stryCov_9fa48("5569");
      try {
        if (stryMutAct_9fa48("5570")) {
          {}
        } else {
          stryCov_9fa48("5570");
          // Validate format of email
          const emailRegex = stryMutAct_9fa48("5581") ? /^[^\s@]+@[^\s@]+\.[^\S@]+$/ : stryMutAct_9fa48("5580") ? /^[^\s@]+@[^\s@]+\.[\s@]+$/ : stryMutAct_9fa48("5579") ? /^[^\s@]+@[^\s@]+\.[^\s@]$/ : stryMutAct_9fa48("5578") ? /^[^\s@]+@[^\S@]+\.[^\s@]+$/ : stryMutAct_9fa48("5577") ? /^[^\s@]+@[\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("5576") ? /^[^\s@]+@[^\s@]\.[^\s@]+$/ : stryMutAct_9fa48("5575") ? /^[^\S@]+@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("5574") ? /^[\s@]+@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("5573") ? /^[^\s@]@[^\s@]+\.[^\s@]+$/ : stryMutAct_9fa48("5572") ? /^[^\s@]+@[^\s@]+\.[^\s@]+/ : stryMutAct_9fa48("5571") ? /[^\s@]+@[^\s@]+\.[^\s@]+$/ : (stryCov_9fa48("5571", "5572", "5573", "5574", "5575", "5576", "5577", "5578", "5579", "5580", "5581"), /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
          if (stryMutAct_9fa48("5584") ? false : stryMutAct_9fa48("5583") ? true : stryMutAct_9fa48("5582") ? emailRegex.test(email) : (stryCov_9fa48("5582", "5583", "5584"), !emailRegex.test(email))) {
            if (stryMutAct_9fa48("5585")) {
              {}
            } else {
              stryCov_9fa48("5585");
              throw new AuthMissingFieldError();
            }
          }
          const user = await UserRepository.getUserByEmail(stryMutAct_9fa48("5586") ? email.toUpperCase() : (stryCov_9fa48("5586"), email.toLowerCase()));
          if (stryMutAct_9fa48("5589") ? false : stryMutAct_9fa48("5588") ? true : stryMutAct_9fa48("5587") ? user : (stryCov_9fa48("5587", "5588", "5589"), !user)) {
            if (stryMutAct_9fa48("5590")) {
              {}
            } else {
              stryCov_9fa48("5590");
              logger.warn("No user found or token expired for password reset");
              throw new PasswordResetUserNotFoundError();
            }
          }
          // 1. Generate a random token (non-Keycloak)
          const resetToken = crypto.randomBytes(32).toString("hex");
          // 2. Set token expiration to 1 hour
          const resetTokenExpires = stryMutAct_9fa48("5593") ? Date.now() - 3600000 : (stryCov_9fa48("5593"), Date.now() + 3600000);
          // 3. Store the token and expiration in the database
          user.resetPasswordToken = resetToken;
          user.resetPasswordExpires = resetTokenExpires;
          await user.save();

          // 4. Generate the reset link containing the token
          const resetLink = `${process.env.FORGOT_PASSWORD_LINK}/${resetToken}`;
          // 5. Send a personalized email
          const imagePath = path.join(__dirname, "../public/logos/xkorin.PNG");
          const base64Logo = await require("../common/Helper").imageToBase64(imagePath);
          await emailService.sendMailForgotPassword(stryMutAct_9fa48("5596") ? {} : (stryCov_9fa48("5596"), {
            name: user.name,
            email: user.email,
            resetLink,
            logoXkorin: base64Logo
          }));
          logger.info(`Password reset requested for user: ${email}`);
          return stryMutAct_9fa48("5598") ? {} : (stryCov_9fa48("5598"), {
            message: "Password reset email sent."
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5600")) {
          {}
        } else {
          stryCov_9fa48("5600");
          logger.error("Error during password reset request:", error);
          // Propagate all custom errors
          if (stryMutAct_9fa48("5603") ? false : stryMutAct_9fa48("5602") ? true : (stryCov_9fa48("5602", "5603"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("5604")) {
              {}
            } else {
              stryCov_9fa48("5604");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async confirmPasswordReset(token, newPassword) {
    if (stryMutAct_9fa48("5605")) {
      {}
    } else {
      stryCov_9fa48("5605");
      try {
        if (stryMutAct_9fa48("5606")) {
          {}
        } else {
          stryCov_9fa48("5606");
          const user = await UserRepository.findOne(stryMutAct_9fa48("5607") ? {} : (stryCov_9fa48("5607"), {
            resetPasswordToken: token,
            resetPasswordExpires: stryMutAct_9fa48("5608") ? {} : (stryCov_9fa48("5608"), {
              $gt: Date.now()
            })
          }));
          if (stryMutAct_9fa48("5611") ? false : stryMutAct_9fa48("5610") ? true : stryMutAct_9fa48("5609") ? user : (stryCov_9fa48("5609", "5610", "5611"), !user)) {
            if (stryMutAct_9fa48("5612")) {
              {}
            } else {
              stryCov_9fa48("5612");
              logger.warn("No user found or token expired for password reset");
              throw new PasswordResetUserNotFoundError();
            }
          }
          const adminAccessToken = await KeycloakService.getAdminAccessToken();
          await KeycloakService.updatePassword(user.keycloakId, newPassword, adminAccessToken);
          user.resetPasswordToken = undefined;
          user.resetPasswordExpires = undefined;
          await user.save();
          logger.info(`Password reset successfully for user: ${user.email}`);
          return stryMutAct_9fa48("5615") ? {} : (stryCov_9fa48("5615"), {
            message: "Password reset successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("5617")) {
          {}
        } else {
          stryCov_9fa48("5617");
          logger.error("Error during password reset confirmation:", error);
          if (stryMutAct_9fa48("5620") ? false : stryMutAct_9fa48("5619") ? true : (stryCov_9fa48("5619", "5620"), error instanceof PasswordResetUserNotFoundError)) {
            if (stryMutAct_9fa48("5621")) {
              {}
            } else {
              stryCov_9fa48("5621");
              throw error;
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
}
module.exports = new AuthService();