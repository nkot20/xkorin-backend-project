
const logger = require('../logger');
const User = require('../models/User');
const timestamp = new Date();

const UserRepository = {

    /**
     * Trouve un utilisateur dans la base de données en fonction d'un filtre.
     * 
     * @param {Object} filter - Le filtre de recherche (ex: { email: 'user@example.com' })
     * @returns {Promise<Object|null>} - Retourne l'utilisateur trouvé ou null si aucun utilisateur ne correspond.
     */
    async findOne(filter) {
      try {
          const user = await User.findOne(filter).exec();
          return user;
      } catch (error) {
          // Log l'erreur pour débogage
          console.error('Erreur dans UserRepository.findOne:', error);
          throw error; // Propager l'erreur pour qu'elle soit gérée par le contrôleur ou un middleware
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
      return await User.findOne({email});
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
      return await User.findOne({[type]: handle});
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getUserByPhone(phone) {
    try {
      return await User.findOne({mobile_no: phone});
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getUserById(userId) {
    try {
      return await User.findOne({_id: userId});
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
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

  async updateUser(userId, data) {
    try {
      return await User.findOneAndUpdate({_id: userId}, data, {new: true});
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getByCompany(companyId) {
    try {
      return await User.find({company_id: companyId});
    } catch (error) {
      logger.error(error);
      throw new GeneralInternalServerError();
    }
  },

  async getAll(options) {
    try {
      const regex = new RegExp(options.search, 'i');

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
      logger.info('List Individual User error', error);
      throw new GeneralInternalServerError();
    }
  },
};

module.exports = UserRepository;
