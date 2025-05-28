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
const crypto = require("crypto");
const authService = require("../../services/AuthService");
const logger = require("../../logger");
const timestamp = new Date();
const CustomError = require("../../exceptions/CustomError");
const GeneralInternalServerError = require("../../exceptions/GeneralInternalServerError");
const AuthInvalidTokenError = require("../../exceptions/AuthInvalidTokenError");
const personRepository = require("../../repositories/PersonRepository");
const CompanyRepository = require("../../repositories/CompanyRepository");
const InstitutionService = require("../../services/InstitutionService");
const RefreshTokenNotProvidedError = require("../../exceptions/RefreshTokenNotProvidedError");
const EmailSendingFailedError = require("../../exceptions/EmailSendingFailedError");
class AuthController {
  verifyResetToken(token) {
    if (stryMutAct_9fa48("141")) {
      {}
    } else {
      stryCov_9fa48("141");
      try {
        if (stryMutAct_9fa48("142")) {
          {}
        } else {
          stryCov_9fa48("142");
          return jwt.verify(token, process.env.RESET_PASSWORD_SECRET);
        }
      } catch (error) {
        if (stryMutAct_9fa48("143")) {
          {}
        } else {
          stryCov_9fa48("143");
          logger.error("Invalid or expired reset token:", error.message);
          throw new Error("Invalid or expired reset token.");
        }
      }
    }
  }
  async signup(req, res) {
    if (stryMutAct_9fa48("146")) {
      {}
    } else {
      stryCov_9fa48("146");
      const {
        username,
        email,
        password,
        type,
        company,
        agreements,
        profil,
        subcategory
      } = req.body;
      try {
        if (stryMutAct_9fa48("147")) {
          {}
        } else {
          stryCov_9fa48("147");
          const result = await authService.signup(stryMutAct_9fa48("148") ? {} : (stryCov_9fa48("148"), {
            username,
            email,
            password,
            type,
            company,
            agreements,
            profil,
            subcategory
          }));
          res.status(201).json(stryMutAct_9fa48("149") ? {} : (stryCov_9fa48("149"), {
            message: "User successfully created",
            userId: result.userId
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("151")) {
          {}
        } else {
          stryCov_9fa48("151");
          logger.error("Error during user signup:", error, stryMutAct_9fa48("153") ? {} : (stryCov_9fa48("153"), {
            timestamp: new Date()
          }));
          if (stryMutAct_9fa48("155") ? false : stryMutAct_9fa48("154") ? true : (stryCov_9fa48("154", "155"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("156")) {
              {}
            } else {
              stryCov_9fa48("156");
              res.status(error.status).json(stryMutAct_9fa48("157") ? {} : (stryCov_9fa48("157"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("158")) {
              {}
            } else {
              stryCov_9fa48("158");
              res.status(500).json(stryMutAct_9fa48("159") ? {} : (stryCov_9fa48("159"), {
                message: stryMutAct_9fa48("162") ? error.message && "Error during user signin." : stryMutAct_9fa48("161") ? false : stryMutAct_9fa48("160") ? true : (stryCov_9fa48("160", "161", "162"), error.message || "Error during user signin.")
              }));
            }
          }
        }
      }
    }
  }
  async signin(req, res) {
    if (stryMutAct_9fa48("164")) {
      {}
    } else {
      stryCov_9fa48("164");
      try {
        if (stryMutAct_9fa48("165")) {
          {}
        } else {
          stryCov_9fa48("165");
          const lang = req.lang;
          const credentials = req.body;
          const result = await authService.signin(credentials, lang);
          res.status(200).json(result);
        }
      } catch (error) {
        if (stryMutAct_9fa48("166")) {
          {}
        } else {
          stryCov_9fa48("166");
          logger.error("Error during user signin:", error, stryMutAct_9fa48("168") ? {} : (stryCov_9fa48("168"), {
            timestamp: new Date()
          }));
          if (stryMutAct_9fa48("170") ? false : stryMutAct_9fa48("169") ? true : (stryCov_9fa48("169", "170"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("171")) {
              {}
            } else {
              stryCov_9fa48("171");
              res.status(error.status).json(stryMutAct_9fa48("172") ? {} : (stryCov_9fa48("172"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("173")) {
              {}
            } else {
              stryCov_9fa48("173");
              res.status(500).json(stryMutAct_9fa48("174") ? {} : (stryCov_9fa48("174"), {
                message: stryMutAct_9fa48("177") ? error && "Error during user signin." : stryMutAct_9fa48("176") ? false : stryMutAct_9fa48("175") ? true : (stryCov_9fa48("175", "176", "177"), error || "Error during user signin.")
              }));
            }
          }
        }
      }
    }
  }
  async confirmEmail(token) {
    if (stryMutAct_9fa48("179")) {
      {}
    } else {
      stryCov_9fa48("179");
      try {
        if (stryMutAct_9fa48("180")) {
          {}
        } else {
          stryCov_9fa48("180");
          const user = await User.findOne(stryMutAct_9fa48("181") ? {} : (stryCov_9fa48("181"), {
            validationToken: token
          }));
          if (stryMutAct_9fa48("184") ? false : stryMutAct_9fa48("183") ? true : stryMutAct_9fa48("182") ? user : (stryCov_9fa48("182", "183", "184"), !user)) {
            if (stryMutAct_9fa48("185")) {
              {}
            } else {
              stryCov_9fa48("185");
              logger.error("No user found", stryMutAct_9fa48("187") ? {} : (stryCov_9fa48("187"), {
                timestamp: timestamp
              }));
              throw new Error("User not found");
            }
          }
          user.isValided = stryMutAct_9fa48("189") ? false : (stryCov_9fa48("189"), true);
          user.validationToken = undefined;
          user.validationExpirationToken = undefined;
          const resetToken = crypto.randomBytes(20).toString("hex");
          user.resetToken = resetToken;
          user.resetTokenExpiration = stryMutAct_9fa48("191") ? Date.now() - 3600000 : (stryCov_9fa48("191"), Date.now() + 3600000);
          const result = await user.save();
          if (stryMutAct_9fa48("194") ? false : stryMutAct_9fa48("193") ? true : stryMutAct_9fa48("192") ? result : (stryCov_9fa48("192", "193", "194"), !result)) {
            if (stryMutAct_9fa48("195")) {
              {}
            } else {
              stryCov_9fa48("195");
              logger.error("Unable to validate email for user " + user.email, stryMutAct_9fa48("197") ? {} : (stryCov_9fa48("197"), {
                timestamp: timestamp
              }));
              throw new Error("Unable to validate user email");
            }
          }
          logger.info("Email successfully validated for user " + user.email, stryMutAct_9fa48("200") ? {} : (stryCov_9fa48("200"), {
            timestamp: timestamp
          }));
          return result;
        }
      } catch (error) {
        if (stryMutAct_9fa48("201")) {
          {}
        } else {
          stryCov_9fa48("201");
          logger.error("Error validating email", error, stryMutAct_9fa48("203") ? {} : (stryCov_9fa48("203"), {
            timestamp: timestamp
          }));
          throw error;
        }
      }
    }
  }
  async updatePasswordInKeycloak(user, newPassword) {
    if (stryMutAct_9fa48("204")) {
      {}
    } else {
      stryCov_9fa48("204");
      try {
        if (stryMutAct_9fa48("205")) {
          {}
        } else {
          stryCov_9fa48("205");
          const KEYCLOAK_BASE_URL = keycloakConfig["auth-server-url"].replace(stryMutAct_9fa48("207") ? /\// : (stryCov_9fa48("207"), /\/$/), "");
          const KEYCLOAK_REALM = keycloakConfig.realm;
          const ADMIN_CLIENT_ID = keycloakConfig.admin_client_id;
          const ADMIN_CLIENT_SECRET = keycloakConfig.admin_client_secret;
          const tokenResponse = await axios.post(`${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`, new URLSearchParams(stryMutAct_9fa48("210") ? {} : (stryCov_9fa48("210"), {
            grant_type: "client_credentials",
            client_id: ADMIN_CLIENT_ID,
            client_secret: ADMIN_CLIENT_SECRET
          })), stryMutAct_9fa48("212") ? {} : (stryCov_9fa48("212"), {
            headers: stryMutAct_9fa48("213") ? {} : (stryCov_9fa48("213"), {
              "Content-Type": "application/x-www-form-urlencoded"
            })
          }));
          const adminAccessToken = tokenResponse.data.access_token;
          const getUserResponse = await axios.get(`${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users?email=${encodeURIComponent(stryMutAct_9fa48("216") ? user.email.toUpperCase() : (stryCov_9fa48("216"), user.email.toLowerCase()))}`, stryMutAct_9fa48("217") ? {} : (stryCov_9fa48("217"), {
            headers: stryMutAct_9fa48("218") ? {} : (stryCov_9fa48("218"), {
              Authorization: `Bearer ${adminAccessToken}`
            })
          }));
          const kcUser = getUserResponse.data.find(stryMutAct_9fa48("220") ? () => undefined : (stryCov_9fa48("220"), u => stryMutAct_9fa48("223") ? u.email.toLowerCase() !== user.email.toLowerCase() : stryMutAct_9fa48("222") ? false : stryMutAct_9fa48("221") ? true : (stryCov_9fa48("221", "222", "223"), (stryMutAct_9fa48("224") ? u.email.toUpperCase() : (stryCov_9fa48("224"), u.email.toLowerCase())) === (stryMutAct_9fa48("225") ? user.email.toUpperCase() : (stryCov_9fa48("225"), user.email.toLowerCase())))));
          if (stryMutAct_9fa48("228") ? false : stryMutAct_9fa48("227") ? true : stryMutAct_9fa48("226") ? kcUser : (stryCov_9fa48("226", "227", "228"), !kcUser)) {
            if (stryMutAct_9fa48("229")) {
              {}
            } else {
              stryCov_9fa48("229");
              throw new Error("User not found in Keycloak");
            }
          }
          await axios.put(`${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users/${kcUser.id}/reset-password`, stryMutAct_9fa48("232") ? {} : (stryCov_9fa48("232"), {
            type: "password",
            temporary: stryMutAct_9fa48("234") ? true : (stryCov_9fa48("234"), false),
            value: newPassword
          }), stryMutAct_9fa48("235") ? {} : (stryCov_9fa48("235"), {
            headers: stryMutAct_9fa48("236") ? {} : (stryCov_9fa48("236"), {
              Authorization: `Bearer ${adminAccessToken}`,
              "Content-Type": "application/json"
            })
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("239")) {
          {}
        } else {
          stryCov_9fa48("239");
          logger.error("Error updating password in Keycloak:", stryMutAct_9fa48("243") ? error.response?.data && error.message : stryMutAct_9fa48("242") ? false : stryMutAct_9fa48("241") ? true : (stryCov_9fa48("241", "242", "243"), (stryMutAct_9fa48("244") ? error.response.data : (stryCov_9fa48("244"), error.response?.data)) || error.message));
          throw new Error("Error updating password.");
        }
      }
    }
  }
  async logout(req, res, next) {
    if (stryMutAct_9fa48("246")) {
      {}
    } else {
      stryCov_9fa48("246");
      try {
        if (stryMutAct_9fa48("247")) {
          {}
        } else {
          stryCov_9fa48("247");
          const refreshToken = req.headers["x-refresh-token"];
          if (stryMutAct_9fa48("251") ? false : stryMutAct_9fa48("250") ? true : stryMutAct_9fa48("249") ? refreshToken : (stryCov_9fa48("249", "250", "251"), !refreshToken)) {
            if (stryMutAct_9fa48("252")) {
              {}
            } else {
              stryCov_9fa48("252");
              return res.status(400).json(stryMutAct_9fa48("253") ? {} : (stryCov_9fa48("253"), {
                message: "Missing refresh token."
              }));
            }
          }
          try {
            if (stryMutAct_9fa48("255")) {
              {}
            } else {
              stryCov_9fa48("255");
              await authService.logout(refreshToken);
              return res.status(200).json(stryMutAct_9fa48("256") ? {} : (stryCov_9fa48("256"), {
                message: "Logout successful."
              }));
            }
          } catch (error) {
            if (stryMutAct_9fa48("258")) {
              {}
            } else {
              stryCov_9fa48("258");
              if (stryMutAct_9fa48("260") ? false : stryMutAct_9fa48("259") ? true : (stryCov_9fa48("259", "260"), error instanceof AuthInvalidTokenError)) {
                if (stryMutAct_9fa48("261")) {
                  {}
                } else {
                  stryCov_9fa48("261");
                  return res.status(401).json(stryMutAct_9fa48("262") ? {} : (stryCov_9fa48("262"), {
                    code: error.code,
                    message: error.getMessage(req.lang)
                  }));
                }
              }
              throw error; // Rethrow for general error handling
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("263")) {
          {}
        } else {
          stryCov_9fa48("263");
          logger.error("Error during logout:", stryMutAct_9fa48("267") ? error.message && error : stryMutAct_9fa48("266") ? false : stryMutAct_9fa48("265") ? true : (stryCov_9fa48("265", "266", "267"), error.message || error));
          if (stryMutAct_9fa48("269") ? false : stryMutAct_9fa48("268") ? true : (stryCov_9fa48("268", "269"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("270")) {
              {}
            } else {
              stryCov_9fa48("270");
              res.status(error.status).json(stryMutAct_9fa48("271") ? {} : (stryCov_9fa48("271"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("272")) {
              {}
            } else {
              stryCov_9fa48("272");
              res.status(500).json(stryMutAct_9fa48("273") ? {} : (stryCov_9fa48("273"), {
                message: stryMutAct_9fa48("276") ? error.message && "Failed to logout." : stryMutAct_9fa48("275") ? false : stryMutAct_9fa48("274") ? true : (stryCov_9fa48("274", "275", "276"), error.message || "Failed to logout.")
              }));
            }
          }
        }
      }
    }
  }
  async resetPassword(req, res) {
    if (stryMutAct_9fa48("278")) {
      {}
    } else {
      stryCov_9fa48("278");
      try {
        if (stryMutAct_9fa48("279")) {
          {}
        } else {
          stryCov_9fa48("279");
          const {
            email,
            oldPassword,
            newPassword
          } = req.body;
          const response = await authService.resetPassword(email, oldPassword, newPassword);
          return res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("280")) {
          {}
        } else {
          stryCov_9fa48("280");
          logger.error("Error during password reset:", error);
          if (stryMutAct_9fa48("283") ? false : stryMutAct_9fa48("282") ? true : (stryCov_9fa48("282", "283"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("284")) {
              {}
            } else {
              stryCov_9fa48("284");
              res.status(error.status).json(stryMutAct_9fa48("285") ? {} : (stryCov_9fa48("285"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("286")) {
              {}
            } else {
              stryCov_9fa48("286");
              res.status(500).json(stryMutAct_9fa48("287") ? {} : (stryCov_9fa48("287"), {
                message: stryMutAct_9fa48("290") ? error && "Failed to reset password." : stryMutAct_9fa48("289") ? false : stryMutAct_9fa48("288") ? true : (stryCov_9fa48("288", "289", "290"), error || "Failed to reset password.")
              }));
            }
          }
        }
      }
    }
  }
  async isTokenValid(req, res) {
    if (stryMutAct_9fa48("292")) {
      {}
    } else {
      stryCov_9fa48("292");
      try {
        if (stryMutAct_9fa48("293")) {
          {}
        } else {
          stryCov_9fa48("293");
          const accessToken = req.headers["x-access-token"];
          if (stryMutAct_9fa48("297") ? !accessToken && accessToken === "null" : stryMutAct_9fa48("296") ? false : stryMutAct_9fa48("295") ? true : (stryCov_9fa48("295", "296", "297"), (stryMutAct_9fa48("298") ? accessToken : (stryCov_9fa48("298"), !accessToken)) || (stryMutAct_9fa48("300") ? accessToken !== "null" : stryMutAct_9fa48("299") ? false : (stryCov_9fa48("299", "300"), accessToken === "null")))) {
            if (stryMutAct_9fa48("302")) {
              {}
            } else {
              stryCov_9fa48("302");
              logger.warn("Access token not provided in headers or is null");
              return res.status(400).json(stryMutAct_9fa48("304") ? {} : (stryCov_9fa48("304"), {
                message: "Access token is required in x-access-token header"
              }));
            }
          }

          // Validate the token and retrieve the user
          const user = await authService.isTokenValid(accessToken);

          // Respond with user information
          return res.status(200).json(stryMutAct_9fa48("306") ? {} : (stryCov_9fa48("306"), {
            message: "Token is valid",
            user
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("308")) {
          {}
        } else {
          stryCov_9fa48("308");
          logger.error("Error validating token:", error);
          if (stryMutAct_9fa48("311") ? false : stryMutAct_9fa48("310") ? true : (stryCov_9fa48("310", "311"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("312")) {
              {}
            } else {
              stryCov_9fa48("312");
              return res.status(error.status).json(stryMutAct_9fa48("313") ? {} : (stryCov_9fa48("313"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("314")) {
              {}
            } else {
              stryCov_9fa48("314");
              return res.status(500).json(stryMutAct_9fa48("315") ? {} : (stryCov_9fa48("315"), {
                message: stryMutAct_9fa48("318") ? error && "Error during validation." : stryMutAct_9fa48("317") ? false : stryMutAct_9fa48("316") ? true : (stryCov_9fa48("316", "317", "318"), error || "Error during validation.")
              }));
            }
          }
        }
      }
    }
  }
  async refreshToken(req, res) {
    if (stryMutAct_9fa48("320")) {
      {}
    } else {
      stryCov_9fa48("320");
      try {
        if (stryMutAct_9fa48("321")) {
          {}
        } else {
          stryCov_9fa48("321");
          const refreshToken = req.headers["x-refresh-token"];
          if (stryMutAct_9fa48("325") ? false : stryMutAct_9fa48("324") ? true : stryMutAct_9fa48("323") ? refreshToken : (stryCov_9fa48("323", "324", "325"), !refreshToken)) {
            if (stryMutAct_9fa48("326")) {
              {}
            } else {
              stryCov_9fa48("326");
              throw new RefreshTokenNotProvidedError();
            }
          }
          const tokens = await authService.refreshToken(refreshToken);
          return res.status(200).json(stryMutAct_9fa48("327") ? {} : (stryCov_9fa48("327"), {
            message: "Access token refreshed successfully",
            ...tokens
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("329")) {
          {}
        } else {
          stryCov_9fa48("329");
          if (stryMutAct_9fa48("331") ? false : stryMutAct_9fa48("330") ? true : (stryCov_9fa48("330", "331"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("332")) {
              {}
            } else {
              stryCov_9fa48("332");
              res.status(error.status).json(stryMutAct_9fa48("333") ? {} : (stryCov_9fa48("333"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("334")) {
              {}
            } else {
              stryCov_9fa48("334");
              logger.error("Error while refreshing token:", error);
              throw new RefreshTokenNotProvidedError();
            }
          }
        }
      }
    }
  }
  async signInWithToken(req, res, next) {
    if (stryMutAct_9fa48("336")) {
      {}
    } else {
      stryCov_9fa48("336");
      try {
        if (stryMutAct_9fa48("337")) {
          {}
        } else {
          stryCov_9fa48("337");
          const authHeader = stryMutAct_9fa48("340") ? req.headers.authorization && "" : stryMutAct_9fa48("339") ? false : stryMutAct_9fa48("338") ? true : (stryCov_9fa48("338", "339", "340"), req.headers.authorization || "");
          const accessToken = authHeader.split(" ")[1];
          if (stryMutAct_9fa48("345") ? false : stryMutAct_9fa48("344") ? true : stryMutAct_9fa48("343") ? accessToken : (stryCov_9fa48("343", "344", "345"), !accessToken)) {
            if (stryMutAct_9fa48("346")) {
              {}
            } else {
              stryCov_9fa48("346");
              logger.warn("Missing access token in headers");
              return res.status(401).json(stryMutAct_9fa48("348") ? {} : (stryCov_9fa48("348"), {
                message: "Missing or invalid access token."
              }));
            }
          }
          const {
            user
          } = await authService.signInWithToken(accessToken);
          if (stryMutAct_9fa48("352") ? user.role || user.role.includes("COMPANY_ADMIN") : stryMutAct_9fa48("351") ? false : stryMutAct_9fa48("350") ? true : (stryCov_9fa48("350", "351", "352"), user.role && user.role.includes("COMPANY_ADMIN"))) {
            if (stryMutAct_9fa48("354")) {
              {}
            } else {
              stryCov_9fa48("354");
              const person = await personRepository.findPersonByEmail(user.email);
              const company = await CompanyRepository.getCompany(person.company_id[0]);
              const newUser = stryMutAct_9fa48("355") ? {} : (stryCov_9fa48("355"), {
                ...user.toObject(),
                company,
                person
              });
              return res.json(stryMutAct_9fa48("356") ? {} : (stryCov_9fa48("356"), {
                message: "Authentication with token successful",
                accessToken,
                user: newUser
              }));
            }
          }
          if (stryMutAct_9fa48("360") ? user.role || user.role.includes("INSTITUTION_ADMIN") || user.role.includes("INSTITUTION_EMPLOYEE") : stryMutAct_9fa48("359") ? false : stryMutAct_9fa48("358") ? true : (stryCov_9fa48("358", "359", "360"), user.role && (stryMutAct_9fa48("362") ? user.role.includes("INSTITUTION_ADMIN") && user.role.includes("INSTITUTION_EMPLOYEE") : stryMutAct_9fa48("361") ? true : (stryCov_9fa48("361", "362"), user.role.includes("INSTITUTION_ADMIN") || user.role.includes("INSTITUTION_EMPLOYEE"))))) {
            if (stryMutAct_9fa48("365")) {
              {}
            } else {
              stryCov_9fa48("365");
              const institution = await InstitutionService.getInstitutionByAdminId(user._id);
              const newUser = stryMutAct_9fa48("366") ? {} : (stryCov_9fa48("366"), {
                ...user.toObject(),
                institution
              });
              return res.json(stryMutAct_9fa48("367") ? {} : (stryCov_9fa48("367"), {
                message: "Authentication with token successful",
                accessToken,
                user: newUser
              }));
            }
          }
          return res.json(stryMutAct_9fa48("369") ? {} : (stryCov_9fa48("369"), {
            message: "Authentication with token successful",
            accessToken,
            user
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("371")) {
          {}
        } else {
          stryCov_9fa48("371");
          logger.error("Error in signInWithToken:", stryMutAct_9fa48("375") ? error.message && error : stryMutAct_9fa48("374") ? false : stryMutAct_9fa48("373") ? true : (stryCov_9fa48("373", "374", "375"), error.message || error));
          if (stryMutAct_9fa48("377") ? false : stryMutAct_9fa48("376") ? true : (stryCov_9fa48("376", "377"), error instanceof AuthInvalidTokenError)) {
            if (stryMutAct_9fa48("378")) {
              {}
            } else {
              stryCov_9fa48("378");
              res.status(error.status).json(stryMutAct_9fa48("379") ? {} : (stryCov_9fa48("379"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          throw new GeneralInternalServerError();
        }
      }
    }
  }
  async forgotPassword(req, res) {
    if (stryMutAct_9fa48("380")) {
      {}
    } else {
      stryCov_9fa48("380");
      const timestamp = new Date().toISOString();
      try {
        if (stryMutAct_9fa48("381")) {
          {}
        } else {
          stryCov_9fa48("381");
          const {
            email
          } = req.body;

          // Call the service to request password reset
          await authService.requestPasswordReset(email);
          logger.info(`Password reset email sent to ${email}`, stryMutAct_9fa48("383") ? {} : (stryCov_9fa48("383"), {
            timestamp
          }));
          return res.status(200).json(stryMutAct_9fa48("384") ? {} : (stryCov_9fa48("384"), {
            message: "An email for reseting the password have been sent."
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("386")) {
          {}
        } else {
          stryCov_9fa48("386");
          logger.error("Error in forgotPassword:", error);
          if (stryMutAct_9fa48("389") ? false : stryMutAct_9fa48("388") ? true : (stryCov_9fa48("388", "389"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("390")) {
              {}
            } else {
              stryCov_9fa48("390");
              return res.status(error.status).json(stryMutAct_9fa48("391") ? {} : (stryCov_9fa48("391"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("392")) {
              {}
            } else {
              stryCov_9fa48("392");
              throw new GeneralInternalServerError();
            }
          }
        }
      }
    }
  }
  async confirmPasswordReset(req, res) {
    if (stryMutAct_9fa48("393")) {
      {}
    } else {
      stryCov_9fa48("393");
      const timestamp = new Date().toISOString();
      try {
        if (stryMutAct_9fa48("394")) {
          {}
        } else {
          stryCov_9fa48("394");
          const {
            token,
            newPassword
          } = req.body;

          // Call the service to confirm password reset
          await authService.confirmPasswordReset(token, newPassword);
          logger.info(`Password successfully reset for token: ${token}`, stryMutAct_9fa48("396") ? {} : (stryCov_9fa48("396"), {
            timestamp
          }));
          return res.status(200).json(stryMutAct_9fa48("397") ? {} : (stryCov_9fa48("397"), {
            message: "Password successfully reset."
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("399")) {
          {}
        } else {
          stryCov_9fa48("399");
          if (stryMutAct_9fa48("401") ? false : stryMutAct_9fa48("400") ? true : (stryCov_9fa48("400", "401"), error instanceof AuthInvalidTokenError)) {
            if (stryMutAct_9fa48("402")) {
              {}
            } else {
              stryCov_9fa48("402");
              res.status(error.status).json(stryMutAct_9fa48("403") ? {} : (stryCov_9fa48("403"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          }
          logger.error("Error in confirmPasswordReset:", error);
          // Pass the error to the global error-handling middleware
        }
      }
    }
  }
  async resendConfirmationEmail(req, res) {
    if (stryMutAct_9fa48("405")) {
      {}
    } else {
      stryCov_9fa48("405");
      try {
        if (stryMutAct_9fa48("406")) {
          {}
        } else {
          stryCov_9fa48("406");
          const {
            email
          } = req.body;
          const resultMessage = await authService.resendConfirmationEmail(email);
          return res.status(200).json(stryMutAct_9fa48("407") ? {} : (stryCov_9fa48("407"), {
            message: "Email resend",
            resultMessage
          }));
        }
      } catch (error) {
        if (stryMutAct_9fa48("409")) {
          {}
        } else {
          stryCov_9fa48("409");
          if (stryMutAct_9fa48("411") ? false : stryMutAct_9fa48("410") ? true : (stryCov_9fa48("410", "411"), error instanceof EmailSendingFailedError)) {
            if (stryMutAct_9fa48("412")) {
              {}
            } else {
              stryCov_9fa48("412");
              throw error;
            }
          }
          logger.error("Error resend mail:", error);
        }
      }
    }
  }
}
module.exports = new AuthController();