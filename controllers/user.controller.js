const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const UserCompanyNotFoundError = require('../exceptions/UserCompanyNotFoundError');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const logger = require('../logger');
const CompanyRepository = require('../repositories/CompanyRepository');
const userCompanyRepository = require('../repositories/UsagerCompanyRepository');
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
      async getUserWithCompany (req, res, next) {
        try {
          const { userId } = req.params;
          console.log("userId", userId);
          const user = await UserRepository.getUserById(userId);
      
          if (!user) {
            throw new UserNotFoundError();
          }
          
          const userCompany = await userCompanyRepository.getByUserId(userId);
    if (!userCompany) {
      return res.status(404).json({
        message: "User is not associated with any company."
      });
    }
          const company = await CompanyRepository.getCompany(userCompany.company);
      
          // Retour de la réponse
          return res.status(200).json({ 
            user,
            company
          });
      
        } catch (error) {
          logger.error('Error with getUserWithCompany:', error);
          next(error);  // <--- on passe l'erreur au middleware
        }
      };
      
  }
  
  module.exports = new UserController();