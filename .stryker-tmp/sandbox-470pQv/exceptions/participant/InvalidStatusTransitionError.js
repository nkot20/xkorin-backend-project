// @ts-nocheck
const { ERROR_CATALOG } = require("../../utils/errorCatalog");
const CustomError = require("../CustomError");

class InvalidStatusTransitionError extends CustomError {
  /**
   * Constructor
   * @param {string} currentStatus - Current status
   * @param {string} newStatus - New status
   */
  constructor(currentStatus, newStatus) {
    const { code, status, messages } = ERROR_CATALOG.INVALID_STATUS_TRANSITION;

    // Replace placeholders in messages
    const formattedMessages = {
      en: messages.en
        .replace("{currentStatus}", currentStatus)
        .replace("{newStatus}", newStatus),
      fr: messages.fr
        .replace("{currentStatus}", currentStatus)
        .replace("{newStatus}", newStatus),
    };

    super(code, status, formattedMessages);

    this.currentStatus = currentStatus;
    this.newStatus = newStatus;
  }
}

module.exports = InvalidStatusTransitionError;
