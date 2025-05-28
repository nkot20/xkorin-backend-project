// @ts-nocheck
const CustomError = require("../CustomError");

class ResourceNotFoundError extends CustomError {
  constructor() {
    super("RESOURCE_NOT_FOUND", 404, {
      en: "Resource not found",
      fr: "Ressource non trouvée"
    });
  }
}

module.exports = ResourceNotFoundError; 