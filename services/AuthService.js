const userRepository = require('../repositories/UserRepository');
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

// Import des erreurs personnalisées
const AuthMissingFieldError = require('../exceptions/AuthMissingFieldError');
const AuthUserExistsError = require('../exceptions/AuthUserExistsError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const AuthInvalidCredentialsError = require('../exceptions/AuthInvalidCredentialsError');
const ProfileInvalidInputError = require('../exceptions/ProfileInvalidInputError');
const PasswordResetUserNotFoundError = require('../exceptions/PasswordResetUserNotFoundError');
const KeycloakUserNotFoundError = require('../exceptions/KeycloakUserNotFoundError');
const AuthInvalidRegistrationTypeError = require('../exceptions/AuthInvalidRegistrationTypeError');
const AuthTokenExpiredError = require('../exceptions/AuthTokenExpiredError');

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

  async register(datas) {
    try {
      const oldUser = await userRepository.getUserByEmail(datas.email);
      if (oldUser) {
        throw new AuthUserExistsError();
      }

      let entityId;

      if (datas.type === 'company') {
        const existingCompany = await companyRepository.getCompanyByName(datas.company);
        if (existingCompany) {
          entityId = existingCompany._id;
        } else {
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas);
          entityId = result._id;
        }
      } else if (datas.type === 'institution') {
        const existingInstitution = await institutionService.getByName(datas.company);
        if (existingInstitution) {
          entityId = existingInstitution._id;
        } else {
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas);
          entityId = result._id;
        }
      } else {
        throw new AuthInvalidRegistrationTypeError();
      }

      return { entityId };
    } catch (error) {
      if (error.code && error.status) throw error;
      console.error("An error occurred during registration:", error);
      throw new GeneralInternalServerError();
    }
  }

  async signup(userData) {
    let kcUser = null;
    let adminAccessToken = null;

    try {
      const { username, email, password, type } = userData;
      if (!username || !email || !password || !type) {
        throw new AuthMissingFieldError();
      }

      const { entityId } = await this.register(userData);

      adminAccessToken = await KeycloakService.getAdminAccessToken();
      await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);

      kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);

      const assignedRoles = await KeycloakService.assignRolesToUser(kcUser.id, ['user'], adminAccessToken);

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
        throw new AuthUserExistsError();
      }

      const newUser = new User({
        name: username,
        email: email.toLowerCase(),
        keycloakId: kcUser.id,
        role: assignedRoles,
        status: 'Active',
        otp: '0',
        avatar: '',
        isValided: false,
        alreadyLogin: false,
        company_id: type === 'company' ? entityId : undefined,
        institution_id: type === 'institution' ? entityId : undefined,
      });

      await newUser.save();

      const token = generateAccessToken(newUser);
      newUser.validationExpirationToken = new Date(Date.now() + 3600000);
      newUser.validationToken = token;
      newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
      await userRepository.updateUser(newUser._id, newUser);

      const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
      const base64String = await Helper.imageToBase64(imagePath);
      await emailService.sendMailForValidateEmail({
        name: username,
        email: email,
        validLink: newUser.validLink,
        logoXkorin: base64String,
      });

      return { message: 'User created', userId: kcUser.id };

    } catch (error) {
      console.error('Error creating user:', error.response?.data || error.message);

      if (kcUser && kcUser.id && adminAccessToken) {
        try {
          await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
          console.log(`User with ID ${kcUser.id} deleted from Keycloak due to failure in MongoDB creation.`);
        } catch (deleteError) {
          console.error(`Failed to delete user from Keycloak:`, deleteError.response?.data || deleteError.message);
        }
      }

      if (error.code && error.status) throw error;
      throw new GeneralInternalServerError();
    }
  }

  async signin(credentials,lang) {
    try {
      const { email, password } = credentials;
      console.log("credential",credentials)
   
      const tokens = await this.authenticateUserWithKeycloak(email, password);
     
      const user = await userRepository.getUserByEmail(email.toLowerCase());
      
      if (!user) {
        throw new PasswordResetUserNotFoundError(lang);
      }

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
    
      if (error.code && error.status) throw error;
      // Si pas d'erreur connue, on considère que ce sont des identifiants invalides
      throw new AuthInvalidCredentialsError(lang);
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
      console.log("error",error)
      throw new AuthInvalidCredentialsError();
    }
  }

  async resetPassword(resetToken, newPassword) {
    try {
      const decoded = verifyToken(resetToken);
      const email = decoded.sub;

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        throw new PasswordResetUserNotFoundError();
      }

      await this.updatePasswordInKeycloak(user, newPassword);
      logger.info(`Password updated successfully for user ${user.email}`);

    } catch (error) {
      if (error.code && error.status) throw error;
      logger.error('Error resetting password:', error.message);
      throw new GeneralInternalServerError();
    }
  }

  async isTokenValid(validationToken) {
    try {
      const user = await User.findOne({ validationToken });
      if (!user) {
        throw new PasswordResetUserNotFoundError();
      }
      if (!user.validationToken || !user.validationExpirationToken) {
        // Données invalides
        throw new ProfileInvalidInputError();
      }

      const now = new Date();
      if (user.validationToken === validationToken && user.validationExpirationToken > now) {
        user.isValided = true;
        user.validationToken = '';
        user.validationExpirationToken = '';
        await User.updateOne({ _id: user._id }, user);
        return user;
      } else {
        throw new AuthTokenExpiredError();
      }
    } catch (err) {
      if (err.code && err.status) throw err;
      console.error('Error checking token validity:', err);
      throw new GeneralInternalServerError();
    }
  }

}

module.exports = new AuthService();
