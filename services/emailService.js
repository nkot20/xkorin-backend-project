const nodemailer = require("nodemailer");
const Handlebars = require("handlebars");
const fs = require("fs");
const logger = require("../logger");

const sourceConnexion = fs.readFileSync(
  "templates/connexion_respo-template.hbs",
  "utf8"
);
const templateConnexion = Handlebars.compile(sourceConnexion);

const sourceReset = fs.readFileSync(
  "templates/reset_password-template.hbs",
  "utf8"
);
const templateReset = Handlebars.compile(sourceReset);

const sourceValidate = fs.readFileSync(
  "templates/valid_email-template.hbs",
  "utf8"
);
const templateValidate = Handlebars.compile(sourceValidate);

const sourceNotification = fs.readFileSync(
  "templates/notification-template.hbs",
  "utf8"
);
const templateNotification = Handlebars.compile(sourceNotification);
const sourceForgot = fs.readFileSync(
  "templates/Forgot_password-template.hbs",
  "utf8"
);
const templateForgot = Handlebars.compile(sourceForgot);

const sourceInvitation = fs.readFileSync(
  "templates/invitation-template.hbs",
  "utf8"
);
const templateInvitation = Handlebars.compile(sourceInvitation);

const sourceApplicationConfirmation = fs.readFileSync(
  "templates/application-confirmation-template.hbs",
  "utf8"
);
const templateApplicationConfirmation = Handlebars.compile(
  sourceApplicationConfirmation
);

const sourceDeadlineNotification = fs.readFileSync(
  "templates/deadline-notification-template.hbs",
  "utf8"
);
const templateDeadlineNotification = Handlebars.compile(
  sourceDeadlineNotification
);

const sourceApproval = fs.readFileSync(
  "templates/approval-template.hbs",
  "utf8"
);
const templateApproval = Handlebars.compile(sourceApproval);

const sourceRejection = fs.readFileSync(
  "templates/rejection-template.hbs",
  "utf8"
);
const templateRejection = Handlebars.compile(sourceRejection);

// Load jury invitation template
const sourceJuryInvitation = fs.readFileSync(
  "templates/jury-invitation-template.hbs",
  "utf8"
);
const templateJuryInvitation = Handlebars.compile(sourceJuryInvitation);

// Load preselection template
const sourcePreselection = fs.readFileSync(
  "templates/preselection-template.hbs",
  "utf8"
);
const templatePreselection = Handlebars.compile(sourcePreselection);

// Register helpers handlebars for comparaisons
Handlebars.registerHelper("gte", function (a, b) {
  return a >= b;
});

// Register additional helpers for jury invitation template
Handlebars.registerHelper("eq", function (a, b) {
  return a === b;
});

Handlebars.registerHelper("contains", function (str, substring) {
  return str && str.includes(substring);
});

