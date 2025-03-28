const StandardField = require("../models/StandardField");
const logger = require("../logger");

/**
 * Repository pour la gestion des champs standards
 * Utilisé dans les critères d'éligibilité des programmes
 */
class StandardFieldRepository {
  /**
   * Récupère un champ standard par son ID
   * @param {string} id - ID du champ standard
   * @returns {Promise<Object>} Le champ standard trouvé
   */
  async findById(id) {
    try {
      return await StandardField.findById(id).lean();
    } catch (error) {
      logger.error(
        `Erreur lors de la recherche du champ standard par ID: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Récupère un champ standard par son nom
   * @param {string} name - Nom du champ standard
   * @returns {Promise<Object>} Le champ standard trouvé
   */
  async findByName(name) {
    try {
      return await StandardField.findOne({ name }).lean();
    } catch (error) {
      logger.error(
        `Erreur lors de la recherche du champ standard par nom: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Récupère tous les champs standards
   * @returns {Promise<Array>} Liste de tous les champs standards
   */
  async findAll() {
    try {
      return await StandardField.find().lean();
    } catch (error) {
      logger.error(
        `Erreur lors de la récupération de tous les champs standards: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Crée un nouveau champ standard
   * @param {Object} standardFieldData - Données du champ standard
   * @returns {Promise<Object>} Le champ standard créé
   */
  async create(standardFieldData) {
    try {
      return await StandardField.create(standardFieldData);
    } catch (error) {
      logger.error(
        `Erreur lors de la création du champ standard: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Met à jour un champ standard existant
   * @param {string} id - ID du champ standard
   * @param {Object} updateData - Données à mettre à jour
   * @returns {Promise<Object>} Le champ standard mis à jour
   */
  async update(id, updateData) {
    try {
      return await StandardField.findByIdAndUpdate(id, updateData, {
        new: true,
        runValidators: true,
      }).lean();
    } catch (error) {
      logger.error(
        `Erreur lors de la mise à jour du champ standard: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Supprime un champ standard par son ID
   * @param {string} id - ID du champ standard
   * @returns {Promise<Object>} Résultat de la suppression
   */
  async delete(id) {
    try {
      return await StandardField.findByIdAndDelete(id);
    } catch (error) {
      logger.error(
        `Erreur lors de la suppression du champ standard: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Recherche des champs standards selon des critères
   * @param {Object} criteria - Critères de recherche
   * @returns {Promise<Array>} Liste des champs standards correspondants
   */
  async findByCriteria(criteria) {
    try {
      return await StandardField.find(criteria).lean();
    } catch (error) {
      logger.error(
        `Erreur lors de la recherche de champs standards par critères: ${error.message}`
      );
      throw error;
    }
  }
}

module.exports = new StandardFieldRepository();
