const express = require("express");
const Joi = require("joi");
const router = express.Router();
const stakeholderController = require("../../../controllers/stakeholder.controller");
const validateSchema = require("../../../middlewares/validationSchema");
const authenticateKeycloak = require("../../../middlewares/keycloakAuth.middleware");
const {
  StakeholderRoles,
  StakeholderSubRoles,
} = require("../../../models/Prog_Int_Actors");

// Validation schemas
const addStakeholderSchema = Joi.object({
  name: Joi.string().required().messages({
    "any.required": "Name is required",
  }),
  email: Joi.string().email().required().messages({
    "any.required": "Email is required",
    "string.email": "Email must be valid",
  }),
  phone: Joi.string().optional().messages({
    "string.base": "Phone must be a string",
  }),
  role: Joi.string()
    .valid(...Object.values(StakeholderRoles))
    .required()
    .messages({
      "any.only": `Role must be one of: ${Object.values(StakeholderRoles).join(
        ", "
      )}`,
      "any.required": "Role is required",
    }),
  subRole: Joi.string().optional().messages({
    "string.base": "Sub-role must be a string",
  }),
  organizationId: Joi.string().required().messages({
    "any.required": "Organization ID is required",
  }),
  notes: Joi.string().max(1000).optional().messages({
    "string.max": "Notes cannot exceed 1000 characters",
  }),
  areaOfExpertise: Joi.string().max(500).optional().messages({
    "string.max": "Area of expertise cannot exceed 500 characters",
  }),
  expirationDate: Joi.date().optional().messages({
    "date.base": "Expiration date must be a valid date",
  }),
  customPermissions: Joi.object().optional().messages({
    "object.base": "Custom permissions must be an object",
  }),
});

const updateStakeholderSchema = Joi.object({
  role: Joi.string()
    .valid(...Object.values(StakeholderRoles))
    .optional(),
  subRole: Joi.string().optional(),
  notes: Joi.string().max(1000).optional(),
  areaOfExpertise: Joi.string().max(500).optional(),
  expirationDate: Joi.date().optional(),
  customPermissions: Joi.object().optional(),
}).min(1);

const acceptInvitationSchema = Joi.object({
  invitationToken: Joi.string().required().messages({
    "any.required": "Invitation token is required",
  }),
});

const validateRoleSchema = Joi.object({
  role: Joi.string()
    .valid(...Object.values(StakeholderRoles))
    .required(),
  subRole: Joi.string().optional(),
});

/**
 * @swagger
 * components:
 *   schemas:
 *     StakeholderRole:
 *       type: object
 *       properties:
 *         role:
 *           type: string
 *           enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *           description: Rôle principal du stakeholder
 *         displayName:
 *           type: string
 *           description: Nom d'affichage du rôle
 *         subRoles:
 *           type: object
 *           description: Sous-rôles disponibles pour ce rôle principal
 *
 *     Stakeholder:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           description: ID unique du stakeholder
 *         role:
 *           type: string
 *           enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *         subRole:
 *           type: string
 *           description: Sous-rôle spécifique (ex. president, reporter pour jury)
 *         UserOrganisationId:
 *           type: string
 *           description: ID de l'organisation utilisateur
 *         ProgramId:
 *           type: string
 *           description: ID du programme
 *         status:
 *           type: string
 *           enum: [active, inactive, pending, invited, declined]
 *         notes:
 *           type: string
 *           maxLength: 1000
 *         areaOfExpertise:
 *           type: string
 *           maxLength: 500
 *         expirationDate:
 *           type: string
 *           format: date
 *         displayName:
 *           type: string
 *           description: Nom d'affichage du rôle complet
 *         permissions:
 *           type: object
 *           description: Permissions associées au rôle
 *         isAccessValid:
 *           type: boolean
 *           description: Indique si l'accès est valide
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /stakeholder/roles:
 *   get:
 *     summary: Obtenir tous les rôles disponibles avec leurs sous-rôles
 *     description: Récupère la liste complète des rôles principaux et leurs sous-rôles disponibles
 *     tags: [Stakeholder Management]
 *     responses:
 *       200:
 *         description: Liste des rôles récupérée avec succès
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
 *                     $ref: '#/components/schemas/StakeholderRole'
 */
