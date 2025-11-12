jest.mock("../services/PhaseTransitionService", () => ({
  getPreselectedCandidates: jest.fn(),
}));

const phaseTransitionService = require("../services/PhaseTransitionService");
const phaseTransitionController = require("../controllers/phaseTransition.controller");
const PreselectedCandidatesNotFoundError = require("../exceptions/preselection/PreselectedCandidatesNotFoundError");
const PreselectionFetchError = require("../exceptions/preselection/PreselectionFetchError");

const createResponse = () => {
  const res = {};
  res.status = jest.fn().mockImplementation(function (code) {
    res.statusCode = code;
    return res;
  });
  res.json = jest.fn().mockImplementation(function (payload) {
    res.body = payload;
    return res;
  });
  return res;
};

describe("GET /api/participants/preselected-candidates/:programId", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return preselected participants when service resolves", async () => {
    const mockProgramId = "507f1f77bcf86cd799439011";
    const mockData = {
      data: [
        {
          participant: { email: "preselected@example.com" },
          project: { name: "Project A" },
        },
      ],
    };
    phaseTransitionService.getPreselectedCandidates.mockResolvedValue(mockData);

    const req = { params: { programId: mockProgramId } };
    const res = createResponse();

    await phaseTransitionController.getPreselectedCandidates(req, res);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.body).toEqual({
      status: true,
      message: "Preselected candidates retrieved successfully",
      data: mockData.data,
    });
    expect(
      phaseTransitionService.getPreselectedCandidates
    ).toHaveBeenCalledWith(mockProgramId);
  });

  it("should return 404 when no preselected candidates are found", async () => {
    const mockProgramId = "507f1f77bcf86cd799439012";
    const error = new PreselectedCandidatesNotFoundError(mockProgramId);
    phaseTransitionService.getPreselectedCandidates.mockRejectedValue(error);

    const req = { params: { programId: mockProgramId } };
    const res = createResponse();

    await phaseTransitionController.getPreselectedCandidates(req, res);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.body).toMatchObject({
      status: false,
      message: error.message,
      code: error.code,
      programId: mockProgramId,
    });
  });

  it("should return 500 when the service fails to fetch candidates", async () => {
    const mockProgramId = "507f1f77bcf86cd799439013";
    const error = new PreselectionFetchError(mockProgramId, new Error("DB"));
    phaseTransitionService.getPreselectedCandidates.mockRejectedValue(error);

    const req = { params: { programId: mockProgramId } };
    const res = createResponse();

    await phaseTransitionController.getPreselectedCandidates(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.body).toMatchObject({
      status: false,
      message: error.message,
      code: error.code,
      programId: mockProgramId,
    });
  });

  it("should return 500 for unexpected errors", async () => {
    const mockProgramId = "507f1f77bcf86cd799439014";
    phaseTransitionService.getPreselectedCandidates.mockRejectedValue(
      new Error("Unexpected failure")
    );

    const req = { params: { programId: mockProgramId } };
    const res = createResponse();

    await phaseTransitionController.getPreselectedCandidates(req, res);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.body).toMatchObject({
      status: false,
      message: "Error retrieving preselected candidates",
    });
  });
});
