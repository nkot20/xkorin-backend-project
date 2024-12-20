
const supportedLanguages = ['en', 'fr'];

const languageMiddleware = (req, res, next) => {
    const langHeader = req.headers['accept-language'];
    let selectedLang = 'en'; // Par défaut en anglais

    if (langHeader) {
        // Extraire la première langue préférée
        const lang = langHeader.split(',')[0].trim().toLowerCase();
        if (supportedLanguages.includes(lang)) {
            selectedLang = lang;
        }
    }

    // Stocker la langue sélectionnée dans l'objet req
    req.lang = selectedLang;

    next();
};

module.exports = languageMiddleware;
