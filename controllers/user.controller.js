const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const UserNotFoundError = require('../exceptions/UserNotFoundError');
const logger = require('../logger');
const userService= require('../services/UserService')
// const UserNotFoundError = require('../exceptions/UserNotFoundError');
// const KeycloakUpdateError = require('../exceptions/KeycloakUpdateError');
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
  }
  
  module.exports = new UserController();