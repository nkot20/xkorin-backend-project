// repositories/InstitutionRepository.js
const mongoose = require("mongoose");
const Institution = require("../models/Institution");

class InstitutionRepository {
  async create(payload) {
    try {
      const institution = await Institution.findOne({ name: payload.name });
      if (institution) {
        throw new Error("Institution already exists");
      }
      const newInstitution = new Institution(payload);
      return await newInstitution.save();
    } catch (error) {
      throw error;
    }
  }

  async update(id, payload) {
    try {
      return await Institution.updateOne({ _id: id }, payload);
    } catch (error) {
      throw error;
    }
  }

  async findAll() {
    try {
      return await Institution.find();
    } catch (error) {
      throw error;
    }
  }

  async findByName(name) {
    try {
      return await Institution.findOne({ name });
    } catch (error) {
      throw error;
    }
  }

  async findByType(type) {
    try {
      return await Institution.find({ type });
    } catch (error) {
      throw error;
    }
  }

async  findById(id) {
  try {
    // Tente d'abord le type tel quel (string)
    const byString = await Institution.findOne({ _id: id }).lean();
    if (byString) return byString;

    // Si c'est un ObjectId valide, tente en ObjectId
    if (isValidObjectId(id)) {
      const byObjectId = await Institution.findOne({ _id: new Types.ObjectId(id) }).lean();
      if (byObjectId) return byObjectId;
    }

    return null;
  } catch (error) {
    throw error;
  }
}


  async findByAdminId(id) {
    try {
      return await Institution.findOne({
        adminId: mongoose.Types.ObjectId(id),
      });
    } catch (error) {
      throw error;
    }
  }

  async findByStatus(status) {
    try {
      return await Institution.find({ status });
    } catch (error) {
      throw error;
    }
  }

  async updateById(id, updates) {
  // Optionnel : tolérer _id string vs ObjectId (si legacy)
  const filter = isValidObjectId(id) ? { _id: new Types.ObjectId(id) } : { _id: id };

  // Important : runValidators pour respecter enums, formats, etc.
  // context:'query' pour les validators basés sur this.
  return Institution.findOneAndUpdate(
    filter,
    { $set: updates },
    {
      new: true,
      runValidators: true,
      context: 'query',
      upsert: false,
      lean: true,          // renvoie un plain object; retire-le si tu veux un doc Mongoose
    }
  );
}

}

module.exports = new InstitutionRepository();
