const companyRepository = require('../repositories/CompanyRepository');
const userRepository = require('../repositories/UserRepository');
const institutionService = require('./InstitutionService');
const personRepository = require('../repositories/PersonRepository');
const User = require("../models/User");
const emailService = require("./emailService");
const jwt = require("jsonwebtoken");
const config = require('dotenv').config();
const Role = require('../config/role');
const fs = require('fs');
const path = require('path');
const Helper = require('../common/Helper');

generateAccessToken = (user) => {
    const payload = { sub: user._id };
    return jwt.sign(payload, config.parsed.JWT_SECRET, { expiresIn: '1h' });
};

class AuthService {
    /**
     * Finds a user by email
     * @param {string} email - The user's email
     * @returns {Promise<User|null>} - The user object if found, otherwise null
     */
    async findUserByEmail(email) {
        return await User.findOne({ email });
    }

    /**
     * Verifies the user's password
     * @param {User} user - The user object
     * @param {string} password - The plain-text password to verify
     * @returns {Promise<boolean>} - True if the password matches, false otherwise
     */
    async verifyUserPassword(user, password) {
        return await user.comparePassword(password);
    }

    /**
     * Checks if the validation token is still valid
     * @param {string} validationToken - The token to validate
     * @returns {Promise<User>} - The user object if the token is valid
     */
    async isTokenValid(validationToken) {
        try {
            const user = await User.findOne({ validationToken });

            if (!user) {
                throw new Error('User not found');
            }
            if (!user.validationToken || !user.validationExpirationToken) {
                throw new Error('Token or expiration date not found');
            }

            const now = new Date();

            // Check if the token matches and is not expired
            if (user.validationToken === validationToken && user.validationExpirationToken > now) {
                user.isValided = true;
                user.validationToken = '';
                user.validationExpirationToken = '';
                await User.updateOne({ _id: user._id }, user);
                return user;
            } else {
                throw new Error('Token has expired');
            }
        } catch (err) {
            console.error('Error during token validation:', err);
            throw err;
        }
    }

    /**
     * Registers a new user based on the provided data
     * @param {Object} datas - The registration data
     * @returns {Promise<Object>} - The created entity (person or institution)
     */
    async register(datas) {
        try {
            console.log("Starting registration process");

            // Check if the user already exists
            console.log("Checking if user already exists");
            const oldUser = await userRepository.getUserByEmail(datas.email);
            if (oldUser) {
                console.warn("User already exists", oldUser);
                throw new Error("User already exists");
            }

            // Check if the entity (company or institution) already exists
            if (datas.type === 'company') {
                const oldCompany = await companyRepository.getCompanyByName(datas.company);
                if (oldCompany) {
                    console.warn("Company already exists", oldCompany);
                    throw new Error("Company already exists");
                }
            } else if (datas.type === 'institution') {
                const oldInstitution = await institutionService.getByName(datas.company);
                if (oldInstitution) {
                    console.warn("Institution already exists", oldInstitution);
                    throw new Error("Institution already exists");
                }
            } else {
                throw new Error("Invalid registration type");
            }

            // Use the appropriate registration strategy
            const registrationStrategy = RegistrationFactory.getRegistrationStrategy(datas.type);
            const result = await registrationStrategy.register(datas);

            console.log("Registration process completed successfully");
            return result;

        } catch (error) {
            console.error("An error occurred during registration:", error);
            throw new Error(error.message);
        }
    }
}

class RegistrationFactory {
    /**
     * Returns the appropriate registration strategy based on the type
     * @param {string} type - The type of entity ('company' or 'institution')
     * @returns {RegistrationStrategy} - The selected registration strategy
     */
    static getRegistrationStrategy(type) {
        switch (type) {
            case 'company':
                return new CompanyRegistrationStrategy();
            case 'institution':
                return new InstitutionRegistrationStrategy();
            default:
                throw new Error('Invalid registration type');
        }
    }
}

class RegistrationStrategy {
    /**
     * Placeholder for the registration logic
     * @param {Object} datas - Registration data
     * @throws {Error} - Must be overridden in child classes
     */
    async register(datas) {
        throw new Error('This method should be overridden');
    }
}

class CompanyRegistrationStrategy extends RegistrationStrategy {
    /**
     * Registers a company and its admin user
     * @param {Object} datas - The company registration data
     * @returns {Promise<Object>} - The created person object
     */
    async register(datas) {
        const userDatas = {
            name: datas.name,
            email: datas.email,
            password: datas.password,
            role: [Role.COMPANY_ADMIN],
        };
        const user = new User(userDatas);
        await user.save();

        const token = generateAccessToken(user);
        user.validationExpirationToken = new Date(Date.now() + 3600000);
        user.validationToken = token;
        user.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
        await userRepository.updateUser(user._id, user);

        const companyDatas = {
            name: datas.company,
            adminId: user._id,
            agreements: datas.agreements,
        };
        const company = await companyRepository.createCompany(companyDatas);

        const personDatas = {
            name: datas.name,
            email: datas.email,
            company_id: company._id,
            profil_id: datas.profil,
            subcategory_id: datas.subcategory,
            user_id: user._id,
        };
        const person = await personRepository.create(personDatas);

        const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
        const base64String = await Helper.imageToBase64(imagePath);
        const emailDatas = {
            name: datas.name,
            email: datas.email,
            validLink: user.validLink,
            logoXkorin: base64String,
        };
        await emailService.sendMailForValidateEmail(emailDatas);

        return person;
    }
}

class InstitutionRegistrationStrategy extends RegistrationStrategy {
    /**
     * Registers an institution and its admin user
     * @param {Object} datas - The institution registration data
     * @returns {Promise<Object>} - The created institution object
     */
    async register(datas) {
        const userDatas = {
            name: datas.name,
            email: datas.email,
            password: datas.password,
            role: [Role.INSTITUTION_ADMIN],
        };
        const user = new User(userDatas);
        await user.save();

        const token = generateAccessToken(user);
        user.validationExpirationToken = new Date(Date.now() + 3600000);
        user.validationToken = token;
        user.validLink = `${process.env.CONFIRM_ACCOUNT_LINK}/${token}`;
        await userRepository.updateUser(user._id, user);

        const institutionDatas = {
            name: datas.company,
            adminId: user._id,
            status: "Active",
            agreements: datas.agreements,
            subcategory_id: datas.subcategory,
        };
        const institution = await institutionService.create(institutionDatas);

        const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
        const base64String = await Helper.imageToBase64(imagePath);
        const emailDatas = {
            name: datas.name,
            email: datas.email,
            validLink: user.validLink,
            logoXkorin: base64String,
        };
        await emailService.sendMailForValidateEmail(emailDatas);

        return institution;
    }
}

const authRepository = new AuthService();
module.exports = authRepository;
