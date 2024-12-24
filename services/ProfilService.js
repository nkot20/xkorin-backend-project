// services/ProfilService.js
const ProfilRepository = require('../repositories/ProfilRepository');

class ProfilService {
    async createProfilWithTranslations(translations) {
        try {
            const englishProfil = translations.find(profil => profil.isoCode === 'en');
            if (!englishProfil) {
                throw new Error('English translation is required');
            }

            const newProfil = await ProfilRepository.createProfil({ label: englishProfil.label });

            await Promise.all(translations.map(async (profil) => {
                const language = await ProfilRepository.findLanguageByIsoCode(profil.isoCode);
                if (language) {
                    await ProfilRepository.createProfilTranslation({
                        label: profil.label,
                        languageId: language._id,
                        profilId: newProfil._id
                    });
                }
            }));

            return newProfil;
        } catch (error) {
            console.error("Error creating profil with translations: ", error);
            throw error;
        }
    }

    async getAllProfilsWithTranslations() {
        try {
            const profils = await ProfilRepository.findAllProfils();
            const response = [];

            await Promise.all(profils.map(async (profil) => {
                const profilTranslations = await ProfilRepository.findProfilTranslations(profil._id);
                const translation = profilTranslations.map(t => t.label).join(' / ');
                response.push({ profil, translation });
            }));

            return response;
        } catch (error) {
            console.error("Error getting all profils with translations: ", error);
            throw error;
        }
    }

    async getAllProfilsByLanguage(isoCode) {
        try {
          const profils = await ProfilRepository.findAllProfils();
      
          const response = profils.map((profil) => {
            const doc = profil.toObject ? profil.toObject() : profil;
            const { fr, en, ...rest } = doc;
      
            return isoCode === 'fr'
              ? { ...rest, label: fr }
              : { ...rest, label: en };
          });
      
          return response;
        } catch (error) {
          console.error("Error getting all profils by language:", error);
          throw error;
        }
      }
      
      
    async getProfilById(id) {
        try {
            return await ProfilRepository.findProfilById(id);
        } catch (error) {
            console.error("Error getting profil by ID: ", error);
            throw error;
        }
    }
}

module.exports = new ProfilService();
