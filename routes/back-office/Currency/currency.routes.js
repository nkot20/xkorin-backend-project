const express = require("express");
const router = express.Router();
const Currency = require("../../../models/Currency");
const logger = require("../../../logger");
const Joi = require("joi");

// Schema for currency creation
const currencyCreateSchema = Joi.object({
  name: Joi.string().required().messages({
    "any.required": "Currency name is required",
    "string.empty": "Currency name cannot be empty",
  }),
  isoCode: Joi.string().length(3).required().messages({
    "any.required": "Currency ISO code is required",
    "string.length": "ISO code must be exactly 3 characters",
    "string.empty": "ISO code cannot be empty",
  }),
  USD_value: Joi.number().positive().required().messages({
    "any.required": "USD value is required",
    "number.positive": "USD value must be positive",
  }),
  USD_value_date: Joi.date().iso().required().messages({
    "any.required": "USD value date is required",
    "date.format": "USD value date must be a valid ISO date",
  }),
});

/**
 * @route POST /api/back-office/currency
 * @desc Create a new currency
 * @access Private/Admin
 */
router.post("/", async (req, res) => {
  try {
    logger.info("Request received for creating currency");

    // Validate request body
    const { error, value } = currencyCreateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        status: false,
        message: "Validation error",
        error: error.details[0].message,
      });
    }

    const { name, isoCode, USD_value, USD_value_date } = value;

    // Check if currency with this ISO code already exists
    const existingCurrency = await Currency.findOne({ isoCode });
    if (existingCurrency) {
      return res.status(409).json({
        status: false,
        message: `Currency with ISO code "${isoCode}" already exists`,
        error: "Currency already exists",
      });
    }

    // Create new currency
    const currency = new Currency({
      name,
      isoCode: isoCode.toUpperCase(), // Ensure uppercase
      USD_value,
      USD_value_date: new Date(USD_value_date),
    });

    await currency.save();

    logger.info(`Currency created successfully: ${isoCode} - ${name}`);

    return res.status(201).json({
      status: true,
      message: "Currency created successfully",
      data: {
        _id: currency._id,
        name: currency.name,
        isoCode: currency.isoCode,
        USD_value: currency.USD_value,
        USD_value_date: currency.USD_value_date,
        createdAt: currency.createdAt,
        updatedAt: currency.updatedAt,
      },
    });
  } catch (error) {
    logger.error(`Error creating currency: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while creating the currency",
      error: error.message,
    });
  }
});

/**
 * @swagger
 * /api/back-office/currency:
 *   get:
 *     summary: Get all currencies
 *     description: Retrieves a list of all currencies sorted by ISO code in ascending order
 *     tags: [Currency Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Currencies retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Currencies retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: "507f1f77bcf86cd799439011"
 *                       name:
 *                         type: string
 *                         example: "US Dollar"
 *                       isoCode:
 *                         type: string
 *                         example: "USD"
 *                       USD_value:
 *                         type: number
 *                         example: 1.0
 *                       USD_value_date:
 *                         type: string
 *                         format: date-time
 *                         example: "2025-11-05T00:00:00.000Z"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 count:
 *                   type: integer
 *                   example: 5
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "An error occurred while getting currencies"
 *                 error:
 *                   type: string
 *                   example: "Database connection error"
 */
router.get("/", async (req, res) => {
  try {
    logger.info("Request received for getting all currencies");

    const currencies = await Currency.find({}).sort({ isoCode: 1 });

    return res.status(200).json({
      status: true,
      message: "Currencies retrieved successfully",
      data: currencies,
      count: currencies.length,
    });
  } catch (error) {
    logger.error(`Error getting currencies: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting currencies",
      error: error.message,
    });
  }
});

/**
 * @route GET /api/back-office/currency/:isoCode
 * @desc Get currency by ISO code
 * @access Private/Admin
 */
router.get("/:isoCode", async (req, res) => {
  try {
    const { isoCode } = req.params;
    logger.info(`Request received for getting currency: ${isoCode}`);

    const currency = await Currency.findOne({ isoCode: isoCode.toUpperCase() });

    if (!currency) {
      return res.status(404).json({
        status: false,
        message: `Currency with ISO code "${isoCode}" not found`,
        error: "Currency not found",
      });
    }

    return res.status(200).json({
      status: true,
      message: "Currency retrieved successfully",
      data: currency,
    });
  } catch (error) {
    logger.error(`Error getting currency: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while getting the currency",
      error: error.message,
    });
  }
});

/**
 * @route PUT /api/back-office/currency/:isoCode
 * @desc Update currency by ISO code
 * @access Private/Admin
 */
router.put("/:isoCode", async (req, res) => {
  try {
    const { isoCode } = req.params;
    logger.info(`Request received for updating currency: ${isoCode}`);

    // Validate request body (all fields optional for update)
    const updateSchema = Joi.object({
      name: Joi.string().optional(),
      USD_value: Joi.number().positive().optional(),
      USD_value_date: Joi.date().iso().optional(),
    });

    const { error, value } = updateSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        status: false,
        message: "Validation error",
        error: error.details[0].message,
      });
    }

    const currency = await Currency.findOne({ isoCode: isoCode.toUpperCase() });

    if (!currency) {
      return res.status(404).json({
        status: false,
        message: `Currency with ISO code "${isoCode}" not found`,
        error: "Currency not found",
      });
    }

    // Update currency
    if (value.name) currency.name = value.name;
    if (value.USD_value) currency.USD_value = value.USD_value;
    if (value.USD_value_date)
      currency.USD_value_date = new Date(value.USD_value_date);

    await currency.save();

    logger.info(`Currency updated successfully: ${isoCode}`);

    return res.status(200).json({
      status: true,
      message: "Currency updated successfully",
      data: currency,
    });
  } catch (error) {
    logger.error(`Error updating currency: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while updating the currency",
      error: error.message,
    });
  }
});

/**
 * @route DELETE /api/back-office/currency/:isoCode
 * @desc Delete currency by ISO code
 * @access Private/Admin
 */
router.delete("/:isoCode", async (req, res) => {
  try {
    const { isoCode } = req.params;
    logger.info(`Request received for deleting currency: ${isoCode}`);

    const currency = await Currency.findOneAndDelete({
      isoCode: isoCode.toUpperCase(),
    });

    if (!currency) {
      return res.status(404).json({
        status: false,
        message: `Currency with ISO code "${isoCode}" not found`,
        error: "Currency not found",
      });
    }

    logger.info(`Currency deleted successfully: ${isoCode}`);

    return res.status(200).json({
      status: true,
      message: "Currency deleted successfully",
      data: {
        _id: currency._id,
        name: currency.name,
        isoCode: currency.isoCode,
      },
    });
  } catch (error) {
    logger.error(`Error deleting currency: ${error.message}`);

    return res.status(500).json({
      status: false,
      message: "An error occurred while deleting the currency",
      error: error.message,
    });
  }
});

module.exports = router;
