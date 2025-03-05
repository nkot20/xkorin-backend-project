const nodemailer = require("nodemailer");
const Handlebars = require("handlebars");
const fs = require("fs");
const logger = require("../logger");
// Charge le modèle Handlebars depuis un fichier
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
        logger.error("Erreur lors de l'envoi de l'e-mail :", error);
      } else {
        logger.info("E-mail envoyé :", info.response);
      }
    });
  };

  sendMailForResetPassword = (data) => {
    const emailContent = templateReset(data);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: "Réinitialisation mot de passe",
      html: emailContent,
    };

    this.transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("Erreur lors de l'envoi de l'e-mail :", error);
        throw error;
      } else {
        logger.info("E-mail envoyé :", info.response);
      }
    });
  };

  sendMailForgotPassword = (data) => {
    const emailContent = templateForgot(data);
    // Definition of e-mail options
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
    // Ajouter l'année en cours pour le template
    const dataWithYear = {
      ...data,
      currentYear: new Date().getFullYear(),
    };

    const emailContent = templateInvitation(dataWithYear);
    const mailOptions = {
      from: process.env.MAIL_SOURCE,
      to: data.email,
      subject: `Invitation à rejoindre le programme ${data.programName}`,
      html: emailContent,
    };

    return new Promise((resolve, reject) => {
      this.transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error(
            "Erreur lors de l'envoi de l'email d'invitation:",
            error
          );
          logger.error(
            `Erreur lors de l'envoi de l'email d'invitation: ${error.message}`
          );
          reject(error);
        } else {
          logger.info("Email d'invitation envoyé:", info.response);
          resolve(info);
        }
      });
    });
  };
}

module.exports = new EmailService();
