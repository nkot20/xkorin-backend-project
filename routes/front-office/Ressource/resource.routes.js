const express = require("express");
const router = express.Router();
const resourceController = require("../../../controllers/resource.controller");

/**
 * @route POST /resources
 * @desc Submit resource needs for a program project
 * @access Private
 * @swagger
 * /resources:
 *   post:
 *     summary: Submit resource needs for a program project
 *     description: Create or update resource needs for a specific program project. The imprintId is automatically retrieved from the variable and validated against the program's imprints.
 *     tags:
 *       - Resources
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - programProjectId
 *               - variableId
 *               - resourceType
 *             properties:
 *               programProjectId:
 *                 type: string
 *                 format: objectId
 *                 description: The ID of the program project
 *                 example: "68d31c06852a3b4f20e054e5"
 *               variableId:
 *                 type: string
 *                 format: objectId
 *                 description: The ID of the variable for which resources are needed
 *                 example: "66a5578f1abdf5ee1e9af887"
 *               description:
 *                 type: string
 *                 description: Description of the resource needs
 *                 example: "Équipement complet pour le bureau et formation"
 *               resourceType:
 *                 type: string
 *                 enum: [material, financial, both]
 *                 description: Type of resources needed
 *                 example: "both"
 *               materialItems:
 *                 type: array
 *                 description: List of material items (required if resourceType is 'material' or 'both')
 *                 items:
 *                   type: object
 *                   required:
 *                     - name
 *                     - quantity
 *                     - priceRangeId
 *                   properties:
 *                     name:
 *                       type: string
 *                       description: Name of the material item
 *                       example: "Ordinateurs portables"
 *                     quantity:
 *                       type: number
 *                       minimum: 1
 *                       description: Quantity needed
 *                       example: 10
 *                     priceRangeId:
 *                       type: string
 *                       format: objectId
 *                       description: ID of the price range for this item
 *                       example: "683089e7513f6c2e39afefac"
 *               financialItems:
 *                 type: array
 *                 description: List of financial items (required if resourceType is 'financial' or 'both')
 *                 items:
 *                   type: object
 *                   required:
 *                     - description
 *                     - price
 *                     - currency
 *                   properties:
 *                     description:
 *                       type: string
 *                       description: Description of the financial need
 *                       example: "Formation du personnel"
 *                     price:
 *                       type: number
 *                       minimum: 0
 *                       description: Amount needed
 *                       example: 15000
 *                     currency:
 *                       type: string
 *                       format: objectId
 *                       description: ID of the currency
 *                       example: "68beb7fe3f1813aee694c104"
 *           examples:
 *             material_only:
 *               summary: Material resources only
 *               value:
 *                 programProjectId: "68d31c06852a3b4f20e054e5"
 *                 variableId: "66a5578f1abdf5ee1e9af887"
 *                 description: "Équipement de bureau"
 *                 resourceType: "material"
 *                 materialItems:
 *                   - name: "Ordinateurs portables"
 *                     quantity: 10
 *                     priceRangeId: "683089e7513f6c2e39afefac"
 *             financial_only:
 *               summary: Financial resources only
 *               value:
 *                 programProjectId: "68d31c06852a3b4f20e054e5"
 *                 variableId: "66a5578f1abdf5ee1e9af887"
 *                 description: "Frais de formation"
 *                 resourceType: "financial"
 *                 financialItems:
 *                   - description: "Formation du personnel"
 *                     price: 15000
 *                     currency: "68beb7fe3f1813aee694c104"
 *             mixed_resources:
 *               summary: Both material and financial resources
 *               value:
 *                 programProjectId: "68d31c06852a3b4f20e054e5"
 *                 variableId: "66a5578f1abdf5ee1e9af887"
 *                 description: "Équipement complet pour le bureau et formation"
 *                 resourceType: "both"
 *                 materialItems:
 *                   - name: "Ordinateurs portables"
 *                     quantity: 10
 *                     priceRangeId: "683089e7513f6c2e39afefac"
 *                   - name: "Serveurs"
 *                     quantity: 3
 *                     priceRangeId: "683089e7513f6c2e39afefad"
 *                 financialItems:
 *                   - description: "Formation du personnel"
 *                     price: 15000
 *                     currency: "68beb7fe3f1813aee694c104"
 *                   - description: "Installation et configuration"
 *                     price: 5000
 *                     currency: "68beb7fe3f1813aee694c104"
 *     responses:
 *       201:
 *         description: Resource needs submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Resource needs submitted successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       format: objectId
 *                       example: "507f1f77bcf86cd799439013"
 *                     programProjectId:
 *                       type: string
 *                       format: objectId
 *                       example: "68d31c06852a3b4f20e054e5"
 *                     variables:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           variableId:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               name:
 *                                 type: string
 *                                 example: "Formation"
 *                           imprintId:
 *                             type: string
 *                             format: objectId
 *                             example: "68beb7fe3f1813aee694c104"
 *                           resourceType:
 *                             type: string
 *                             enum: [material, financial, both]
 *                             example: "both"
 *                           description:
 *                             type: string
 *                             example: "Équipement complet pour le bureau et formation"
 *                           materialItems:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 name:
 *                                   type: string
 *                                   example: "Ordinateurs portables"
 *                                 quantity:
 *                                   type: number
 *                                   example: 10
 *                                 priceRangeId:
 *                                   type: string
 *                                   format: objectId
 *                                   example: "683089e7513f6c2e39afefac"
 *                           financialItems:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 description:
 *                                   type: string
 *                                   example: "Formation du personnel"
 *                                 price:
 *                                   type: number
 *                                   example: 15000
 *                                 currency:
 *                                   type: string
 *                                   format: objectId
 *                                   example: "68beb7fe3f1813aee694c104"
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-01-15T08:00:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-01-15T08:00:00.000Z"
 *       400:
 *         description: Bad request - Invalid input data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   examples:
 *                     missing_fields:
 *                       value: "The programProjectId, variableId and resourceType fields are required"
 *                     invalid_resource_type:
 *                       value: "Invalid resource type. Must be: material, financial, or both"
 *                     missing_material_items:
 *                       value: "At least one material item is required for the 'material' or 'both' type"
 *                     missing_financial_items:
 *                       value: "At least one financial item is required for the 'financial' or 'both' type"
 *                     invalid_material_item:
 *                       value: "Each material item must have a name, a quantity and a priceRangeId"
 *                     invalid_financial_item:
 *                       value: "Each financial item must have a description, a valid price, and a currency"
 *                     program_not_found:
 *                       value: "Program not found: 68d31bd1852a3b4f20e054be"
 *                     variable_not_linked:
 *                       value: "Variable 66a5578f1abdf5ee1e9af887 is not linked to any imprint of program 68d31bd1852a3b4f20e054be"
 *                     price_range_not_found:
 *                       value: "Price range not found: 683089e7513f6c2e39afefac"
 *                     currency_not_found:
 *                       value: "Currency not found: 68beb7fe3f1813aee694c104"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "An error occurred while submitting resource needs"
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
 * @route GET /resources/program/:programId
 * @desc Get all resource needs for a program (all projects in the program)
 * @access Private
 * @swagger
 * /resources/program/{programId}:
 *   get:
 *     summary: Get all resource needs for a program
 *     description: Retrieve all resource needs for all projects within a specific program
 *     tags:
 *       - Resources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program
 *         example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *         example: 10
 *     responses:
 *       200:
 *         description: Resources retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       programProjectId:
 *                         type: string
 *                         format: objectId
 *                         example: "507f1f77bcf86cd799439012"
 *                       project:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             format: objectId
 *                           name:
 *                             type: string
 *                             example: "Projet de formation"
 *                       variables:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             variableId:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                   format: objectId
 *                                 name:
 *                                   type: string
 *                                   example: "Formation"
 *                             imprintId:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                   format: objectId
 *                                 name:
 *                                   type: string
 *                                   example: "Impact Social"
 *                             resourceType:
 *                               type: string
 *                               enum: [material, financial, both]
 *                               example: "both"
 *                             description:
 *                               type: string
 *                               example: "Ressources pour la formation"
 *                             materialItems:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   name:
 *                                     type: string
 *                                     example: "Ordinateurs"
 *                                   quantity:
 *                                     type: number
 *                                     example: 10
 *                                   priceRangeId:
 *                                     type: object
 *                                     properties:
 *                                       _id:
 *                                         type: string
 *                                         format: objectId
 *                                       name:
 *                                         type: string
 *                                         example: "Élevé"
 *                             financialItems:
 *                               type: array
 *                               items:
 *                                 type: object
 *                                 properties:
 *                                   description:
 *                                     type: string
 *                                     example: "Formation du personnel"
 *                                   price:
 *                                     type: number
 *                                     example: 5000
 *                                   currency:
 *                                     type: object
 *                                     properties:
 *                                       _id:
 *                                         type: string
 *                                         format: objectId
 *                                       name:
 *                                         type: string
 *                                         example: "Franc CFA"
 *                                       isoCode:
 *                                         type: string
 *                                         example: "XOF"
 *                                       USD_value:
 *                                         type: number
 *                                         example: 0.0016
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     totalItems:
 *                       type: integer
 *                       example: 47
 *                     itemsPerPage:
 *                       type: integer
 *                       example: 10
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                     hasPreviousPage:
 *                       type: boolean
 *                       example: false
 *       404:
 *         description: Program not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "PROGRAM_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "INTERNAL_SERVER_ERROR"
 *                 message:
 *                   type: string
 *                   example: "An error occurred while fetching resources"
 *     examples:
 *       - summary: Get all resources for a program
 *         description: Retrieve all resources for all projects in a program
 *         value:
 *           url: "/resources/program/507f1f77bcf86cd799439011"
 *       - summary: Get resources with pagination
 *         description: Get resources with pagination
 *         value:
 *           url: "/resources/program/507f1f77bcf86cd799439011?page=1&limit=10"
 */
