const authService = require("../services/AuthService");
const logger = require("../logger");
const CustomError = require("../exceptions/CustomError");
const UserRepository = require("../repositories/UserRepository");
const KeycloakService = require("../services/keycloakService");
const Roles = require("../config/role");

class BackofficeController {
  /**
   * Créer un utilisateur admin pour le backoffice
   * @param {Object} req - Requête express
   * @param {Object} res - Réponse express
   */
  async createAdmin(req, res) {
    // Debug: afficher le body reçu
    console.log("DEBUG - Body reçu:", req.body);
    console.log("DEBUG - Content-Type:", req.headers["content-type"]);

    const { username, email, password } = req.body;
    console.log("DEBUG - Extracted values:", { username, email, password });

    try {
      // Validation des données
      if (!username || !email || !password) {
        return res.status(400).json({
          message: "Nom d'utilisateur, email et mot de passe sont requis",
        });
      }

      // Vérifier si l'utilisateur existe déjà
      const existingUser = await UserRepository.getUserByEmail(
        email.toLowerCase()
      );
      if (existingUser) {
        return res.status(409).json({
          message: "Un utilisateur avec cet email existe déjà",
        });
      }

      // Obtenir le token admin pour Keycloak
      const adminAccessToken = await KeycloakService.getAdminAccessToken();

      // Créer l'utilisateur dans Keycloak
      await KeycloakService.createUserInKeycloak(
        email,
        password,
        adminAccessToken
      );

      // Trouver l'utilisateur créé dans Keycloak
      const kcUser = await KeycloakService.findKeycloakUserByEmail(
        email,
        adminAccessToken
      );
      if (!kcUser?.id) {
        throw new Error(
          "Erreur lors de la création de l'utilisateur dans Keycloak"
        );
      }

      // Créer l'utilisateur dans MongoDB avec le rôle ADMIN
      const newUser = await UserRepository.createUser({
        name: username,
        email: email.toLowerCase(),
        keycloakId: kcUser.id,
        role: [Roles.ADMIN], // Rôle ADMIN (valeur 1)
        status: "Active",
        isValided: true, // Admin est validé par défaut
        alreadyLogin: false,
      });

      // Assigner le rôle admin dans Keycloak (si un rôle 'admin' existe)
      try {
        await KeycloakService.assignRolesToUser(
          kcUser.id,
          ["admin"], // Nom du rôle dans Keycloak
          adminAccessToken
        );
      } catch (roleError) {
        logger.warn(
          "Impossible d'assigner le rôle admin dans Keycloak:",
          roleError.message
        );
        // Continue sans erreur car l'utilisateur est déjà créé
      }

      logger.info(`Admin créé avec succès: ${email}`, {
        userId: newUser._id,
        keycloakId: kcUser.id,
        timestamp: new Date(),
      });

      res.status(201).json({
        message: "Administrateur créé avec succès",
        userId: newUser._id,
        keycloakId: kcUser.id,
        email: email,
        role: "ADMIN",
      });
    } catch (error) {
      logger.error("Erreur lors de la création de l'admin:", error, {
        timestamp: new Date(),
      });

      if (error instanceof CustomError) {
        res.status(error.status).json({
          code: error.code,
          message: error.getMessage(req.lang || "fr"),
        });
      } else {
        res.status(500).json({
          message:
            error.message || "Erreur lors de la création de l'administrateur",
        });
      }
    }
  }

  /**
   * Lister tous les admins
   * @param {Object} req - Requête express
   * @param {Object} res - Réponse express
   */
  async listAdmins(req, res) {
    try {
      const admins = await UserRepository.getUsersByRole(Roles.ADMIN);

      res.status(200).json({
        message: "Liste des administrateurs",
        admins: admins.map((admin) => ({
          id: admin._id,
          name: admin.name,
          email: admin.email,
          status: admin.status,
          isValided: admin.isValided,
          createdAt: admin.createdAt,
          updatedAt: admin.updatedAt,
        })),
      });
    } catch (error) {
      logger.error("Erreur lors de la récupération des admins:", error);
      res.status(500).json({
        message:
          "Erreur lors de la récupération de la liste des administrateurs",
      });
    }
  }
}

module.exports = new BackofficeController();
