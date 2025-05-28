// @ts-nocheck
class CustomError extends Error {

    constructor(code, status, messages) {
        super(messages['en']); 
        this.code = code;
        this.status = status;
        this.messages = messages;

        Object.setPrototypeOf(this, new.target.prototype);
    }

    getMessage(lang = 'en') {
        return this.messages[lang] || this.messages['en']; 
    }
}

module.exports = CustomError;
