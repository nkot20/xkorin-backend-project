const UsagerCreationFailedError = require("../exceptions/usager/UsagerCreationFailedError");
const UsagerInvalidDataError = require("../exceptions/usager/UsagerInvalidDataError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");

class UsagerService {
    async createUsager(usagerData) {
        try {
          // Validate usagerData
          if (!usagerData.user_id || usagerData.user_id.length === 0) {
            throw new UsagerInvalidDataError();
          }
    
          // Verify that all referenced users exist
          for (const userId of usagerData.user_id) {
            const user = await userRepository.findById(userId);
            if (!user) {
              throw new UserNotFoundError();
            }
          }
    
          // Create the Usager
          const newUsager = await usagerRepository.create(usagerData);
          return newUsager;
        } catch (error) {
          logger.error(`Error in createUsager: ${error.message}`, { stack: error.stack });
          
          if (error instanceof UsagerInvalidDataError || error instanceof UserNotFoundError) {
            throw error; // These are expected errors, rethrow them
          }
    
          // For any other errors, throw a generic creation failed error
          throw new UsagerCreationFailedError();
        }
      }
    
}
module.exports = new UsagerService();