router.get("/roles", stakeholderController.getAllRoles);

/**
 * @swagger
 * /stakeholder/roles/{role}/sub-roles:
 *   get:
 *     summary: Obtenir les sous-rôles disponibles pour un rôle principal
 *     description: Récupère tous les sous-rôles possibles pour un rôle donné
 *     tags: [Stakeholder Management]
 *     parameters:
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *         description: Rôle principal
 *         example: jury
 *     responses:
 *       200:
 *         description: Sous-rôles récupérés avec succès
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
 *                   example:
 *                     PRESIDENT: "president"
 *                     REPORTER: "reporter"
 *                     EVALUATOR: "evaluator"
 *                     EXPERT: "expert"
 *                     EXTERNAL_MEMBER: "external_member"
 */
router.get(
  "/roles/:role/sub-roles",
  stakeholderController.getAvailableSubRoles
);

/**
 * @swagger
 * /stakeholder/validate-role:
 *   post:
 *     summary: Valider une combinaison rôle/sous-rôle
 *     description: Vérifie si la combinaison d'un rôle principal et d'un sous-rôle est valide
 *     tags: [Stakeholder Management]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *                 description: Rôle principal
 *               subRole:
 *                 type: string
 *                 description: Sous-rôle à valider
 *           examples:
 *             valid_combination:
 *               summary: "Combinaison valide"
 *               value:
 *                 role: "jury"
 *                 subRole: "president"
 *             invalid_combination:
 *               summary: "Combinaison invalide"
 *               value:
 *                 role: "participant"
 *                 subRole: "president"
 *     responses:
 *       200:
 *         description: Validation effectuée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     isValid:
 *                       type: boolean
 *                     role:
 *                       type: string
 *                     subRole:
 *                       type: string
 */
router.post(
  "/validate-role",
  validateSchema(validateRoleSchema),
  stakeholderController.validateRoleCombination
);

/**
 * @swagger
 * /stakeholder/program/{programId}:
 *   post:
 *     summary: Ajouter un stakeholder à un programme
 *     description: Créer un nouveau stakeholder avec un rôle et sous-rôle spécifiques pour un programme
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du programme
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - role
 *               - organizationId
 *             properties:
 *               name:
 *                 type: string
 *                 description: Nom complet du stakeholder
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Adresse email du stakeholder
 *               phone:
 *                 type: string
 *                 description: Numéro de téléphone (optionnel)
 *               role:
 *                 type: string
 *                 enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *                 description: Rôle principal du stakeholder
 *               subRole:
 *                 type: string
 *                 description: Sous-rôle spécifique (optionnel)
 *               organizationId:
 *                 type: string
 *                 description: ID de l'organisation
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *                 description: Notes sur le stakeholder
 *               areaOfExpertise:
 *                 type: string
 *                 maxLength: 500
 *                 description: Domaine d'expertise
 *               expirationDate:
 *                 type: string
 *                 format: date
 *                 description: Date d'expiration du rôle
 *               customPermissions:
 *                 type: object
 *                 description: Permissions personnalisées
 *           examples:
 *             jury_president:
 *               summary: "Président de jury"
 *               value:
 *                 name: "Dr. Jean Dupont"
 *                 email: "jean.dupont@example.com"
 *                 phone: "+237123456789"
 *                 role: "jury"
 *                 subRole: "president"
 *                 organizationId: "64a1b2c3d4e5f6789012345"
 *                 notes: "Président expérimenté en technologie"
 *                 areaOfExpertise: "Intelligence Artificielle"
 *             coordinator:
 *               summary: "Coordinateur de programme"
 *               value:
 *                 name: "Marie Martin"
 *                 email: "marie.martin@example.com"
 *                 phone: "+237987654321"
 *                 role: "coordinator"
 *                 organizationId: "64a1b2c3d4e5f6789012346"
 *                 notes: "Coordinatrice expérimentée"
 *                 areaOfExpertise: "Gestion de projet"
 *             evaluator_technical:
 *               summary: "Évaluateur technique"
 *               value:
 *                 name: "Paul Kamdem"
 *                 email: "paul.kamdem@example.com"
 *                 role: "evaluator"
 *                 subRole: "technical_evaluator"
 *                 organizationId: "64a1b2c3d4e5f6789012347"
 *                 areaOfExpertise: "Développement logiciel"
 *     responses:
 *       201:
 *         description: Stakeholder ajouté avec succès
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
 *                   example: "Stakeholder added successfully"
 *                 data:
 *                   $ref: '#/components/schemas/Stakeholder'
 *       400:
 *         description: Données invalides ou combinaison rôle/sous-rôle incorrecte
 */
