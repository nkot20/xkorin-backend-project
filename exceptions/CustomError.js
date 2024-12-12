class CustomError extends Error {
    constructor(code, status, messages) {
        super(messages['en']); // Default message in English
        this.code = code;
        this.status = status;
        this.messages = messages;

        // Important to preserve the prototype chain when extending Error
        Object.setPrototypeOf(this, new.target.prototype);
    }

    // Method to get a message in a specific language
    getMessage(lang = 'en') {
        return this.messages[lang] || this.message; // Fallback to English message
    }
}

module.exports = CustomError;
