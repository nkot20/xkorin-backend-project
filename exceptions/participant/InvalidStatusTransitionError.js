const CustomError = require("../CustomError");

/**
 * Exception levée lorsqu'une transition de statut invalide est tentée
 */
class InvalidStatusTransitionError extends CustomError {
  /**
   * Constructeur
   * @param {string} currentStatus - Statut actuel
   * @param {string} newStatus - Nouveau statut
   */
  constructor(currentStatus, newStatus) {
    const code = "INVALID_STATUS_TRANSITION";
    const status = 400;
    const messages = {
      en: `Invalid status transition from '${currentStatus}' to '${newStatus}'`,
      fr: `Transition de statut invalide de '${currentStatus}' à '${newStatus}'`,
    };

    super(code, status, messages);

    this.currentStatus = currentStatus;
    this.newStatus = newStatus;
  }
}

module.exports = InvalidStatusTransitionError;
