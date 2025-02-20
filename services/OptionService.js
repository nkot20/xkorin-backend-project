const OptionRepository = require('../repositories/OptionRepository');
const OptionLabelNotAvailableError = require('../exceptions/option/OptionLabelNotAvailableError');
const OptionCreationError = require('../exceptions/option/OptionCreationError');
const OptionProcessingError = require('../exceptions/option/OptionProcessingError');

class OptionService {
    async createOption(payload, translations) {
        try {
            return await OptionRepository.create(payload, translations);
        } catch (error) {
            logger.error(`Error in createOption: ${error.message}`);
            throw new OptionCreationError();
        }
    }

    async getAllOptionsByLanguage(isoCode) {
        try {
            const options = await OptionRepository.findAllSortedByDate();
    
            const response = options.map((option) => {
                const optionObject = option.toObject();
                const label = optionObject[isoCode];
    
                if (!label) {
                    logger.warn(`Label not available for isoCode=${isoCode}, optionId=${optionObject._id}`);
                    throw new OptionLabelNotAvailableError();
                }
    
                delete optionObject.en;
                delete optionObject.fr;
    
                return {
                    ...optionObject,
                    label,
                    type: optionObject.type,
                    position: optionObject.position,
                };
            });
    
            const groupedOptions = response.reduce((acc, option) => {
                const { type } = option;
                if (!acc[type]) {
                    acc[type] = [];
                }
                acc[type].push(option);
                return acc;
            }, {});
    
            return groupedOptions;
        } catch (error) {
            logger.error(`Error in getAllOptionsByLanguage: ${error.message}`);
    
            if (error instanceof OptionLabelNotAvailableError) {
                throw error;
            }
    
            throw new OptionProcessingError();
        }
    }
    
    
    
}

module.exports = new OptionService();
