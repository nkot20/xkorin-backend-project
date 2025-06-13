const { expect } = require("chai");
const sinon = require("sinon");
const Program = require("../../models/Program");
const ProgramStatusService = require("../../services/ProgramStatusService");
const { ProgramStatus } = require("../../utils/enum");

describe("ProgramStatusService", () => {
  let findStub, findByIdAndUpdateStub, findByIdStub;

  beforeEach(() => {
    findStub = sinon.stub(Program, "find");
    findByIdAndUpdateStub = sinon.stub(Program, "findByIdAndUpdate");
    findByIdStub = sinon.stub(Program, "findById");
  });

  afterEach(() => {
    sinon.restore();
  });

  describe("findProgramsToOpen", () => {
    it("should find programs that need to be opened", async () => {
      const mockPrograms = [
        {
          _id: "507f1f77bcf86cd799439011",
          name: "Test Program 1",
          status: ProgramStatus.CLOSED,
          startDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
          archived: false,
        },
        {
          _id: "507f1f77bcf86cd799439012",
          name: "Test Program 2",
          status: ProgramStatus.CLOSED,
          startDate: new Date(), // Aujourd'hui
          archived: false,
        },
      ];

      findStub.resolves(mockPrograms);

      const result = await ProgramStatusService.findProgramsToOpen();

      expect(findStub.calledOnce).to.be.true;
      expect(result).to.have.lengthOf(2);
      expect(result[0].name).to.equal("Test Program 1");
      expect(result[1].name).to.equal("Test Program 2");
    });

    it("should return empty array when no programs need to be opened", async () => {
      findStub.resolves([]);

      const result = await ProgramStatusService.findProgramsToOpen();

      expect(findStub.calledOnce).to.be.true;
      expect(result).to.have.lengthOf(0);
    });
  });

  describe("findProgramsToClose", () => {
    it("should find programs that need to be closed", async () => {
      const mockPrograms = [
        {
          _id: "507f1f77bcf86cd799439013",
          name: "Test Program 3",
          status: ProgramStatus.OPEN,
          endDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Hier
          archived: false,
        },
      ];

      findStub.resolves(mockPrograms);

      const result = await ProgramStatusService.findProgramsToClose();

      expect(findStub.calledOnce).to.be.true;
      expect(result).to.have.lengthOf(1);
      expect(result[0].name).to.equal("Test Program 3");
    });
  });

  describe("openProgram", () => {
    it("should successfully open a program", async () => {
      const mockProgram = {
        _id: "507f1f77bcf86cd799439014",
        name: "Test Program 4",
        status: ProgramStatus.OPEN,
        updatedAt: new Date(),
      };

      findByIdAndUpdateStub.resolves(mockProgram);

      const result = await ProgramStatusService.openProgram(
        "507f1f77bcf86cd799439014"
      );

      expect(findByIdAndUpdateStub.calledOnce).to.be.true;
      expect(result.status).to.equal(ProgramStatus.OPEN);
    });

    it("should throw error if program not found", async () => {
      findByIdAndUpdateStub.resolves(null);

      try {
        await ProgramStatusService.openProgram("nonexistent");
        expect.fail("Should have thrown an error");
      } catch (error) {
        expect(error.message).to.include("not found");
      }
    });
  });

  describe("closeProgram", () => {
    it("should successfully close a program", async () => {
      const mockProgram = {
        _id: "507f1f77bcf86cd799439015",
        name: "Test Program 5",
        status: ProgramStatus.CLOSED,
        updatedAt: new Date(),
      };

      findByIdAndUpdateStub.resolves(mockProgram);

      const result = await ProgramStatusService.closeProgram(
        "507f1f77bcf86cd799439015"
      );

      expect(findByIdAndUpdateStub.calledOnce).to.be.true;
      expect(result.status).to.equal(ProgramStatus.CLOSED);
    });
  });

  describe("checkProgramStatus", () => {
    it("should recommend opening a closed program whose start date has passed", async () => {
      const mockProgram = {
        _id: "507f1f77bcf86cd799439016",
        name: "Test Program 6",
        status: ProgramStatus.CLOSED,
        startDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Hier
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Dans 30 jours
      };

      findByIdStub.resolves(mockProgram);

      const result = await ProgramStatusService.checkProgramStatus(
        "507f1f77bcf86cd799439016"
      );

      expect(result.currentStatus).to.equal(ProgramStatus.CLOSED);
      expect(result.recommendedStatus).to.equal(ProgramStatus.OPEN);
      expect(result.needsUpdate).to.be.true;
      expect(result.reason).to.include("should be opened");
    });

    it("should recommend closing an open program whose end date has passed", async () => {
      const mockProgram = {
        _id: "507f1f77bcf86cd799439017",
        name: "Test Program 7",
        status: ProgramStatus.OPEN,
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Il y a 30 jours
        endDate: new Date(Date.now() - 24 * 60 * 60 * 1000), // Hier
      };

      findByIdStub.resolves(mockProgram);

      const result = await ProgramStatusService.checkProgramStatus(
        "507f1f77bcf86cd799439017"
      );

      expect(result.currentStatus).to.equal(ProgramStatus.OPEN);
      expect(result.recommendedStatus).to.equal(ProgramStatus.CLOSED);
      expect(result.needsUpdate).to.be.true;
      expect(result.reason).to.include("should be closed");
    });

    it("should recommend no change for a program not due for status change", async () => {
      const mockProgram = {
        _id: "507f1f77bcf86cd799439018",
        name: "Test Program 8",
        status: ProgramStatus.CLOSED,
        startDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Demain
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Dans 30 jours
      };

      findByIdStub.resolves(mockProgram);

      const result = await ProgramStatusService.checkProgramStatus(
        "507f1f77bcf86cd799439018"
      );

      expect(result.currentStatus).to.equal(ProgramStatus.CLOSED);
      expect(result.recommendedStatus).to.equal(ProgramStatus.CLOSED);
      expect(result.needsUpdate).to.be.false;
      expect(result.reason).to.include("No change necessary");
    });
  });

  describe("updateAllProgramStatuses", () => {
    it("should update all eligible programs", async () => {
      const programsToOpen = [
        {
          _id: "507f1f77bcf86cd799439019",
          name: "Program to Open",
          status: ProgramStatus.CLOSED,
        },
      ];

      const programsToClose = [
        {
          _id: "507f1f77bcf86cd799439020",
          name: "Program to Close",
          status: ProgramStatus.OPEN,
        },
      ];

      // Stub les méthodes findProgramsToOpen et findProgramsToClose
      sinon
        .stub(ProgramStatusService, "findProgramsToOpen")
        .resolves(programsToOpen);
      sinon
        .stub(ProgramStatusService, "findProgramsToClose")
        .resolves(programsToClose);

      // Stub les méthodes openProgram et closeProgram
      sinon
        .stub(ProgramStatusService, "openProgram")
        .resolves({ name: "Program to Open" });
      sinon
        .stub(ProgramStatusService, "closeProgram")
        .resolves({ name: "Program to Close" });

      const results = await ProgramStatusService.updateAllProgramStatuses();

      expect(results).to.have.lengthOf(2);
      expect(results[0].action).to.equal("OPENED");
      expect(results[0].success).to.be.true;
      expect(results[1].action).to.equal("CLOSED");
      expect(results[1].success).to.be.true;
    });
  });
});