router.post(
  "/program/:programId",
  authenticateKeycloak,
  validateSchema(addStakeholderSchema),
  stakeholderController.addStakeholder
);

/**
 * @swagger
 * /stakeholder/program/{programId}:
 *   get:
 *     summary: Obtenir tous les stakeholders d'un programme
 *     description: Récupère la liste de tous les stakeholders associés à un programme avec filtres optionnels
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du programme
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, pending, invited, declined]
 *         description: Filtrer par statut
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *         description: Filtrer par rôle
 *       - in: query
 *         name: subRole
 *         schema:
 *           type: string
 *         description: Filtrer par sous-rôle
 *       - in: query
 *         name: active
 *         schema:
 *           type: boolean
 *         description: Filtrer par statut actif/inactif
 *     responses:
 *       200:
 *         description: Liste des stakeholders récupérée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 count:
 *                   type: integer
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Stakeholder'
 */
router.get(
  "/program/:programId",
  authenticateKeycloak,
  stakeholderController.getStakeholdersByProgram
);

/**
 * @swagger
 * /stakeholder/program/{programId}/stats:
 *   get:
 *     summary: Obtenir les statistiques des stakeholders d'un programme
 *     description: Récupère des statistiques détaillées sur les stakeholders d'un programme
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Statistiques récupérées avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     active:
 *                       type: integer
 *                     pending:
 *                       type: integer
 *                     invited:
 *                       type: integer
 *                     declined:
 *                       type: integer
 *                     byRole:
 *                       type: object
 *                     bySubRole:
 *                       type: object
 */
router.get(
  "/program/:programId/stats",
  authenticateKeycloak,
  stakeholderController.getStakeholderStats
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}:
 *   get:
 *     summary: Obtenir un stakeholder par son ID
 *     description: Récupère les détails complets d'un stakeholder spécifique
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Stakeholder récupéré avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Stakeholder'
 *       404:
 *         description: Stakeholder non trouvé
 */
router.get(
  "/:stakeholderId",
  authenticateKeycloak,
  stakeholderController.getStakeholder
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}:
 *   put:
 *     summary: Mettre à jour un stakeholder
 *     description: Met à jour les informations d'un stakeholder existant, y compris son rôle et sous-rôle
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               role:
 *                 type: string
 *                 enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *               subRole:
 *                 type: string
 *               notes:
 *                 type: string
 *                 maxLength: 1000
 *               areaOfExpertise:
 *                 type: string
 *                 maxLength: 500
 *               expirationDate:
 *                 type: string
 *                 format: date
 *               customPermissions:
 *                 type: object
 *     responses:
 *       200:
 *         description: Stakeholder mis à jour avec succès
 *       400:
 *         description: Données invalides
 *       404:
 *         description: Stakeholder non trouvé
 */