class EmailService {
  transporter = nodemailer.createTransport({
    // service: process.env.MAIL_SERVICE,
    host: process.env.MAIL_HOST,
    port: process.env.MAIL_PORT,
    secure: false,
    auth: {
      user: process.env.MAIL_SOURCE,
      pass: process.env.MAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
  /*
     transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: process.env.MAIL_PORT,
        secure: false,
    });*/

  /**
   * Load and compile template dynamically
   * @param {string} templateName - Name of the template file (without .hbs extension)
   * @returns {Function} - Compiled handlebars template
   */
  loadTemplate(templateName) {
    try {
      const templatePath = `templates/${templateName}.hbs`;
      const source = fs.readFileSync(templatePath, "utf8");
      return Handlebars.compile(source);
    } catch (error) {
      logger.error(`Failed to load template ${templateName}:`, error);
      throw new Error(`Template ${templateName} not found or invalid`);
    }
  }

  // Load templates for approval and rejection
  templateApproval = null;
  templateRejection = null;

  constructor() {
    try {
      const sourceApproval = fs.readFileSync(
        "templates/approval-template.hbs",
        "utf8"
      );
      this.templateApproval = Handlebars.compile(sourceApproval);
    } catch (error) {
      logger.warn(
        "Approval template not found, approval emails will not be sent"
      );
    }

    try {
      const sourceRejection = fs.readFileSync(
        "templates/rejection-template.hbs",
        "utf8"
      );
      this.templateRejection = Handlebars.compile(sourceRejection);
    } catch (error) {
      logger.warn(
        "Rejection template not found, rejection emails will not be sent"
      );
    }
  }

  sendMailForConnection = (data) => {
    const emailContent = templateConnexion(data);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: "Création compte Xkorin / Creating account Xkorin",
      html: emailContent,
    };

    this.transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        logger.error("Error while sending email:", error);
      } else {
        logger.info("Email sent:", info.response);
      }
    });
  };

  sendMailForResetPassword = (data) => {
    const emailContent = templateReset(data);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: "Password Reset",
      html: emailContent,
    };

    this.transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error while sending email:", error);
        throw error;
      } else {
        logger.info("Email sent:", info.response);
      }
    });
  };

  sendMailForgotPassword = (data) => {
    const emailContent = templateForgot(data);
    // Definition of email options
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: "Forgot Password",
      html: emailContent,
    };

    this.transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error while sending the e-mail:", error);
        throw error;
      } else {
        logger.info("E-mail sent:", info.response);
      }
    });
  };

  sendMailForValidateEmail = (data) => {
    const emailContent = templateValidate(data);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: "Confirm your e-mail address, Xkorin",
      html: emailContent,
    };

    this.transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Error while sending the e-mail:", error);
      } else {
        logger.info("E-mail sent:", info.response);
      }
    });
  };

  sendMailForInvitation = (data) => {
    const dataWithYear = {
      ...data,
      currentYear: new Date().getFullYear(),
    };

    const emailContent = templateInvitation(dataWithYear);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: `Invitation to join ${data.programName} program`,
      html: emailContent,
    };

    return new Promise((resolve, reject) => {
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error("Error while sending invitation email:", error);
          logger.error(
            `Error while sending invitation email: ${error.message}`
          );
          reject(error);
        } else {
          logger.info("Invitation email sent:", info.response);
          resolve(info);
        }
      });
    });
  };

  /**
   * Send application confirmation email
   * @param {Object} data - Email data
   */
  sendApplicationConfirmationEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
        eligibilityMessage: this.getEligibilityMessage(
          data.eligibilityPercentage
        ),
        eligibilityMessageEn: this.getEligibilityMessageEn(
          data.eligibilityPercentage
        ),
      };

      const emailContent = templateApplicationConfirmation(emailData);
      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: `Confirmation de candidature - ${data.programName}`,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error("Error while sending confirmation email:", error);
            reject(error);
          } else {
            logger.info("Confirmation email sent:", info.response);
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendApplicationConfirmationEmail:", error);
      throw error;
    }
  };

  /**
   * Send deadline notification to multiple participants
   * @param {Array} participants - Array of participants
   * @param {Object} program - Program data
   */
  sendDeadlineNotificationToParticipants = async (participants, program) => {
    try {
      let successful = 0;
      let failed = 0;

      const emailPromises = participants.map(async (participant) => {
        try {
          await this.sendDeadlineNotificationEmail({
            email: participant.email,
            participantName: participant.promoterName || "Participant",
            programName: program.name,
            eligibilityPercentage: participant.eligibilityPercentage || 0,
            status: participant.status,
            deadlineDate: this.formatDeadlineDate(program.endDate),
            daysRemaining: this.calculateDaysRemaining(program.endDate),
          });
          successful++;
        } catch (emailError) {
          logger.error(
            `Failed to send deadline email to ${participant.email}:`,
            emailError
          );
          failed++;
        }
      });

      await Promise.all(emailPromises);

      return { successful, failed };
    } catch (error) {
      logger.error("Error in sendDeadlineNotificationToParticipants:", error);
      throw error;
    }
  };

  /**
   * Send deadline notification email to a single participant
   * @param {Object} data - Email data
   */
  sendDeadlineNotificationEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
        eligibilityMessage: this.getEligibilityMessage(
          data.eligibilityPercentage
        ),
        eligibilityMessageEn: this.getEligibilityMessageEn(
          data.eligibilityPercentage
        ),
      };

      const emailContent = templateDeadlineNotification(emailData);
      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: `URGENT: Date limite approche - ${data.programName}`,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error(
              "Error while sending deadline notification email:",
              error
            );
            reject(error);
          } else {
            logger.info("Deadline notification email sent:", info.response);
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendDeadlineNotificationEmail:", error);
      throw error;
    }
  };

  /**
   * Get eligibility message based on percentage (French)
   * @param {number} percentage - Eligibility percentage
   * @returns {string} - Message
   */
  getEligibilityMessage = (percentage) => {
    if (percentage >= 80) {
      return "Excellent ! Votre profil correspond très bien aux critères du programme.";
    } else if (percentage >= 60) {
      return "Très bien ! Votre profil répond à la plupart des critères du programme.";
    } else if (percentage >= 40) {
      return "Votre profil répond partiellement aux critères du programme.";
    } else {
      return "Votre candidature sera évaluée avec les autres participants.";
    }
  };

  /**
   * Get eligibility message based on percentage (English)
   * @param {number} percentage - Eligibility percentage
   * @returns {string} - Message
   */
  getEligibilityMessageEn = (percentage) => {
    if (percentage >= 80) {
      return "Excellent! Your profile matches very well with the program criteria.";
    } else if (percentage >= 60) {
      return "Very good! Your profile meets most of the program criteria.";
    } else if (percentage >= 40) {
      return "Your profile partially meets the program criteria.";
    } else {
      return "Your application will be evaluated with other participants.";
    }
  };

  /**
   * Format deadline date
   * @param {Date} date - Deadline date
   * @returns {string} - Formatted date
   */
  formatDeadlineDate = (date) => {
    if (!date) return "Date non définie";
    return new Date(date).toLocaleDateString("fr-FR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  /**
   * Calculate days remaining until deadline
   * @param {Date} deadlineDate - Deadline date
   * @returns {number} - Days remaining
   */
  calculateDaysRemaining = (deadlineDate) => {
    if (!deadlineDate) return 0;
    const today = new Date();
    const deadline = new Date(deadlineDate);
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  /**
   * Send approval email to participant
   * @param {Object} data - Email data
   */
  sendApprovalEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
      };

      const emailContent = templateApproval(emailData);
      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: `🎉 Candidature Approuvée - ${data.programName}`,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error("Error while sending approval email:", error);
            reject(error);
          } else {
            logger.info(`Approval email sent to ${data.email}:`, info.response);
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendApprovalEmail:", error);
      throw error;
    }
  };

  /**
   * Send rejection email to participant
   * @param {Object} data - Email data (must include threshold)
   */
  sendRejectionEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
      };

      const emailContent = templateRejection(emailData);
      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: `Résultat de candidature - ${data.programName}`,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error("Error while sending rejection email:", error);
            reject(error);
          } else {
            logger.info(
              `Rejection email sent to ${data.email}:`,
              info.response
            );
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendRejectionEmail:", error);
      throw error;
    }
  };

  /**
   * Send preselection success email to participant
   * @param {Object} data - Email data
   */
  sendPreselectionEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
        isEnglish: data.language === "en",
      };

      const emailContent = templatePreselection(emailData);
      const subject =
        data.language === "en"
          ? `🎉 Preselection Success - ${data.programName}`
          : `🎉 Succès de la Présélection - ${data.programName}`;

      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.email,
        subject: subject,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error("Error while sending preselection email:", error);
            reject(error);
          } else {
            logger.info(
              `Preselection email sent to ${data.email}:`,
              info.response
            );
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendPreselectionEmail:", error);
      throw error;
    }
  };

  /**
   * Send jury invitation email
   * @param {Object} data - Email data containing jury invitation details
   * @returns {Promise} - Promise that resolves when email is sent
   */
  sendJuryInvitationEmail = async (data) => {
    try {
      const emailData = {
        ...data,
        currentYear: new Date().getFullYear(),
      };

      const emailContent = templateJuryInvitation(emailData);
      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: data.to,
        subject: data.subject || `Invitation au Jury - ${data.programName}`,
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error("Error while sending jury invitation email:", error);
            reject(error);
          } else {
            logger.info(
              `Jury invitation email sent to ${data.to}:`,
              info.response
            );
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendJuryInvitationEmail:", error);
      throw error;
    }
  };

  /**
   * Send stakeholder invitation email
   * @param {Object} data - Email data containing stakeholder invitation details
   * @returns {Promise} - Promise that resolves when email is sent
   */
  sendStakeholderInvitationEmail = async (data) => {
    try {
      const {
        to,
        subject,
        userName,
        programName,
        role,
        subRole,
        organizationName,
        invitationToken,
        isNewUser,
        tempPassword,
        loginUrl,
        acceptInvitationUrl,
        language = "fr",
      } = data;

      // Create email content based on language
      let emailContent;
      if (language === "fr") {
        emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333;">Invitation en tant que Stakeholder</h2>
            <p>Bonjour ${userName},</p>
            <p>Vous avez été invité(e) à participer au programme <strong>${programName}</strong> en tant que <strong>${role}</strong>${
          subRole ? ` (${subRole})` : ""
        } pour l'organisation <strong>${organizationName}</strong>.</p>
            
            ${
              isNewUser
                ? `
            <div style="background-color: #f0f8ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #0066cc; margin-top: 0;">Nouveau compte créé</h3>
              <p>Un compte a été créé pour vous avec les informations suivantes :</p>
              <p><strong>Email :</strong> ${to}</p>
              <p><strong>Mot de passe temporaire :</strong> ${tempPassword}</p>
              <p style="color: #ff6600;"><strong>Important :</strong> Vous devrez changer ce mot de passe lors de votre première connexion.</p>
            </div>
            `
                : `
            <p>Votre compte existant sera utilisé pour cette invitation.</p>
            `
            }
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${acceptInvitationUrl}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Accepter l'invitation
              </a>
            </div>
            
            <p>Ou copiez-collez ce lien dans votre navigateur :</p>
            <p style="word-break: break-all; color: #666;">${acceptInvitationUrl}</p>
            
            <p>Si vous avez des questions, n'hésitez pas à nous contacter.</p>
            <p>Cordialement,<br>L'équipe XKorin</p>
          </div>
        `;
      } else {
        emailContent = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333;">Stakeholder Invitation</h2>
            <p>Hello ${userName},</p>
            <p>You have been invited to participate in the program <strong>${programName}</strong> as a <strong>${role}</strong>${
          subRole ? ` (${subRole})` : ""
        } for the organization <strong>${organizationName}</strong>.</p>
            
            ${
              isNewUser
                ? `
            <div style="background-color: #f0f8ff; padding: 15px; border-radius: 5px; margin: 20px 0;">
              <h3 style="color: #0066cc; margin-top: 0;">New Account Created</h3>
              <p>A new account has been created for you with the following information:</p>
              <p><strong>Email:</strong> ${to}</p>
              <p><strong>Temporary Password:</strong> ${tempPassword}</p>
              <p style="color: #ff6600;"><strong>Important:</strong> You will need to change this password on your first login.</p>
            </div>
            `
                : `
            <p>Your existing account will be used for this invitation.</p>
            `
            }
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${acceptInvitationUrl}" 
                 style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                Accept Invitation
              </a>
            </div>
            
            <p>Or copy-paste this link in your browser:</p>
            <p style="word-break: break-all; color: #666;">${acceptInvitationUrl}</p>
            
            <p>If you have any questions, please don't hesitate to contact us.</p>
            <p>Best regards,<br>The XKorin Team</p>
          </div>
        `;
      }

      const mailOptions = {
        from: process.env.MAIL_SOURCE,
        to: to,
        subject:
          subject ||
          (language === "fr"
            ? `Invitation Stakeholder - ${programName}`
            : `Stakeholder Invitation - ${programName}`),
        html: emailContent,
      };

      return new Promise((resolve, reject) => {
        this.transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            logger.error(
              "Error while sending stakeholder invitation email:",
              error
            );
            reject(error);
          } else {
            logger.info(
              `Stakeholder invitation email sent to ${to}:`,
              info.response
            );
            resolve(info);
          }
        });
      });
    } catch (error) {
      logger.error("Error in sendStakeholderInvitationEmail:", error);
      throw error;
    }
  };

  /**
   * Generic send email method for backward compatibility
   * @param {Object} emailData - Email data with template type
   * @returns {Promise} - Promise that resolves when email is sent
   */
  sendEmail = async (emailData) => {
    try {
      const { template, ...data } = emailData;

      switch (template) {
        case "jury-invitation":
          return await this.sendJuryInvitationEmail(data);
        case "invitation":
          return await this.sendMailForInvitation(data);
        case "application-confirmation":
          return await this.sendApplicationConfirmationEmail(data);
        case "deadline-notification":
          return await this.sendDeadlineNotificationEmail(data);
        case "approval":
          return await this.sendApprovalEmail(data);
        case "rejection":
          return await this.sendRejectionEmail(data);
        case "preselection":
          return await this.sendPreselectionEmail(data);
        case "stakeholder-invitation":
          return await this.sendStakeholderInvitationEmail(data);
        default:
          throw new Error(`Unknown template type: ${template}`);
      }
    } catch (error) {
      logger.error("Error in sendEmail:", error);
      throw error;
    }
  };
}

module.exports = new EmailService();
