 
const activitySectorController = require("../../controllers/activitySector.controller");
const activitySectorService = require("../../services/ActivitySectorService");

jest.mock("../../services/ActivitySectorService");
jest.mock("../../logger");

describe("ActivitySectorController#getActivitySectorsByProgram (legacy spec)", () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = { params: {}, lang: "fr" };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
  });

  test("returns 400 when programId is missing", async () => {
    await activitySectorController.getActivitySectorsByProgram(req, res);

    expect(activitySectorService.getActivitySectorsByProgram).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      code: "MISSING_PARAMETER",
      message: "Program ID is required",
    });
  });
});
