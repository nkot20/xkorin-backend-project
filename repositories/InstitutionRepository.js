const mongoose = require("mongoose");
const Institution = require("../models/Institution");
const Employee = require('../models/employee');
const { isValidObjectId } = mongoose;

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
      const byString = await Institution.findOne({ _id: id }).lean();
      if (byString) return byString;

      if (isValidObjectId(id)) {
        const byObjectId = await Institution.findOne({ _id: new Types.ObjectId(id) }).lean();
        if (byObjectId) return byObjectId;
      }

      return null;
    } catch (error) {
      throw error;
    }
  }

  async findByIdWithManager(id, opts) {
    try {
      const {
        // Sélection institution : uniquement les champs définis dans ton schema
        selectInstitution = [
          '_id',
          'subCategoryId',
          'name',
          'email',
          'status',
          'type',
          'phoneNumber',
          'address',              // (objet complet: rue, rue2, city, state, country, postcode)
          'customization',        // (objet complet: logo, signature)
          'agreements',
          'description',
          'business_code',
          'createdAt',
          'updatedAt',
        ].join(' '),

        // Sélection employee (manager)
        selectEmployee = [
          '_id',
          'isAdmin',
          'function',
          'address',              // si tu veux l’adresse du manager
          'userId',
          'institutionId',
          'createdAt',
          'updatedAt',
        ].join(' '),

        // Sélection user lié à l’employee
        selectUser = [
          '_id',
          'email',
          'firstName',
          'lastName',
          'phone',
        ].join(' '),
      } = opts || {};

      // 1) Institution (projection contrôlée)
      const institution = await Institution.findById(id)
        .select(selectInstitution)
        .lean();

      if (!institution) return null;

      // 2) Manager admin pour cette institution
      const managerDoc = await Employee.findOne({
        institutionId: institution._id,
        isAdmin: true,
      })
        .select(selectEmployee)
        .sort({ createdAt: 1, _id: 1 }) // si plusieurs admins, on prend le plus ancien (déterministe)
        .populate({ path: 'userId', select: selectUser })
        .lean();

      // 3) Normalisation: manager = null si absent, sinon { ...employee, user: { ...} }
      let manager = null;
      if (managerDoc) {
        const { userId, ...rest } = managerDoc;
        manager = {
          ...rest,
          user: userId
            ? {
                _id: userId._id,
                email: userId.email,
                firstName: userId.firstName,
                lastName: userId.lastName,
                phone: userId.phone,
              }
            : null,
        };
      }

      return { ...institution, manager };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Construit un $set propre à partir d'une whitelist et d'un body.
   * Supporte les chemins imbriqués (address.*, customization.*)
   */
  // -------- helpers --------
  buildUpdateSet(body) {
    const set = {};

    const allowedTop = [
      'subCategoryId',
      'name',
      'email',
      'status',
      'type',
      'phoneNumber',
      'agreements',
      'description',
      'business_code',
    ];

    const allowedAddress = [
      'address.rue',
      'address.rue2',
      'address.city',
      'address.state',
      'address.country',
      'address.postcode',
    ];

    const allowedCustomization = [
      'customization.logo',
      'customization.signature',
    ];

    // top-level
    for (const k of allowedTop) {
      if (Object.prototype.hasOwnProperty.call(body, k)) {
        set[k] = body[k];
      }
    }

    // address.*
    if (body.address && typeof body.address === 'object') {
      for (const path of allowedAddress) {
        const key = path.split('.')[1];
        if (Object.prototype.hasOwnProperty.call(body.address, key)) {
          set[path] = body.address[key];
        }
      }
    }

    // customization.*
    if (body.customization && typeof body.customization === 'object') {
      for (const path of allowedCustomization) {
        const key = path.split('.')[1];
        if (Object.prototype.hasOwnProperty.call(body.customization, key)) {
          set[path] = body.customization[key];
        }
      }
    }

    // subCategoryId → cast en ObjectId si string valide
    if (set.subCategoryId && isValidObjectId(set.subCategoryId)) {
      set.subCategoryId = new mongoose.Types.ObjectId(set.subCategoryId);
    }

    return set;
  }

  // -------- queries --------
  async findById(id) {
    try {
      // accepte string ou ObjectId
      const queryId = isValidObjectId(id) ? new mongoose.Types.ObjectId(id) : id;
      const doc = await Institution.findOne({ _id: queryId }).lean();
      return doc ?? null;
    } catch (err) {
      throw err;
    }
  }

  /**
   * Met à jour partiellement une institution par ID.
   * Retourne le document mis à jour ou null si non trouvé.
   */
  async updateById(id, payload) {
    try {
      const $set = this.buildUpdateSet(payload);

      // rien à mettre à jour → renvoie l'existant (pas d'erreur)
      if (Object.keys($set).length === 0) {
        return await this.findById(id);
      }

      const queryId = isValidObjectId(id) ? new mongoose.Types.ObjectId(id) : id;

      const updated = await Institution.findOneAndUpdate(
        { _id: queryId },
        { $set },
        { new: true, runValidators: true, lean: true }
      ).exec();

      return updated; // peut être null si introuvable
    } catch (err) {
      console.error('[InstitutionRepository.updateById]', err.name, err.message);
      throw err;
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


}

module.exports = new InstitutionRepository();