router.put(
  "/:stakeholderId",
  authenticateKeycloak,
  validateSchema(updateStakeholderSchema),
  stakeholderController.updateStakeholder
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}:
 *   delete:
 *     summary: Supprimer un stakeholder
 *     description: Supprime un stakeholder d'un programme avec option de suppression en cascade
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du stakeholder à supprimer
 *       - in: query
 *         name: cascadeDelete
 *         required: false
 *         schema:
 *           type: boolean
 *           default: false
 *         description: Si true, supprime également l'utilisateur et l'organisation utilisateur associés
 *     responses:
 *       200:
 *         description: Stakeholder supprimé avec succès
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
 *                   example: "Stakeholder removed successfully"
 *                 cascadeDelete:
 *                   type: boolean
 *                   example: false
 *       404:
 *         description: Stakeholder non trouvé
 *       500:
 *         description: Erreur serveur lors de la suppression
 */
router.delete(
  "/:stakeholderId",
  authenticateKeycloak,
  stakeholderController.removeStakeholder
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}/invite:
 *   post:
 *     summary: Inviter un stakeholder
 *     description: Envoie une invitation à un stakeholder pour rejoindre un programme
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invitation envoyée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     stakeholder:
 *                       $ref: '#/components/schemas/Stakeholder'
 *                     invitationToken:
 *                       type: string
 */
router.post(
  "/:stakeholderId/invite",
  authenticateKeycloak,
  stakeholderController.inviteStakeholder
);

/**
 * @swagger
 * /stakeholder/invitation/accept:
 *   post:
 *     summary: Accepter une invitation de stakeholder
 *     description: Accepte une invitation en utilisant le token d'invitation
 *     tags: [Stakeholder Management]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - invitationToken
 *             properties:
 *               invitationToken:
 *                 type: string
 *                 description: Token d'invitation reçu
 *     responses:
 *       200:
 *         description: Invitation acceptée avec succès
 *       400:
 *         description: Token invalide ou invitation expirée
 */
router.post(
  "/invitation/accept",
  validateSchema(acceptInvitationSchema),
  stakeholderController.acceptInvitation
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}/activate:
 *   post:
 *     summary: Activer un stakeholder
 *     description: Active manuellement un stakeholder (action administrateur)
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Stakeholder activé avec succès
 */
router.post(
  "/:stakeholderId/activate",
  authenticateKeycloak,
  stakeholderController.activateStakeholder
);

/**
 * @swagger
 * /stakeholder/{stakeholderId}/deactivate:
 *   post:
 *     summary: Désactiver un stakeholder
 *     description: Désactive un stakeholder (action administrateur)
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: stakeholderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Stakeholder désactivé avec succès
 */
router.post(
  "/:stakeholderId/deactivate",
  authenticateKeycloak,
  stakeholderController.deactivateStakeholder
);

/**
 * @swagger
 * /stakeholder/program/{programId}/role/{role}:
 *   get:
 *     summary: Obtenir les stakeholders par rôle
 *     description: Récupère tous les stakeholders ayant un rôle spécifique dans un programme
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [coordinator, participant, evaluator, admin, jury, supervisor, observer]
 *       - in: query
 *         name: subRole
 *         schema:
 *           type: string
 *         description: Filtrer par sous-rôle spécifique
 *     responses:
 *       200:
 *         description: Stakeholders récupérés avec succès
 */
router.get(
  "/program/:programId/role/:role",
  authenticateKeycloak,
  stakeholderController.getStakeholdersByRole
);

/**
 * @swagger
 * /stakeholder/program/{programId}/permission/{permission}:
 *   get:
 *     summary: Obtenir les stakeholders ayant une permission spécifique
 *     description: Récupère tous les stakeholders qui ont une permission donnée
 *     tags: [Stakeholder Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: programId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *         description: Nom de la permission à vérifier
 *         example: canEvaluateProjects
 *     responses:
 *       200:
 *         description: Stakeholders avec la permission récupérés avec succès
 */
router.get(
  "/program/:programId/permission/:permission",
  authenticateKeycloak,
  stakeholderController.getStakeholdersWithPermission
);

module.exports = router;
