const DEFAULT_MESSAGES = {
  en: "An error occurred",
  fr: "Une erreur est survenue",
};

const normalizeMessages = (messages) => {
  if (!messages) {
    return { ...DEFAULT_MESSAGES };
  }

  if (typeof messages === "string") {
    return {
      en: messages,
      fr: messages,
    };
  }

  return {
    en: messages.en || messages.fr || DEFAULT_MESSAGES.en,
    fr: messages.fr || messages.en || DEFAULT_MESSAGES.fr,
  };
};

class CustomError extends Error {
  constructor(arg1, arg2, arg3) {
    let code = "CUSTOM_ERROR";
    let status = 500;
    let messages = { ...DEFAULT_MESSAGES };

    // Support signature: new CustomError(errorDetailsObject)
    if (typeof arg1 === "object" && arg1 !== null && arg2 === undefined) {
      code = arg1.code || code;
      status = arg1.status || status;
      messages = normalizeMessages(arg1.messages);
    }
    // Signature: new CustomError(code, status, messagesObject)
    else if (
      typeof arg1 === "string" &&
      typeof arg2 === "number" &&
      typeof arg3 === "object" &&
      arg3 !== null
    ) {
      code = arg1;
      status = arg2;
      messages = normalizeMessages(arg3);
    }
    // Signature: new CustomError(code, messageString, status)
    else if (
      typeof arg1 === "string" &&
      typeof arg2 === "string" &&
      typeof arg3 === "number"
    ) {
      code = arg1;
      status = arg3;
      messages = normalizeMessages(arg2);
    }
    // Signature: new CustomError(messageString, status, codeString)
    else if (
      typeof arg1 === "string" &&
      typeof arg2 === "number" &&
      typeof arg3 === "string"
    ) {
      code = arg3;
      status = arg2;
      messages = normalizeMessages(arg1);
    }
    // Signature: new CustomError(messageOrCodeString, statusNumber)
    else if (
      typeof arg1 === "string" &&
      typeof arg2 === "number" &&
      arg3 === undefined
    ) {
      code = arg1;
      status = arg2;
      messages = normalizeMessages(arg1);
    }
    // Fallback: only message provided
    else if (typeof arg1 === "string" && arg2 === undefined) {
      code = arg1;
      messages = normalizeMessages(arg1);
    }

    const finalMessage =
      (messages && (messages.en || messages.fr)) || DEFAULT_MESSAGES.en;

    super(finalMessage);

    this.code = code;
    this.status = status;
    this.messages = messages;

    Object.setPrototypeOf(this, new.target.prototype);
  }

  getMessage(lang = "en") {
    return this.messages[lang] || this.messages.en || DEFAULT_MESSAGES.en;
  }
}

module.exports = CustomError;
