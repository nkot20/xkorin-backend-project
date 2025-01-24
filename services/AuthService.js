const UserRepository = require('../repositories/UserRepository');
const companyRepository = require('../repositories/CompanyRepository');
const institutionService = require('../services/InstitutionService');
const KeycloakService = require('../services/keycloakService');
const RegistrationFactory = require('../strategies/RegistrationStrategy');
const { verifyToken, generateAccessToken } = require('../utils/jwtUtil');
const User = require('../models/User');
const Helper = require('../common/Helper');
const emailService = require('./emailService');
const path = require('path');
const axios = require('axios');
const AuthMissingFieldError = require('../exceptions/AuthMissingFieldError');
const AuthUserExistsError = require('../exceptions/AuthUserExistsError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const AuthInvalidCredentialsError = require('../exceptions/AuthInvalidCredentialsError');
const PasswordResetUserNotFoundError = require('../exceptions/PasswordResetUserNotFoundError');
const AuthInvalidRegistrationTypeError = require('../exceptions/AuthInvalidRegistrationTypeError');
const logger = require('../logger');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const AuthInvalidTokenError = require('../exceptions/AuthInvalidTokenError');
const KeycloakServiceUnavailableError = require('../exceptions/KeycloakServiceUnavailableError');
const RefreshTokenNotProvidedError = require('../exceptions/RefreshTokenNotProvidedError');
const UserCompanyRepository = require('../repositories/UsagerCompanyRepository');
const UsagerRepository = require('../repositories/UsagerRepository');
const Roles = require('../config/role');
const UsagerCompany = require('../models/Usager_compagny');
const UsagerCompanyRepository = require('../repositories/UsagerCompanyRepository');
const AuthUserNotConfirmedError = require('../exceptions/AuthUserNotConfirmedError');
const crypto = require('crypto');
class AuthService {

  async updatePasswordInKeycloak(user, newPassword) {
    try {
      await KeycloakService.updatePasswordInKeycloak(user.email, newPassword);
    } catch (error) {
      logger.error('Error updating password in Keycloak:', error.response?.data || error.message);
      if (error.code && error.status) {
        throw error; 
      }
      throw new GeneralInternalServerError();
    }
  }

  async register(datas, usagerId) {
    try {
      let entityId;
      let companyExists = false;
  
      if (datas.type === 'company') {
        // Check if the company already exists
        const existingCompany = await companyRepository.getCompanyByName(datas.company);
        if (existingCompany) {
          entityId = existingCompany._id;
          companyExists = true; // The company already exists
        } else {
          // Use the registration strategy to create a new company
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas, usagerId);
          entityId = result._id;
        }
      } else if (datas.type === 'institution') {
        // Check if the institution already exists
        const existingInstitution = await institutionService.getByName(datas.company);
        if (existingInstitution) {
          entityId = existingInstitution._id;
          companyExists = true;
        } else {
          // Use the registration strategy to create a new institution
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas, usagerId);
          entityId = result._id;
        }
      } else {
        // Throw an error if the registration type is invalid
        throw new AuthInvalidRegistrationTypeError();
      }
  
      // Return the entity ID (company or institution) and whether it already exists
      return { entityId, companyExists };
    } catch (error) {
      if (error.code && error.status) throw error; // Re-throw known errors
      logger.error("An error occurred during registration:", error);
      throw new GeneralInternalServerError();
    }
  }

  async signup(userData) {
    let kcUser = null;
    let adminAccessToken = null;
  
    try {
      this.validateSignupData(userData);
  
      const { username, email, password, type, profil } = userData;
      const existingUser = await this.checkExistingUser(email);
  
      adminAccessToken = await KeycloakService.getAdminAccessToken();
      kcUser = await this.createUserInKeycloak(email, password, adminAccessToken);
  
      const newUser = await this.createMongoUser(username, email, kcUser.id);
      const newUsager = await this.createUsager(newUser._id, profil);
  
      const { entityId, companyExists } = await this.register(userData, newUsager._id);
  
      if (type === 'company') {
        await this.assignCompanyRole(newUser, kcUser.id, adminAccessToken, companyExists, entityId, newUsager._id);
      }
  
      const token = await this.authenticateUser(email, password, newUser);
      await this.sendValidationEmail(username, email, token);
  
      return { message: 'User created', userId: kcUser.id };
    } catch (error) {
      await this.handleSignupError(error, kcUser, adminAccessToken);
      throw error instanceof AuthUserExistsError ? error : new GeneralInternalServerError();
    }
  }
  
  // Helper Methods
  
  validateSignupData(userData) {
    const { username, email, password, type } = userData;
    if (!username || !email || !password || !type) {
      throw new AuthMissingFieldError();
    }
  }
  
  async checkExistingUser(email) {
    const existingUser = await UserRepository.getUserByEmail(email);
    if (existingUser) {
      throw new AuthUserExistsError();
    }
  }
  
  async createUserInKeycloak(email, password, adminAccessToken) {
    await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);
    const kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);
    if (!kcUser?.id) {
      throw new GeneralInternalServerError('Keycloak user not found after creation.');
    }
    return kcUser;
  }
  
  async createMongoUser(username, email, keycloakId) {
    return UserRepository.createUser({
      name: username,
      email: email.toLowerCase(),
      keycloakId,
      role: [Roles.USER],
      status: 'Active',
      otp: '0',
      avatar: '',
      isValided: false,
      alreadyLogin: false,
    });
  }
  
  async createUsager(userId, profil) {
    return UsagerRepository.createUsager({
      user_id: [userId],
      profil_id: [profil],
    });
  }
  
  async assignCompanyRole(newUser, kcUserId, adminAccessToken, companyExists, entityId, usagerId) {
    const newRole = companyExists ? Roles.COMPANY_EMPLOYEE : Roles.COMPANY_ADMIN;
    newUser.role = [newRole];
    await UserRepository.updateUser(newUser._id, newUser);
  
    const kcRole = companyExists ? 'company_employee' : 'company_admin';
    await KeycloakService.assignRolesToUser(kcUserId, [kcRole], adminAccessToken);
  
    const isPromoter = !companyExists;
    await UsagerCompanyRepository.createOrUpdateUsagerCompany(usagerId, entityId, isPromoter);
  }
  
  async authenticateUser(email, password, newUser) {
    const userTokenData = await KeycloakService.authenticateUser(email, password);
    const token = userTokenData.access_token;
    newUser.validationExpirationToken = new Date(Date.now() + 3600000);
    newUser.validationToken = token;
    newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
    await UserRepository.updateUser(newUser._id, newUser);
    return token;
  }
  
  async sendValidationEmail(username, email, token) {
    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    emailService.sendMailForValidateEmail({
      name: username,
      email,
      validLink: `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`,
      logoXkorin: base64String,
    });
  }
  
  async handleSignupError(error, kcUser, adminAccessToken) {
    logger.error('Error during signup process:', error.response?.data || error);
  
    if (kcUser && kcUser.id && adminAccessToken) {
      try {
        await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
        logger.info(`User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`);
      } catch (deleteError) {
        logger.error(`Failed to delete user from Keycloak:`, deleteError.response?.data || deleteError.message);
      }
    }
  
    try {
      if (newUsager && newUsager._id) {
        await UsagerRepository.deleteUsager(newUsager._id);
        logger.info(`Usager with ID ${newUsager._id} deleted from Mongo due to failure during the process.`);
      }
  
      if (newUser && newUser._id) {
        await UserRepository.deleteUser(newUser._id);
        logger.log(`User with ID ${newUser._id} deleted from Mongo due to failure during the process.`);
      }
    } catch (mongoDeleteError) {
      logger.error(`Failed to delete user or usager from Mongo:`, mongoDeleteError.message);
    }
  }
  
  
   
  // SIGNIN SERVICE

  async signin(credentials, lang) {
    try {
      const { email, password } = credentials;
  
      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      console.log('user',user)
      if (!user) {
        throw new PasswordResetUserNotFoundError(lang);
      }
      if (!user.isValided) {
        throw new AuthUserNotConfirmedError(lang); 
      }
      const tokens = await this.authenticateUserWithKeycloak(email, password);
      return {
        ...tokens,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          roles: user.role,
        }
      };
  
    } catch (error) {
      if (error instanceof PasswordResetUserNotFoundError) {
        throw error;
      } else if (error instanceof AuthUserNotConfirmedError) {
        throw error;
      } else if (error instanceof AuthInvalidCredentialsError) {
        throw error;
      } else {
        throw new GeneralInternalServerError(lang); 
      }
    }
  }
  

  async authenticateUserWithKeycloak(email, password) {
    const { baseUrl, realm, clientId, clientSecret } = require('../config/config').keycloak;
    try {
      const tokenResponse = await axios.post(
        `${baseUrl}/realms/${realm}/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: 'password',
          client_id: clientId,
          client_secret: clientSecret,
          username: email,
          password: password
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
      );
      return tokenResponse.data;
    } catch (error) {

      if (error.response && error.response.status === 400) {
        throw new AuthInvalidCredentialsError();
      }

      throw error;
    }
  }

  //Confirm email service
async isTokenValid(accessToken) {
  try {
    const introspectResult = await KeycloakService.introspectToken(accessToken);

    if (!introspectResult.active) {
      logger.warn('Token is inactive or expired');
      throw new AuthInvalidTokenError(); 
    }

    const keycloakId = introspectResult.sub;
    if (!keycloakId) {
      logger.error('No subject (sub) found in token introspection');
      throw new GeneralInternalServerError(); 
    }

    const user = await User.findOne({ keycloakId });
    if (!user) {
      logger.warn(`No user found in MongoDB for keycloakId: ${keycloakId}`);
      throw new UserNotFoundError();
    }

    await UserRepository.updateUser(user._id,{isValided:true})
    await KeycloakService.setEmailVerified(keycloakId)
    logger.info(`User ${user.email} validated successfully via Keycloak introspection`);
    return user;

  } catch (err) {
    if (err instanceof AuthInvalidTokenError || err instanceof UserNotFoundError) {
      throw err;
    }
    logger.error('Error validating token with Keycloak:', err);
    throw new GeneralInternalServerError(); 
  }
}

// resend confirm email
async resendConfirmationEmail(email) {
  try {

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      logger.warn(`No user found in MongoDB for keycloakId: ${email}`);
      throw new UserNotFoundError();
    }

    if (user.isValided) {
      return res.status(400).json({ message: 'Votre compte est déjà validé.' });
    }

    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    
    const newToken = await KeycloakService.getUserAccessTokenById(user.keycloakId); 
    user.validationToken = newToken;
    user.validationExpirationToken = new Date(Date.now() + 3600000); // 1h
    await user.save();
    const update_user = await User.findOne({ email: email.toLowerCase() });
    const validLink = `${process.env.RECONFIRM_ACCOUNT_LINK}/${newToken}`;
  
    emailService.sendMailForValidateEmail({
      name: update_user.name,
      email: update_user.email,
      validLink,
      logoXkorin: base64String,
    });

  } catch (error) {
     logger.error("Error during resendConfirmation",error)
  }

}

/// logout
  async logout(refreshToken) {
    try {
      await KeycloakService.logoutUser(refreshToken);
    } catch (error) {
      logger.error('Error during logout:', error.message || error);
      throw new GeneralInternalServerError();
    }
  }

  // reset Password
  async resetPassword(email, oldPassword, newPassword) {
    try {
      await KeycloakService.authenticateUser(email, oldPassword);

      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      if (!user) {
        throw new UserNotFoundError();
      }

      const adminAccessToken = await KeycloakService.getAdminAccessToken();

      await KeycloakService.updatePassword(user.keycloakId, newPassword, adminAccessToken);

      logger.info(`Password reset successfully for user: ${email}`);
      return { message: 'Password reset successfully' };
    } catch (error) {
      logger.error('Error during password reset:', error);
      throw new GeneralInternalServerError();
    }
  }
  
  //refresh Token
  async refreshToken(refreshToken) {
    try {
      if (!refreshToken) {
        throw new RefreshTokenNotProvidedError();
      }
  
      const responseData = await KeycloakService.refreshToken(refreshToken);
      const { access_token, refresh_token } = responseData;
  
      return {
        access_token,
        refresh_token,
      };
    } catch (error) {
      logger.error('Error while refreshing token Service:', error);
  
      if (error instanceof RefreshTokenNotProvidedError || error instanceof KeycloakServiceUnavailableError) {
        throw error;
      }
  
      throw new KeycloakServiceUnavailableError();
    }
  }
  
  
  // sign In with token
  async signInWithToken(accessToken) {
    try {
      const introspectResult = await KeycloakService.introspectToken(accessToken);

      if (!introspectResult.active) {
        logger.warn('Token is inactive or expired in Keycloak introspection');
        throw new AuthInvalidTokenError();
      }

      const keycloakId = introspectResult.sub;
      if (!keycloakId) {
        logger.error('No sub in Keycloak introspection');
        throw new GeneralInternalServerError('No keycloakId found in token');
      }

      const user = await User.findOne({ keycloakId });
      if (!user) {
        logger.warn(`User with keycloakId ${keycloakId} not found in DB`);
        throw new GeneralInternalServerError('User not found in DB');
      }

      return { user };
    } catch (error) {
      logger.error('Error in AuthService.signInWithToken:', error.message);
      if (error instanceof AuthInvalidTokenError) {
        throw error;
      }
      throw new GeneralInternalServerError(error.message);
    }
  }



  async requestPasswordReset(email) {
    try {
        const user = await UserRepository.getUserByEmail(email.toLowerCase());
        if (!user) {
            logger.warn('No user found or token expired for password reset');
            throw new PasswordResetUserNotFoundError(); 
        }
        // 1. Generate a random token (non-Keycloak)
        const resetToken = crypto.randomBytes(32).toString('hex');
        // 2. Set token expiration to 1 hour
        const resetTokenExpires = Date.now() + 3600000; 
        // 3. Store the token and expiration in the database
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = resetTokenExpires;
        await user.save();
       
        // 4. Generate the reset link containing the token
        const resetLink = `${process.env.FORGOT_PASSWORD_LINK}/${resetToken}`;
        // 5. Send a personalized email
        const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
        const base64Logo = await require('../common/Helper').imageToBase64(imagePath);

        await emailService.sendMailForgotPassword({
            name: user.name,
            email: user.email,
            resetLink,
            logoXkorin: base64Logo,
        });

        logger.info(`Password reset requested for user: ${email}`);
        return { message: 'Password reset email sent.' };

    } catch (error) {
        logger.error('Error during password reset request:', error || error);
        throw new GeneralInternalServerError();
    }
}


async confirmPasswordReset(token, newPassword) {
  try {
      const user = await UserRepository.findOne({
          resetPasswordToken: token,
          resetPasswordExpires: { $gt: Date.now() },
      });

      if (!user) {
          logger.warn('No user found or token expired for password reset');
          throw new PasswordResetUserNotFoundError();
      }

      const adminAccessToken = await KeycloakService.getAdminAccessToken();
      await KeycloakService.updatePassword(user.keycloakId, newPassword, adminAccessToken);

      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      logger.info(`Password reset successfully for user: ${user.email}`);
      return { message: 'Password reset successfully' };
  } catch (error) {
      logger.error('Error during password reset confirmation:', error);

      if (error instanceof PasswordResetUserNotFoundError) {
          throw error;
      }

      throw new GeneralInternalServerError();
  }
}




}

module.exports = new AuthService();
