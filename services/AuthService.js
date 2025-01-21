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

  async register(datas,userId) {
    
    try {
  

      let entityId;
      let companyExists = false;
  
      if (datas.type === 'company') {
        const existingCompany = await companyRepository.getCompanyByName(datas.company);
        if (existingCompany) {
          entityId = existingCompany._id;
          companyExists = true;  // la compagnie existe déjà
        } else {
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas,userId);
          entityId = result._id;
        }
      } else if (datas.type === 'institution') {
        // idem pour l'institution si tu veux un fonctionnement équivalent
        const existingInstitution = await institutionService.getByName(datas.company);
        if (existingInstitution) {
          entityId = existingInstitution._id;
          companyExists = true;
        } else {
          const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
          const result = await registrationStrategy.register(datas,userId);
          entityId = result._id;
        }
      } else {
        throw new AuthInvalidRegistrationTypeError();
      }
  
      // On renvoie l'ID de l'entité (company ou institution) et
      // l'information sur l'existence
      return { entityId, companyExists };
    } catch (error) {
      if (error.code && error.status) throw error;
      logger.error("An error occurred during registration:", error);
      throw new GeneralInternalServerError();
    }
  }
  


  async signup(userData) {
    let kcUser = null;
    let adminAccessToken = null;
  
    try {
      const { username, email, password, type, profil } = userData;
  
      if (!username || !email || !password || !type) {
        throw new AuthMissingFieldError();
      }
  
      const existingUser = await UserRepository.getUserByEmail(email);
      if (existingUser) {
        throw new AuthUserExistsError();
      }
  
      // 1. Obtenir un token admin pour Keycloak
      adminAccessToken = await KeycloakService.getAdminAccessToken();
  
      // 2. Créer l'utilisateur dans Keycloak
      await KeycloakService.createUserInKeycloak(email, password, adminAccessToken);
  
      // 3. Récupérer l'utilisateur Keycloak
      kcUser = await KeycloakService.findKeycloakUserByEmail(email, adminAccessToken);
      if (!kcUser?.id) {
        throw new GeneralInternalServerError('Keycloak user not found after creation.');
      }
  
      // 4. Assigner un rôle "user" par défaut dans Keycloak (si nécessaire)
      await KeycloakService.assignRolesToUser(kcUser.id, ['user'], adminAccessToken);
  
      // 5. Créer l'utilisateur dans MongoDB
      const newUser = await UserRepository.createUser({
        name: username,
        email: email.toLowerCase(),
        keycloakId: kcUser.id,
        role: [Roles.USER], // rôle par défaut si besoin
        status: 'Active',
        isValided: false,
        alreadyLogin: false,
      });
  
      // 6. Créer l'usager
      const newUsager = await UsagerRepository.createUsager({
        user_id: [newUser._id],
        profil_id: [profil],
      });
  
      // 7. Vérifier si la compagnie existe (companyExists) et récupérer entityId
      const { entityId, companyExists } = await this.register(userData, newUsager._id);
  
      // 8. Mettre à jour le rôle en fonction de companyExists
      if (type === 'company') {
       
        const newRole = companyExists
          ? Roles.COMPANY_EMPLOYEE
          : Roles.COMPANY_ADMIN;
        
        
          // Appel au repository
        newUser.role = [newRole];
        await UserRepository.updateUser(newUser._id, newUser);
  
        // Mettre à jour également dans Keycloak si vous gérez les rôles côté Keycloak
        const kcRole = companyExists ? 'company_employee' : 'company_admin';
        await KeycloakService.assignRolesToUser(kcUser.id, [kcRole], adminAccessToken);
  
        // 9. Créer la relation user -> company
        const isPromoter = companyExists ? false : true;
        await UsagerCompanyRepository.createOrUpdateUsagerCompany(newUsager._id, entityId, isPromoter)
      }
  
      // 10. Authentifier l’utilisateur pour récupérer le token Keycloak
      const userTokenData = await KeycloakService.authenticateUser(email, password);
      const token = userTokenData.access_token;
  
      // 11. Stocker le token de validation (facultatif, selon votre logique)
      newUser.validationExpirationToken = new Date(Date.now() + 3600000);
      newUser.validationToken = token;
      newUser.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
      await UserRepository.updateUser(newUser._id, newUser);
  
      // 12. Envoi d’un email avec un lien de validation, si nécessaire
      const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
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
  
     // 1) ROLLBACK KEYCLOAK
     if (kcUser && kcUser.id && adminAccessToken) {
      try {
        await KeycloakService.deleteUserFromKeycloak(kcUser.id, adminAccessToken);
        logger.info(`User with ID ${kcUser.id} deleted from Keycloak due to failure during the process.`);
      } catch (deleteError) {
        logger.error(`Failed to delete user from Keycloak:`, deleteError.response?.data || deleteError.message);
      }
    }

    // 2) ROLLBACK MONGO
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
  
      if (error instanceof AuthUserExistsError) {
        throw error;
      }
      throw new GeneralInternalServerError();
    }
  }
  
  

  async signin(credentials,lang) {
    try {
      const { email, password } = credentials;
   
      const user = await UserRepository.getUserByEmail(email.toLowerCase());
      
      if (!user) {
        throw new PasswordResetUserNotFoundError(lang);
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
      throw new AuthInvalidCredentialsError();
    }
  }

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

      const user = await User.findOne({ keycloakId: keycloakId });
      if (!user) {
        logger.warn(`No user found in MongoDB for keycloakId: ${keycloakId}`);
        throw new UserNotFoundError();
      }

      logger.info(`User ${user.email} validated successfully via Keycloak introspection`);
      return user;
    } catch (err) {
      if (err instanceof AuthInvalidTokenError || err instanceof UserNotFoundError) {
        throw err; // Re-throw known errors
      }
      logger.error('Error validating token with Keycloak:', err);
      throw new GeneralInternalServerError();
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



  async requestPasswordReset(email) {
    try {
        const user = await UserRepository.getUserByEmail(email.toLowerCase());
        if (!user) {
            logger.warn('No user found or token expired for password reset');
            throw new PasswordResetUserNotFoundError(); 
        }

        // 1. Generate a random token (non-Keycloak)
        const resetToken = crypto.randomUUID(32).toString('hex');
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
        logger.error('Error during password reset request:', error.message || error);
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
