class CustomError extends Error {
    constructor(code, status, messages) {
        super(messages['en']); // Message par défaut en anglais
        this.code = code;
        this.status = status;
        this.messages = messages;

        // Important pour conserver la chaîne prototype lors de l'extension de Error
        Object.setPrototypeOf(this, new.target.prototype);
    }

    // Méthode pour obtenir un message dans une langue spécifique
    getMessage(lang = 'en') {
        return this.messages[lang] || this.message; // Fallback au message anglais
    }
}

module.exports = CustomError;
