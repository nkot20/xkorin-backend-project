const User = require('../models/User');
const userRepository = require('../repositories/UserRepository');
const institutionService = require('../services/InstitutionService');
const { generateAccessToken } = require('../utils/jwtUtil');
const Helper = require('../common/Helper');
const Role = require('../config/role');
const path = require('path');
const emailService = require('../services/emailService');
const { confirmAccountLink } = require('../config/config');

class InstitutionRegistrationStrategy {
  async register(datas) {
    const user = new User({
      name: datas.name,
      email: datas.email.toLowerCase(),
      password: datas.password,
      role: [Role.INSTITUTION_ADMIN],
    });
    await user.save();

    const token = generateAccessToken(user);
    user.validationExpirationToken = new Date(Date.now() + 3600000);
    user.validationToken = token;
    user.validLink = `${confirmAccountLink}/${token}`;
    await userRepository.updateUser(user._id, user);

    const institution = await institutionService.create({
      name: datas.company,
      adminId: user._id,
      status: "Active",
      agreements: datas.agreements,
      subcategory_id: datas.subcategory,
    });

    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    await emailService.sendMailForValidateEmail({
      name: datas.name,
      email: datas.email,
      validLink: user.validLink,
      logoXkorin: base64String,
    });

    return institution;
  }
}

module.exports = InstitutionRegistrationStrategy;
