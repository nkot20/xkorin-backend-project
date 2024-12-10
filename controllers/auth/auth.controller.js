const crypto = require('crypto');
const emailService = require('../../common/NewServiceEmailSender');
const User = require('../../models/User');
const logger = require('../../logger');
const timestamp = new Date();

const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const PasswordResetTooManyRequestsError = require('../../exceptions/PasswordResetTooManyRequestsError');
const AuthInvalidCredentialsError = require('../../exceptions/AuthInvalidCredentialsError');
const ProfileDatabaseError = require('../../exceptions/ProfileDatabaseError');

class AuthController {
  async forgotPassword(email) {
    try {
      const user = await User.findOne({ email });

      if (!user) {
        logger.error('No user found with the email ' + email);
        throw new PasswordResetUserNotFoundError();
      }

      logger.info('User with email ' + user.email + ' found', { timestamp: timestamp });

      const resetToken = crypto.randomBytes(20).toString('hex');
      user.resetToken = resetToken;
      user.resetTokenExpiration = Date.now() + 3600000;
      await user.save();

      await emailService.sendResetPasswordEmail(user.email, resetToken);
    } catch (error) {
      logger.error('Error sending reset password to email ' + email, { error: error, timestamp: timestamp });
      if (!(error instanceof CustomError)) {
        throw new ProfileDatabaseError();
      }
      throw error;
    }
  }

  async resetPassword(token, password) {
    try {
      const user = await User.findOne({
        resetToken: token,
        resetTokenExpiration: { $gt: Date.now() },
      });

      if (!user) {
        logger.error('No user found with the token ' + token, { timestamp: timestamp });
        throw new PasswordResetUserNotFoundError();
      }

      user.password = password;
      user.resetToken = undefined;
      user.resetTokenExpiration = undefined;
      await user.save();

      logger.info('Password reset successful for user ' + user.email, { timestamp: timestamp });
      return user;
    } catch (error) {
      logger.error('Error resetting password', error, { timestamp: timestamp });
      if (!(error instanceof CustomError)) {
        throw new ProfileDatabaseError();
      }
      throw error;
    }
  }

  async confirmEmail(token) {
    try {
      const user = await User.findOne({
        validationToken: token,
      });

      if (!user) {
        logger.error('No user found with the token ' + token, { timestamp: timestamp });
        throw new AuthInvalidCredentialsError();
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
        throw new ProfileDatabaseError();
      }

      logger.info('Email validated successfully for user ' + user.email, { timestamp: timestamp });
      return result;
    } catch (error) {
      logger.error('Error validating email', error, { timestamp: timestamp });
      if (!(error instanceof CustomError)) {
        throw new ProfileDatabaseError();
      }
      throw error;
    }
  }
}

const authController = new AuthController();
module.exports = authController;
