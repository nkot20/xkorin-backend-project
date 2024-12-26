const logger = require('../logger');
const profilService = require('../services/ProfilService');
const ProfilNotFoundError = require('../exceptions/ProfileNotFoundError');

class ProfilController {
  /**
   * Get all profils based on the language.
   * @param {Object} req - Express request object.
   * @param {Object} res - Express response object.
   * @param {Function} next - Express next middleware function.
   */
  async getAllProfils(req, res, next) {
    const isoCode = req.lang;

    // Fetch profils based on the language
    const profils = await profilService.getAllProfilsByLanguage(isoCode);

    // If no profils are found, throw a ProfilNotFoundError
    if (!profils || profils.length === 0) {
      throw new ProfilNotFoundError();
    }

    // Send the profils as a JSON response
    res.status(200).json(profils);
  }
}

module.exports = new ProfilController();
