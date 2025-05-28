// @ts-nocheck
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
  async register(datas, usagerId) {
    // Create the company
    const company = await companyRepository.createCompany({
      name: datas.company,
      adminId: usagerId,
      agreements: datas.agreements,
    });

    // Send the validation email
    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    emailService.sendMailForValidateEmail({
      name: datas.name,
      email: datas.email,
      // validLink: user.validLink, (commented out line)
      logoXkorin: base64String,
    });

    return company;
  }
}


module.exports = CompanyRegistrationStrategy;
