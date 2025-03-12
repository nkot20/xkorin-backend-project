const Participant = require("../models/Participant");
const mongoose = require("mongoose");
const logger = require("../logger");

class ParticipantRepository {
  async create(participantData) {
    return await Participant.create(participantData);
  }

  async bulkCreate(participantsData) {
    return await Participant.insertMany(participantsData);
  }

  async findById(id) {
    return await Participant.findById(id).exec();
  }

  async findByCode(code) {
    return await Participant.findOne({ code }).exec();
  }

  async findByProgramId(programId) {
    return await Participant.find({ programId }).exec();
  }

  async update(id, data) {
    return await Participant.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async delete(id) {
    return await Participant.findByIdAndDelete(id).exec();
  }

  async countByProgramId(programId) {
    return await Participant.countDocuments({ programId }).exec();
  }

  async findByEmail(email) {
    return await Participant.findOne({ email }).exec();
  }

  async findByProgramIdAndEmail(programId, email) {
    return await Participant.findOne({ programId, email }).exec();
  }

  async getParticipantsWithProgramDetails(query = {}, options = {}) {
    const aggregation = [
      { $match: query },
      {
        $lookup: {
          from: "programs",
          localField: "programId",
          foreignField: "_id",
          as: "program",
        },
      },
      { $unwind: { path: "$program", preserveNullAndEmptyArrays: true } },
    ];

    if (options.limit) {
      aggregation.push({ $limit: options.limit });
    }

    if (options.skip) {
      aggregation.push({ $skip: options.skip });
    }

    return await Participant.aggregate(aggregation);
  }

  async markEmailSent(id) {
    return await Participant.findByIdAndUpdate(
      id,
      { emailSent: true },
      { new: true }
    ).exec();
  }

  async findParticipantsForEmailSending() {
    return await Participant.find({
      emailSent: false,
    }).exec();
  }

  /**
   * Crée plusieurs participants à partir d'un tableau de données
   * @param {Array<Object>} participantsData - Tableau de données des participants
   * @param {string} institutionId - ID de l'institution associée
   * @returns {Promise<Array<Object>>} Liste des participants créés
   * @throws {ValidationError} Si les données sont invalides
   */
  async createParticipantsFromCSV(participantsData, institutionId) {
    try {
      if (!Array.isArray(participantsData)) {
        throw new ValidationError("Invalid input: expected an array of participants");
      }

      // Ajouter l'institutionId à chaque participant
      const participantsWithInstitution = participantsData.map(participant => ({
        ...participant,
        institutionId,
      }));

      // Insérer tous les participants en une seule opération
      const createdParticipants = await Participant.insertMany(participantsWithInstitution);

      logger.info(
        `Created ${createdParticipants.length} participants for institution ${institutionId}`
      );

      return createdParticipants;
    } catch (error) {
      logger.error(`Failed to create participants from CSV: ${error.message}`);
      throw error;
    }
  }

}

module.exports = new ParticipantRepository();
