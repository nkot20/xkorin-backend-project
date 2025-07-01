const express = require("express");
const router = express.Router();
const resourceController = require("../../../controllers/resource.controller");

/**
 * @route POST /resources
 * @desc Submit resource needs for a program project
 * @access Private
 * @body {
 *   programProjectId: string,
 *   variableId: string,
 *   imprintId?: string,
 *   description: string,
 *   resourceType: "material" | "financial" | "both",
 *   materialItems?: [{
 *     name: string,
 *     quantity: number,
 *     priceRangeId: string
 *   }],
 *   financialItems?: [{
 *     description: string,
 *     price: number
 *   }]
 * }
 */
router.post("/", resourceController.submitResourceNeeds);


/**
 * @route GET /resources/program/:programId/ratios
 * @desc Get allowed/estimated and allowed/audited ratios for all program projects in a program
 * @access Private
 */
router.get(
  "/program/:programId/ratios",
  resourceController.getProgramResourceRatios
);

/**
 * @route GET /resources/program-project/:programProjectId
 * @desc Get all resource needs for a program project
 * @access Private
 */
router.get(
  "/program-project/:programProjectId",
  resourceController.getResourceNeeds
);

/**
 * @route GET /resources/program-project/:programProjectId/variable/:variableId
 * @desc Get resource needs for a specific variable
 * @access Private
 */
router.get(
  "/program-project/:programProjectId/variable/:variableId",
  resourceController.getResourceNeedsByVariable
);

/**
 * @route PUT /resources/program-project/:programProjectId/variable/:variableId
 * @desc Update resource needs for a specific variable
 * @access Private
 */
router.put(
  "/program-project/:programProjectId/variable/:variableId",
  resourceController.updateResourceNeeds
);

/**
 * @route DELETE /resources/program-project/:programProjectId/variable/:variableId
 * @desc Delete resource needs for a specific variable
 * @access Private
 */
router.delete(
  "/program-project/:programProjectId/variable/:variableId",
  resourceController.deleteResourceNeedsByVariable
);

/**
 * @route GET /resources/program/:programId/ratios/evolution
 * @desc Get resource ratios evolution over the last 12 months for a program vs global average (for dashboard)
 * @access Private
 */
router.get(
  "/program/:programId/ratios/evolution",
  resourceController.getResourceRatiosEvolution
);

module.exports = router;
