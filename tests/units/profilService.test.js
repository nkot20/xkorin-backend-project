const ProfilService = require("../../services/ProfilService");
const ProfilRepository = require("../../repositories/ProfilRepository");
const ServerInternalError = require("../../exceptions/ServerInternalError");

jest.mock("../../repositories/ProfilRepository");
jest.mock("../../logger", () => ({
  error: jest.fn(),
}));

const logger = require("../../logger");

describe("ProfilService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createProfilWithTranslations", () => {
    it("creates a profil and its translations", async () => {
      const translations = [
        { isoCode: "en", label: "English Label" },
        { isoCode: "fr", label: "French Label" },
      ];
      const createdProfil = { _id: "profilId", label: "English Label" };
      const englishLanguage = { _id: "langEn", isoCode: "en" };
      const frenchLanguage = { _id: "langFr", isoCode: "fr" };

      ProfilRepository.createProfil.mockResolvedValue(createdProfil);
      ProfilRepository.findLanguageByIsoCode
        .mockResolvedValueOnce(englishLanguage)
        .mockResolvedValueOnce(frenchLanguage);
      ProfilRepository.createProfilTranslation.mockResolvedValue({});

      const result =
        await ProfilService.createProfilWithTranslations(translations);

      expect(result).toEqual(createdProfil);
      expect(ProfilRepository.createProfil).toHaveBeenCalledWith({
        label: "English Label",
      });
      expect(ProfilRepository.findLanguageByIsoCode).toHaveBeenNthCalledWith(
        1,
        "en"
      );
      expect(ProfilRepository.findLanguageByIsoCode).toHaveBeenNthCalledWith(
        2,
        "fr"
      );
      expect(ProfilRepository.createProfilTranslation).toHaveBeenCalledWith({
        label: "English Label",
        languageId: englishLanguage._id,
        profilId: createdProfil._id,
      });
      expect(ProfilRepository.createProfilTranslation).toHaveBeenCalledWith({
        label: "French Label",
        languageId: frenchLanguage._id,
        profilId: createdProfil._id,
      });
    });

    it("throws ServerInternalError and logs when repository fails", async () => {
      ProfilRepository.createProfil.mockRejectedValue(
        new Error("Creation failed")
      );

      await expect(
        ProfilService.createProfilWithTranslations([
          { isoCode: "en", label: "Label" },
        ])
      ).rejects.toThrow(ServerInternalError);

      expect(logger.error).toHaveBeenCalledWith(
        "Error creating profil with translations: ",
        expect.any(Error)
      );
    });
  });

  describe("getAllProfilsWithTranslations", () => {
    it("returns profils with concatenated translations", async () => {
      const profils = [{ _id: "1", label: "Profil 1" }];
      const translations = [
        { profilId: "1", label: "English" },
        { profilId: "1", label: "French" },
      ];

      ProfilRepository.findAllProfils.mockResolvedValue(profils);
      ProfilRepository.findProfilTranslations.mockResolvedValue(translations);

      const result = await ProfilService.getAllProfilsWithTranslations();

      expect(result).toEqual([
        { profil: profils[0], translation: "English / French" },
      ]);
      expect(ProfilRepository.findAllProfils).toHaveBeenCalled();
      expect(ProfilRepository.findProfilTranslations).toHaveBeenCalledWith("1");
    });

    it("throws ServerInternalError on failure", async () => {
      ProfilRepository.findAllProfils.mockRejectedValue(
        new Error("Fetch failed")
      );

      await expect(
        ProfilService.getAllProfilsWithTranslations()
      ).rejects.toThrow(ServerInternalError);

      expect(logger.error).toHaveBeenCalledWith(
        "Error getting all profils with translations: ",
        expect.any(Error)
      );
    });
  });

  describe("getAllProfilsByLanguage", () => {
    it("maps labels based on isoCode", async () => {
      ProfilRepository.findAllProfils.mockResolvedValue([
        {
          _id: "1",
          en: "English Label",
          fr: "French Label",
          toObject: jest.fn().mockReturnValue({
            _id: "1",
            en: "English Label",
            fr: "French Label",
          }),
        },
      ]);

      const result = await ProfilService.getAllProfilsByLanguage("fr");

      expect(result).toEqual([{ _id: "1", label: "French Label" }]);
      expect(ProfilRepository.findAllProfils).toHaveBeenCalled();
    });

    it("throws ServerInternalError and logs when fetch fails", async () => {
      ProfilRepository.findAllProfils.mockRejectedValue(
        new Error("Fetch failed")
      );

      await expect(
        ProfilService.getAllProfilsByLanguage("en")
      ).rejects.toThrow(ServerInternalError);

      expect(logger.error).toHaveBeenCalledWith(
        "Error getting all profils by language:",
        expect.any(Error)
      );
    });
  });

  describe("getProfilById", () => {
    it("returns profil from repository", async () => {
      const profil = { _id: "1", label: "Profil 1" };
      ProfilRepository.findProfilById.mockResolvedValue(profil);

      const result = await ProfilService.getProfilById("1");

      expect(result).toEqual(profil);
      expect(ProfilRepository.findProfilById).toHaveBeenCalledWith("1");
    });

    it("throws ServerInternalError when repository throws", async () => {
      ProfilRepository.findProfilById.mockRejectedValue(
        new Error("Fetch failed")
      );

      await expect(ProfilService.getProfilById("1")).rejects.toThrow(
        ServerInternalError
      );

      expect(logger.error).toHaveBeenCalledWith(
        "Error getting profil by ID: ",
        expect.any(Error)
      );
    });
  });
});
