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
      logger.error('Error during password reset:', error.message);
      throw new Error(error.message || 'Error during password reset.');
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
      return res.status(400).json({ message: 'Missing fields' });
    }

    try {
      const result = await authService.signup({ username, email, password, type, company, agreements, profil, subcategory });

      res.status(201).json({ message: 'User successfully created', userId: result.userId });
    } catch (error) {
      logger.error('Error during user signup:', error.message, { timestamp: new Date() });
      res.status(500).json({ message: error.message || 'Error during user signup' });
    }
  }

  async signin(req, res) {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Missing fields: email and password are required.' });
    }

    try {
      const lang = req.lang;
      logger.info("Retrieved language:", lang);
      const credentials = req.body;
      const result = await authService.signin(credentials, lang);
      res.status(200).json(result);
    } catch (error) {
      logger.error('Error during user signin:', error.message, { timestamp: new Date() });
      if (error.message.includes('Invalid email or password')) {
        return res.status(401).json({ message: 'Incorrect email or password.' });
      }
      res.status(500).json({ message: error.message || 'Error during user signin.' });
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
      logger.error('Error sending reset password to email ' + email, { error: error, timestamp: timestamp });
      throw error;
    }
  }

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

      const result = await user.save();

      if (!result) {
        logger.error('Unable to validate email for user ' + user.email, { timestamp: timestamp });
        throw new Error('Unable to validate user email');
      }

      logger.info('Email successfully validated for user ' + user.email, { timestamp: timestamp });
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

      const getUserResponse = await axios.get(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users?email=${encodeURIComponent(user.email.toLowerCase())}`,
        { headers: { 'Authorization': `Bearer ${adminAccessToken}` } }
      );

      const kcUser = getUserResponse.data.find(u => u.email.toLowerCase() === user.email.toLowerCase());
      if (!kcUser) {
        throw new Error('User not found in Keycloak');
      }

      await axios.put(
        `${KEYCLOAK_BASE_URL}/admin/realms/${KEYCLOAK_REALM}/users/${kcUser.id}/reset-password`,
        {
          type: "password",
          temporary: false,
          value: newPassword
        },
        { headers: { 'Authorization': `Bearer ${adminAccessToken}`, 'Content-Type': 'application/json' } }
      );

    } catch (error) {
      logger.error('Error updating password in Keycloak:', error.response?.data || error.message);
      throw new Error('Error updating password.');
    }
  }

}

const authController = new AuthController();

module.exports = authController;
