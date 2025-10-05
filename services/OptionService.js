const OptionRepository = require("../repositories/OptionRepository");
const OptionLabelNotAvailableError = require("../exceptions/option/OptionLabelNotAvailableError");
const OptionCreationError = require("../exceptions/option/OptionCreationError");
const OptionProcessingError = require("../exceptions/option/OptionProcessingError");
const logger = require("../logger");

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
        const optionObject = option.toObject ? option.toObject() : option;
        const label = optionObject[isoCode];

        if (!label) {
          logger.warn(
            `Label not available for isoCode=${isoCode}, optionId=${optionObject._id}`
          );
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

      // Filter out AssessmentCriteria options
      const filteredResponse = response.filter(
        (option) => option.type !== "AssessmentCriteria"
      );

      // Group options by importance instead of by type
      const groupedOptions = {
        optionsImportant: filteredResponse.filter(
          (option) => option.isItImportant
        ),
        optionsNotImportant: filteredResponse.filter(
          (option) => !option.isItImportant
        ),
      };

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
