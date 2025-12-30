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
    status: 401,
    messages: {
      en: "The email format is invalid.",
      fr: "Le format de l'email est invalide.",
    },
  },

  AUT_USER_NOTCONFIRMED: {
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

  // Criteria Assessment Errors
  CRITERIA_NOT_FOUND: {
    code: "CRITERIA_NOT_FOUND",
    status: 404,
    messages: {
      en: "Criteria assessment not found",
      fr: "Critère d'évaluation introuvable",
    },
  },
  CRITERIA_ALREADY_EXISTS: {
    code: "CRITERIA_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "Criteria assessment already exists for this option and program",
      fr: "Un critère existe déjà pour cette option et ce programme",
    },
  },
  INVALID_OPTION: {
    code: "INVALID_OPTION",
    status: 400,
    messages: {
      en: "Invalid option provided",
      fr: "Option fournie invalide",
    },
  },
  CRITERIA_UNAUTHORIZED: {
    code: "CRITERIA_UNAUTHORIZED",
    status: 403,
    messages: {
      en: "Only jury president can manage assessment criteria",
      fr: "Seul le président du jury peut gérer les critères d'évaluation",
    },
  },

  // Usager / Dashboard Usager
  INVALID_USAGER_ID: {
    code: "INVALID_USAGER_ID",
    status: 400,
    messages: {
      en: "Invalid user ID format",
      fr: "Format d'ID d'utilisateur invalide",
    },
  },
  MISSING_USAGER_ID: {
    code: "MISSING_USAGER_ID",
    status: 400,
    messages: {
      en: "Usager ID is required",
      fr: "L'ID de l'usager est requis",
    },
  },

  // Dashboard / Institution Validation Errors
  INVALID_INSTITUTION_ID: {
    code: "INVALID_INSTITUTION_ID",
    status: 400,
    messages: {
      en: "Invalid institution ID format",
      fr: "Format d'ID d'institution invalide",
    },
  },
  INVALID_DATE_FORMAT: {
    code: "INVALID_DATE_FORMAT",
    status: 400,
    messages: {
      en: "Invalid date format. Use YYYY-MM-DD",
      fr: "Format de date invalide. Utilisez YYYY-MM-DD",
    },
  },
  INVALID_FILTER: {
    code: "INVALID_FILTER",
    status: 400,
    messages: {
      en: "Invalid filter. Must be one of: country, city, continent, region",
      fr: "Filtre invalide. Doit être un de: country, city, continent, region",
    },
  },

  // Sign-In Errors
  AUTH_INVALID_CREDENTIALS: {
    code: "AUTH_INVALID_CREDENTIALS",
    status: 401,
    messages: {
      en: "Invalid credentials.",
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
      fr: "Aucun compte n'est associé à cet email.",
    },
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
      en: "Invalid data provided for the program imprint.",
      fr: "Données invalides fournies pour l'empreinte du programme.",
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
      en: "Database error",
      fr: "Erreur de base de données",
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
    code: "USER_NOT_FOUND",
    status: 404,
    messages: {
      en: "User not found.",
      fr: "Utilisateur non trouvé.",
    },
  },

  INVALID_GRANT: {
    code: "INVALID_GRANT",
    status: 401,
    messages: {
      en: "Invalid user credentials",
      fr: "Identifiant incorrect",
    },
  },

  INVALID_STATUS_TRANSITION: {
    code: "INVALID_STATUS_TRANSITION",
    status: 400,
    messages: {
      en: "Invalid status transition from '{currentStatus}' to '{newStatus}'",
      fr: "Transition de statut invalide de '{currentStatus}' à '{newStatus}'",
    },
  },

  KEYCLOAK_UPDATE_FAILED: {
    code: "KEYCLOAK_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update user in Keycloak.",
      fr: "Échec de la mise à jour de l'utilisateur dans Keycloak.",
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
      en: "Database error",
      fr: "Erreur de base de données",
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

  // Imprints Errors
  IMPRINT_CALCULATION_FAILED: {
    code: "IMPRINT_CALCULATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to calculate imprint value",
      fr: "Échec du calcul de l'empreinte",
    },
  },

  IMPRINT_VARIABLE_NOT_FOUND: {
    code: "IMPRINT_VARIABLE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Required variables not found for imprint calculation",
      fr: "Variables requises non trouvées pour le calcul de l'empreinte",
    },
  },

  EXAM_NOT_FOUND: {
    code: "EXAM_NOT_FOUND",
    status: 404,
    messages: {
      en: "Exam not found",
      fr: "Examen non trouvé",
    },
  },

  STATISTICS_CALCULATION_ERROR: {
    code: "STATISTICS_CALCULATION_ERROR",
    status: 500,
    messages: {
      en: "Error calculating imprint statistics",
      fr: "Erreur lors du calcul des statistiques d'empreinte",
    },
  },

  INSTITUTION_NOT_FOUND: {
    code: "INSTITUTION_NOT_FOUND",
    status: 404,
    messages: {
      en: "Institution not found",
      fr: "Institution non trouvée",
    },
  },

  INSTITUTION_ALREADY_EXISTS: {
    code: "INSTITUTION_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "An institution with this name already exists.",
      fr: "Une institution avec ce nom existe déjà.",
    },
  },

  PERSON_NOT_FOUND: {
    code: "PERSON_NOT_FOUND",
    status: 404,
    messages: {
      en: "Person not found",
      fr: "Personne non trouvée",
    },
  },

  FILE_GENERATION_ERROR: {
    code: "FILE_GENERATION_ERROR",
    status: 500,
    messages: {
      en: "Error generating certificate or dashboard file",
      fr: "Erreur lors de la génération du certificat ou du tableau de bord",
    },
  },

  PROFILE_NOT_FOUND: {
    code: "PROFILE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Profile not found",
      fr: "Profil non trouvé",
    },
  },

  INVALID_ISO_CODE: {
    code: "INVALID_ISO_CODE",
    status: 400,
    messages: {
      en: "Invalid language ISO code",
      fr: "Code ISO de langue invalide",
    },
  },

  VARIABLES_FETCH_ERROR: {
    code: "VARIABLES_FETCH_ERROR",
    status: 500,
    messages: {
      en: "Error retrieving variables",
      fr: "Erreur lors de la récupération des variables",
    },
  },

  LIST_FETCH_ERROR: {
    code: "LIST_FETCH_ERROR",
    status: 500,
    messages: {
      en: "Error retrieving imprints list",
      fr: "Erreur lors de la récupération de la liste des empreintes",
    },
  },

  IMPRINT_NOT_FOUND: {
    code: "IMPRINT_NOT_FOUND",
    status: 404,
    messages: {
      en: "Imprint not found",
      fr: "Empreinte non trouvée",
    },
  },

  VARIABLE_TREE_BUILD_ERROR: {
    code: "VARIABLE_TREE_BUILD_ERROR",
    status: 500,
    messages: {
      en: "Error building variable tree",
      fr: "Erreur lors de la construction de l'arbre des variables",
    },
  },

  EXAM_INCOMPLETE: {
    code: "EXAM_INCOMPLETE",
    status: 400,
    messages: {
      en: "Cannot generate files for incomplete exam",
      fr: "Impossible de générer les fichiers pour un examen incomplet",
    },
  },

  NO_DATA_AVAILABLE: {
    code: "NO_DATA_AVAILABLE",
    status: 404,
    messages: {
      en: "No exam data available for statistics",
      fr: "Aucune donnée d'examen disponible pour les statistiques",
    },
  },

  NO_EXAMS_FOUND: {
    code: "NO_EXAMS_FOUND",
    status: 404,
    messages: {
      en: "No exams found for this person in this institution",
      fr: "Aucun examen trouvé pour cette personne dans cette institution",
    },
  },

  UNAUTHORIZED_ACCESS_EXAM: {
    code: "UNAUTHORIZED_ACCESS_EXAM",
    status: 403,
    messages: {
      en: "Unauthorized access to exam data",
      fr: "Accès non autorisé aux données de l'examen",
    },
  },

  UNAUTHORIZED_ACCESS_INSTITUTION: {
    code: "UNAUTHORIZED_ACCESS_INSTITUTION",
    status: 403,
    messages: {
      en: "Unauthorized access to institution data",
      fr: "Accès non autorisé aux données de l'institution",
    },
  },

  INVALID_PARAMETER_FORMAT: {
    code: "INVALID_PARAMETER_FORMAT",
    status: 400,
    messages: {
      en: "Invalid parameter format",
      fr: "Format de paramètre invalide",
    },
  },

  INVALID_ID_FORMAT: {
    code: "INVALID_ID_FORMAT",
    status: 400,
    messages: {
      en: "Invalid ID format",
      fr: "Format d'identifiant invalide",
    },
  },

  RATE_LIMIT_EXCEEDED: {
    code: "RATE_LIMIT_EXCEEDED",
    status: 429,
    messages: {
      en: "Too many requests, please try again later",
      fr: "Trop de requêtes, veuillez réessayer plus tard",
    },
  },

  QUOTA_EXCEEDED: {
    code: "QUOTA_EXCEEDED",
    status: 429,
    messages: {
      en: "Monthly quota exceeded",
      fr: "Quota mensuel dépassé",
    },
  },

  CORRUPTED_DATA: {
    code: "CORRUPTED_DATA",
    status: 500,
    messages: {
      en: "Data corruption detected",
      fr: "Corruption de données détectée",
    },
  },

  INCOMPLETE_CALCULATION_DATA: {
    code: "INCOMPLETE_CALCULATION_DATA",
    status: 400,
    messages: {
      en: "Insufficient data for calculation",
      fr: "Données insuffisantes pour le calcul",
    },
  },
  CII_CALCULATION_ERROR: {
    code: "CII_CALCULATION_ERROR",
    status: 500,
    messages: {
      en: "Error calculating Confidence Inclusive Index",
      fr: "Erreur lors du calcul de l'Indice de Confiance Inclusif",
    },
  },
  INSUFFICIENT_DATA: {
    code: "INSUFFICIENT_DATA",
    status: 400,
    messages: {
      en: "Insufficient data to calculate CII",
      fr: "Données insuffisantes pour calculer l'ICC",
    },
  },
  IMPRINT_VALUES_NOT_FOUND: {
    code: "IMPRINT_VALUES_NOT_FOUND",
    status: 404,
    messages: {
      en: "Imprint values not found for this exam",
      fr: "Valeurs d'empreinte non trouvées pour cet examen",
    },
  },

  CALCULATION_ERROR: {
    code: "CALCULATION_ERROR",
    status: 500,
    messages: {
      en: "Error calculating imprint values",
      fr: "Erreur lors du calcul des valeurs d'empreinte",
    },
  },

  USER_COMPANY_NOT_FOUND: {
    code: "USER_COMPANY_NOT_FOUND",
    status: 404,
    messages: {
      en: "No company associated with this user.",
      fr: "Aucune compagnie associée à cet utilisateur.",
    },
  },

  INSTITUTION_CREATION_FAILED: {
    code: "INSTITUTION_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create institution.",
      fr: "Échec de la création de l'institution.",
    },
  },
  INSTITUTION_UPDATE_FAILED: {
    code: "INSTITUTION_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update institution.",
      fr: "Échec de la mise à jour de l'institution.",
    },
  },

  INSTITUTION_FETCH_FAILED: {
    code: "INSTITUTION_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch institutions.",
      fr: "Échec de la récupération des institutions.",
    },
  },

  OPTION_CREATION_FAILED: {
    code: "OPTION_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create the option.",
      fr: "Échec de la création de l'option.",
    },
  },
  OPTION_LABEL_NOT_AVAILABLE: {
    code: "OPTION_LABEL_NOT_AVAILABLE",
    status: 400,
    messages: {
      en: "Label not available for the requested language.",
      fr: "Label non disponible pour la langue demandée.",
    },
  },
  OPTION_PROCESSING_FAILED: {
    code: "OPTION_PROCESSING_FAILED",
    status: 500,
    messages: {
      en: "An error occurred while processing options.",
      fr: "Une erreur s'est produite lors du traitement des options.",
    },
  },
  ANSWERS_INVALID_ARRAY: {
    code: "ANSWERS_INVALID_ARRAY",
    status: 400,
    messages: {
      en: "Invalid answers array: either empty or missing examId.",
      fr: "Tableau de réponses invalide : vide ou examId manquant.",
    },
  },

  QUESTION_NOT_FOUND: {
    code: "QUESTION_NOT_FOUND",
    status: 404,
    messages: {
      en: "Question not found.",
      fr: "Question introuvable.",
    },
  },
  EXAM_STATE_ERROR: {
    code: "EXAM_STATE_ERROR",
    status: 500,
    messages: {
      en: "Error while updating or creating exam state.",
      fr: "Erreur lors de la mise à jour ou la création de l'état de l'examen.",
    },
  },
  ANSWER_CREATION_FAILED: {
    code: "ANSWER_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Error creating answers.",
      fr: "Erreur lors de la création des réponses.",
    },
  },

  EXAM_CREATION_FAILED: {
    code: "EXAM_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create the exam.",
      fr: "Échec de la création de l'examen.",
    },
  },

  PROGRAM_NOT_FOUND: {
    code: "PROGRAM_NOT_FOUND",
    status: 404,
    messages: {
      en: "Program not found.",
      fr: "Programme introuvable.",
    },
  },

  INVALID_PROGRAM_DATES: {
    code: "INVALID_PROGRAM_DATES",
    status: 400,
    messages: {
      en: "End date cannot be earlier than start date.",
      fr: "La date de fin ne peut pas être antérieure à la date de début.",
    },
  },

  COMPANY_NOT_FOUND: {
    code: "COMPANY_NOT_FOUND",
    status: 404,
    messages: {
      en: "Company not found.",
      fr: "Entreprise introuvable.",
    },
  },

  COMPANY_ALREADY_EXISTS: {
    code: "COMPANY_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "A company with this name already exists.",
      fr: "Une entreprise avec ce nom existe déjà.",
    },
  },

  USAGER_NOT_FOUND: {
    code: "USAGER_NOT_FOUND",
    status: 404,
    messages: {
      en: "This usager doesn't exist.",
      fr: "Cet usager n'existe pas.",
    },
  },

  EXAM_PROFILE_NOT_FOUND: {
    code: "EXAM_PROFILE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Exam or person profile not found.",
      fr: "Examen ou profil de la personne introuvable.",
    },
  },

  USAGER_COMPANY_CREATION_FAILED: {
    code: "USAGER_COMPANY_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create or update UsagerCompany.",
      fr: "Échec de la création ou de la mise à jour de UsagerCompany.",
    },
  },
  USAGER_COMPANY_NOT_FOUND: {
    code: "USAGER_COMPANY_NOT_FOUND",
    status: 404,
    messages: {
      en: "UsagerCompany not found.",
      fr: "UsagerCompany introuvable.",
    },
  },
  USAGER_COMPANY_DELETE_FAILED: {
    code: "USAGER_COMPANY_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete UsagerCompany.",
      fr: "Échec de la suppression de UsagerCompany.",
    },
  },
  USAGER_COMPANY_FETCH_FAILED: {
    code: "USAGER_COMPANY_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch UsagerCompany data.",
      fr: "Échec de la récupération des données de UsagerCompany.",
    },
  },

  USAGER_CREATION_FAILED: {
    code: "USAGER_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create the usager.",
      fr: "Échec de la création de l'usager.",
    },
  },
  USAGER_INVALID_DATA: {
    code: "USAGER_INVALID_DATA",
    status: 400,
    messages: {
      en: "Invalid data provided for usager.",
      fr: "Données fournies invalides pour l'usager.",
    },
  },

  USAGER_FETCH_FAILED: {
    code: "USAGER_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch usager data.",
      fr: "Échec de la récupération des données de l'usager.",
    },
  },
  USAGER_UPDATE_FAILED: {
    code: "USAGER_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update the usager.",
      fr: "Échec de la mise à jour de l'usager.",
    },
  },
  USAGER_DELETE_FAILED: {
    code: "USAGER_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete the usager.",
      fr: "Échec de la suppression de l'usager.",
    },
  },

  EMAIL_CONFIRMATION_SENT: {
    code: "EMAIL_CONFIRMATION_SENT",
    status: 401,
    messages: {
      en: "A confirmation email has been sent to your email address. Please confirm your account.",
      fr: "Un email de confirmation a été envoyé à votre adresse email. Veuillez confirmer votre compte.",
    },
  },

  PROGRAM_CREATION_FAILED: {
    code: "PROGRAM_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create the program imprint.",
      fr: "Échec de la création de l'empreinte du programme.",
    },
  },
  PROGRAM_PARTICIPANTS_FETCH_FAILED: {
    code: "PROGRAM_PARTICIPANTS_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch participants for the program imprint.",
      fr: "Échec de la récupération des participants pour l'empreinte du programme.",
    },
  },
  PROGRAM_COMPANIES_FETCH_FAILED: {
    code: "PROGRAM_COMPANIES_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch companies for the program imprint.",
      fr: "Échec de la récupération des entreprises pour l'empreinte du programme.",
    },
  },
  IMPRINT_NO_PROGRAM_CREATION_FAILED: {
    code: "IMPRINT_NO_PROGRAM_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create imprint without a program.",
      fr: "Échec de la création de l'empreinte sans programme.",
    },
  },

  IMPRINT_NO_PROGRAM_INVALID_DATA: {
    code: "IMPRINT_NO_PROGRAM_INVALID_DATA",
    status: 400,
    messages: {
      en: "Invalid data provided for imprint without a program.",
      fr: "Données invalides fournies pour l'empreinte sans programme.",
    },
  },
  PROGRAM_UPDATE_FAILED: {
    code: "PROGRAM_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update the program.",
      fr: "Échec de la mise à jour du programme.",
    },
  },
  PROGRAM_DELETE_FAILED: {
    code: "PROGRAM_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete the program.",
      fr: "Échec de la suppression du programme.",
    },
  },

  PROGRAM_ALREADY_EXISTS: {
    code: "PROGRAM_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "Program already exists.",
      fr: "Le programme existe déjà.",
    },
  },

  NO_OPEN_PROGRAMS_FOUND: {
    code: "NO_OPEN_PROGRAMS_FOUND",
    status: 404,
    messages: {
      en: "No open programs found.",
      fr: "Aucun programme ouvert trouvé.",
    },
  },

  OPEN_PROGRAMS_FETCH_FAILED: {
    code: "OPEN_PROGRAMS_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch open programs.",
      fr: "Échec de la récupération des programmes ouverts.",
    },
  },

  ANSWER_ALREADY_EXISTS: {
    code: "ANSWER_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "An answer already exists for this question in this exam.",
      fr: "Une réponse existe déjà pour cette question dans cette évaluation.",
    },
  },

  VARIABLE_NOT_FOUND: {
    code: "VARIABLE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Variable associated with the question not found.",
      fr: "Variable associée à la question non trouvée.",
    },
  },

  EXAM_STATE_CREATION_FAILED: {
    code: "EXAM_STATE_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create or update exam state.",
      fr: "Échec de la création ou de la mise à jour de l'état de l'examen.",
    },
  },

  ANSWER_VALIDATION_FAILED: {
    code: "ANSWER_VALIDATION_FAILED",
    status: 400,
    messages: {
      en: "Answer validation failed: missing or invalid data.",
      fr: "Échec de la validation de la réponse : données manquantes ou invalides.",
    },
  },

  // Participant Errors
  PARTICIPANT_NOT_FOUND: {
    code: "PARTICIPANT-001",
    status: 404,
    messages: {
      en: "Participant not found.",
      fr: "Participant non trouvé.",
    },
  },

  PARTICIPANT_CREATION_FAILED: {
    code: "PARTICIPANT-002",
    status: 500,
    messages: {
      en: "Failed to create participant.",
      fr: "Échec de la création du participant.",
    },
  },

  PARTICIPANT_ALREADY_EXISTS: {
    code: "PARTICIPANT-003",
    status: 409,
    messages: {
      en: "A participant with this email already exists for this program.",
      fr: "Un participant avec cet email existe déjà pour ce programme.",
    },
  },

  INVALID_CSV_FORMAT: {
    code: "PARTICIPANT-004",
    status: 400,
    messages: {
      en: "The CSV file format is invalid or empty.",
      fr: "Le format du fichier CSV est invalide ou vide.",
    },
  },

  INVALID_PARTICIPANTS_ARRAY: {
    code: "PARTICIPANTS_001",
    status: 400,
    messages: {
      en: "Invalid participants array format",
      fr: "Format du tableau de participants invalide",
    },
  },
  PARTICIPANTS_BATCH_LIMIT_EXCEEDED: {
    code: "PARTICIPANTS_002",
    status: 413,
    messages: {
      en: "Participants batch size exceeded maximum limit",
      fr: "La taille du lot de participants dépasse la limite maximale",
    },
  },
  DUPLICATE_IN_BATCH: {
    code: "PARTICIPANTS_003",
    status: 400,
    messages: {
      en: "Duplicate emails found in batch",
      fr: "Emails en double trouvés dans le lot",
    },
  },
  PARTIAL_BATCH_CREATION: {
    code: "PARTICIPANTS_004",
    status: 207,
    messages: {
      en: "Partial batch creation completed with some errors",
      fr: "Création partielle du lot terminée avec certaines erreurs",
    },
  },
  INVALID_EMAIL_FORMAT: {
    code: "VALIDATION_001",
    status: 400,
    messages: {
      en: "Invalid email format",
      fr: "Format d'email invalide",
    },
  },
  INVALID_PHONE_FORMAT: {
    code: "VALIDATION_002",
    status: 400,
    messages: {
      en: "Phone number must be in international format (+XX)",
      fr: "Le numéro de téléphone doit être au format international (+XX)",
    },
  },
  MISSING_REQUIRED_FIELD: {
    code: "VALIDATION_005",
    status: 400,
    messages: {
      en: "Missing required field",
      fr: "Champ obligatoire manquant",
    },
  },
  PROGRAM_NOT_FOUND: {
    code: "PROGRAM_001",
    status: 404,
    messages: {
      en: "Program not found",
      fr: "Programme non trouvé",
    },
  },

  INSTITUTION_NOT_FOUND: {
    code: "INSTITUTION_404",
    status: 404,
    messages: {
      en: "Institution not found",
      fr: "Institution non trouvée",
    },
  },
  PROGRAM_SERVICE_UNAVAILABLE: {
    code: "PROGRAM_SERVICE_503",
    status: 503,
    messages: {
      en: "Program service temporarily unavailable",
      fr: "Service des programmes indisponible",
    },
  },
  PARTICIPANTS_FETCH_FAILED: {
    code: "PARTICIPANTS_FETCH_500",
    status: 500,
    messages: {
      en: "Failed to retrieve participants data",
      fr: "Échec de récupération des participants",
    },
  },

  // Exam errors for evaluations
  MAX_EVALUATIONS_REACHED: {
    code: "MAX_EVALUATIONS_REACHED",
    status: 403,
    messages: {
      fr: "L'utilisateur a atteint le nombre maximum d'évaluations pour ce programme",
      en: "The user has reached the maximum number of evaluations for this program",
    },
  },

  USER_NOT_AFFILIATED: {
    code: "USER_NOT_AFFILIATED",
    status: 403,
    messages: {
      fr: "L'utilisateur n'est pas affilié à ce programme",
      en: "The user is not affiliated with this program",
    },
  },

  // Certificate Template Errors
  TEMPLATE_NOT_FOUND: {
    code: "TEMPLATE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Certificate template not found",
      fr: "Modèle de certificat introuvable",
    },
  },

  TEMPLATE_CREATION_FAILED: {
    code: "TEMPLATE_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create certificate template",
      fr: "Échec de la création du modèle de certificat",
    },
  },

  TEMPLATE_UPDATE_FAILED: {
    code: "TEMPLATE_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update certificate template",
      fr: "Échec de la mise à jour du modèle de certificat",
    },
  },

  TEMPLATE_DELETE_FAILED: {
    code: "TEMPLATE_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete certificate template",
      fr: "Échec de la suppression du modèle de certificat",
    },
  },

  DEFAULT_TEMPLATE_DELETE_ERROR: {
    code: "DEFAULT_TEMPLATE_DELETE_ERROR",
    status: 400,
    messages: {
      en: "Cannot delete the default template",
      fr: "Impossible de supprimer le modèle par défaut",
    },
  },

  // Project Errors
  PROJECT_NOT_FOUND: {
    code: "PROJECT_NOT_FOUND",
    status: 404,
    messages: {
      en: "Project not found",
      fr: "Projet non trouvé",
    },
  },
  PROJECT_CREATION_FAILED: {
    code: "PROJECT_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create project",
      fr: "Échec de la création du projet",
    },
  },
  PROJECT_UPDATE_FAILED: {
    code: "PROJECT_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update project",
      fr: "Échec de la mise à jour du projet",
    },
  },
  PROJECT_DELETE_FAILED: {
    code: "PROJECT_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete project",
      fr: "Échec de la suppression du projet",
    },
  },
  PROJECT_UNAUTHORIZED_UPDATE: {
    code: "PROJECT_UNAUTHORIZED_UPDATE",
    status: 401,
    messages: {
      en: "You are not authorized to update this project",
      fr: "Vous n'êtes pas autorisé à mettre à jour ce projet",
    },
  },
  PROJECT_MISSING_REQUIRED_FIELDS: {
    code: "PROJECT_MISSING_REQUIRED_FIELDS",
    status: 400,
    messages: {
      en: "Request body is required",
      fr: "Le corps de la requête est requis",
    },
  },
  PROJECT_TEAM_NOT_FOUND: {
    code: "PROJECT_TEAM_NOT_FOUND",
    status: 404,
    messages: {
      en: "No team members found for this project",
      fr: "Aucun membre d'équipe trouvé pour ce projet",
    },
  },
  PROJECT_TEAM_FETCH_FAILED: {
    code: "PROJECT_TEAM_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch project team members",
      fr: "Échec de la récupération des membres de l'équipe du projet",
    },
  },
  INVALID_PROJECT_ID: {
    code: "INVALID_PROJECT_ID",
    status: 400,
    messages: {
      en: "Invalid project ID format",
      fr: "Format d'identifiant de projet invalide",
    },
  },

  // ProgramProject Errors
  PROGRAM_PROJECT_NOT_FOUND: {
    code: "PROGRAM_PROJECT_NOT_FOUND",
    status: 404,
    messages: {
      en: "Program-Project relationship not found",
      fr: "Relation Programme-Projet non trouvée",
    },
  },
  PROGRAM_PROJECT_CREATION_FAILED: {
    code: "PROGRAM_PROJECT_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create program-project relationship",
      fr: "Échec de la création de la relation programme-projet",
    },
  },
  PROGRAM_PROJECT_UPDATE_FAILED: {
    code: "PROGRAM_PROJECT_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update program-project relationship",
      fr: "Échec de la mise à jour de la relation programme-projet",
    },
  },
  PROGRAM_PROJECT_DELETE_FAILED: {
    code: "PROGRAM_PROJECT_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete program-project relationship",
      fr: "Échec de la suppression de la relation programme-projet",
    },
  },
  PROGRAM_PROJECT_PHASE_UPDATE_FAILED: {
    code: "PROGRAM_PROJECT_PHASE_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update phase status",
      fr: "Échec de la mise à jour du statut de la phase",
    },
  },
  PROGRAM_PROJECT_STEP_UPDATE_FAILED: {
    code: "PROGRAM_PROJECT_STEP_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update step status",
      fr: "Échec de la mise à jour du statut de l'étape",
    },
  },
  PROGRAM_PROJECT_INDEX_UPDATE_FAILED: {
    code: "PROGRAM_PROJECT_INDEX_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update index score",
      fr: "Échec de la mise à jour du score d'indice",
    },
  },

  // Phase Errors
  PHASE_NOT_FOUND: {
    code: "PHASE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Phase not found",
      fr: "Phase non trouvée",
    },
  },

  // Step Errors
  STEP_NOT_FOUND: {
    code: "STEP_NOT_FOUND",
    status: 404,
    messages: {
      en: "Step not found",
      fr: "Étape non trouvée",
    },
  },

  // Program Project ID validation errors
  INVALID_PROGRAM_ID: {
    code: "INVALID_PROGRAM_ID",
    status: 400,
    messages: {
      en: "Invalid program ID format",
      fr: "Format d'identifiant de programme invalide",
    },
  },

  INVALID_PROJECT_ID: {
    code: "INVALID_PROJECT_ID",
    status: 400,
    messages: {
      en: "Invalid project ID format",
      fr: "Format d'identifiant de projet invalide",
    },
  },

  INVALID_EXAM_ID: {
    code: "INVALID_EXAM_ID",
    status: 400,
    messages: {
      en: "Invalid exam ID format",
      fr: "Format d'identifiant d'examen invalide",
    },
  },

  INVALID_PHASE_ID: {
    code: "INVALID_PHASE_ID",
    status: 400,
    messages: {
      en: "Invalid phase ID format",
      fr: "Format d'identifiant de phase invalide",
    },
  },

  INVALID_STEP_ID: {
    code: "INVALID_STEP_ID",
    status: 400,
    messages: {
      en: "Invalid step ID format",
      fr: "Format d'identifiant d'étape invalide",
    },
  },

  INVALID_SCORE: {
    code: "INVALID_SCORE",
    status: 400,
    messages: {
      en: "Score must be a number between 0 and 100",
      fr: "Le score doit être un nombre entre 0 et 100",
    },
  },

  INVALID_INDEX_TYPE: {
    code: "INVALID_INDEX_TYPE",
    status: 400,
    messages: {
      en: "Index type must be 'initialIndex' or 'finalIndex'",
      fr: "Le type d'index doit être 'initialIndex' ou 'finalIndex'",
    },
  },

  PROGRAM_ELIGIBILITY_CRITERIA_CREATION_FAILED: {
    code: "PROGRAM_ELIGIBILITY_CRITERIA_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create eligibility criteria for the program.",
      fr: "Échec de la création des critères d'éligibilité pour le programme.",
    },
  },

  PROGRAM_ASSESSMENT_CRITERIA_CREATION_FAILED: {
    code: "PROGRAM_ASSESSMENT_CRITERIA_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create assessment criteria for the program.",
      fr: "Échec de la création des critères d'évaluation pour le programme.",
    },
  },

  PROGRAM_PHASES_SETUP_FAILED: {
    code: "PROGRAM_PHASES_SETUP_FAILED",
    status: 500,
    messages: {
      en: "Failed to set up phases for the program.",
      fr: "Échec de la configuration des phases pour le programme.",
    },
  },

  PROGRAM_COMPLETE_SETUP_FAILED: {
    code: "PROGRAM_COMPLETE_SETUP_FAILED",
    status: 500,
    messages: {
      en: "Failed to complete program setup.",
      fr: "Échec de la configuration complète du programme.",
    },
  },

  STANDARD_FIELD_NOT_FOUND: {
    code: "STANDARD_FIELD_NOT_FOUND",
    status: 404,
    messages: {
      en: "Standard field not found",
      fr: "Champ standard non trouvé",
    },
  },

  OPTION_NOT_FOUND: {
    code: "OPTION_NOT_FOUND",
    status: 404,
    messages: {
      en: "Option not found",
      fr: "Option non trouvée",
    },
  },

  PHASE_ID_REQUIRED: {
    code: "PHASE_ID_REQUIRED",
    status: 400,
    messages: {
      en: "Phase ID is required",
      fr: "L'ID de la phase est requis",
    },
  },

  STEP_ID_REQUIRED: {
    code: "STEP_ID_REQUIRED",
    status: 400,
    messages: {
      en: "Step ID is required",
      fr: "L'ID de l'étape est requis",
    },
  },

  STEP_PHASE_MISMATCH: {
    code: "STEP_PHASE_MISMATCH",
    status: 400,
    messages: {
      en: "Step does not belong to the specified phase",
      fr: "L'étape n'appartient pas à la phase spécifiée",
    },
  },

  PHASE_ALREADY_EXISTS: {
    code: "PHASE_ALREADY_EXISTS",
    status: 400,
    messages: {
      en: "Phase is already associated with this program",
      fr: "La phase est déjà associée à ce programme",
    },
  },

  // Application Errors
  APPLICATION_MISSING_PARAMETERS: {
    code: "APPLICATION_MISSING_PARAMETERS",
    status: 400,
    messages: {
      en: "Missing required parameters for application",
      fr: "Paramètres requis manquants pour la candidature",
    },
  },

  APPLICATION_PROGRAM_CLOSED: {
    code: "APPLICATION_PROGRAM_CLOSED",
    status: 400,
    messages: {
      en: "This program is not open for applications",
      fr: "Ce programme n'est pas ouvert aux candidatures",
    },
  },

  APPLICATION_UNAUTHORIZED_PROJECT: {
    code: "APPLICATION_UNAUTHORIZED_PROJECT",
    status: 403,
    messages: {
      en: "You are not authorized to use this project",
      fr: "Vous n'êtes pas autorisé à utiliser ce projet",
    },
  },

  APPLICATION_ALREADY_EXISTS: {
    code: "APPLICATION_ALREADY_EXISTS",
    status: 400,
    messages: {
      en: "You have already applied to this program",
      fr: "Vous avez déjà postulé à ce programme",
    },
  },

  APPLICATION_CRITERIA_NOT_MET: {
    code: "APPLICATION_CRITERIA_NOT_MET",
    status: 400,
    messages: {
      en: "Some eligibility criteria are not met",
      fr: "Certains critères d'éligibilité ne sont pas respectés",
    },
  },

  APPLICATION_CREATION_FAILED: {
    code: "APPLICATION_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create application",
      fr: "Échec de la création de la candidature",
    },
  },

  ELIGIBILITY_CRITERIA_NOT_FOUND: {
    code: "ELIGIBILITY_CRITERIA_NOT_FOUND",
    status: 404,
    messages: {
      en: "No eligibility criteria defined for this program",
      fr: "Aucun critère d'éligibilité défini pour ce programme",
    },
  },

  PROGRAM_PHASES_NOT_FOUND: {
    code: "PROGRAM_PHASES_NOT_FOUND",
    status: 404,
    messages: {
      en: "No phases defined for this program",
      fr: "Aucune phase n'est définie pour ce programme",
    },
  },

  // Candidater Controller Errors (Application Processing)
  CANDIDATER_MISSING_PARAMETERS: {
    code: "CANDIDATER_MISSING_PARAMETERS",
    status: 400,
    messages: {
      en: "Program ID, user ID, and project ID are required",
      fr: "L'ID du programme, l'ID de l'utilisateur et l'ID du projet sont requis",
    },
  },

  CANDIDATER_PROGRAM_CLOSED: {
    code: "CANDIDATER_PROGRAM_CLOSED",
    status: 400,
    messages: {
      en: "This program is not open for applications",
      fr: "Ce programme n'est pas ouvert aux candidatures",
    },
  },

  CANDIDATER_UNAUTHORIZED_PROJECT: {
    code: "CANDIDATER_UNAUTHORIZED_PROJECT",
    status: 403,
    messages: {
      en: "You are not authorized to use this project",
      fr: "Vous n'êtes pas autorisé à utiliser ce projet",
    },
  },

  CANDIDATER_CRITERIA_NOT_MET: {
    code: "CANDIDATER_CRITERIA_NOT_MET",
    status: 400,
    messages: {
      en: "Some eligibility criteria are not met",
      fr: "Certains critères d'éligibilité ne sont pas respectés",
    },
  },

  CANDIDATER_ALREADY_APPLIED: {
    code: "CANDIDATER_ALREADY_APPLIED",
    status: 400,
    messages: {
      en: "You have already applied to this program",
      fr: "Vous avez déjà postulé à ce programme",
    },
  },

  CANDIDATER_CREATION_FAILED: {
    code: "CANDIDATER_CREATION_FAILED",
    status: 500,
    messages: {
      en: "An error occurred while processing the application",
      fr: "Une erreur s'est produite lors du traitement de la candidature",
    },
  },

  CANDIDATER_SUCCESS: {
    code: "CANDIDATER_SUCCESS",
    status: 201,
    messages: {
      en: "Application submitted successfully",
      fr: "Candidature soumise avec succès",
    },
  },

  STANDARD_FIELD_MISSING_NAME: {
    code: "STANDARD_FIELD_MISSING_NAME",
    status: 400,
    messages: {
      en: "Standard field name is required",
      fr: "Le nom du champ standard est requis",
    },
  },
  STANDARD_FIELD_MISSING_DESCRIPTION: {
    code: "STANDARD_FIELD_MISSING_DESCRIPTION",
    status: 400,
    messages: {
      en: "Standard field description is required and cannot be empty",
      fr: "La description du champ standard est requise et ne peut pas être vide",
    },
  },
  STANDARD_FIELD_MISSING_TYPE: {
    code: "STANDARD_FIELD_MISSING_TYPE",
    status: 400,
    messages: {
      en: "Standard field type is required",
      fr: "Le type du champ standard est requis",
    },
  },
  STANDARD_FIELD_INVALID_TYPE: {
    code: "STANDARD_FIELD_INVALID_TYPE",
    status: 400,
    messages: {
      en: "Invalid field type. Must be one of: TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL",
      fr: "Type de champ invalide. Doit être l'un des suivants : TEXT, NUMBER, DATE, BOOLEAN, SELECT, MULTI_SELECT, RANGE, EMAIL, PHONE, URL",
    },
  },
  STANDARD_FIELD_ALREADY_EXISTS: {
    code: "STANDARD_FIELD_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "A standard field with this name already exists",
      fr: "Un champ standard avec ce nom existe déjà",
    },
  },

  // Activity Sector Errors
  ACTIVITY_SECTOR_NOT_FOUND: {
    code: "ACTIVITY_SECTOR_NOT_FOUND",
    status: 404,
    messages: {
      fr: "Le secteur d'activité demandé n'existe pas.",
      en: "The requested activity sector does not exist.",
    },
  },

  ACTIVITY_SECTOR_FETCH_FAILED: {
    code: "ACTIVITY_SECTOR_FETCH_FAILED",
    status: 500,
    messages: {
      fr: "Une erreur est survenue lors de la récupération des secteurs d'activité.",
      en: "An error occurred while retrieving activity sectors.",
    },
  },

  ACTIVITY_SECTOR_SEARCH_FAILED: {
    code: "ACTIVITY_SECTOR_SEARCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to search activity sectors.",
      fr: "Échec de la recherche des secteurs d'activité.",
    },
  },

  // Project Detail Errors
  PROJECT_DETAIL_FETCH_FAILED: {
    code: "PROJECT_DETAIL_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch project details.",
      fr: "Échec de la récupération des détails du projet.",
    },
  },

  PROJECT_ASSOCIATED_PROGRAMS_FETCH_FAILED: {
    code: "PROJECT_ASSOCIATED_PROGRAMS_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch programs associated with project.",
      fr: "Échec de la récupération des programmes associés au projet.",
    },
  },

  PROJECT_EXAMS_FETCH_FAILED: {
    code: "PROJECT_EXAMS_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch exams for project.",
      fr: "Échec de la récupération des examens pour le projet.",
    },
  },

  INVALID_PROJECT_ID_FORMAT: {
    code: "INVALID_PROJECT_ID_FORMAT",
    status: 400,
    messages: {
      en: "Invalid project ID format.",
    },
  },

  // Candidatures (Applications) fetch errors
  CANDIDATURES_FETCH_FAILED: {
    code: "CANDIDATURES_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch user applications",
      fr: "Échec de la récupération des candidatures de l'utilisateur",
    },
  },

  CANDIDATURES_NOT_FOUND: {
    code: "CANDIDATURES_NOT_FOUND",
    status: 404,
    messages: {
      en: "No applications found for this user",
      fr: "Aucune candidature trouvée pour cet utilisateur",
    },
  },

  CANDIDATURE_DETAIL_NOT_FOUND: {
    code: "CANDIDATURE_DETAIL_NOT_FOUND",
    status: 404,
    messages: {
      en: "Application detail not found",
      fr: "Détail de la candidature non trouvé",
    },
  },

  CANDIDATURES_SCHEMA_ERROR: {
    code: "CANDIDATURES_SCHEMA_ERROR",
    status: 500,
    messages: {
      en: "Error with database schema when fetching applications",
      fr: "Erreur avec le schéma de base de données lors de la récupération des candidatures",
    },
  },

  CANDIDATURES_PROJECT_NOT_FOUND: {
    code: "CANDIDATURES_PROJECT_NOT_FOUND",
    status: 404,
    messages: {
      en: "Project not found for this application",
      fr: "Projet non trouvé pour cette candidature",
    },
  },

  NEED_RANGE_NOT_FOUND: {
    code: "NEED_RANGE_NOT_FOUND",
    status: 404,
    messages: {
      en: "Need range not found",
      fr: "Plage de besoins non trouvée",
    },
  },

  NEED_RANGE_CREATION_FAILED: {
    code: "NEED_RANGE_CREATION_FAILED",
    status: 400,
    messages: {
      en: "Failed to create need range",
      fr: "Échec de la création de la plage de besoins",
    },
  },

  NEED_RANGE_UPDATE_FAILED: {
    code: "NEED_RANGE_UPDATE_FAILED",
    status: 400,
    messages: {
      en: "Failed to update need range",
      fr: "Échec de la mise à jour de la plage de besoins",
    },
  },

  // Backoffice related errors
  ADMIN_NOT_FOUND: {
    code: "ADMIN_NOT_FOUND",
    status: 404,
    messages: {
      en: "Administrator not found",
      fr: "Administrateur non trouvé",
    },
  },
  ADMIN_CREATION_FAILED: {
    code: "ADMIN_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create administrator",
      fr: "Échec de la création de l'administrateur",
    },
  },
  ADMIN_DELETION_FAILED: {
    code: "ADMIN_DELETION_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete administrator",
      fr: "Échec de la suppression de l'administrateur",
    },
  },
  INVALID_ADMIN_DATA: {
    code: "INVALID_ADMIN_DATA",
    status: 400,
    messages: {
      en: "Invalid administrator data provided",
      fr: "Données d'administrateur invalides",
    },
  },
  NOT_AN_ADMIN: {
    code: "NOT_AN_ADMIN",
    status: 400,
    messages: {
      en: "The specified user is not an administrator",
      fr: "L'utilisateur spécifié n'est pas un administrateur",
    },
  },
  MISSING_ADMIN_ID: {
    code: "MISSING_ADMIN_ID",
    status: 400,
    messages: {
      en: "Administrator ID is required",
      fr: "L'ID de l'administrateur est requis",
    },
  },
  ADMIN_SIGNIN_FAILED: {
    code: "ADMIN_SIGNIN_FAILED",
    status: 401,
    messages: {
      en: "Invalid administrator credentials",
      fr: "Identifiants administrateur invalides",
    },
  },
  ADMIN_ACCOUNT_INACTIVE: {
    code: "ADMIN_ACCOUNT_INACTIVE",
    status: 403,
    messages: {
      en: "Administrator account is inactive",
      fr: "Le compte administrateur est inactif",
    },
  },
  ADMIN_ACCESS_DENIED: {
    code: "ADMIN_ACCESS_DENIED",
    status: 403,
    messages: {
      en: "Access denied. Administrator privileges required",
      fr: "Accès refusé. Privilèges d'administrateur requis",
    },
  },

  // Imprint Errors
  IMPRINT_VALIDATION_ERROR: {
    code: "IMPRINT_VALIDATION_ERROR",
    status: 400,
    messages: {
      en: "Invalid imprint data",
      fr: "Données d'empreinte invalides",
    },
  },
  IMPRINT_NAME_EXISTS: {
    code: "IMPRINT_NAME_EXISTS",
    status: 409,
    messages: {
      en: "An imprint with this name already exists",
      fr: "Une empreinte avec ce nom existe déjà",
    },
  },
  IMPRINT_INVALID_ID: {
    code: "IMPRINT_INVALID_ID",
    status: 400,
    messages: {
      en: "Invalid imprint ID format",
      fr: "Format d'ID d'empreinte invalide",
    },
  },
  IMPRINT_CREATION_FAILED: {
    code: "IMPRINT_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create imprint",
      fr: "Échec de la création de l'empreinte",
    },
  },
  IMPRINT_UPDATE_FAILED: {
    code: "IMPRINT_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update imprint",
      fr: "Échec de la mise à jour de l'empreinte",
    },
  },
  IMPRINT_DELETE_FAILED: {
    code: "IMPRINT_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete imprint",
      fr: "Échec de la suppression de l'empreinte",
    },
  },
  IMPRINT_IN_USE: {
    code: "IMPRINT_IN_USE",
    status: 409,
    messages: {
      en: "Cannot delete imprint as it is being used",
      fr: "Impossible de supprimer l'empreinte car elle est utilisée",
    },
  },

  // Jury Errors
  JURY_NOT_FOUND: {
    code: "JURY_NOT_FOUND",
    status: 404,
    messages: {
      en: "Jury member not found",
      fr: "Membre du jury non trouvé",
    },
  },

  JURY_CREATION_FAILED: {
    code: "JURY_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create jury member",
      fr: "Échec de la création du membre du jury",
    },
  },

  JURY_UPDATE_FAILED: {
    code: "JURY_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update jury member",
      fr: "Échec de la mise à jour du membre du jury",
    },
  },

  JURY_DELETE_FAILED: {
    code: "JURY_DELETE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete jury member",
      fr: "Échec de la suppression du membre du jury",
    },
  },

  JURY_ALREADY_EXISTS: {
    code: "JURY_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "This user is already a jury member for this program",
      fr: "Cet utilisateur est déjà membre du jury pour ce programme",
    },
  },

  JURY_INVITATION_NOT_FOUND: {
    code: "JURY_INVITATION_NOT_FOUND",
    status: 404,
    messages: {
      en: "Invalid invitation token",
      fr: "Token d'invitation invalide",
    },
  },

  JURY_INVITATION_ALREADY_ACCEPTED: {
    code: "JURY_INVITATION_ALREADY_ACCEPTED",
    status: 409,
    messages: {
      en: "Invitation already accepted",
      fr: "Invitation déjà acceptée",
    },
  },

  JURY_INVITATION_EXPIRED: {
    code: "JURY_INVITATION_EXPIRED",
    status: 410,
    messages: {
      en: "Invitation has expired",
      fr: "L'invitation a expiré",
    },
  },

  JURY_INVITATION_SEND_FAILED: {
    code: "JURY_INVITATION_SEND_FAILED",
    status: 500,
    messages: {
      en: "Failed to send jury invitation",
      fr: "Échec de l'envoi de l'invitation au jury",
    },
  },

  JURY_INVALID_DATA: {
    code: "JURY_INVALID_DATA",
    status: 400,
    messages: {
      en: "Invalid jury member data provided",
      fr: "Données de membre du jury invalides",
    },
  },

  JURY_UNAUTHORIZED_ACCESS: {
    code: "JURY_UNAUTHORIZED_ACCESS",
    status: 403,
    messages: {
      en: "Unauthorized access to jury functionality",
      fr: "Accès non autorisé aux fonctionnalités du jury",
    },
  },

  JURY_PROGRAM_NOT_FOUND: {
    code: "JURY_PROGRAM_NOT_FOUND",
    status: 404,
    messages: {
      en: "Program not found for jury assignment",
      fr: "Programme non trouvé pour l'affectation du jury",
    },
  },

  JURY_REQUIRED_FIELDS_MISSING: {
    code: "JURY_REQUIRED_FIELDS_MISSING",
    status: 400,
    messages: {
      en: "Required fields are missing for jury member creation",
      fr: "Des champs obligatoires sont manquants pour la création du membre du jury",
    },
  },

  JURY_PRESIDENT_ALREADY_EXISTS: {
    code: "JURY_PRESIDENT_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "This program already has a PRESIDENT. Only one PRESIDENT is allowed per program.",
      fr: "Ce programme a déjà un PRESIDENT. Un seul PRESIDENT est autorisé par programme.",
    },
  },

  JURY_REPORTER_ALREADY_EXISTS: {
    code: "JURY_REPORTER_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "This program already has a REPORTER. Only one REPORTER is allowed per program.",
      fr: "Ce programme a déjà un RAPPORTEUR. Un seul RAPPORTEUR est autorisé par programme.",
    },
  },

  JURY_PHONE_ALREADY_USED: {
    code: "JURY_PHONE_ALREADY_USED",
    status: 409,
    messages: {
      en: "This phone number is already in use by another user",
      fr: "Ce numéro de téléphone est déjà utilisé par un autre utilisateur",
    },
  },

  JURY_USER_PHONE_CONFLICT: {
    code: "JURY_USER_PHONE_CONFLICT",
    status: 409,
    messages: {
      en: "User already exists with a different phone number",
      fr: "L'utilisateur existe déjà avec un numéro de téléphone différent",
    },
  },

  // User/Employee Management Errors
  USER_NOT_EMPLOYEE: {
    code: "USER_NOT_EMPLOYEE",
    status: 400,
    messages: {
      en: "User is not an employee",
      fr: "L'utilisateur n'est pas un employé",
    },
  },

  ACCESS_DENIED_ADMIN_REQUIRED: {
    code: "ACCESS_DENIED_ADMIN_REQUIRED",
    status: 403,
    messages: {
      en: "Access denied: Admin privileges required",
      fr: "Accès refusé : Privilèges d'administrateur requis",
    },
  },

  INSTITUTION_NOT_FOUND_FOR_EMPLOYEE: {
    code: "INSTITUTION_NOT_FOUND_FOR_EMPLOYEE",
    status: 404,
    messages: {
      en: "Institution not found for employee",
      fr: "Institution non trouvée pour l'employé",
    },
  },

  // Program Deletion Errors
  PROGRAM_HAS_PARTICIPANTS: {
    code: "PROGRAM_HAS_PARTICIPANTS",
    status: 409,
    messages: {
      en: "Cannot delete program with existing participants or projects",
      fr: "Impossible de supprimer un programme avec des participants ou projets existants",
    },
  },

  PROGRAM_DELETION_CASCADE_FAILED: {
    code: "PROGRAM_DELETION_CASCADE_FAILED",
    status: 500,
    messages: {
      en: "Failed to delete associated program data",
      fr: "Échec de la suppression des données associées au programme",
    },
  },

  INVALID_PROGRAM_ID_FORMAT: {
    code: "INVALID_PROGRAM_ID_FORMAT",
    status: 400,
    messages: {
      en: "Invalid program ID format",
      fr: "Format d'identifiant de programme invalide",
    },
  },

  // Program Modification Errors
  PROGRAM_UPDATE_VALIDATION_FAILED: {
    code: "PROGRAM_UPDATE_VALIDATION_FAILED",
    status: 400,
    messages: {
      en: "Program update validation failed",
      fr: "Échec de la validation de modification du programme",
    },
  },

  PROGRAM_UPDATE_UNAUTHORIZED: {
    code: "PROGRAM_UPDATE_UNAUTHORIZED",
    status: 403,
    messages: {
      en: "Unauthorized to update this program",
      fr: "Non autorisé à modifier ce programme",
    },
  },

  PROGRAM_UPDATE_CONFLICT: {
    code: "PROGRAM_UPDATE_CONFLICT",
    status: 409,
    messages: {
      en: "Program cannot be updated due to current status",
      fr: "Le programme ne peut pas être modifié en raison de son statut actuel",
    },
  },

  PROGRAM_SETUP_INVALID_DATES: {
    code: "PROGRAM_SETUP_INVALID_DATES",
    status: 400,
    messages: {
      en: "Invalid date configuration in program phases or steps",
      fr: "Configuration de dates invalide dans les phases ou étapes du programme",
    },
  },

  PROGRAM_SETUP_MISSING_DATA: {
    code: "PROGRAM_SETUP_MISSING_DATA",
    status: 400,
    messages: {
      en: "Required program setup data is missing",
      fr: "Données de configuration de programme requises manquantes",
    },
  },

  PROGRAM_SETUP_MODIFICATION_FAILED: {
    code: "PROGRAM_SETUP_MODIFICATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to modify complete program setup",
      fr: "Échec de la modification de la configuration complète du programme",
    },
  },

  // Contact Form Errors
  CONTACT_FORM_CREATION_FAILED: {
    code: "CONTACT_FORM_CREATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to create contact form submission",
      fr: "Échec de la création de la soumission du formulaire de contact",
    },
  },
  CONTACT_FORM_NOT_FOUND: {
    code: "CONTACT_FORM_NOT_FOUND",
    status: 404,
    messages: {
      en: "Contact form submission not found",
      fr: "Soumission du formulaire de contact introuvable",
    },
  },
  CONTACT_FORM_INVALID_DATA: {
    code: "CONTACT_FORM_INVALID_DATA",
    status: 400,
    messages: {
      en: "Invalid contact form data provided",
      fr: "Données du formulaire de contact invalides",
    },
  },
  CONTACT_FORM_FETCH_FAILED: {
    code: "CONTACT_FORM_FETCH_FAILED",
    status: 500,
    messages: {
      en: "Failed to fetch contact form submissions",
      fr: "Échec de la récupération des soumissions du formulaire de contact",
    },
  },
  CONTACT_FORM_UPDATE_FAILED: {
    code: "CONTACT_FORM_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Failed to update contact form submission",
      fr: "Échec de la mise à jour de la soumission du formulaire de contact",
    },
  },

  // User Organization Update Errors
  USER_ORGANIZATION_NOT_FOUND: {
    code: "USER_ORGANIZATION_NOT_FOUND",
    status: 404,
    messages: {
      en: "User-organization relationship not found. The user must first be associated with an organization.",
      fr: "Relation utilisateur-organisation introuvable. L'utilisateur doit d'abord être associé à une organisation.",
    },
  },

  USER_ORGANIZATION_UNSUPPORTED_TYPE: {
    code: "USER_ORGANIZATION_UNSUPPORTED_TYPE",
    status: 400,
    messages: {
      en: "Unsupported user type. Only 'company' or 'institution' users are allowed for this route.",
      fr: "Type d'utilisateur non pris en charge. Seuls les utilisateurs de type 'company' ou 'institution' sont autorisés pour cette route.",
    },
  },

  USER_ORGANIZATION_USER_UPDATE_FAILED: {
    code: "USER_ORGANIZATION_USER_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Error updating user.",
      fr: "Erreur lors de la mise à jour de l'utilisateur.",
    },
  },

  USER_ORGANIZATION_ORG_UPDATE_FAILED: {
    code: "USER_ORGANIZATION_ORG_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Error updating organization.",
      fr: "Erreur lors de la mise à jour de l'organisation.",
    },
  },

  USER_ORGANIZATION_RELATION_UPDATE_FAILED: {
    code: "USER_ORGANIZATION_RELATION_UPDATE_FAILED",
    status: 500,
    messages: {
      en: "Error updating user-organization relationship.",
      fr: "Erreur lors de la mise à jour de la relation utilisateur-organisation.",
    },
  },

  USER_ORGANIZATION_INVALID_PROFIL: {
    code: "USER_ORGANIZATION_INVALID_PROFIL",
    status: 400,
    messages: {
      en: "The provided profil_id is invalid.",
      fr: "Le profil_id fourni est invalide.",
    },
  },

  USER_ORGANIZATION_INVALID_SUBCATEGORY: {
    code: "USER_ORGANIZATION_INVALID_SUBCATEGORY",
    status: 400,
    messages: {
      en: "The provided subCategoryId is invalid.",
      fr: "Le subCategoryId fourni est invalide.",
    },
  },

  USER_ORGANIZATION_ORG_NOT_FOUND: {
    code: "USER_ORGANIZATION_ORG_NOT_FOUND",
    status: 404,
    messages: {
      en: "Organization not found.",
      fr: "Organisation introuvable.",
    },
  },

  // ===== Individual/Group Evaluation Errors =====
  INDIVIDUAL_EXAM_ALREADY_EXISTS: {
    code: "INDIVIDUAL_EXAM_ALREADY_EXISTS",
    status: 409,
    messages: {
      en: "This member already has an individual evaluation for this group exam.",
      fr: "Ce membre a déjà une évaluation individuelle pour cet examen de groupe.",
    },
  },

  MEMBER_NOT_IN_PROJECT: {
    code: "MEMBER_NOT_IN_PROJECT",
    status: 403,
    messages: {
      en: "The member does not belong to this project.",
      fr: "Le membre n'appartient pas à ce projet.",
    },
  },

  PARENT_EXAM_NOT_FOUND: {
    code: "PARENT_EXAM_NOT_FOUND",
    status: 404,
    messages: {
      en: "Parent group exam not found.",
      fr: "Examen de groupe parent introuvable.",
    },
  },

  CORPORATE_PROJECT_NOT_FOUND: {
    code: "CORPORATE_PROJECT_NOT_FOUND",
    status: 404,
    messages: {
      en: "CorporateProject not found.",
      fr: "CorporateProject introuvable.",
    },
  },

  GROUP_EXAM_RECALCULATION_FAILED: {
    code: "GROUP_EXAM_RECALCULATION_FAILED",
    status: 500,
    messages: {
      en: "Failed to recalculate group exam score.",
      fr: "Échec du recalcul du score de l'examen de groupe.",
    },
  },

  INVALID_PARENT_EXAM_ID: {
    code: "INVALID_PARENT_EXAM_ID",
    status: 400,
    messages: {
      en: "Invalid parent exam ID format.",
      fr: "Format d'ID d'examen parent invalide.",
    },
  },
};

module.exports = { ERROR_CATALOG };
