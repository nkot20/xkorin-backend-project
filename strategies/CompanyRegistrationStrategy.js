const User = require('../models/User');
const userRepository = require('../repositories/UserRepository');
const companyRepository = require('../repositories/CompanyRepository');
const personRepository = require('../repositories/PersonRepository');
const { generateAccessToken } = require('../utils/jwtUtil');
const Helper = require('../common/Helper');
const Role = require('../config/role');
const path = require('path');
const emailService = require('../services/emailService');
const { confirmAccountLink } = require('../config/config');

class CompanyRegistrationStrategy {
  async register(datas) {
    // Créer l'utilisateur dans MongoDB
    const user = new User({
      name: datas.name,
      email: datas.email.toLowerCase(),
      password: datas.password,
      role: [Role.COMPANY_ADMIN],
    });
    await user.save();

    // Génération du token de validation
    const token = generateAccessToken(user);
    user.validationExpirationToken = new Date(Date.now() + 3600000);
    user.validationToken = token;
    user.validLink = `${confirmAccountLink}/${token}`;
    await userRepository.updateUser(user._id, user);

    // Créer la company
    const company = await companyRepository.createCompany({
      name: datas.company,
      adminId: user._id,
      agreements: datas.agreements,
    });

    // Créer la personne
    const person = await personRepository.create({
      name: datas.name,
      email: datas.email,
      company_id: company._id,
      profil_id: datas.profil,
      subcategory_id: datas.subcategory,
      user_id: user._id,
    });

    // Envoi du mail de validation
    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    await emailService.sendMailForValidateEmail({
      name: datas.name,
      email: datas.email,
      validLink: user.validLink,
      logoXkorin: base64String,
    });

    return person;
  }
}

module.exports = CompanyRegistrationStrategy;
