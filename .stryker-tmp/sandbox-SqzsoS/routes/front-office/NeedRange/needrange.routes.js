// @ts-nocheck
const express = require("express");
const router = express.Router();
const needRangeController = require("../../../controllers/needrange.controller");

/**
 * @route GET /
 * @desc Get all need ranges
 * @access Public
 */
router.get("/", needRangeController.getAllNeedRanges);

/**
 * @route GET /:id
 * @desc Get need range by ID
 * @access Public
 */
router.get("/:id", needRangeController.getNeedRangeById);

/**
 * @route POST /
 * @desc Create a new need range
 * @access Private
 */
router.post("/", needRangeController.createNeedRange);

/**
 * @route PUT /:id
 * @desc Update need range by ID
 * @access Private
 */
router.put("/:id", needRangeController.updateNeedRange);

/**
 * @route DELETE /:id
 * @desc Delete need range by ID
 * @access Private
 */
router.delete("/:id", needRangeController.deleteNeedRange);

module.exports = router;
