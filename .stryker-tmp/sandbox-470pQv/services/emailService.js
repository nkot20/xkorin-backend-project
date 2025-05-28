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
const nodemailer = require("nodemailer");
const Handlebars = require("handlebars");
const fs = require("fs");
const logger = require("../logger");
const sourceConnexion = fs.readFileSync("templates/connexion_respo-template.hbs", "utf8");
const templateConnexion = Handlebars.compile(sourceConnexion);
const sourceReset = fs.readFileSync("templates/reset_password-template.hbs", "utf8");
const templateReset = Handlebars.compile(sourceReset);
const sourceValidate = fs.readFileSync("templates/valid_email-template.hbs", "utf8");
const templateValidate = Handlebars.compile(sourceValidate);
const sourceNotification = fs.readFileSync("templates/notification-template.hbs", "utf8");
const templateNotification = Handlebars.compile(sourceNotification);
const sourceForgot = fs.readFileSync("templates/Forgot_password-template.hbs", "utf8");
const templateForgot = Handlebars.compile(sourceForgot);
const sourceInvitation = fs.readFileSync("templates/invitation-template.hbs", "utf8");
const templateInvitation = Handlebars.compile(sourceInvitation);
class EmailService {
  transporter = nodemailer.createTransport(stryMutAct_9fa48("11131") ? {} : (stryCov_9fa48("11131"), {
    // service: process.env.MAIL_SERVICE,
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: stryMutAct_9fa48("11132") ? true : (stryCov_9fa48("11132"), false),
    auth: stryMutAct_9fa48("11133") ? {} : (stryCov_9fa48("11133"), {
      user: process.env.MAIL_SOURCE,
      pass: process.env.MAIL_PASSWORD
    }),
    tls: stryMutAct_9fa48("11134") ? {} : (stryCov_9fa48("11134"), {
      rejectUnauthorized: stryMutAct_9fa48("11135") ? true : (stryCov_9fa48("11135"), false)
    })
  }));
  /*
     transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: process.env.MAIL_PORT,
        secure: false,
    });*/

