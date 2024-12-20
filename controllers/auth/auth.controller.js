const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const emailService = require('../../common/NewServiceEmailSender');
const User = require('../../models/User');
const authService = require('../../services/AuthService');
const logger = require('../../logger');
const timestamp = new Date();

class AuthController {

  async resetPassword(resetToken, newPassword) {
    try {
      const decoded = this.verifyResetToken(resetToken);
      const email = decoded.email;

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new Error('User not found.');
      }

      await this.updatePasswordInKeycloak(user, newPassword);

      logger.info(`Password updated successfully for user ${user.email}`);

    } catch (error) {
      logger.error('Erreur lors de la réinitialisation de mot de passe:', error.message);
      throw new Error(error.message || 'Erreur lors de la réinitialisation de mot de passe.');
    }
  }
  verifyResetToken(token) {
    try {
      return jwt.verify(token, process.env.RESET_PASSWORD_SECRET);
    } catch (error) {
      logger.error('Invalid or expired reset token:', error.message);
      throw new Error('Invalid or expired reset token.');
    }
  }
  async signup(req, res) {
    const { username, email, password, type, company, agreements, profil, subcategory } = req.body;

    if (!username || !email || !password || !type) {
      return res.status(400).json({ message: 'Champs manquants' });
    }

    try {
      // Appeler le service d'inscription avec toutes les données nécessaires
      const result = await authService.signup({ username, email, password, type, company, agreements, profil, subcategory });

      // Si l'inscription réussit via Keycloak et MongoDB
      res.status(201).json({ message: 'Utilisateur créé avec succès', userId: result.userId });
    } catch (error) {
      logger.error('Erreur lors de l\'inscription de l\'utilisateur:', error.message, { timestamp: new Date() });
      res.status(500).json({ message: error.message || 'Erreur lors de l\'inscription de l\'utilisateur' });
    }
  }
  // async signin(req, res) {
  //   const { email, password } = req.body;
  
  //   // Vérifier les champs requis
  //   if (!email || !password) {
  //     return res.status(400).json({ message: 'Champs manquants : email et mot de passe sont requis.' });
  //   }
  
  //   try {
  //     // Appeler le service d'authentification pour le processus de connexion
  //     const result = await authService.signin({ email, password });
  
  //     // Si la connexion réussit, retourner les tokens et les informations utilisateur
  //     res.status(200).json({
  //       message: 'Connexion réussie',
  //       tokens: {
  //         access_token: result.access_token,
  //         refresh_token: result.refresh_token,
  //         id_token: result.id_token,
  //         expires_in: result.expires_in,
  //         refresh_expires_in: result.refresh_expires_in,
  //         token_type: result.token_type,
  //       },
  //       user: result.user, // Informations supplémentaires sur l'utilisateur
  //     });
  //   } catch (error) {
  //     logger.error('Erreur lors de la connexion de l\'utilisateur:', error.message, { timestamp: new Date() });
  
  //     // Gestion des erreurs spécifiques
  //     if (error.message === 'Invalid email or password') {
  //       return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
  //     }
  
  //     res.status(500).json({ message: error.message || 'Erreur lors de la connexion de l\'utilisateur.' });
  //   }
  // }
  async signin(req, res) {
    const { email, password } = req.body;
  
    if (!email || !password) {
      return res.status(400).json({ message: 'Champs manquants : email et mot de passe sont requis.' });
    }
  
    try {
      const lang = req.lang;
      console.log("on a recuperer la lang", lang)
        const credentials = req.body;
        const result = await authService.signin(credentials, lang);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Erreur lors de la connexion de l\'utilisateur:', error.message, { timestamp: new Date() });
      if (error.message.includes('Invalid email or password')) {
        return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
      }
      res.status(500).json({ message: error.message || 'Erreur lors de la connexion de l\'utilisateur.' });
    }
  }
  async forgotPassword(email, req) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        logger.error('No user found with the email ' + email);
        throw new Error('User not found');
      }

      logger.info('User with email ' + user.email + ' found', { timestamp: timestamp });

      const resetToken = crypto.randomBytes(20).toString('hex');
      user.resetToken = resetToken;
      user.resetTokenExpiration = Date.now() + 3600000;
      await user.save();

      await emailService.sendResetPasswordEmail(user.email, resetToken);
    } catch (error) {
      // console.log('Error sending reset password email', error);
      logger.error('Error sending reset password to email ' + email, { error: error, timestamp: timestamp });
      throw error;
    }
  }

  // async resetPassword(token, password) {
  //   try {
  //     const user = await User.findOne({
  //       resetToken: token,
  //       resetTokenExpiration: { $gt: Date.now() },
  //     });

  //     if (!user) {
  //       logger.error('No user found with the email ' + email, { timestamp: timestamp });
  //       throw new Error('User not found');
  //     }

  //     user.password = password;
  //     user.resetToken = undefined;
  //     user.resetTokenExpiration = undefined;
  //     user.save((err) => {
  //       if (err) {
  //         logger.error('Unable to update paswword for user ' + user.email, { timestamp: timestamp });
  //         throw new Error('Unable to update user password');
  //       }
  //     });

  //     logger.info('Password reset successful for user ' + user.email, { timestamp: timestamp });
  //     return user;
  //   } catch (error) {
  //     logger.error('Error resetting password', error, { timestamp: timestamp });
  //     throw error;
  //   }
  // }

  // async resetPassword(req, res) {
  //   const { resetToken, newPassword, confirmNewPassword } = req.body;

  //   try {
  //     // Appeler le service de réinitialisation de mot de passe
  //     await authService.resetPassword(resetToken, newPassword);

  //     res.status(200).json({ message: 'Mot de passe réinitialisé avec succès.' });
  //   } catch (error) {
  //     logger.error('Erreur lors de la réinitialisation de mot de passe:', error.message, { timestamp: new Date() });
  //     res.status(500).json({ message: error.message || 'Erreur lors de la réinitialisation de mot de passe.' });
  //   }
  // }

  

  async confirmEmail(token) {
    try {
      const user = await User.findOne({
        validationToken: token,

      });
      if (!user) {
        logger.error('No user found', { timestamp: timestamp });
        throw new Error('User not found');
      }

      user.isValided = true;
      user.validationToken = undefined;
      user.validationExpirationToken = undefined;

      const resetToken = crypto.randomBytes(20).toString('hex');
      user.resetToken = resetToken;
      user.resetTokenExpiration = Date.now() + 3600000;

      const result  = await user.save();

      if (!result) {
        logger.error('Unable to validate email for user ' + user.email, { timestamp: timestamp });
        throw new Error('Unable to validate user email');
      }

      logger.info('Email validate successful for user ' + user.email, { timestamp: timestamp });
      console.log("finish ", result)
      return result;
    } catch (error) {
      logger.error('Error validating email', error, { timestamp: timestamp });
      throw error;
    }
  }


  async updatePasswordInKeycloak(user, newPassword) {
    try {
      const KEYCLOAK_BASE_URL = keycloakConfig['auth-server-url'].replace(/\/$/, '');
      const KEYCLOAK_REALM = keycloakConfig.realm;
      const ADMIN_CLIENT_ID = keycloakConfig.admin_client_id;
      const ADMIN_CLIENT_SECRET = keycloakConfig.admin_client_secret; 

      // 1. Obtenir un token d'accès admin
      const tokenResponse = await axios.post(
        `${KEYCLOAK_BASE_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: ADMIN_CLIENT_ID,
          client_secret: ADMIN_CLIENT_SECRET
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );

      const adminAccessToken = tokenResponse.data.access_token;

      // 2. Récupérer l'ID Keycloak de l'utilisateur
      const getUserResponse = await axios.get(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users?email=${encodeURIComponent(user.email.toLowerCase())}`,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}` } }
      );

      const kcUser = getUserResponse.data.find(u => u.email.toLowerCase() === user.email.toLowerCase());
      if (!kcUser) {
        throw new Error('User not found in Keycloak');
      }

      // 3. Définir le nouveau mot de passe
      await axios.put(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users/${kcUser.id}/reset-password`,
        {
          type: "password",
          temporary: false,
          value: newPassword
        },
        { headers: { 'Authorization': `Bearer ${adminAccessToken}`, 'Content-Type': 'application/json' } }
      );

      // Optionnel : vérifier que la réinitialisation a réussi

    } catch (error) {
      logger.error('Erreur lors de la mise à jour du mot de passe dans Keycloak:', error.response?.data || error.message);
      throw new Error('Erreur lors de la mise à jour du mot de passe.');
    }
  }
  
}

const authController = new AuthController();

module.exports = authController;
