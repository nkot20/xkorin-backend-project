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
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const UserCompanyNotFoundError = require("../exceptions/UserCompanyNotFoundError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const logger = require("../logger");
const CompanyRepository = require("../repositories/CompanyRepository");
const UsagerCompanyRepository = require("../repositories/UsagerCompanyRepository");
const userCompanyRepository = require("../repositories/UsagerCompanyRepository");
const UsagerRepository = require("../repositories/UsagerRepository");
const UserRepository = require("../repositories/UserRepository");
const userService = require("../services/UserService");
class UserController {
  async updateUser(req, res, next) {
    if (stryMutAct_9fa48("3643")) {
      {}
    } else {
      stryCov_9fa48("3643");
      const {
        keycloakId
      } = req.params;
      const updates = req.body; // Fields to update

      try {
        if (stryMutAct_9fa48("3644")) {
          {}
        } else {
          stryCov_9fa48("3644");
          const updatedUser = await userService.updateUser(keycloakId, updates);

          // Respond with the updated user
          res.status(200).json(stryMutAct_9fa48("3645") ? {} : (stryCov_9fa48("3645"), {
            message: "User successfully updated.",
            user: updatedUser
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3647")) {
          {}
        } else {
          stryCov_9fa48("3647");
          logger.error("Error updating user:", error, stryMutAct_9fa48("3649") ? {} : (stryCov_9fa48("3649"), {
            timestamp: new Date()
          }));
          next(new GeneralInternalServerError());
        }
      }
    }
  }
  async getUserWithCompany(req, res, next) {
    if (stryMutAct_9fa48("3650")) {
      {}
    } else {
      stryCov_9fa48("3650");
      try {
        if (stryMutAct_9fa48("3651")) {
          {}
        } else {
          stryCov_9fa48("3651");
          const {
            userId
          } = req.params;

          // Retrieve the user by ID via the UserRepository
          const user = await UserRepository.getUserById(userId);
          if (stryMutAct_9fa48("3654") ? false : stryMutAct_9fa48("3653") ? true : stryMutAct_9fa48("3652") ? user : (stryCov_9fa48("3652", "3653", "3654"), !user)) {
            if (stryMutAct_9fa48("3655")) {
              {}
            } else {
              stryCov_9fa48("3655");
              throw new UserNotFoundError();
            }
          }

          // Retrieve the user-related information via the UsagerRepository
          const usager = await UsagerRepository.getUsagerByUserId(userId);
          if (stryMutAct_9fa48("3658") ? false : stryMutAct_9fa48("3657") ? true : stryMutAct_9fa48("3656") ? usager : (stryCov_9fa48("3656", "3657", "3658"), !usager)) {
            if (stryMutAct_9fa48("3659")) {
              {}
            } else {
              stryCov_9fa48("3659");
              return res.status(404).json(stryMutAct_9fa48("3660") ? {} : (stryCov_9fa48("3660"), {
                message: "No Usager information found for the user."
              }));
            }
          }

          // Retrieve the user-company relationship via the UsagerCompanyRepository
          const userCompany = await UsagerCompanyRepository.getByUsagerId(usager._id);
          if (stryMutAct_9fa48("3664") ? false : stryMutAct_9fa48("3663") ? true : stryMutAct_9fa48("3662") ? userCompany : (stryCov_9fa48("3662", "3663", "3664"), !userCompany)) {
            if (stryMutAct_9fa48("3665")) {
              {}
            } else {
              stryCov_9fa48("3665");
              return res.status(404).json(stryMutAct_9fa48("3666") ? {} : (stryCov_9fa48("3666"), {
                message: "User is not associated with any company."
              }));
            }
          }

          // Retrieve company information via the CompanyRepository
          const company = await CompanyRepository.getCompany(userCompany.company);
          if (stryMutAct_9fa48("3670") ? false : stryMutAct_9fa48("3669") ? true : stryMutAct_9fa48("3668") ? company : (stryCov_9fa48("3668", "3669", "3670"), !company)) {
            if (stryMutAct_9fa48("3671")) {
              {}
            } else {
              stryCov_9fa48("3671");
              return res.status(404).json(stryMutAct_9fa48("3672") ? {} : (stryCov_9fa48("3672"), {
                message: "Company information not found."
              }));
            }
          }

          // Return the combined information
          return res.status(200).json(stryMutAct_9fa48("3674") ? {} : (stryCov_9fa48("3674"), {
            user,
            usager,
            company
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3675")) {
          {}
        } else {
          stryCov_9fa48("3675");
          logger.error("Error with getUserWithCompany:", error);
          next(new GeneralInternalServerError());
        }
      }
    }
  }
  async updateUserAndUsager(req, res, next) {
    if (stryMutAct_9fa48("3677")) {
      {}
    } else {
      stryCov_9fa48("3677");
      try {
        if (stryMutAct_9fa48("3678")) {
          {}
        } else {
          stryCov_9fa48("3678");
          const {
            userId
          } = req.params;
          const updates = req.body;
          const user = await UserRepository.getUserById(userId);
          if (stryMutAct_9fa48("3681") ? !user && !user.keycloakId : stryMutAct_9fa48("3680") ? false : stryMutAct_9fa48("3679") ? true : (stryCov_9fa48("3679", "3680", "3681"), (stryMutAct_9fa48("3682") ? user : (stryCov_9fa48("3682"), !user)) || (stryMutAct_9fa48("3683") ? user.keycloakId : (stryCov_9fa48("3683"), !user.keycloakId)))) {
            if (stryMutAct_9fa48("3684")) {
              {}
            } else {
              stryCov_9fa48("3684");
              return res.status(404).json(stryMutAct_9fa48("3685") ? {} : (stryCov_9fa48("3685"), {
                message: "User or Keycloak ID not found."
              }));
            }
          }
          const keycloakId = user.keycloakId;
          const result = await userService.updateUserAndUsager(keycloakId, updates, userId);
          return res.status(200).json(stryMutAct_9fa48("3687") ? {} : (stryCov_9fa48("3687"), {
            message: "User and Usager updated successfully",
            data: result
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("3689")) {
          {}
        } else {
          stryCov_9fa48("3689");
          if (stryMutAct_9fa48("3691") ? false : stryMutAct_9fa48("3690") ? true : (stryCov_9fa48("3690", "3691"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3692")) {
              {}
            } else {
              stryCov_9fa48("3692");
              res.status(error.status).json(stryMutAct_9fa48("3693") ? {} : (stryCov_9fa48("3693"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3694")) {
              {}
            } else {
              stryCov_9fa48("3694");
              res.status(500).json(stryMutAct_9fa48("3695") ? {} : (stryCov_9fa48("3695"), {
                message: stryMutAct_9fa48("3698") ? error.message && "Error during update user." : stryMutAct_9fa48("3697") ? false : stryMutAct_9fa48("3696") ? true : (stryCov_9fa48("3696", "3697", "3698"), error.message || "Error during update user.")
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new UserController();