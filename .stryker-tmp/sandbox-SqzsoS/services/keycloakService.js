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
const axios = require("axios");
const KeycloakCreationFailedError = require("../exceptions/KeycloakCreationFailedError");
const KeycloakUserNotFoundError = require("../exceptions/KeycloakUserNotFoundError");
const KeycloakRoleAssignmentFailedError = require("../exceptions/KeycloakRoleAssignmentFailedError");
const KeycloakServiceUnavailableError = require("../exceptions/KeycloakServiceUnavailableError");
const logger = require("../logger");
const KeycloakUpdateError = require("../exceptions/KeycloakUpdateError");
const AuthInvalidCredentialsError = require("../exceptions/AuthInvalidCredentialsError");
class KeycloakService {
  constructor() {
    if (stryMutAct_9fa48("11189")) {
      {}
    } else {
      stryCov_9fa48("11189");
      const {
        keycloak
      } = require("../config/config");
      this.baseUrl = keycloak.baseUrl;
      this.realm = keycloak.realm;
      this.clientId = keycloak.clientId;
      this.clientSecret = keycloak.clientSecret;
      this.adminClientId = keycloak.adminClientId;
      this.adminClientSecret = keycloak.adminClientSecret;
    }
  }

  // Verify Information (old Password)
  async authenticateUser(email, password) {
    if (stryMutAct_9fa48("11190")) {
      {}
    } else {
      stryCov_9fa48("11190");
      try {
        if (stryMutAct_9fa48("11191")) {
          {}
        } else {
          stryCov_9fa48("11191");
          const response = await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`, new URLSearchParams(stryMutAct_9fa48("11193") ? {} : (stryCov_9fa48("11193"), {
            grant_type: "password",
            client_id: this.clientId,
            client_secret: this.clientSecret,
            username: email,
            password: password
          })), stryMutAct_9fa48("11195") ? {} : (stryCov_9fa48("11195"), {
            headers: stryMutAct_9fa48("11196") ? {} : (stryCov_9fa48("11196"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          logger.info(`User ${email} authenticated successfully.`);
          return response.data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11199")) {
          {}
        } else {
          stryCov_9fa48("11199");
          logger.error("Invalid credentials provided:", error);
          throw new AuthInvalidCredentialsError();
        }
      }
    }
  }
  async getAdminAccessToken() {
    if (stryMutAct_9fa48("11201")) {
      {}
    } else {
      stryCov_9fa48("11201");
      try {
        if (stryMutAct_9fa48("11202")) {
          {}
        } else {
          stryCov_9fa48("11202");
          const tokenResponse = await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`, new URLSearchParams(stryMutAct_9fa48("11204") ? {} : (stryCov_9fa48("11204"), {
            grant_type: "client_credentials",
            client_id: this.clientId,
            client_secret: this.clientSecret
          })), stryMutAct_9fa48("11206") ? {} : (stryCov_9fa48("11206"), {
            headers: stryMutAct_9fa48("11207") ? {} : (stryCov_9fa48("11207"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          return tokenResponse.data.access_token;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11209")) {
          {}
        } else {
          stryCov_9fa48("11209");
          throw new KeycloakServiceUnavailableError();
        }
      }
    }
  }
  async createUserInKeycloak(email, password, adminAccessToken) {
    if (stryMutAct_9fa48("11210")) {
      {}
    } else {
      stryCov_9fa48("11210");
      try {
        if (stryMutAct_9fa48("11211")) {
          {}
        } else {
          stryCov_9fa48("11211");
          await axios.post(`${this.baseUrl}/admin/realms/${this.realm}/users`, stryMutAct_9fa48("11213") ? {} : (stryCov_9fa48("11213"), {
            username: stryMutAct_9fa48("11214") ? email.toUpperCase() : (stryCov_9fa48("11214"), email.toLowerCase()),
            email: stryMutAct_9fa48("11215") ? email.toUpperCase() : (stryCov_9fa48("11215"), email.toLowerCase()),
            enabled: stryMutAct_9fa48("11216") ? false : (stryCov_9fa48("11216"), true),
            credentials: stryMutAct_9fa48("11217") ? [] : (stryCov_9fa48("11217"), [stryMutAct_9fa48("11218") ? {} : (stryCov_9fa48("11218"), {
              type: "client_credentials",
              value: password,
              temporary: stryMutAct_9fa48("11220") ? true : (stryCov_9fa48("11220"), false)
            })])
          }), stryMutAct_9fa48("11221") ? {} : (stryCov_9fa48("11221"), {
            headers: stryMutAct_9fa48("11222") ? {} : (stryCov_9fa48("11222"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("11225")) {
          {}
        } else {
          stryCov_9fa48("11225");
          throw new KeycloakCreationFailedError();
        }
      }
    }
  }
  async findKeycloakUserByEmail(email, adminAccessToken) {
    if (stryMutAct_9fa48("11226")) {
      {}
    } else {
      stryCov_9fa48("11226");
      try {
        if (stryMutAct_9fa48("11227")) {
          {}
        } else {
          stryCov_9fa48("11227");
          const getUserResponse = await axios.get(`${this.baseUrl}/admin/realms/${this.realm}/users?email=${encodeURIComponent(stryMutAct_9fa48("11229") ? email.toUpperCase() : (stryCov_9fa48("11229"), email.toLowerCase()))}`, stryMutAct_9fa48("11230") ? {} : (stryCov_9fa48("11230"), {
            headers: stryMutAct_9fa48("11231") ? {} : (stryCov_9fa48("11231"), {
              Authorization: `Bearer ${adminAccessToken}`
            })
          }));
          const user = getUserResponse.data.find(stryMutAct_9fa48("11233") ? () => undefined : (stryCov_9fa48("11233"), u => stryMutAct_9fa48("11236") ? u.email.toLowerCase() !== email.toLowerCase() : stryMutAct_9fa48("11235") ? false : stryMutAct_9fa48("11234") ? true : (stryCov_9fa48("11234", "11235", "11236"), (stryMutAct_9fa48("11237") ? u.email.toUpperCase() : (stryCov_9fa48("11237"), u.email.toLowerCase())) === (stryMutAct_9fa48("11238") ? email.toUpperCase() : (stryCov_9fa48("11238"), email.toLowerCase())))));
          if (stryMutAct_9fa48("11241") ? false : stryMutAct_9fa48("11240") ? true : stryMutAct_9fa48("11239") ? user : (stryCov_9fa48("11239", "11240", "11241"), !user)) {
            if (stryMutAct_9fa48("11242")) {
              {}
            } else {
              stryCov_9fa48("11242");
              throw new KeycloakUserNotFoundError();
            }
          }
          return user;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11243")) {
          {}
        } else {
          stryCov_9fa48("11243");
          if (stryMutAct_9fa48("11245") ? false : stryMutAct_9fa48("11244") ? true : (stryCov_9fa48("11244", "11245"), error instanceof KeycloakUserNotFoundError)) throw error;
          throw new KeycloakServiceUnavailableError();
        }
      }
    }
  }
  async assignRolesToUser(userId, rolesToAssign, adminAccessToken) {
    if (stryMutAct_9fa48("11246")) {
      {}
    } else {
      stryCov_9fa48("11246");
      try {
        if (stryMutAct_9fa48("11247")) {
          {}
        } else {
          stryCov_9fa48("11247");
          const rolesResponse = await axios.get(`${this.baseUrl}/admin/realms/${this.realm}/roles`, stryMutAct_9fa48("11249") ? {} : (stryCov_9fa48("11249"), {
            headers: stryMutAct_9fa48("11250") ? {} : (stryCov_9fa48("11250"), {
              Authorization: `Bearer ${adminAccessToken}`
            })
          }));
          const roles = stryMutAct_9fa48("11252") ? rolesResponse.data : (stryCov_9fa48("11252"), rolesResponse.data.filter(stryMutAct_9fa48("11253") ? () => undefined : (stryCov_9fa48("11253"), role => rolesToAssign.includes(role.name))));
          await axios.post(`${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/role-mappings/realm`, roles, stryMutAct_9fa48("11255") ? {} : (stryCov_9fa48("11255"), {
            headers: stryMutAct_9fa48("11256") ? {} : (stryCov_9fa48("11256"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
          return roles.map(stryMutAct_9fa48("11259") ? () => undefined : (stryCov_9fa48("11259"), r => r.name));
        }
      } catch (error) {
        if (stryMutAct_9fa48("11260")) {
          {}
        } else {
          stryCov_9fa48("11260");
          throw new KeycloakRoleAssignmentFailedError();
        }
      }
    }
  }
  async updatePassword(userId, newPassword, adminAccessToken) {
    if (stryMutAct_9fa48("11261")) {
      {}
    } else {
      stryCov_9fa48("11261");
      try {
        if (stryMutAct_9fa48("11262")) {
          {}
        } else {
          stryCov_9fa48("11262");
          await axios.put(`${this.baseUrl}/admin/realms/${this.realm}/users/${userId}/reset-password`, stryMutAct_9fa48("11264") ? {} : (stryCov_9fa48("11264"), {
            type: "password",
            temporary: stryMutAct_9fa48("11266") ? true : (stryCov_9fa48("11266"), false),
            value: newPassword
          }), stryMutAct_9fa48("11267") ? {} : (stryCov_9fa48("11267"), {
            headers: stryMutAct_9fa48("11268") ? {} : (stryCov_9fa48("11268"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
          logger.info(`Password updated successfully for user ${userId}`);
        }
      } catch (error) {
        if (stryMutAct_9fa48("11272")) {
          {}
        } else {
          stryCov_9fa48("11272");
          logger.error("Error updating password:", stryMutAct_9fa48("11276") ? error.response?.data && error.message : stryMutAct_9fa48("11275") ? false : stryMutAct_9fa48("11274") ? true : (stryCov_9fa48("11274", "11275", "11276"), (stryMutAct_9fa48("11277") ? error.response.data : (stryCov_9fa48("11277"), error.response?.data)) || error.message));
          throw new Error("Failed to update password");
        }
      }
    }
  }
  async sendResetPasswordEmail(keycloakId) {
    if (stryMutAct_9fa48("11279")) {
      {}
    } else {
      stryCov_9fa48("11279");
      try {
        if (stryMutAct_9fa48("11280")) {
          {}
        } else {
          stryCov_9fa48("11280");
          const adminAccessToken = await this.getAdminAccessToken();
          const actions = stryMutAct_9fa48("11281") ? [] : (stryCov_9fa48("11281"), ["UPDATE_PASSWORD"]);
          await axios.put(`${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}/execute-actions-email`, actions, stryMutAct_9fa48("11284") ? {} : (stryCov_9fa48("11284"), {
            headers: stryMutAct_9fa48("11285") ? {} : (stryCov_9fa48("11285"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            }),
            params: stryMutAct_9fa48("11288") ? {} : (stryCov_9fa48("11288"), {
              client_id: this.clientId // Keycloak requiert parfois ce paramètre
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("11289")) {
          {}
        } else {
          stryCov_9fa48("11289");
          logger.error("Error sending reset password email from Keycloak:", stryMutAct_9fa48("11293") ? error.response?.data && error.message : stryMutAct_9fa48("11292") ? false : stryMutAct_9fa48("11291") ? true : (stryCov_9fa48("11291", "11292", "11293"), (stryMutAct_9fa48("11294") ? error.response.data : (stryCov_9fa48("11294"), error.response?.data)) || error.message));
          throw new Error("Failed to send reset password email");
        }
      }
    }
  }
  async deleteUserFromKeycloak(userId, adminAccessToken) {
    if (stryMutAct_9fa48("11296")) {
      {}
    } else {
      stryCov_9fa48("11296");
      try {
        if (stryMutAct_9fa48("11297")) {
          {}
        } else {
          stryCov_9fa48("11297");
          await axios.delete(`${this.baseUrl}/admin/realms/${this.realm}/users/${userId}`, stryMutAct_9fa48("11299") ? {} : (stryCov_9fa48("11299"), {
            headers: stryMutAct_9fa48("11300") ? {} : (stryCov_9fa48("11300"), {
              Authorization: `Bearer ${adminAccessToken}`
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("11302")) {
          {}
        } else {
          stryCov_9fa48("11302");
          logger.error("Failed to delete user from Keycloak:", stryMutAct_9fa48("11306") ? error.response?.data && error.message : stryMutAct_9fa48("11305") ? false : stryMutAct_9fa48("11304") ? true : (stryCov_9fa48("11304", "11305", "11306"), (stryMutAct_9fa48("11307") ? error.response.data : (stryCov_9fa48("11307"), error.response?.data)) || error.message));
        }
      }
    }
  }
  async updateUserInKeycloak(keycloakId, dataKeycloak, adminAccessToken) {
    if (stryMutAct_9fa48("11308")) {
      {}
    } else {
      stryCov_9fa48("11308");
      try {
        if (stryMutAct_9fa48("11309")) {
          {}
        } else {
          stryCov_9fa48("11309");
          await axios.put(`${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}`, dataKeycloak, stryMutAct_9fa48("11311") ? {} : (stryCov_9fa48("11311"), {
            headers: stryMutAct_9fa48("11312") ? {} : (stryCov_9fa48("11312"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("11315")) {
          {}
        } else {
          stryCov_9fa48("11315");
          logger.error("Error updating user in Keycloak:", stryMutAct_9fa48("11319") ? error.response?.data && error.message : stryMutAct_9fa48("11318") ? false : stryMutAct_9fa48("11317") ? true : (stryCov_9fa48("11317", "11318", "11319"), (stryMutAct_9fa48("11320") ? error.response.data : (stryCov_9fa48("11320"), error.response?.data)) || error.message));
          throw new KeycloakUpdateError();
        }
      }
    }
  }
  async logoutUser(refreshToken) {
    if (stryMutAct_9fa48("11321")) {
      {}
    } else {
      stryCov_9fa48("11321");
      try {
        if (stryMutAct_9fa48("11322")) {
          {}
        } else {
          stryCov_9fa48("11322");
          const params = new URLSearchParams();
          params.append("client_id", this.clientId);
          params.append("client_secret", this.clientSecret);
          params.append("refresh_token", refreshToken);
          await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/logout`, params, stryMutAct_9fa48("11327") ? {} : (stryCov_9fa48("11327"), {
            headers: stryMutAct_9fa48("11328") ? {} : (stryCov_9fa48("11328"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          logger.info("User successfully logged out from Keycloak.");
        }
      } catch (error) {
        if (stryMutAct_9fa48("11331")) {
          {}
        } else {
          stryCov_9fa48("11331");
          logger.error("Error while logging out from Keycloak:", stryMutAct_9fa48("11335") ? error.response?.data && error.message : stryMutAct_9fa48("11334") ? false : stryMutAct_9fa48("11333") ? true : (stryCov_9fa48("11333", "11334", "11335"), (stryMutAct_9fa48("11336") ? error.response.data : (stryCov_9fa48("11336"), error.response?.data)) || error.message));

          // Pass the response object along with the error
          const customError = new Error("Failed to logout from Keycloak.");
          customError.response = error.response;
          throw customError;
        }
      }
    }
  }
  async introspectToken(accessToken) {
    if (stryMutAct_9fa48("11338")) {
      {}
    } else {
      stryCov_9fa48("11338");
      try {
        if (stryMutAct_9fa48("11339")) {
          {}
        } else {
          stryCov_9fa48("11339");
          const params = new URLSearchParams();
          params.append("token", accessToken);
          params.append("client_id", this.clientId);
          params.append("client_secret", this.clientSecret);
          const response = await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token/introspect`, params, stryMutAct_9fa48("11344") ? {} : (stryCov_9fa48("11344"), {
            headers: stryMutAct_9fa48("11345") ? {} : (stryCov_9fa48("11345"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          return response.data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11347")) {
          {}
        } else {
          stryCov_9fa48("11347");
          logger.error("Error during token introspection:", stryMutAct_9fa48("11351") ? error.response?.data && error.message : stryMutAct_9fa48("11350") ? false : stryMutAct_9fa48("11349") ? true : (stryCov_9fa48("11349", "11350", "11351"), (stryMutAct_9fa48("11352") ? error.response.data : (stryCov_9fa48("11352"), error.response?.data)) || error.message));
          throw new Error("Failed to introspect token");
        }
      }
    }
  }
  async refreshToken(refreshToken) {
    if (stryMutAct_9fa48("11354")) {
      {}
    } else {
      stryCov_9fa48("11354");
      try {
        if (stryMutAct_9fa48("11355")) {
          {}
        } else {
          stryCov_9fa48("11355");
          const data = new URLSearchParams();
          data.append("grant_type", "refresh_token");
          data.append("client_id", this.clientId);
          data.append("client_secret", this.clientSecret);
          data.append("refresh_token", refreshToken);
          const response = await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`, data, stryMutAct_9fa48("11362") ? {} : (stryCov_9fa48("11362"), {
            headers: stryMutAct_9fa48("11363") ? {} : (stryCov_9fa48("11363"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          return response.data;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11365")) {
          {}
        } else {
          stryCov_9fa48("11365");
          logger.error("Error while refreshing token Service:", error);
          throw new KeycloakServiceUnavailableError();
        }
      }
    }
  }
  async getUserIdByEmail(email, adminAccessToken) {
    if (stryMutAct_9fa48("11367")) {
      {}
    } else {
      stryCov_9fa48("11367");
      try {
        if (stryMutAct_9fa48("11368")) {
          {}
        } else {
          stryCov_9fa48("11368");
          const response = await axios.get(`${this.baseUrl}/admin/realms/${this.realm}/users`, stryMutAct_9fa48("11370") ? {} : (stryCov_9fa48("11370"), {
            params: stryMutAct_9fa48("11371") ? {} : (stryCov_9fa48("11371"), {
              email
            }),
            headers: stryMutAct_9fa48("11372") ? {} : (stryCov_9fa48("11372"), {
              Authorization: `Bearer ${adminAccessToken}`
            })
          }));
          if (stryMutAct_9fa48("11376") ? response.data.length !== 0 : stryMutAct_9fa48("11375") ? false : stryMutAct_9fa48("11374") ? true : (stryCov_9fa48("11374", "11375", "11376"), response.data.length === 0)) {
            if (stryMutAct_9fa48("11377")) {
              {}
            } else {
              stryCov_9fa48("11377");
              throw new Error("User not found");
            }
          }
          return response.data[0].id; // On suppose que l'email est unique
        }
      } catch (error) {
        if (stryMutAct_9fa48("11379")) {
          {}
        } else {
          stryCov_9fa48("11379");
          throw new Error("Failed to retrieve user ID by email");
        }
      }
    }
  }
  async generateNewAccessTokenForUser(keycloakId) {
    if (stryMutAct_9fa48("11381")) {
      {}
    } else {
      stryCov_9fa48("11381");
      try {
        if (stryMutAct_9fa48("11382")) {
          {}
        } else {
          stryCov_9fa48("11382");
          const tokenResponse = await axios.post(`${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`, new URLSearchParams(stryMutAct_9fa48("11384") ? {} : (stryCov_9fa48("11384"), {
            grant_type: "client_credentials",
            client_id: this.clientId,
            client_secret: this.clientSecret
          })), stryMutAct_9fa48("11386") ? {} : (stryCov_9fa48("11386"), {
            headers: stryMutAct_9fa48("11387") ? {} : (stryCov_9fa48("11387"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          return tokenResponse.data.access_token;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11389")) {
          {}
        } else {
          stryCov_9fa48("11389");
          throw new Error(`Failed to generate new access token for user ID ${keycloakId}`);
        }
      }
    }
  }
  async getUserAccessTokenById(keycloakId) {
    if (stryMutAct_9fa48("11391")) {
      {}
    } else {
      stryCov_9fa48("11391");
      try {
        if (stryMutAct_9fa48("11392")) {
          {}
        } else {
          stryCov_9fa48("11392");
          const newAccessToken = await this.generateNewAccessTokenForUser(keycloakId);
          return newAccessToken;
        }
      } catch (error) {
        if (stryMutAct_9fa48("11393")) {
          {}
        } else {
          stryCov_9fa48("11393");
          throw new Error(`Failed to process token for Keycloak ID ${keycloakId}: ${error.message}`);
        }
      }
    }
  }
  async setEmailVerified(keycloakId) {
    if (stryMutAct_9fa48("11395")) {
      {}
    } else {
      stryCov_9fa48("11395");
      try {
        if (stryMutAct_9fa48("11396")) {
          {}
        } else {
          stryCov_9fa48("11396");
          const adminAccessToken = await this.getAdminAccessToken();
          await axios.put(`${this.baseUrl}/admin/realms/${this.realm}/users/${keycloakId}`, stryMutAct_9fa48("11398") ? {} : (stryCov_9fa48("11398"), {
            emailVerified: stryMutAct_9fa48("11399") ? false : (stryCov_9fa48("11399"), true)
          }), stryMutAct_9fa48("11400") ? {} : (stryCov_9fa48("11400"), {
            headers: stryMutAct_9fa48("11401") ? {} : (stryCov_9fa48("11401"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
          logger.info(`Email verified for user ID ${keycloakId}`);
        }
      } catch (error) {
        if (stryMutAct_9fa48("11405")) {
          {}
        } else {
          stryCov_9fa48("11405");
          logger.error(`Failed to set email verified for user ID ${keycloakId}:`, stryMutAct_9fa48("11409") ? error.response?.data && error.message : stryMutAct_9fa48("11408") ? false : stryMutAct_9fa48("11407") ? true : (stryCov_9fa48("11407", "11408", "11409"), (stryMutAct_9fa48("11410") ? error.response.data : (stryCov_9fa48("11410"), error.response?.data)) || error.message));
          throw new KeycloakUpdateError(`Unable to verify email for user ID ${keycloakId}`);
        }
      }
    }
  }
}
module.exports = new KeycloakService();