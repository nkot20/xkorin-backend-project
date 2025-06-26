const request = require("supertest");
const app = require("../../app");
const mongoose = require("mongoose");
const Program = require("../../models/Program");
const Participant = require("../../models/Participant");
const Institution = require("../../models/Institution");
const { ParticipantStatus } = require("../../utils/enum");

describe("Participant Evolution by Program - Integration Tests", () => {
  let programId;
  let institutionId;
  let authToken;

  beforeAll(async () => {
    // Create test institution
    const institution = new Institution({
      name: "Test Institution",
      acronym: "TI",
      type: "UNIVERSITY",
      email: "test@institution.com",
      phone: "+1234567890",
      address: {
        street: "123 Test St",
        city: "Test City",
        state: "Test State",
        country: "Test Country",
        zipCode: "12345"
      }
    });
    await institution.save();
    institutionId = institution._id;

    // Create test program
    const program = new Program({
      name: "Test Program",
      acronym: "TP",
      description: "A test program",
      institutionId: institutionId,
      phases: [],
      start_date: new Date(),
      end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
      is_open: true
    });
    await program.save();
    programId = program._id;

    // Mock authentication - in a real app, you'd get this from login
    authToken = "mock-jwt-token";
  });

  afterAll(async () => {
    // Clean up test data
    await Participant.deleteMany({ programId });
    await Program.findByIdAndDelete(programId);
    await Institution.findByIdAndDelete(institutionId);
  });

  beforeEach(async () => {
    // Clean participants before each test
    await Participant.deleteMany({ programId });
  });

  describe("GET /participants/program/:programId/participants/evolution", () => {
    test("should return evolution data for valid program", async () => {
      // Create test participants
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      // Participants from today
      await Participant.create([
        {
          programId,
          fullName: "John Doe 1",
          email: "john1@test.com",
          phone: "+1234567890",
          status: ParticipantStatus.REGISTERED,
          createdAt: today
        },
        {
          programId,
          fullName: "John Doe 2",
          email: "john2@test.com",
          phone: "+1234567891",
          status: ParticipantStatus.REGISTERED,
          createdAt: today
        }
      ]);

      // Participants from yesterday
      await Participant.create([
        {
          programId,
          fullName: "Jane Doe 1",
          email: "jane1@test.com",
          phone: "+1234567892",
          status: ParticipantStatus.REGISTERED,
          createdAt: yesterday
        }
      ]);

      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("programId");
      expect(response.body.data).toHaveProperty("programName");
      expect(response.body.data).toHaveProperty("currentTotalCount");
      expect(response.body.data).toHaveProperty("todayCount");
      expect(response.body.data).toHaveProperty("previousDayCount");
      expect(response.body.data).toHaveProperty("difference");
      expect(response.body.data).toHaveProperty("percentageChange");
      expect(response.body.data).toHaveProperty("trend");

      expect(response.body.data.programId).toBe(programId.toString());
      expect(response.body.data.programName).toBe("Test Program");
      expect(response.body.data.currentTotalCount).toBe(3);
      expect(response.body.data.todayCount).toBe(2);
      expect(response.body.data.previousDayCount).toBe(1);
      expect(response.body.data.difference).toBe(1);
      expect(response.body.data.trend).toBe("increasing");
    });

    test("should return 400 for missing program ID", async () => {
      const response = await request(app)
        .get("/participants/program//participants/evolution")
        .expect(404); // Route not found due to empty programId
    });

    test("should return 400 for invalid days parameter", async () => {
      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: -1 })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("positive number");
    });

    test("should return 400 for non-numeric days parameter", async () => {
      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: "invalid" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("positive number");
    });

    test("should return 400 for invalid period parameter", async () => {
      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ period: "invalid" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toContain("Period must be");
    });

    test("should handle non-existent program ID", async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      
      const response = await request(app)
        .get(`/participants/program/${nonExistentId}/participants/evolution`)
        .expect(400); // Assuming ProgramNotFoundError returns 400

      expect(response.body.success).toBe(false);
    });

    test("should handle program with no participants", async () => {
      // No participants created for this test
      
      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.currentTotalCount).toBe(0);
      expect(response.body.data.todayCount).toBe(0);
      expect(response.body.data.previousDayCount).toBe(0);
      expect(response.body.data.difference).toBe(0);
      expect(response.body.data.percentageChange).toBe(0);
      expect(response.body.data.trend).toBe("stable");
    });

    test("should handle different days intervals", async () => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Create participants 7 days ago
      await Participant.create([
        {
          programId,
          fullName: "Old Participant",
          email: "old@test.com",
          phone: "+1234567893",
          status: ParticipantStatus.REGISTERED,
          createdAt: sevenDaysAgo
        }
      ]);

      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: 7 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.currentTotalCount).toBe(1);
    });

    test("should calculate percentage change correctly for zero baseline", async () => {
      const today = new Date();
      
      // Only create participants today (no participants yesterday)
      await Participant.create([
        {
          programId,
          fullName: "New Participant",
          email: "new@test.com",
          phone: "+1234567894",
          status: ParticipantStatus.REGISTERED,
          createdAt: today
        }
      ]);

      const response = await request(app)
        .get(`/participants/program/${programId}/participants/evolution`)
        .query({ days: 1 })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.todayCount).toBe(1);
      expect(response.body.data.previousDayCount).toBe(0);
      expect(response.body.data.percentageChange).toBe(100); // 100% increase from 0
      expect(response.body.data.trend).toBe("increasing");
    });
  });
}); 