const logger = require('../logger');
const profilService = require('../services/ProfilService');
const ProfilNotFoundError = require('../exceptions/ProfileNotFoundError');
const OptionService = require('../services/OptionService');

class OptionController {
  /**
   * Get all profils based on the language.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAllOptionsByLanguage (req, res) {
    try {
        const isoCode = req.lang;
        const response = await OptionService.getAllOptionsByLanguage(isoCode);
        res.status(200).json(response);
    } catch (error) {
        console.error('Error in getAllOptionsByLanguage controller:', error.message);
        res.status(500).json({ message: 'An error occurred while fetching options by language' });
    }
  }
}

module.exports = new OptionController();
