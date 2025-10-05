const express = require("express");
const router = express.Router();
const {
  getAvailableConditions,
  requiresCriteria,
  FIELD_TYPES_WITHOUT_CRITERIA,
  FIELD_CONDITIONS,
} = require("../../../utils/criteriaValidation");
const { getSupportedCountries } = require("../../../utils/phoneValidation");

/**
 * @swagger
 * /criteria-helper/field-conditions/{fieldType}:
 *   get:
 *     summary: Obtenir les conditions disponibles pour un type de champ
 *     description: Récupère les conditions de critères disponibles selon le type de champ
 *     tags: [Criteria Helper]
 *     parameters:
 *       - in: path
 *         name: fieldType
 *         required: true
 *         schema:
 *           type: string
 *           enum: [TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL]
 *         description: Type du champ standard
 *     responses:
 *       200:
 *         description: Conditions récupérées avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 fieldType:
 *                   type: string
 *                 requiresCriteria:
 *                   type: boolean
 *                 conditions:
 *                   type: array
 *                   items:
 *                     type: string
 *                 message:
 *                   type: string
 */
router.get("/field-conditions/:fieldType", (req, res) => {
  try {
    const { fieldType } = req.params;
    const upperFieldType = fieldType.toUpperCase();

    const conditions = getAvailableConditions(upperFieldType);
    const isRequired = requiresCriteria(upperFieldType);

    res.json({
      success: true,
      fieldType: upperFieldType,
      requiresCriteria: isRequired,
      conditions: conditions,
      message: isRequired
        ? `Criteria required for ${upperFieldType} fields`
        : `Criteria optional for ${upperFieldType} fields`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to get field conditions",
      message: error.message,
    });
  }
});

/**
 * @swagger
 * /criteria-helper/all-field-types:
 *   get:
 *     summary: Obtenir toutes les informations sur les types de champs
 *     description: Récupère les conditions et exigences pour tous les types de champs
 *     tags: [Criteria Helper]
 *     responses:
 *       200:
 *         description: Informations récupérées avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 fieldTypes:
 *                   type: object
 *                 fieldsWithoutCriteria:
 *                   type: array
 *                   items:
 *                     type: string
 */
router.get("/all-field-types", (req, res) => {
  try {
    const fieldTypesInfo = {};

    Object.keys(FIELD_CONDITIONS).forEach((fieldType) => {
      fieldTypesInfo[fieldType] = {
        conditions: FIELD_CONDITIONS[fieldType],
        requiresCriteria: requiresCriteria(fieldType),
        optional: !requiresCriteria(fieldType),
      };
    });

    res.json({
      success: true,
      fieldTypes: fieldTypesInfo,
      fieldsWithoutCriteria: FIELD_TYPES_WITHOUT_CRITERIA,
      summary: {
        totalTypes: Object.keys(FIELD_CONDITIONS).length,
        optionalTypes: FIELD_TYPES_WITHOUT_CRITERIA.length,
        requiredTypes:
          Object.keys(FIELD_CONDITIONS).length -
          FIELD_TYPES_WITHOUT_CRITERIA.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to get field types information",
      message: error.message,
    });
  }
});

/**
 * @swagger
 * /criteria-helper/phone-countries:
 *   get:
 *     summary: Obtenir les pays supportés pour la validation téléphone
 *     description: Récupère la liste des pays avec leurs patterns de validation téléphone
 *     tags: [Criteria Helper]
 *     responses:
 *       200:
 *         description: Pays récupérés avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 countries:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       code:
 *                         type: string
 *                       pattern:
 *                         type: string
 *                       example:
 *                         type: string
 */
router.get("/phone-countries", (req, res) => {
  try {
    const countries = getSupportedCountries();

    res.json({
      success: true,
      countries: countries,
      count: countries.length,
      defaultCountry: "CM", // Cameroun par défaut
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to get supported countries",
      message: error.message,
    });
  }
});

/**
 * @swagger
 * /criteria-helper/validate-criterion:
 *   post:
 *     summary: Valider un critère avant sauvegarde
 *     description: Permet de valider un critère selon son type de champ avant de l'enregistrer
 *     tags: [Criteria Helper]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - criterion
 *               - fieldType
 *             properties:
 *               criterion:
 *                 type: object
 *                 properties:
 *                   condition:
 *                     type: string
 *                   value:
 *                     type: string
 *                   maxValue:
 *                     type: string
 *                   optionId:
 *                     type: string
 *               fieldType:
 *                 type: string
 *                 enum: [TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL]
 *     responses:
 *       200:
 *         description: Validation réussie
 *       400:
 *         description: Critère invalide
 */
router.post("/validate-criterion", (req, res) => {
  try {
    const { criterion, fieldType } = req.body;

    if (!criterion || !fieldType) {
      return res.status(400).json({
        success: false,
        error: "criterion and fieldType are required",
      });
    }

    // Simuler un standardField pour la validation
    const mockStandardField = { type: fieldType.toUpperCase() };
    const { validateCriterion } = require("../../../utils/criteriaValidation");

    const validation = validateCriterion(criterion, mockStandardField);

    if (validation.isValid || validation.isOptional) {
      res.json({
        success: true,
        valid: true,
        message: validation.message,
        isOptional: validation.isOptional || false,
      });
    } else {
      res.status(400).json({
        success: false,
        valid: false,
        error: validation.error,
        errorCode: validation.errorCode,
        availableConditions: validation.availableConditions,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Validation error",
      message: error.message,
    });
  }
});

/**
 * @swagger
 * /criteria-helper/validate-standard-field-ids:
 *   post:
 *     summary: Valider l'existence des standardFieldId
 *     description: Vérifie que tous les standardFieldId fournis existent dans la base de données
 *     tags: [Criteria Helper]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - standardFieldIds
 *             properties:
 *               standardFieldIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Liste des IDs de champs standards à valider
 *     responses:
 *       200:
 *         description: Validation réussie
 *       400:
 *         description: Un ou plusieurs IDs n'existent pas
 */
router.post("/validate-standard-field-ids", async (req, res) => {
  try {
    const { standardFieldIds } = req.body;

    if (!standardFieldIds || !Array.isArray(standardFieldIds)) {
      return res.status(400).json({
        success: false,
        error: "standardFieldIds array is required",
      });
    }

    const StandardField = require("../../../models/StandardField");
    const mongoose = require("mongoose");

    // Valider que tous les IDs sont des ObjectId valides
    const invalidIds = standardFieldIds.filter(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    );

    if (invalidIds.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Invalid ObjectId format",
        invalidIds: invalidIds,
      });
    }

    // Vérifier l'existence de tous les IDs
    const existingFields = await StandardField.find({
      _id: { $in: standardFieldIds },
    });

    const existingIds = existingFields.map((field) => field._id.toString());
    const missingIds = standardFieldIds.filter(
      (id) => !existingIds.includes(id)
    );

    if (missingIds.length > 0) {
      return res.status(400).json({
        success: false,
        error: "Some standard field IDs do not exist",
        missingIds: missingIds,
        foundCount: existingIds.length,
        totalCount: standardFieldIds.length,
      });
    }

    res.json({
      success: true,
      message: "All standard field IDs exist",
      validIds: existingIds,
      count: existingIds.length,
      standardFields: existingFields.map((field) => ({
        _id: field._id,
        name: field.name,
        type: field.type,
        description: field.description,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Validation error",
      message: error.message,
    });
  }
});

module.exports = router;
