// @ts-nocheck

const supportedLanguages = ['en', 'fr'];

const languageMiddleware = (req, res, next) => {
    const langHeader = req.headers['accept-language'];
    let selectedLang = 'en'; // default english

    if (langHeader) {
        // Extract the first preferred language
        const lang = langHeader.split(',')[0].trim().toLowerCase();
        if (supportedLanguages.includes(lang)) {
            selectedLang = lang;
        }
    }
    req.lang = selectedLang;
    next();
};

module.exports = languageMiddleware;
