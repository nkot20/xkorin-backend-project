const crypto = require('crypto');
const emailService = require('../../common/NewServiceEmailSender');
const User = require('../../models/User');
const authService = require('../../services/AuthService');
const logger = require('../../logger');
const timestamp = new Date();

const PasswordResetUserNotFoundError = require('../../exceptions/PasswordResetUserNotFoundError');
const PasswordResetTooManyRequestsError = require('../../exceptions/PasswordResetTooManyRequestsError');
const AuthInvalidCredentialsError = require('../../exceptions/AuthInvalidCredentialsError');
const ProfileDatabaseError = require('../../exceptions/ProfileDatabaseError');
const ROLE = require('../../config/role');

class AuthController {
  async signIn(email, password) {
    const timestamp = new Date();

    try {
      // Find user by email
      logger.debug(`Looking for user with email: ${email}`, { timestamp });
      const user = await User.findOne({ email });

      if (!user) {
        logger.error(`Authentication failed. User ${email} not found`, {
          user_email: email,
          timestamp,
        });
        throw new AuthInvalidCredentialsError();
      }

      logger.debug(`User found: ${user.email}`, { timestamp });

      // Compare password
      logger.debug(`Comparing password for user: ${email}`, { timestamp });
      const isMatch = await user.comparePassword(password);

      if (!isMatch) {
        logger.error(`Authentication failed. Invalid password for user ${email}`, {
          user_email: email,
          timestamp,
        });
        throw new AuthInvalidCredentialsError();
      }

      logger.debug(`Password matched for user: ${email}`, { timestamp });

      // Generate tokens
      const accessToken = generateAccessToken(user);
      const refreshToken = generateRefreshToken(user);

      logger.info(`User ${user.email} logged in successfully`, {
        pid: user.pid,
        user_email: user.email,
        timestamp,
      });

      let newUser = { ...user._doc }; // Clone user data to avoid mutation

      // Role-specific data retrieval
      try {
        if (hasRole(user.role, ROLE.COMPANY_ADMIN)) {
          logger.debug(`Fetching person for user ${user.email}`, { timestamp });
          const person = await personRepository.findPersonByEmail(user.email);
          logger.debug(`Person data: ${JSON.stringify(person)}`, { timestamp });

          if (!person || !person.company_id || person.company_id.length === 0) {
            logger.error(`No valid company_id found for person ${user.email}`, { timestamp });
            // If no associated company is found, handle accordingly
            return { message: 'Authentication successful', accessToken, user: newUser };
          }

          logger.debug(`Fetching company for company_id ${person.company_id[0]}`, { timestamp });
          const company = await companyRepository.getCompany(person.company_id[0]);
          logger.debug(`Company data: ${JSON.stringify(company)}`, { timestamp });

          newUser = { ...newUser, company, person };
          return { message: 'Authentication successful', accessToken, user: newUser };
        }

        if (hasRole(user.role, ROLE.INSTITUTION_ADMIN) || hasRole(user.role, ROLE.INSTITUTION_EMPLOYEE)) {
          logger.debug(`Fetching institution for adminId ${user._id}`, { timestamp });
          const institution = await institutionService.getInstitutionByAdminId(user._id);
          logger.debug(`Institution data: ${JSON.stringify(institution)}`, { timestamp });

          if (!institution) {
            logger.error(`No institution found for user ${user.email}`, { timestamp });
            // If no institution is found, handle accordingly
            return { message: 'Authentication successful', accessToken, user: newUser };
          }

          newUser = { ...newUser, institution };
          return { message: 'Authentication successful', accessToken, user: newUser };
        }
      } catch (err) {
        logger.error('Error retrieving role-specific data', { error: err, timestamp });
        throw new ProfileDatabaseError();
      }

      // Default response for other roles
      return {
        message: 'Authentication successful',
        accessToken,
        refreshToken,
        user: newUser,
      };
    } catch (error) {
      logger.error('Error during authentication process', { error, timestamp });

      // Re-throw the error to be handled by the global error handler
      throw error;
    }
  }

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
