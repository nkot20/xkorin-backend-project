const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const UserNotFoundError = require("../exceptions/UserNotFoundError");
const logger = require("../logger");
const User = require("../models/User");
const timestamp = new Date();

const UserRepository = {
  async findOne(filter) {
    try {
      const user = await User.findOne(filter).exec();
      return user;
    } catch (error) {
      logger.error(error);
      throw error;
    }
  },

  async deleteUser(userId) {
    try {
      // Find the user by ID
      const user = await User.findById(userId);

      if (!user) {
        // If the user doesn't exist, log and throw an error
        logger.error(`User with ID ${userId} not found.`);
        throw new UserNotFoundError();
      }

      // Delete the user
      const deletedUser = await User.deleteOne({ _id: userId });
      if (deletedUser.deletedCount === 0) {
        logger.error(`Failed to delete user with ID ${userId}.`);
        throw new GeneralInternalServerError();
      }

      logger.info(`User with ID ${userId} deleted successfully.`);
      return { message: `User with ID ${userId} deleted successfully.` };
    } catch (error) {
      logger.error(`Error while deleting user with ID ${userId}:`, error);
      throw new GeneralInternalServerError();
    }
  },

  async getUserByKeycloakId(keycloakId) {
    try {
      return await User.findOne({ keycloakId });
    } catch (error) {
      logger.error(error);
      throw new UserNotFoundError();
    }
  },

  async getUserByEmail(email) {
    try {
      return await User.findOne({ email });
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  /**
   * @param handle {string}
   * @param type {"phone" | "email" | "facebook"}
   * @return {Promise<Query<Document<unknown, any, unknown> & Omit<unknown extends {_id?: infer U} ? IfAny<U, {_id: Types.ObjectId}, Required<{_id: U}>> : {_id: Types.ObjectId}, never> & {}, Document<unknown, any, unknown> & Omit<unknown extends {_id?: infer U} ? IfAny<U, {_id: Types.ObjectId}, Required<{_id: U}>> : {_id: Types.ObjectId}, never> & {}, {}, unknown> & {}>}
   */
  async getUserByTypeAndHandle(handle, type) {
    try {
      return await User.findOne({ [type]: handle });
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getUserByPhone(phone) {
    try {
      return await User.findOne({ mobile_no: phone });
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getUserById(userId) {
    try {
      return await User.findOne({ _id: userId });
    } catch (error) {
      logger.error(error);
    }
  },

  async createUser(data) {
    try {
      const newUser = new User(data);
      //logger.info('User created successfully', { result, timestamp });
      return await newUser.save();
    } catch (error) {
      //logger.error('Error creating user', { error });
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async createOrUpdateUser(userId, data) {
    try {
      let user = await User.findById(userId);

      if (!user) {
        user = new User(data);
      } else {
        Object.assign(user, data);
      }

      const savedUser = await user.save();
      if (!savedUser) {
        logger.error("Failed to save User.");
      }

      return savedUser;
    } catch (error) {
      logger.error(`Error in createOrUpdateUser: ${error}`);
    }
  },

  async updateUser(userId, data) {
    try {
      return await User.findOneAndUpdate({ _id: userId }, data, { new: true });
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getByCompany(companyId) {
    try {
      return await User.find({ company_id: companyId });
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async updateUsager(usagerId, updates) {
    return Usager.findByIdAndUpdate(usagerId, updates, { new: true });
  },

  async getAll(options) {
    try {
      const regex = new RegExp(options.search, "i");

      const aggregate = User.aggregate([
        {
          $sort: {
            [options.sortBy]: options.sortDirection,
          },
        },
        {
          $match: {
            $and: [
              {
                $or: [
                  { first_name: regex },
                  { last_name: regex },
                  { user_name: regex },
                  { email: regex },
                  { birthdate: regex },
                  { status: regex },
                  { mobile_no: regex },
                ],
              },
            ],
          },
        },
      ]);

      return await User.aggregatePaginate(aggregate, options);
    } catch (error) {
      logger.info("List Individual User error", error);
      throw new GeneralInternalServerError();
    }
  },

  async getUsersByRole(role) {
    try {
      return await User.find({ role: role });
    } catch (error) {
      logger.error("Error getting users by role:", error);
      throw new GeneralInternalServerError();
    }
  },
};

module.exports = UserRepository;
