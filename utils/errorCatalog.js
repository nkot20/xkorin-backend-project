const ERROR_CATALOG = {
    // Sign-Up Errors
    AUTH_MISSING_FIELD: {
        code: "AUTH_MISSING_FIELD",
        status: 400,
        messages: {
            en: "The 'email' field is required.",
            fr: "Le champ 'email' est obligatoire.",
        },
    },
    AUTH_INVALID_EMAIL: {
        code: "AUTH_INVALID_EMAIL",
        status: 400,
        messages: {
            en: "The email format is invalid.",
            fr: "Le format de l'email est invalide.",
        },
    },
   
    AUT_USER_NOTCONFIRMED :{
        code: "AUT_USER_NOTCONFIRMED",
        status: 400,
        messages: {
            en: "L'email de l'utilisateur n'est pas confirme",
            fr: " User email is not confirmed",
        },
    },
    AUTH_INVALID_TOKEN: {
        code: "AUTH_INVALID_TOKEN",
        status: 401,
        messages: {
            en: "The provided token is invalid or has expired.",
            fr: "Le token fourni est invalide ou a expiré.",
        },
    },
    AUTH_WEAK_PASSWORD: {
        code: "AUTH_WEAK_PASSWORD",
        status: 400,
        messages: {
            en: "The password is too weak.",
            fr: "Le mot de passe est trop faible.",
        },
    },
    AUTH_USER_EXISTS: {
        code: "AUTH_USER_EXISTS",
        status: 409,
        messages: {
            en: "A user with this email already exists.",
            fr: "Un utilisateur avec cet email existe déjà.",
        },
    },
    SERVER_INTERNAL_ERROR: {
        code: "SERVER_INTERNAL_ERROR",
        status: 500,
        messages: {
            en: "An internal error occurred.",
            fr: "Une erreur interne s'est produite.",
        },
    },
    SERVER_UNAVAILABLE: {
        code: "SERVER_UNAVAILABLE",
        status: 503,
        messages: {
            en: "Service unavailable. Please try again later.",
            fr: "Service indisponible. Veuillez réessayer plus tard.",
        },
    },

    // Sign-In Errors
    AUTH_INVALID_CREDENTIALS: {
        code: "AUTH_INVALID_CREDENTIALS",
        status: 401,
        messages: {
            en: "Incorrect credentials.",
            fr: "Identifiants incorrects.",
        },
    },
    AUTH_ACCOUNT_LOCKED: {
        code: "AUTH_ACCOUNT_LOCKED",
        status: 403,
        messages: {
            en: "Your account is locked.",
            fr: "Votre compte est verrouillé.",
        },
    },
    AUTH_ACCOUNT_NOT_ACTIVATED: {
        code: "AUTH_ACCOUNT_NOT_ACTIVATED",
        status: 403,
        messages: {
            en: "Your account is not activated.",
            fr: "Votre compte n'est pas activé.",
        },
    },

    // Forgot Password Errors
    PASSWORD_RESET_USER_NOT_FOUND: {
        code: "PASSWORD_RESET_USER_NOT_FOUND",
        status: 404,
        messages: {
            en: "No account is associated with this email.",
            fr: "Aucun compte n'est associé à cet email."
          }
    },
    PASSWORD_RESET_TOO_MANY_REQUESTS: {
        code: "PASSWORD_RESET_TOO_MANY_REQUESTS",
        status: 429,
        messages: {
            en: "Too many requests. Please try again later.",
            fr: "Trop de demandes. Veuillez réessayer plus tard.",
        },
    },

    // Email Sending Errors
    EMAIL_SENDING_FAILED: {
        code: "EMAIL_SENDING_FAILED",
        status: 500,
        messages: {
            en: "Failed to send the email.",
            fr: "Échec de l'envoi de l'email.",
        },
    },

    // Profile Update Errors
    PROFILE_INVALID_INPUT: {
        code: "PROFILE_INVALID_INPUT",
        status: 400,
        messages: {
            en: "Invalid data provided.",
            fr: "Données invalides fournies.",
        },
    },
    PROFILE_UNAUTHORIZED: {
        code: "PROFILE_UNAUTHORIZED",
        status: 401,
        messages: {
            en: "Authentication is required.",
            fr: "Une authentification est requise.",
        },
    },
    PROFILE_FORBIDDEN_ACTION: {
        code: "PROFILE_FORBIDDEN_ACTION",
        status: 403,
        messages: {
            en: "Unauthorized action.",
            fr: "Action non autorisée.",
        },
    },
    PROFILE_DATABASE_ERROR: {
        code: "PROFILE_DATABASE_ERROR",
        status: 500,
        messages: {
            en: "Database error.",
            fr: "Erreur de base de données.",
        },
    },

    // General Errors
    GENERAL_INTERNAL_SERVER: {
        code: "GENERAL_INTERNAL_SERVER",
        status: 500,
        messages: {
            en: "An internal error occurred.",
            fr: "Une erreur interne s'est produite.",
        },
    },
    GENERAL_SERVICE_UNAVAILABLE: {
        code: "GENERAL_SERVICE_UNAVAILABLE",
        status: 503,
        messages: {
            en: "Service unavailable. Please try again later.",
            fr: "Service indisponible. Veuillez réessayer plus tard.",
        },
    },
    KEYCLOAK_CREATION_FAILED: {
        code: "KEYCLOAK_CREATION_FAILED",
        status: 500,
        messages: {
            en: "Failed to create user in Keycloak.",
            fr: "Échec de la création de l'utilisateur dans Keycloak.",
        },
    },
    KEYCLOAK_USER_NOT_FOUND: {
        code: "KEYCLOAK_USER_NOT_FOUND",
        status: 404,
        messages: {
            en: "User not found in Keycloak.",
            fr: "Utilisateur non trouvé dans Keycloak.",
        },
    },
    KEYCLOAK_ROLE_ASSIGNMENT_FAILED: {
        code: "KEYCLOAK_ROLE_ASSIGNMENT_FAILED",
        status: 500,
        messages: {
            en: "Failed to assign roles in Keycloak.",
            fr: "Échec de l'attribution des rôles dans Keycloak.",
        },
    },
    KEYCLOAK_PASSWORD_UPDATE_FAILED: {
        code: "KEYCLOAK_PASSWORD_UPDATE_FAILED",
        status: 500,
        messages: {
            en: "Failed to update the password in Keycloak.",
            fr: "Échec de la mise à jour du mot de passe dans Keycloak.",
        },
    },
    KEYCLOAK_SERVICE_UNAVAILABLE: {
        code: "KEYCLOAK_SERVICE_UNAVAILABLE",
        status: 503,
        messages: {
            en: "Keycloak service is unavailable. Please try again later.",
            fr: "Le service Keycloak est indisponible. Veuillez réessayer plus tard.",
        },
    },
    USER_NOT_FOUND: {
        code: 'USER_NOT_FOUND',
        status: 404,
        messages: {
          en: 'User not found.',
          fr: 'Utilisateur non trouvé.',
        },
      },
      KEYCLOAK_UPDATE_FAILED: {
        code: 'KEYCLOAK_UPDATE_FAILED',
        status: 500,
        messages: {
          en: 'Failed to update user in Keycloak.',
          fr: 'Échec de la mise à jour de l\'utilisateur dans Keycloak.',
        },
      },
    AUTH_TOKEN_EXPIRED: {
        code: "AUTH_TOKEN_EXPIRED",
        status: 401,
        messages: {
            en: "The token has expired.",
            fr: "Le jeton a expiré.",
        },
    },
    REFRESH_TOKEN_NOT_PROVIDED: {
        code: "REFRESH_TOKEN_NOT_PROVIDED",
        status: 401,
        messages: {
            en: "Refresh token not provided",
            fr: "Jeton d'actualisation non fourni",
        },
    },
    AUTH_INVALID_REGISTRATION_TYPE: {
        code: "AUTH_INVALID_REGISTRATION_TYPE",
        status: 400,
        messages: {
            en: "Invalid registration type.",
            fr: "Type d'inscription invalide.",
        },
    },
     // Category Errors
     CATEGORY_NOT_FOUND: {
        code: "CATEGORY_NOT_FOUND",
        status: 404,
        messages: {
            en: "The requested category was not found.",
            fr: "La catégorie demandée est introuvable.",
        },
    },
    CATEGORY_CREATION_FAILED: {
        code: "CATEGORY_CREATION_FAILED",
        status: 500,
        messages: {
            en: "Failed to create the category.",
            fr: "Échec de la création de la catégorie.",
        },
    },
    CATEGORY_UPDATE_FAILED: {
        code: "CATEGORY_UPDATE_FAILED",
        status: 500,
        messages: {
            en: "Failed to update the category.",
            fr: "Échec de la mise à jour de la catégorie.",
        },
    },
    CATEGORY_DELETE_FAILED: {
        code: "CATEGORY_DELETE_FAILED",
        status: 500,
        messages: {
            en: "Failed to delete the category.",
            fr: "Échec de la suppression de la catégorie.",
        },
    },

    // Subcategory Errors
    SUBCATEGORY_NOT_FOUND: {
        code: "SUBCATEGORY_NOT_FOUND",
        status: 404,
        messages: {
            en: "The requested subcategory was not found.",
            fr: "La sous-catégorie demandée est introuvable.",
        },
    },
    SUBCATEGORY_CREATION_FAILED: {
        code: "SUBCATEGORY_CREATION_FAILED",
        status: 500,
        messages: {
            en: "Failed to create the subcategory.",
            fr: "Échec de la création de la sous-catégorie.",
        },
    },
    SUBCATEGORY_UPDATE_FAILED: {
        code: "SUBCATEGORY_UPDATE_FAILED",
        status: 500,
        messages: {
            en: "Failed to update the subcategory.",
            fr: "Échec de la mise à jour de la sous-catégorie.",
        },
    },
    SUBCATEGORY_DELETE_FAILED: {
        code: "SUBCATEGORY_DELETE_FAILED",
        status: 500,
        messages: {
            en: "Failed to delete the subcategory.",
            fr: "Échec de la suppression de la sous-catégorie.",
        },
    },

    // Profile Errors
    PROFIL_NOT_FOUND: {
        code: "PROFIL_NOT_FOUND",
        status: 404,
        messages: {
            en: "The requested profile was not found.",
            fr: "Le profil demandé est introuvable.",
        },
    },
    PROFIL_CREATION_FAILED: {
        code: "PROFIL_CREATION_FAILED",
        status: 500,
        messages: {
            en: "Failed to create the profile.",
            fr: "Échec de la création du profil.",
        },
    },
    PROFIL_UPDATE_FAILED: {
        code: "PROFIL_UPDATE_FAILED",
        status: 500,
        messages: {
            en: "Failed to update the profile.",
            fr: "Échec de la mise à jour du profil.",
        },
    },
    PROFIL_DELETE_FAILED: {
        code: "PROFIL_DELETE_FAILED",
        status: 500,
        messages: {
            en: "Failed to delete the profile.",
            fr: "Échec de la suppression du profil.",
        },
    },
};

module.exports = { ERROR_CATALOG };