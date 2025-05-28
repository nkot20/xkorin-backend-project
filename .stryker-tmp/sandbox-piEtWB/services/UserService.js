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
const userRepository = require('../repositories/UserRepository');
const KeycloakService = require('./keycloakService');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const ServerInternalError = require('../exceptions/ServerInternalError');
const ValidationError = require('../exceptions/ValidationError'); // Custom error for invalid data
const UserRepository = require('../repositories/UserRepository');
const UsagerRepository = require('../repositories/UsagerRepository');
const logger = require('../logger');
class UserService {
  async updateUser(keycloakId, updates) {
    if (stryMutAct_9fa48("10682")) {
      {}
    } else {
      stryCov_9fa48("10682");
      if (stryMutAct_9fa48("10685") ? false : stryMutAct_9fa48("10684") ? true : stryMutAct_9fa48("10683") ? keycloakId : (stryCov_9fa48("10683", "10684", "10685"), !keycloakId)) {
        if (stryMutAct_9fa48("10686")) {
          {}
        } else {
          stryCov_9fa48("10686");
          // This could also be a ValidationError or custom domain error
          throw new Error('Keycloak ID is required.');
        }
      }

      // 1. Check if user exists
      const user = await userRepository.getUserByKeycloakId(keycloakId);
      if (stryMutAct_9fa48("10690") ? false : stryMutAct_9fa48("10689") ? true : stryMutAct_9fa48("10688") ? user : (stryCov_9fa48("10688", "10689", "10690"), !user)) {
        if (stryMutAct_9fa48("10691")) {
          {}
        } else {
          stryCov_9fa48("10691");
          throw new UserNotFoundError(); // domain error if not found
        }
      }

      // 2. Maybe some domain checks, filtering allowed fields, etc.
      const allowedFields = stryMutAct_9fa48("10692") ? [] : (stryCov_9fa48("10692"), ['email', 'name', 'status', 'avatar', 'role', 'isValided', 'alreadyLogin']);
      const filteredUpdates = {};
      allowedFields.forEach(field => {
        if (stryMutAct_9fa48("10700")) {
          {}
        } else {
          stryCov_9fa48("10700");
          if (stryMutAct_9fa48("10703") ? updates[field] === undefined : stryMutAct_9fa48("10702") ? false : stryMutAct_9fa48("10701") ? true : (stryCov_9fa48("10701", "10702", "10703"), updates[field] !== undefined)) {
            if (stryMutAct_9fa48("10704")) {
              {}
            } else {
              stryCov_9fa48("10704");
              filteredUpdates[field] = updates[field];
            }
          }
        }
      });

      // 3. Update Keycloak if necessary
      const dataKeycloak = {};
      if (stryMutAct_9fa48("10706") ? false : stryMutAct_9fa48("10705") ? true : (stryCov_9fa48("10705", "10706"), filteredUpdates.email)) {
        if (stryMutAct_9fa48("10707")) {
          {}
        } else {
          stryCov_9fa48("10707");
          dataKeycloak.email = filteredUpdates.email;
        }
      }
      if (stryMutAct_9fa48("10709") ? false : stryMutAct_9fa48("10708") ? true : (stryCov_9fa48("10708", "10709"), filteredUpdates.name)) {
        if (stryMutAct_9fa48("10710")) {
          {}
        } else {
          stryCov_9fa48("10710");
          dataKeycloak.firstName = filteredUpdates.name;
        }
      }
      if (stryMutAct_9fa48("10714") ? Object.keys(dataKeycloak).length <= 0 : stryMutAct_9fa48("10713") ? Object.keys(dataKeycloak).length >= 0 : stryMutAct_9fa48("10712") ? false : stryMutAct_9fa48("10711") ? true : (stryCov_9fa48("10711", "10712", "10713", "10714"), Object.keys(dataKeycloak).length > 0)) {
        if (stryMutAct_9fa48("10715")) {
          {}
        } else {
          stryCov_9fa48("10715");
          try {
            if (stryMutAct_9fa48("10716")) {
              {}
            } else {
              stryCov_9fa48("10716");
              const adminAccessToken = await KeycloakService.getAdminAccessToken();
              await KeycloakService.updateUserInKeycloak(keycloakId, dataKeycloak, adminAccessToken);
            }
          } catch (error) {
            if (stryMutAct_9fa48("10717")) {
              {}
            } else {
              stryCov_9fa48("10717");
              throw new ServerInternalError('Failed to update user in Keycloak.');
            }
          }
        }
      }

      // 4. Update in MongoDB
      try {
        if (stryMutAct_9fa48("10719")) {
          {}
        } else {
          stryCov_9fa48("10719");
          const updatedUser = await userRepository.updateUser(user._id, filteredUpdates);
          return updatedUser;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10720")) {
          {}
        } else {
          stryCov_9fa48("10720");
          throw new ServerInternalError('Failed to update user in the database.');
        }
      }
    }
  }
  async updateUserAndUsager(keycloakId, updates, userId) {
    if (stryMutAct_9fa48("10722")) {
      {}
    } else {
      stryCov_9fa48("10722");
      if (stryMutAct_9fa48("10725") ? false : stryMutAct_9fa48("10724") ? true : stryMutAct_9fa48("10723") ? keycloakId : (stryCov_9fa48("10723", "10724", "10725"), !keycloakId)) {
        if (stryMutAct_9fa48("10726")) {
          {}
        } else {
          stryCov_9fa48("10726");
          throw new Error('Keycloak ID is required.');
        }
      }
      try {
        if (stryMutAct_9fa48("10728")) {
          {}
        } else {
          stryCov_9fa48("10728");
          // Retrieve user and usager in parallel
          const [user, usager] = await Promise.all(stryMutAct_9fa48("10729") ? [] : (stryCov_9fa48("10729"), [UsagerRepository.getUserByKeycloakId(keycloakId), UsagerRepository.getUsagerByUserId(userId) // Assuming updates.userId holds the user reference
          ]));
          if (stryMutAct_9fa48("10732") ? false : stryMutAct_9fa48("10731") ? true : stryMutAct_9fa48("10730") ? user : (stryCov_9fa48("10730", "10731", "10732"), !user)) {
            if (stryMutAct_9fa48("10733")) {
              {}
            } else {
              stryCov_9fa48("10733");
              throw new UserNotFoundError();
            }
          }

          // Filter updates for user and usager
          const allowedFields = stryMutAct_9fa48("10734") ? {} : (stryCov_9fa48("10734"), {
            user: stryMutAct_9fa48("10735") ? [] : (stryCov_9fa48("10735"), ['email', 'name', 'status', 'avatar', 'role', 'isValided', 'alreadyLogin']),
            usager: stryMutAct_9fa48("10743") ? [] : (stryCov_9fa48("10743"), ['matrimonial_status', 'level_of_education', 'function'])
          });
          const filteredUpdates = stryMutAct_9fa48("10747") ? {} : (stryCov_9fa48("10747"), {
            user: this.filterAllowedFields(updates, allowedFields.user),
            usager: this.filterAllowedFields(updates, allowedFields.usager)
          });

          // Update Keycloak if required
          if (stryMutAct_9fa48("10750") ? filteredUpdates.user.email && filteredUpdates.user.name : stryMutAct_9fa48("10749") ? false : stryMutAct_9fa48("10748") ? true : (stryCov_9fa48("10748", "10749", "10750"), filteredUpdates.user.email || filteredUpdates.user.name)) {
            if (stryMutAct_9fa48("10751")) {
              {}
            } else {
              stryCov_9fa48("10751");
              await this.updateKeycloak(keycloakId, stryMutAct_9fa48("10752") ? {} : (stryCov_9fa48("10752"), {
                email: filteredUpdates.user.email,
                firstName: filteredUpdates.user.name
              }));
            }
          }

          // Update user and usager in parallel
          const [updatedUser, updatedUsager] = await Promise.all(stryMutAct_9fa48("10753") ? [] : (stryCov_9fa48("10753"), [userRepository.updateUser(user._id, filteredUpdates.user), usager ? UsagerRepository.updateUsager(usager._id, filteredUpdates.usager) : null]));

          // Return updated data
          return stryMutAct_9fa48("10754") ? {} : (stryCov_9fa48("10754"), {
            user: updatedUser,
            usager: updatedUsager
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("10755")) {
          {}
        } else {
          stryCov_9fa48("10755");
          throw error;
        }
      }
    }
  }

  // Helper method to filter allowed fields
  filterAllowedFields(updates, allowedFields) {
    if (stryMutAct_9fa48("10756")) {
      {}
    } else {
      stryCov_9fa48("10756");
      return Object.keys(updates).reduce((filtered, field) => {
        if (stryMutAct_9fa48("10757")) {
          {}
        } else {
          stryCov_9fa48("10757");
          if (stryMutAct_9fa48("10760") ? allowedFields.includes(field) || updates[field] !== undefined : stryMutAct_9fa48("10759") ? false : stryMutAct_9fa48("10758") ? true : (stryCov_9fa48("10758", "10759", "10760"), allowedFields.includes(field) && (stryMutAct_9fa48("10762") ? updates[field] === undefined : stryMutAct_9fa48("10761") ? true : (stryCov_9fa48("10761", "10762"), updates[field] !== undefined)))) {
            if (stryMutAct_9fa48("10763")) {
              {}
            } else {
              stryCov_9fa48("10763");
              filtered[field] = updates[field];
            }
          }
          return filtered;
        }
      }, {});
    }
  }

  // Helper method to update Keycloak
  async updateKeycloak(keycloakId, data) {
    if (stryMutAct_9fa48("10764")) {
      {}
    } else {
      stryCov_9fa48("10764");
      if (stryMutAct_9fa48("10768") ? Object.keys(data).length <= 0 : stryMutAct_9fa48("10767") ? Object.keys(data).length >= 0 : stryMutAct_9fa48("10766") ? false : stryMutAct_9fa48("10765") ? true : (stryCov_9fa48("10765", "10766", "10767", "10768"), Object.keys(data).length > 0)) {
        if (stryMutAct_9fa48("10769")) {
          {}
        } else {
          stryCov_9fa48("10769");
          try {
            if (stryMutAct_9fa48("10770")) {
              {}
            } else {
              stryCov_9fa48("10770");
              const adminAccessToken = await KeycloakService.getAdminAccessToken();
              await KeycloakService.updateUserInKeycloak(keycloakId, data, adminAccessToken);
            }
          } catch (error) {
            if (stryMutAct_9fa48("10771")) {
              {}
            } else {
              stryCov_9fa48("10771");
              throw new ServerInternalError('Failed to update Keycloak.');
            }
          }
        }
      }
    }
  }
}
module.exports = new UserService();