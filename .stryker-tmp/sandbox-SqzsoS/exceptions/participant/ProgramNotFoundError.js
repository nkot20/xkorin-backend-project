// @ts-nocheck
const CustomError = require("../CustomError");
const errorCatalog = require("../../utils/errorCatalog");

class ProgramNotFoundError extends CustomError {
    constructor(programId, lang = "en") {
      const { code, status, messages } = errorCatalog.PROGRAM_NOT_FOUND;
      super(code, status, `${messages[lang]}: ${programId}`);
      this.programId = programId;
    }
}

module.exports = ProgramNotFoundError;