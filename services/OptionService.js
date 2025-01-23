// services/OptionService.js
const OptionRepository = require('../repositories/OptionRepository');
const Language = require('../models/Language'); // You might not need this in the service layer

class OptionService {
    async createOption(payload, translations) {
        try {
            return await OptionRepository.create(payload, translations);
        } catch (error) {
            throw error;
        }
    }

    async getAllOptionsByLanguage(isoCode) {
        try {
          
            const options = await OptionRepository.findAllSortedByDate();
    
            const response = options.map((option) => {
                const optionObject = option.toObject();
                const label = optionObject[isoCode];
                
                if (!label) {
                    throw new Error(`Label not available for language code: ${isoCode}`);
                }
    
                delete optionObject.en;
                delete optionObject.fr;
    
                return {
                    ...optionObject,
                    label,
                };
            });
    
            const optionsImportant = response.filter((option) => option.isItImportant).reverse();
            const optionsNotImportant = response.filter((option) => !option.isItImportant).reverse();
    
            return { optionsImportant, optionsNotImportant };
        } catch (error) {
            console.error('Error in getAllOptionsByLanguage:', error.message);
            throw new Error('An error occurred while processing options by language');
        }
    }
    
    
}

module.exports = new OptionService();
