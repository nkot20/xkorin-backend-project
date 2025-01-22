const CustomError = require('../exceptions/CustomError');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const UserCompanyNotFoundError = require('../exceptions/UserCompanyNotFoundError');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const logger = require('../logger');
const CompanyRepository = require('../repositories/CompanyRepository');
const UsagerCompanyRepository = require('../repositories/UsagerCompanyRepository');
const userCompanyRepository = require('../repositories/UsagerCompanyRepository');
const UsagerRepository = require('../repositories/UsagerRepository');
const UserRepository = require('../repositories/UserRepository');
const userService= require('../services/UserService')
class UserController {
 
    async updateUser(req, res, next) {
        const { keycloakId } = req.params;
        const updates = req.body; // Fields to update
       
        try {
           
          const updatedUser = await userService.updateUser(keycloakId, updates);
    
          // Respond with the updated user
          res.status(200).json({
            message: "User successfully updated.",
            user: updatedUser,
          });
    
        } catch (error) {
          logger.error("Error updating user:", error, { timestamp: new Date() });
          next(new GeneralInternalServerError());
        }
      }
      
      async getUserWithCompany(req, res, next) {
        try {
            const { userId } = req.params;
            console.log("userId", userId);
    
            // Récupérer l'utilisateur par ID via le UserRepository
            const user = await UserRepository.getUserById(userId);
    
            if (!user) {
                throw new UserNotFoundError();
            }
    
            // Récupérer les informations de l'usager via le UsagerRepository
            const usager = await UsagerRepository.getUsagerByUserId(userId);
            if (!usager) {
                return res.status(404).json({
                    message: "No Usager information found for the user."
                });
            }
    
            // Récupérer la relation usager-company via le UsagerCompanyRepository
            const userCompany = await UsagerCompanyRepository.getByUsagerId(usager._id);
            if (!userCompany) {
                return res.status(404).json({
                    message: "User is not associated with any company."
                });
            }
    
            // Récupérer les informations de la company via le CompanyRepository
            const company = await CompanyRepository.getCompany(userCompany.company);
            if (!company) {
                return res.status(404).json({
                    message: "Company information not found."
                });
            }
    
            // Retourner les informations combinées
            return res.status(200).json({
                user,
                usager,
                company
            });
    
        } catch (error) {
            logger.error('Error with getUserWithCompany:', error);
            next(error); // Passer l'erreur au middleware
        }
    }
    

   async updateUserAndUsager(req, res, next)  {
    try {
      const { userId } = req.params; 
      const updates = req.body;
  
      const user = await UserRepository.getUserById(userId);
      if (!user || !user.keycloakId) {
        return res.status(404).json({
          message: 'User or Keycloak ID not found.',
        });
      }
  
      const keycloakId = user.keycloakId;
      const result = await userService.updateUserAndUsager(keycloakId, updates,userId);
  
      return res.status(200).json({
        message: 'User and Usager updated successfully',
        data: result,
      });
    } catch (error) {
      if (error instanceof CustomError) {
        res.status(error.status).json({ 
          code: error.code, 
          message: error.getMessage(req.lang) 
        });
      } else {
        res.status(500).json({ message: error.message || 'Error during update user.' });
      }
    }
    }
  }
  
  module.exports = new UserController();