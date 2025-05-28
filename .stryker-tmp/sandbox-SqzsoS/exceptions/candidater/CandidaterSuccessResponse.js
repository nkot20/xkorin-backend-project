// @ts-nocheck
const { ERROR_CATALOG } = require("../../utils/errorCatalog");

class CandidaterSuccessResponse {
  constructor(data = {}) {
    const { code, status, messages } = ERROR_CATALOG.CANDIDATER_SUCCESS;
    this.success = true;
    this.code = code;
    this.status = status;
    this.messages = messages;
    this.data = data;
  }

  getMessage(lang = "en") {
    return this.messages[lang] || this.messages["en"];
  }
}

module.exports = CandidaterSuccessResponse;