  sendMailForConnection = data => {
    if (stryMutAct_9fa48("11136")) {
      {}
    } else {
      stryCov_9fa48("11136");
      const emailContent = templateConnexion(data);
      const mailOptions = stryMutAct_9fa48("11137") ? {} : (stryCov_9fa48("11137"), {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: "Création compte Xkorin / Creating account Xkorin",
        html: emailContent
      });
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (stryMutAct_9fa48("11139")) {
          {}
        } else {
          stryCov_9fa48("11139");
          if (stryMutAct_9fa48("11141") ? false : stryMutAct_9fa48("11140") ? true : (stryCov_9fa48("11140", "11141"), error)) {
            if (stryMutAct_9fa48("11142")) {
              {}
            } else {
              stryCov_9fa48("11142");
              logger.error("Error while sending email:", error);
            }
          } else {
            if (stryMutAct_9fa48("11144")) {
              {}
            } else {
              stryCov_9fa48("11144");
              logger.info("Email sent:", info.response);
            }
          }
        }
      });
    }
  };
  sendMailForResetPassword = data => {
    if (stryMutAct_9fa48("11146")) {
      {}
    } else {
      stryCov_9fa48("11146");
      const emailContent = templateReset(data);
      const mailOptions = stryMutAct_9fa48("11147") ? {} : (stryCov_9fa48("11147"), {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: "Password Reset",
        html: emailContent
      });
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (stryMutAct_9fa48("11149")) {
          {}
        } else {
          stryCov_9fa48("11149");
          if (stryMutAct_9fa48("11151") ? false : stryMutAct_9fa48("11150") ? true : (stryCov_9fa48("11150", "11151"), error)) {
            if (stryMutAct_9fa48("11152")) {
              {}
            } else {
              stryCov_9fa48("11152");
              console.error("Error while sending email:", error);
              throw error;
            }
          } else {
            if (stryMutAct_9fa48("11154")) {
              {}
            } else {
              stryCov_9fa48("11154");
              logger.info("Email sent:", info.response);
            }
          }
        }
      });
    }
  };
  sendMailForgotPassword = data => {
    if (stryMutAct_9fa48("11156")) {
      {}
    } else {
      stryCov_9fa48("11156");
      const emailContent = templateForgot(data);
      // Definition of email options
      const mailOptions = stryMutAct_9fa48("11157") ? {} : (stryCov_9fa48("11157"), {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: "Forgot Password",
        html: emailContent
      });
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (stryMutAct_9fa48("11159")) {
          {}
        } else {
          stryCov_9fa48("11159");
          if (stryMutAct_9fa48("11161") ? false : stryMutAct_9fa48("11160") ? true : (stryCov_9fa48("11160", "11161"), error)) {
            if (stryMutAct_9fa48("11162")) {
              {}
            } else {
              stryCov_9fa48("11162");
              console.error("Error while sending the e-mail:", error);
              throw error;
            }
          } else {
            if (stryMutAct_9fa48("11164")) {
              {}
            } else {
              stryCov_9fa48("11164");
              logger.info("E-mail sent:", info.response);
            }
          }
        }
      });
    }
  };
  sendMailForValidateEmail = data => {
    if (stryMutAct_9fa48("11166")) {
      {}
    } else {
      stryCov_9fa48("11166");
      const emailContent = templateValidate(data);
      const mailOptions = stryMutAct_9fa48("11167") ? {} : (stryCov_9fa48("11167"), {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: "Confirm your e-mail address, Xkorin",
        html: emailContent
      });
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (stryMutAct_9fa48("11169")) {
          {}
        } else {
          stryCov_9fa48("11169");
          if (stryMutAct_9fa48("11171") ? false : stryMutAct_9fa48("11170") ? true : (stryCov_9fa48("11170", "11171"), error)) {
            if (stryMutAct_9fa48("11172")) {
              {}
            } else {
              stryCov_9fa48("11172");
              console.error("Error while sending the e-mail:", error);
            }
          } else {
            if (stryMutAct_9fa48("11174")) {
              {}
            } else {
              stryCov_9fa48("11174");
              logger.info("E-mail sent:", info.response);
            }
          }
        }
      });
    }
  };
  sendMailForInvitation = data => {
    if (stryMutAct_9fa48("11176")) {
      {}
    } else {
      stryCov_9fa48("11176");
      const dataWithYear = stryMutAct_9fa48("11177") ? {} : (stryCov_9fa48("11177"), {
        ...data,
        currentYear: new Date().getFullYear()
      });
      const emailContent = templateInvitation(dataWithYear);
      const mailOptions = stryMutAct_9fa48("11178") ? {} : (stryCov_9fa48("11178"), {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: `Invitation to join ${data.programName} program`,
        html: emailContent
      });
      return new Promise((resolve, reject) => {
        if (stryMutAct_9fa48("11180")) {
          {}
        } else {
          stryCov_9fa48("11180");
          this.transporter.sendMail(mailOptions, (error, info) => {
            if (stryMutAct_9fa48("11181")) {
              {}
            } else {
              stryCov_9fa48("11181");
              if (stryMutAct_9fa48("11183") ? false : stryMutAct_9fa48("11182") ? true : (stryCov_9fa48("11182", "11183"), error)) {
                if (stryMutAct_9fa48("11184")) {
                  {}
                } else {
                  stryCov_9fa48("11184");
                  console.error("Error while sending invitation email:", error);
                  logger.error(`Error while sending invitation email: ${error.message}`);
                  reject(error);
                }
              } else {
                if (stryMutAct_9fa48("11187")) {
                  {}
                } else {
                  stryCov_9fa48("11187");
                  logger.info("Invitation email sent:", info.response);
                  resolve(info);
                }
              }
            }
          });
        }
      });
    }
  };
}
module.exports = new EmailService();