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
const ProfileInvalidInputError = require('../exceptions/ProfileInvalidInputError');
const PasswordResetUserNotFoundError = require('../exceptions/PasswordResetUserNotFoundError');
const KeycloakUserNotFoundError = require('../exceptions/KeycloakUserNotFoundError');
const AuthInvalidRegistrationTypeError = require('../exceptions/AuthInvalidRegistrationTypeError');
const AuthTokenExpiredError = require('../exceptions/AuthTokenExpiredError');
const logger = require('../logger');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const AuthInvalidTokenError = require('../exceptions/AuthInvalidTokenError');
const jwtDecode = require('jwt-decode');
const KeycloakServiceUnavailableError = require('../exceptions/KeycloakServiceUnavailableError');
const RefreshTokenNotProvidedError = require('../exceptions/RefreshTokenNotProvidedError');
const AuthUserNotConfirmedError = require('../exceptions/AuthUserNotConfirmedError');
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
      const oldUser = await UserRepository.getUserByEmail(datas.email);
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
      logger.error("An error occurred during registration:", error);
      throw new GeneralInternalServerError();
    }
  }

  // async signup(userData) {
  //   let kcUser = null;
  //   let adminAccessToken = null;
  
  //   try {
  //     const { username, email, password, type } = userData;
  
  //     if (!username || !email || !password || !type) {
  //       throw new AuthMissingFieldError();
  //     }
  
  //     const { entityId } = await this.register(userData);
  
  //     adminAccessToken = await KeycloakService.getAdminAccessToken();
  
  //     await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);
      
  //     kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);
      
  //     if (!kcUser?.id) {
  //       throw new GeneralInternalServerError('Keycloak user not found after creation.');
  //     }

  //     const assignedRoles = await KeycloakService.assignRolesToUser(kcUser.id, ['user'], adminAccessToken);
  
  //     const existingUser = await User.findOne({ email: email.toLowerCase() });
  //     if (existingUser) {
  //       await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
  //       throw new AuthUserExistsError();
  //     }
  
  //     const newUser = new User({
  //       name: username,
  //       email: email.toLowerCase(),
  //       keycloakId: kcUser.id,
  //       role: assignedRoles,
  //       status: 'Active',
  //       otp: '0',
  //       avatar: '',
  //       isValided: false,
  //       alreadyLogin: false,
  //       company_id: type === 'company' ? entityId : undefined,
  //       institution_id: type === 'institution' ? entityId : undefined,
  //     });
  
  //     await newUser.save();
  
  //     const userTokenData = await KeycloakService.authenticateUser(email, password);
  //     const token = userTokenData.access_token;
  //     newUser.validationExpirationToken = new Date(Date.now() + 3600000);
  //     newUser.validationToken = token ;
  //     newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
  //     await UserRepository.updateUser(newUser._id, newUser);
  
  //     const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
  //     const base64String = await Helper.imageToBase64(imagePath);
  //     emailService.sendMailForValidateEmail({
  //       name: username,
  //       email: email,
  //       validLink: newUser.validLink,
  //       logoXkorin: base64String,
  //     });
  
  //     return { message: 'User created', userId: kcUser.id };
  
  //   } catch (error) {
  //     logger.error('Error creating user:', error.response?.data || error);
  
  //     if (kcUser && kcUser.id && adminAccessToken) {
  //       try {
  //         await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
  //         console.log(`User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`);
  //       } catch (deleteError) {
  //         console.error(`Failed to delete user from Keycloak:`, deleteError.response?.data || deleteError.message);
  //       }
  //     }
  //     throw new AuthUserExistsError();
  //   }
  // }
  
  async signup(userData) {
    let kcUser = null;
    let adminAccessToken = null;
  
    try {
      const { username, email, password, type } = userData;
  
      if (!username || !email || !password || !type) {
        throw new AuthMissingFieldError();
      }
  
      // 1) Logique métier : création de l'entité (société, institution) 
      //    et récupération de l'id correspondant
      const { entityId } = await this.register(userData);
  
      // 2) Récupération d'un token "admin" pour Keycloak
      adminAccessToken = await KeycloakService.getAdminAccessToken();
  
      // 3) Création de l'utilisateur dans Keycloak
      await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);
  
      // 4) Récupération de l'utilisateur créé dans Keycloak
      kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);
      if (!kcUser?.id) {
        throw new GeneralInternalServerError('Keycloak user not found after creation.');
      }
  
      // 5) Assignation de rôles Keycloak (par exemple "user")
      const assignedRoles = await KeycloakService.assignRolesToUser(
        kcUser.id,
        ['user'],
        adminAccessToken
      );
  
      // 6) Vérifier si l'utilisateur existe déjà dans votre DB
      //    (ex: cas où l'e-mail est déjà utilisé)
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        // S'il existe déjà, on supprime l'utilisateur de Keycloak
        await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
        throw new AuthUserExistsError();
      }
  
      // 7) Créer l'utilisateur dans la DB locale
      const newUser = new User({
        name: username,
        email: email.toLowerCase(),
        keycloakId: kcUser.id,
        role: assignedRoles,
        status: 'Active',
        otp: '0',
        avatar: '',
        isValided: false,                     // 
        alreadyLogin: false,
        company_id: type === 'company' ? entityId : undefined,
        institution_id: type === 'institution' ? entityId : undefined,
      });
  
      await newUser.save();
  
      // 8) Générez un token d’authentification Keycloak
      //    (ici vous faites un authenticateUser via KeycloakService)
      const userTokenData = await KeycloakService.authenticateUser(email, password);
      const token = userTokenData.access_token;
  
      // 9) Stockez la date d'expiration et la valeur du token de validation
      newUser.validationExpirationToken = new Date(Date.now() + 3600000); // valable 1h
      newUser.validationToken = token; // votre token
      newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
      await UserRepository.updateUser(newUser._id, newUser);
  
      // 10) Envoyer l'e-mail de validation
      const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
      console.log("imagePath",imagePath)
      const base64String = await Helper.imageToBase64(imagePath);
      emailService.sendMailForValidateEmail({
        name: username,
        email: email,
        validLink: newUser.validLink,
        logoXkorin: base64String,
      });
  
      return { message: 'User created', userId: kcUser.id };
  
    } catch (error) {
      logger.error('Error creating user:', error.response?.data || error);
  
      // En cas d'erreur, supprimer l'utilisateur de Keycloak pour éviter les incohérences
      if (kcUser && kcUser.id && adminAccessToken) {
        try {
          await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
          console.log(`User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`);
        } catch (deleteError) {
          console.error(`Failed to delete user from Keycloak:`, deleteError.response?.data || deleteError.message);
        }
      }
      throw new AuthUserExistsError();
    }
  }
  

  async signin(credentials, lang) {
    try {
      const { email, password } = credentials;
  
      const user = await UserRepository.getUserByEmail(email.toLowerCase());
  
      if (!user) {
        throw new PasswordResetUserNotFoundError(lang);
      }
      if (!user.isValided) {
        throw new AuthUserNotConfirmedError(lang); // Ajoutez 'lang' si nécessaire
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
      } else {
        throw new AuthInvalidCredentialsError(lang);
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
      throw new AuthInvalidCredentialsError();
    }
  }

async isTokenValid(accessToken) {
  try {
    const introspectResult = await KeycloakService.introspectToken(accessToken);

    if (!introspectResult.active) {
      logger.warn('Token is inactive or expired');
      throw new AuthInvalidTokenError(); // Ou votre custom error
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

    if (!user.isValided) {
      logger.warn(`User ${user.email} has not yet confirmed email`);
      throw new AuthUserNotConfirmedError();
    }

    logger.info(`User ${user.email} validated successfully via Keycloak introspection`);
    return user;

  } catch (err) {
    if (err instanceof AuthInvalidTokenError || err instanceof UserNotFoundError) {
      // on relance telle quelle ces erreurs si besoin
      throw err;
    }
    logger.error('Error validating token with Keycloak:', err);
    throw new GeneralInternalServerError(); 
  }
}

async resendConfirmationEmail(email) {
  try {

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      logger.warn(`No user found in MongoDB for keycloakId: ${keycloakId}`);
      throw new UserNotFoundError();
    }

    if (user.isValided) {
      return res.status(400).json({ message: 'Votre compte est déjà validé.' });
    }

    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    console.log("imagePath",imagePath)
    const base64String = await Helper.imageToBase64(imagePath);
    // Générer un nouveau token, expirer l’ancien
    
    console.log("keycloakId",user.keycloakId)
    const newToken = await KeycloakService.getUserAccessTokenById(user.keycloakId); // ou bien ré-authentifier Keycloak
    user.validationToken = newToken;
    user.validationExpirationToken = new Date(Date.now() + 3600000); // 1h
    await user.save();
    const update_user = await User.findOne({ email: email.toLowerCase() });
    console.log("username",update_user)
    const validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${newToken}`;
    // Envoyer le mail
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
  async logout(refreshToken) {
    try {
      await KeycloakService.logoutUser(refreshToken);
    } catch (error) {
      logger.error('Error during logout:', error.message || error);
      throw new GeneralInternalServerError();
    }
  }

  async requestPasswordReset(email) {
    try {
      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      if (!user) {
        throw new PasswordResetUserNotFoundError();
      }
      await KeycloakService.sendResetPasswordEmail(user.keycloakId);

      logger.info(`Password reset requested for user: ${email}`);
      return { message: 'Password reset email sent.' };
    } catch (error) {
      logger.error('Error during password reset request:', error.message);
      throw new GeneralInternalServerError();
    }
  }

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

}

module.exports = new AuthService();
