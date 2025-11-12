// Mock for CriteriaAssessmentRepository
// Create shared mock methods that all instances will reference
const mockMethods = {
  findByProgramId: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  existsByProgramAndOption: jest.fn(),
  countByProgram: jest.fn(),
  deleteByProgram: jest.fn(),
};

// Mock constructor that always returns the same mock methods
class CriteriaAssessmentRepository {
  constructor() {
    // Assign all mock methods to this instance
    // All instances share the same jest.fn() references
    this.findByProgramId = mockMethods.findByProgramId;
    this.findById = mockMethods.findById;
    this.create = mockMethods.create;
    this.update = mockMethods.update;
    this.delete = mockMethods.delete;
    this.existsByProgramAndOption = mockMethods.existsByProgramAndOption;
    this.countByProgram = mockMethods.countByProgram;
    this.deleteByProgram = mockMethods.deleteByProgram;
  }
}

module.exports = CriteriaAssessmentRepository;

