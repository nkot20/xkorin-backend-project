const OptionService = require("../../services/OptionService");
const OptionRepository = require("../../repositories/OptionRepository");
const OptionLabelNotAvailableError = require("../../exceptions/option/OptionLabelNotAvailableError");
const OptionCreationError = require("../../exceptions/option/OptionCreationError");
const OptionProcessingError = require("../../exceptions/option/OptionProcessingError");

jest.mock("../../repositories/OptionRepository");
jest.mock("../../logger", () => ({
  error: jest.fn(),
  warn: jest.fn(),
}));

const logger = require("../../logger");

describe("OptionService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createOption", () => {
    it("should create an option successfully", async () => {
      const payload = { name: "Test Option" };
      const translations = { en: "Test", fr: "Test" };
      const createdOption = { id: 1, ...payload, ...translations };

      OptionRepository.create.mockResolvedValue(createdOption);

      const result = await OptionService.createOption(payload, translations);

      expect(result).toEqual(createdOption);
      expect(OptionRepository.create).toHaveBeenCalledWith(
        payload,
        translations
      );
    });

    it("should throw OptionCreationError on repository error", async () => {
      const payload = { name: "Test Option" };
      const translations = { en: "Test", fr: "Test" };

      OptionRepository.create.mockRejectedValue(new Error("Repository Error"));

      await expect(
        OptionService.createOption(payload, translations)
      ).rejects.toThrow(OptionCreationError);
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining("Error in createOption: Repository Error")
      );
    });
  });

  describe("getAllOptionsByLanguage", () => {
    it("should return options grouped by importance and filtered by language", async () => {
      const isoCode = "en";
      const options = [
        {
          _id: 1,
          en: "Option 1",
          fr: "Option 1 FR",
          isItImportant: true,
          toObject: jest
            .fn()
            .mockReturnValue({
              _id: 1,
              en: "Option 1",
              fr: "Option 1 FR",
              isItImportant: true,
            }),
        },
        {
          _id: 2,
          en: "Option 2",
          fr: "Option 2 FR",
          isItImportant: false,
          toObject: jest
            .fn()
            .mockReturnValue({
              _id: 2,
              en: "Option 2",
              fr: "Option 2 FR",
              isItImportant: false,
            }),
        },
      ];

      OptionRepository.findAllSortedByDate.mockResolvedValue(options);

      const result = await OptionService.getAllOptionsByLanguage(isoCode);

      expect(result).toEqual({
        optionsImportant: [{ _id: 1, label: "Option 1", isItImportant: true }],
        optionsNotImportant: [
          { _id: 2, label: "Option 2", isItImportant: false },
        ],
      });
    });

    it("should throw OptionLabelNotAvailableError if label is missing for the isoCode", async () => {
      const isoCode = "de";
      const options = [
        {
          _id: 1,
          en: "Option 1",
          fr: "Option 1 FR",
          isItImportant: true,
          toObject: jest
            .fn()
            .mockReturnValue({
              _id: 1,
              en: "Option 1",
              fr: "Option 1 FR",
              isItImportant: true,
            }),
        },
      ];

      OptionRepository.findAllSortedByDate.mockResolvedValue(options);

      await expect(
        OptionService.getAllOptionsByLanguage(isoCode)
      ).rejects.toThrow(OptionLabelNotAvailableError);
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(`Label not available for isoCode=${isoCode}`)
      );
    });

    it("should throw OptionProcessingError on unexpected error", async () => {
      const isoCode = "en";

      OptionRepository.findAllSortedByDate.mockRejectedValue(
        new Error("Repository Error")
      );

      await expect(
        OptionService.getAllOptionsByLanguage(isoCode)
      ).rejects.toThrow(OptionProcessingError);
      expect(logger.error).toHaveBeenCalledWith(
        expect.stringContaining(
          "Error in getAllOptionsByLanguage: Repository Error"
        )
      );
    });
  });
});