router.get("/program/:programId", resourceController.getResourcesByProgram);

/**
 * @route GET /resources/program-project/:programProjectId
 * @desc Get all resource needs for a program project
 * @access Private
 * @swagger
 * /resources/program-project/{programProjectId}:
 *   get:
 *     summary: Get all resource needs for a program project
 *     description: Retrieve all resource needs for a specific program project
 *     tags:
 *       - Resources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programProjectId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the program project
 *         example: "507f1f77bcf86cd799439012"
 *     responses:
 *       200:
 *         description: Resources retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       format: objectId
 *                       example: "507f1f77bcf86cd799439013"
 *                     programProjectId:
 *                       type: string
 *                       format: objectId
 *                       example: "507f1f77bcf86cd799439012"
 *                     variables:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           variableId:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               name:
 *                                 type: string
 *                                 example: "Formation"
 *                           imprintId:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               name:
 *                                 type: string
 *                                 example: "Impact Social"
 *                           resourceType:
 *                             type: string
 *                             enum: [material, financial, both]
 *                             example: "both"
 *                           description:
 *                             type: string
 *                             example: "Ressources pour la formation"
 *                           materialItems:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 name:
 *                                   type: string
 *                                   example: "Ordinateurs"
 *                                 quantity:
 *                                   type: number
 *                                   example: 10
 *                                 priceRangeId:
 *                                   type: object
 *                                   properties:
 *                                     _id:
 *                                       type: string
 *                                       format: objectId
 *                                     name:
 *                                       type: string
 *                                       example: "Élevé"
 *                           financialItems:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 description:
 *                                   type: string
 *                                   example: "Formation du personnel"
 *                                 price:
 *                                   type: number
 *                                   example: 5000
 *                                 currency:
 *                                   type: object
 *                                   properties:
 *                                     _id:
 *                                       type: string
 *                                       format: objectId
 *                                     name:
 *                                       type: string
 *                                       example: "Franc CFA"
 *                                     isoCode:
 *                                       type: string
 *                                       example: "XOF"
 *                                     USD_value:
 *                                       type: number
 *                                       example: 0.0016
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-01-15T08:00:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2025-01-15T08:00:00.000Z"
 *       404:
 *         description: Program project not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "PROGRAM_PROJECT_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "Program project not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "INTERNAL_SERVER_ERROR"
 *                 message:
 *                   type: string
 *                   example: "An error occurred while fetching resources"
 *     examples:
 *       - summary: Get resources for a program project
 *         description: Retrieve all resources for a specific program project
 *         value:
 *           url: "/resources/program-project/507f1f77bcf86cd799439012"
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

/**
 * @route GET /resources/user/:userId
 * @desc Get all resources created by a user through their organization projects
 * @access Private
 * @swagger
 * /resources/user/{userId}:
 *   get:
 *     summary: Get all resources created by a user
 *     description: Retrieve all resources created by a user through their organization projects. This follows the chain User → UserOrganisation → CorporateProject → Project → ProgramProject → Resources.
 *     tags:
 *       - Resources
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: The ID of the user
 *         example: "507f1f77bcf86cd799439011"
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *         example: 1
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *         example: 10
 *       - in: query
 *         name: includeExams
 *         required: false
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Include exam information for projects
 *         example: true
 *     responses:
 *       200:
 *         description: User resources retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                           format: objectId
 *                         name:
 *                           type: string
 *                           example: "Jean Dupont"
 *                         email:
 *                           type: string
 *                           format: email
 *                           example: "jean.dupont@example.com"
 *                     userOrganisations:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             format: objectId
 *                           organisation_id:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               name:
 *                                 type: string
 *                                 example: "Entreprise ABC"
 *                           function:
 *                             type: string
 *                             example: "Chef de projet"
 *                           role:
 *                             type: string
 *                             example: "Manager"
 *                     resources:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                             format: objectId
 *                           programProjectId:
 *                             type: string
 *                             format: objectId
 *                           project:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               title:
 *                                 type: string
 *                                 example: "Projet de formation"
 *                               activitySector:
 *                                 type: object
 *                                 properties:
 *                                   _id:
 *                                     type: string
 *                                     format: objectId
 *                                   name:
 *                                     type: string
 *                                     example: "Technologie"
 *                           program:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               name:
 *                                 type: string
 *                                 example: "Programme de développement"
 *                           corporateProject:
 *                             type: object
 *                             properties:
 *                               _id:
 *                                 type: string
 *                                 format: objectId
 *                               isOwner:
 *                                 type: boolean
 *                                 example: true
 *                           exams:
 *                             type: array
 *                             description: Exam information (only if includeExams=true)
 *                             items:
 *                               type: object
 *                               properties:
 *                                 _id:
 *                                   type: string
 *                                   format: objectId
 *                                 score:
 *                                   type: number
 *                                   example: 85
 *                                 status:
 *                                   type: string
 *                                   enum: [todo, "in progress", completed]
 *                                   example: "completed"
 *                                 audited:
 *                                   type: boolean
 *                                   example: true
 *                           variables:
 *                             type: array
 *                             items:
 *                               type: object
 *                               properties:
 *                                 variableId:
 *                                   type: object
 *                                   properties:
 *                                     _id:
 *                                       type: string
 *                                       format: objectId
 *                                     name:
 *                                       type: string
 *                                       example: "Formation"
 *                                 imprintId:
 *                                   type: object
 *                                   properties:
 *                                     _id:
 *                                       type: string
 *                                       format: objectId
 *                                     name:
 *                                       type: string
 *                                       example: "Impact Social"
 *                                 resourceType:
 *                                   type: string
 *                                   enum: [material, financial, both]
 *                                   example: "both"
 *                                 description:
 *                                   type: string
 *                                   example: "Ressources pour la formation"
 *                                 materialItems:
 *                                   type: array
 *                                   items:
 *                                     type: object
 *                                     properties:
 *                                       name:
 *                                         type: string
 *                                         example: "Ordinateurs"
 *                                       quantity:
 *                                         type: number
 *                                         example: 10
 *                                       priceRangeId:
 *                                         type: object
 *                                         properties:
 *                                           _id:
 *                                             type: string
 *                                             format: objectId
 *                                           name:
 *                                             type: string
 *                                             example: "Élevé"
 *                                 financialItems:
 *                                   type: array
 *                                   items:
 *                                     type: object
 *                                     properties:
 *                                       description:
 *                                         type: string
 *                                         example: "Formation du personnel"
 *                                       price:
 *                                         type: number
 *                                         example: 5000
 *                                       currency:
 *                                         type: object
 *                                         properties:
 *                                           _id:
 *                                             type: string
 *                                             format: objectId
 *                                           name:
 *                                             type: string
 *                                             example: "Franc CFA"
 *                                           isoCode:
 *                                             type: string
 *                                             example: "XOF"
 *                                           USD_value:
 *                                             type: number
 *                                             example: 0.0016
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 *                           updatedAt:
 *                             type: string
 *                             format: date-time
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                       example: 1
 *                     totalPages:
 *                       type: integer
 *                       example: 5
 *                     totalItems:
 *                       type: integer
 *                       example: 47
 *                     itemsPerPage:
 *                       type: integer
 *                       example: 10
 *                     hasNextPage:
 *                       type: boolean
 *                       example: true
 *                     hasPreviousPage:
 *                       type: boolean
 *                       example: false
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalProjects:
 *                       type: integer
 *                       example: 12
 *                     totalResources:
 *                       type: integer
 *                       example: 47
 *                     organizationsCount:
 *                       type: integer
 *                       example: 3
 *                     completedExams:
 *                       type: integer
 *                       example: 8
 *                     totalResourceValue:
 *                       type: object
 *                       description: Total value grouped by currency
 *                       additionalProperties:
 *                         type: number
 *                       example:
 *                         XOF: 2500000
 *                         EUR: 3800
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "USER_NOT_FOUND"
 *                 message:
 *                   type: string
 *                   example: "User not found"
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 code:
 *                   type: string
 *                   example: "INTERNAL_SERVER_ERROR"
 *                 message:
 *                   type: string
 *                   example: "An error occurred while fetching user resources"
 *     examples:
 *       - summary: Get all user resources
 *         description: Retrieve all resources for a user
 *         value:
 *           url: "/resources/user/507f1f77bcf86cd799439011"
 *       - summary: Get user resources with exams
 *         description: Get user resources including exam information
 *         value:
 *           url: "/resources/user/507f1f77bcf86cd799439011?includeExams=true"
 *       - summary: Get user resources with pagination
 *         description: Get user resources with pagination
 *         value:
 *           url: "/resources/user/507f1f77bcf86cd799439011?page=1&limit=10&includeExams=true"
 */
router.get("/user/:userId", resourceController.getResourcesByUser);

module.exports = router;
