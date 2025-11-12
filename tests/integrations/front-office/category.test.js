const request = require("supertest");
const express = require("express");
const categoryRoutes = require("../../../routes/front-office/Category");
const categoryService = require("../../../services/CategoryService");
const authMiddleware = require("../../../middlewares/authenticate.middleware");

jest.mock("../../../services/CategoryService");
jest.mock("../../../middlewares/authenticate.middleware", () => ({
  authenticate: jest.fn((req, res, next) => {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).send({ message: "Authorization required" });
    }
    req.user = { id: "user123" };
    next();
  }),
}));

// Mocked languageMiddleware - extracts language from Accept-Language header
jest.mock(
  "../../../middlewares/languageMiddleware",
  () => (req, res, next) => {
    const langHeader = req.headers["accept-language"];
    let selectedLang = "en"; // default english

    if (langHeader) {
      // Extract the first preferred language
      const lang = langHeader.split(",")[0].trim().toLowerCase();
      const supportedLanguages = ["en", "fr"];
      if (supportedLanguages.includes(lang)) {
        selectedLang = lang;
      }
    }
    req.lang = selectedLang;
    next();
  },
  { virtual: true }
);

const languageMiddleware = require("../../../middlewares/languageMiddleware");

const app = express();
app.use(express.json());
app.use(languageMiddleware);
app.use("/categories", categoryRoutes);

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
});

describe("GET /categories", () => {
  let token;

  beforeEach(() => {
    token = "Bearer mockToken";
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return all categories for a given language via Accept-Language header and return 200 status", async () => {
    const isoCode = "en";
    const mockResponseBody = [
      {
        id: "1",
        name: "Category 1",
        translations: [{ language: "en", name: "Category 1" }],
      },
      {
        id: "2",
        name: "Category 2",
        translations: [{ language: "en", name: "Category 2" }],
      },
    ];

    categoryService.getAllCategoriesByLanguage.mockResolvedValue(
      mockResponseBody
    );

    const response = await request(app)
      .get("/categories")
      .set("Authorization", token)
      .set("Accept-Language", isoCode);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockResponseBody);
    expect(categoryService.getAllCategoriesByLanguage).toHaveBeenCalledWith(
      isoCode
    );
  });

  it("should return categories in French when Accept-Language is fr", async () => {
    const isoCode = "fr";
    const mockResponseBody = [
      {
        id: "1",
        name: "Catégorie 1",
        translations: [{ language: "fr", name: "Catégorie 1" }],
      },
      {
        id: "2",
        name: "Catégorie 2",
        translations: [{ language: "fr", name: "Catégorie 2" }],
      },
    ];

    categoryService.getAllCategoriesByLanguage.mockResolvedValue(
      mockResponseBody
    );

    const response = await request(app)
      .get("/categories")
      .set("Authorization", token)
      .set("Accept-Language", isoCode);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockResponseBody);
    expect(categoryService.getAllCategoriesByLanguage).toHaveBeenCalledWith(
      isoCode
    );
  });

  it("should default to English when no Accept-Language header is provided", async () => {
    const defaultLang = "en";
    const mockResponseBody = [
      {
        id: "1",
        name: "Category 1",
        translations: [{ language: "en", name: "Category 1" }],
      },
    ];

    categoryService.getAllCategoriesByLanguage.mockResolvedValue(
      mockResponseBody
    );

    const response = await request(app)
      .get("/categories")
      .set("Authorization", token);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(mockResponseBody);
    expect(categoryService.getAllCategoriesByLanguage).toHaveBeenCalledWith(
      defaultLang
    );
  });
});
