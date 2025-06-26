const request = require('supertest');
const app = require('../../app');
const mongoose = require('mongoose');
const Resources = require('../../models/Resources');
const ProgramProject = require('../../models/ProgramProject');

describe('Resource Ratios Integration Tests', () => {
  let programId, programProject1, programProject2, resource1, resource2;

  beforeAll(async () => {
    // Setup test data
    programId = new mongoose.Types.ObjectId();
    
    // Create program projects
    programProject1 = await ProgramProject.create({
      programId: programId,
      name: 'Test Project 1',
      description: 'Description for test project 1'
    });

    programProject2 = await ProgramProject.create({
      programId: programId,
      name: 'Test Project 2',
      description: 'Description for test project 2'
    });

    // Create resources with financial needs
    resource1 = await Resources.create({
      programProjectId: programProject1._id,
      variables: [
        {
          variableId: new mongoose.Types.ObjectId(),
          resourceType: 'financial',
          financial_needs: {
            estimated: 10000,
            audited: 8000,
            allowed: 6000
          }
        },
        {
          variableId: new mongoose.Types.ObjectId(),
          resourceType: 'financial',
          financial_needs: {
            estimated: 5000,
            audited: 4500,
            allowed: 4000
          }
        }
      ]
    });

    resource2 = await Resources.create({
      programProjectId: programProject2._id,
      variables: [
        {
          variableId: new mongoose.Types.ObjectId(),
          resourceType: 'financial',
          financial_needs: {
            estimated: 8000,
            audited: 7000,
            allowed: 5000
          }
        }
      ]
    });
  });

  afterAll(async () => {
    // Cleanup test data
    await Resources.deleteMany({
      programProjectId: { $in: [programProject1._id, programProject2._id] }
    });
    await ProgramProject.deleteMany({
      _id: { $in: [programProject1._id, programProject2._id] }
    });
  });

  describe('GET /resources/program/:programId/ratios', () => {
    it('should return correct resource ratios for the program', async () => {
      const response = await request(app)
        .get(`/front-office/resources/program/${programId}/ratios`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Resource ratios retrieved successfully",
        data: expect.objectContaining({
          programId: programId.toString(),
          totalProgramProjects: 2,
          resourcesFound: 2,
          totalAllowed: 15000, // 6000 + 4000 + 5000
          totalEstimated: 23000, // 10000 + 5000 + 8000
          totalAudited: 19500, // 8000 + 4500 + 7000
          allowedToEstimatedRatio: expect.any(Number),
          allowedToAuditedRatio: expect.any(Number),
          programProjects: expect.any(Array)
        })
      });

      // Verify calculated ratios
      const { data } = response.body;
      expect(data.allowedToEstimatedRatio).toBeCloseTo(15000 / 23000, 4);
      expect(data.allowedToAuditedRatio).toBeCloseTo(15000 / 19500, 4);
      expect(data.programProjects).toHaveLength(2);

      // Verify individual project data
      const project1Data = data.programProjects.find(p => p.programProjectId === programProject1._id.toString());
      const project2Data = data.programProjects.find(p => p.programProjectId === programProject2._id.toString());

      expect(project1Data).toMatchObject({
        allowedAmount: 10000, // 6000 + 4000
        estimatedAmount: 15000, // 10000 + 5000
        auditedAmount: 12500, // 8000 + 4500
        variableCount: 2
      });

      expect(project2Data).toMatchObject({
        allowedAmount: 5000,
        estimatedAmount: 8000,
        auditedAmount: 7000,
        variableCount: 1
      });
    });

    it('should return empty data for non-existent program', async () => {
      const nonExistentProgramId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/front-office/resources/program/${nonExistentProgramId}/ratios`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: {
          programId: nonExistentProgramId.toString(),
          totalProgramProjects: 0,
          resourcesFound: 0,
          allowedToEstimatedRatio: 0,
          allowedToAuditedRatio: 0,
          totalAllowed: 0,
          totalEstimated: 0,
          totalAudited: 0,
          programProjects: []
        }
      });
    });

    it('should return 400 for invalid program ID', async () => {
      const response = await request(app)
        .get('/front-office/resources/program/invalid-id/ratios')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        code: expect.any(String),
        message: expect.any(String)
      });
    });

    it('should handle program with projects but no resources', async () => {
      // Create a program project without resources
      const emptyProgramId = new mongoose.Types.ObjectId();
      const emptyProject = await ProgramProject.create({
        programId: emptyProgramId,
        name: 'Empty Project',
        description: 'Project without resources'
      });

      const response = await request(app)
        .get(`/front-office/resources/program/${emptyProgramId}/ratios`)
        .expect(200);

      expect(response.body.data).toMatchObject({
        programId: emptyProgramId.toString(),
        totalProgramProjects: 1,
        resourcesFound: 0,
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalAllowed: 0,
        totalEstimated: 0,
        totalAudited: 0,
        programProjects: []
      });

      // Cleanup
      await ProgramProject.deleteOne({ _id: emptyProject._id });
    });

    it('should handle zero division cases correctly', async () => {
      // Create a resource with zero estimated and audited values
      const zeroProgramId = new mongoose.Types.ObjectId();
      const zeroProject = await ProgramProject.create({
        programId: zeroProgramId,
        name: 'Zero Project',
        description: 'Project with zero values'
      });

      const zeroResource = await Resources.create({
        programProjectId: zeroProject._id,
        variables: [
          {
            variableId: new mongoose.Types.ObjectId(),
            resourceType: 'financial',
            financial_needs: {
              estimated: 0,
              audited: 0,
              allowed: 1000
            }
          }
        ]
      });

      const response = await request(app)
        .get(`/front-office/resources/program/${zeroProgramId}/ratios`)
        .expect(200);

      expect(response.body.data).toMatchObject({
        allowedToEstimatedRatio: 0,
        allowedToAuditedRatio: 0,
        totalAllowed: 1000,
        totalEstimated: 0,
        totalAudited: 0
      });

      // Cleanup
      await Resources.deleteOne({ _id: zeroResource._id });
      await ProgramProject.deleteOne({ _id: zeroProject._id });
    });
  });

  describe('GET /resources/program/:programId/ratios/evolution', () => {
    it('should return resource ratios evolution for the last 12 months', async () => {
      const response = await request(app)
        .get(`/front-office/resources/program/${programId}/ratios/evolution`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        message: "Resource ratios evolution retrieved successfully",
        data: expect.objectContaining({
          programId: programId.toString(),
          evolution: expect.any(Array),
          summary: expect.objectContaining({
            currentProgram: expect.any(Object),
            currentGlobal: expect.any(Object),
            periodsAnalyzed: expect.any(Number)
          })
        })
      });

      // Verify evolution data structure
      const { evolution } = response.body.data;
      expect(evolution).toHaveLength(12); // 12 months

      // Check structure of each month's data
      evolution.forEach(monthData => {
        expect(monthData).toMatchObject({
          month: expect.any(String),
          period: expect.objectContaining({
            start: expect.any(String),
            end: expect.any(String)
          }),
          programRatios: expect.objectContaining({
            allowedToEstimatedRatio: expect.any(Number),
            allowedToAuditedRatio: expect.any(Number),
            totalAllowed: expect.any(Number),
            totalEstimated: expect.any(Number),
            totalAudited: expect.any(Number),
            resourcesFound: expect.any(Number)
          }),
          globalAverageRatios: expect.objectContaining({
            allowedToEstimatedRatio: expect.any(Number),
            allowedToAuditedRatio: expect.any(Number),
            totalAllowed: expect.any(Number),
            totalEstimated: expect.any(Number),
            totalAudited: expect.any(Number),
            resourcesFound: expect.any(Number),
            programsAnalyzed: expect.any(Number)
          })
        });
      });
    });

    it('should return evolution data with zeros for program with no resources', async () => {
      const emptyProgramId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/front-office/resources/program/${emptyProgramId}/ratios/evolution`)
        .expect(200);

      expect(response.body).toMatchObject({
        success: true,
        data: expect.objectContaining({
          programId: emptyProgramId.toString(),
          evolution: expect.any(Array)
        })
      });

      // All months should have zero ratios for program
      const { evolution } = response.body.data;
      evolution.forEach(monthData => {
        expect(monthData.programRatios).toMatchObject({
          allowedToEstimatedRatio: 0,
          allowedToAuditedRatio: 0,
          totalAllowed: 0,
          totalEstimated: 0,
          totalAudited: 0,
          resourcesFound: 0
        });
      });
    });

    it('should return 400 for invalid program ID', async () => {
      const response = await request(app)
        .get('/front-office/resources/program/invalid-id/ratios/evolution')
        .expect(400);

      expect(response.body).toMatchObject({
        success: false,
        code: expect.any(String),
        message: expect.any(String)
      });
    });

    it('should handle months with mixed data correctly', async () => {
      const response = await request(app)
        .get(`/front-office/resources/program/${programId}/ratios/evolution`)
        .expect(200);

      const { evolution } = response.body.data;
      
      // Verify that months are in chronological order (oldest to newest)
      for (let i = 1; i < evolution.length; i++) {
        const currentMonth = new Date(evolution[i].period.start);
        const previousMonth = new Date(evolution[i-1].period.start);
        expect(currentMonth.getTime()).toBeGreaterThan(previousMonth.getTime());
      }
    });

    it('should include summary with current ratios', async () => {
      const response = await request(app)
        .get(`/front-office/resources/program/${programId}/ratios/evolution`)
        .expect(200);

      const { summary } = response.body.data;
      
      expect(summary.currentProgram).toMatchObject({
        programId: programId.toString(),
        totalProgramProjects: expect.any(Number),
        resourcesFound: expect.any(Number),
        allowedToEstimatedRatio: expect.any(Number),
        allowedToAuditedRatio: expect.any(Number)
      });

      expect(summary.currentGlobal).toMatchObject({
        allowedToEstimatedRatio: expect.any(Number),
        allowedToAuditedRatio: expect.any(Number),
        totalAllowed: expect.any(Number),
        totalEstimated: expect.any(Number),
        totalAudited: expect.any(Number),
        programsAnalyzed: expect.any(Number)
      });

      expect(summary.periodsAnalyzed).toBe(12);
    });
  });
}); 