const User = require('../models/User');
const UserRepository = require('../repositories/UserRepository');
const institutionService = require('../services/InstitutionService');
const { generateAccessToken } = require('../utils/jwtUtil');
const Helper = require('../common/Helper');
const Role = require('../config/role');
const path = require('path');
const emailService = require('../services/emailService');
const { confirmAccountLink } = require('../config/config');
const { InstitutionStatus } = require('../utils/enum');

class InstitutionRegistrationStrategy {
  async register(datas,userId) {
   
    const institution = await institutionService.createInstitution({
      name: datas.company,
      adminId:userId,
      status: InstitutionStatus.ACTIVE,
      agreements: datas.agreements,
      subcategory_id: datas.subcategory,
    });

    const imagePath = path.join(__dirname, '../public/logos/xkorin.PNG');
    const base64String = await Helper.imageToBase64(imagePath);
    await emailService.sendMailForValidateEmail({
      name: datas.name,
      email: datas.email,
      // validLink: user.validLink,
      logoXkorin: base64String,
    });

    return institution;
  }
}

module.exports = InstitutionRegistrationStrategy;
