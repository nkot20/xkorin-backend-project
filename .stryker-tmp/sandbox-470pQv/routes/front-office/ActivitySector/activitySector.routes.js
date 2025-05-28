// @ts-nocheck
const express = require("express");
const router = express.Router();
const activitySectorController = require("../../../controllers/activitySector.controller");
const asyncHandler = require("../../../middlewares/asyncHandler");

/**
 * @route GET /all
 * @desc Get all activity sectors
 * @access Public
 */
router.get(
  "/all",
  asyncHandler(activitySectorController.getAllActivitySectors)
);

/**
 * @route GET /:id
 * @desc Get activity sector by ID
 * @access Public
 * @param {string} id - Activity sector ID
 */
router.get(
  "/:id",
  asyncHandler(activitySectorController.getActivitySectorById)
);

module.exports = router;
