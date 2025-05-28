// @ts-nocheck
const { expect } = require("chai");
const sinon = require("sinon");
const ProgramService = require("../../services/ProgramService");
const programRepository = require("../../repositories/ProgramRepository");
const { ProgramStatus } = require("../../utils/enum");
const NoOpenProgramsFoundError = require("../../exceptions/programs/NoOpenProgramsFoundError");
const OpenProgramsFetchFailedError = require("../../exceptions/programs/OpenProgramsFetchFailedError");

describe("ProgramService - getOpenPrograms", () => {
  // Define stub for repository method
  let findByStatusStub;

  beforeEach(() => {
    // Create stub for the repository's findByStatus method
    findByStatusStub = sinon.stub(programRepository, "findByStatus");
  });

  afterEach(() => {
    // Restore all stubs after each test
    sinon.restore();
  });

  it("should return a formatted list of open programs", async () => {
    // Prepare test data
    const mockPrograms = [
      {
        _id: "61234567890abcdef1234567",
        name: "Program 1",
        status: ProgramStatus.OPEN,
        acronym: "PRG1",
        description: "Description of program 1",
        numberOfParticipants: 100,
        amount: 10000,
        endDate: new Date("2023-12-31"),
        logoProgram: "logo1.png",
      },
      {
        _id: "61234567890abcdef1234568",
        name: "Program 2",
        status: ProgramStatus.OPEN,
        numberOfParticipants: 50,
        amount: 5000,
        endDate: new Date("2023-11-30"),
      },
    ];

    // Configure the stub to return test programs
    findByStatusStub.withArgs(ProgramStatus.OPEN).resolves(mockPrograms);

    // Execute the method to test
    const result = await ProgramService.getOpenPrograms();

    // Verify the results
    expect(findByStatusStub.calledOnceWith(ProgramStatus.OPEN)).to.be.true;
    expect(result).to.be.an("array").with.lengthOf(2);

    // Verify the format of the first program
    expect(result[0]).to.deep.include({
      id: mockPrograms[0]._id,
      name: "Program 1",
      status: ProgramStatus.OPEN,
      acronym: "PRG1",
      description: "Description of program 1",
      numberOfParticipants: 100,
      amount: 10000,
      logoProgram: "logo1.png",
    });

    // Verify the format of the second program with default values for missing fields
    expect(result[1]).to.deep.include({
      id: mockPrograms[1]._id,
      name: "Program 2",
      status: ProgramStatus.OPEN,
      acronym: "", // Default value when not provided
      description: "", // Default value when not provided
      numberOfParticipants: 50,
      amount: 5000,
    });
  });

  it("should throw NoOpenProgramsFoundError when no open programs are found", async () => {
    // Configure the stub to return an empty array
    findByStatusStub.withArgs(ProgramStatus.OPEN).resolves([]);

    // Verify that the appropriate error is thrown
    try {
      await ProgramService.getOpenPrograms();
      // If we get here, the test fails
      expect.fail("The function should have thrown an error");
    } catch (error) {
      expect(error).to.be.instanceOf(NoOpenProgramsFoundError);
    }
  });

  it("should throw NoOpenProgramsFoundError when result is null", async () => {
    // Configure the stub to return null
    findByStatusStub.withArgs(ProgramStatus.OPEN).resolves(null);

    // Verify that the appropriate error is thrown
    try {
      await ProgramService.getOpenPrograms();
      expect.fail("The function should have thrown an error");
    } catch (error) {
      expect(error).to.be.instanceOf(NoOpenProgramsFoundError);
    }
  });

  it("should throw OpenProgramsFetchFailedError for general errors", async () => {
    // Configure the stub to throw an error
    findByStatusStub
      .withArgs(ProgramStatus.OPEN)
      .rejects(new Error("Database error"));

    // Verify that the appropriate error is thrown
    try {
      await ProgramService.getOpenPrograms();
      expect.fail("The function should have thrown an error");
    } catch (error) {
      expect(error).to.be.instanceOf(OpenProgramsFetchFailedError);
    }
  });
});
