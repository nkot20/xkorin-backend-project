const request = require("supertest");
const app = require("../../app");
const mongoose = require("mongoose");
const Program = require("../../models/Program");
const Project = require("../../models/Project");
const ProgramProject = require("../../models/ProgramProject");
const ActivitySector = require("../../models/ActivitySector");
const Usager = require("../../models/Usager");

describe("GET /activity-sector/program/:programId - Integration", () => {
  let programId, project1Id, project2Id, activitySector1Id, activitySector2Id;

  beforeAll(async () => {
    // Create test data
    const usager = new Usager({
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      password: "password123",
      phoneNumber: "123456789",
      birthDate: new Date("1990-01-01"),
      gender: "male",
      isActive: true,
    });
    await usager.save();

    // Create activity sectors
    const activitySector1 = new ActivitySector({
      ACTIVITY_SECTOR: {
        Title: {
          fr: "Technologie",
          en: "Technology",
        },
        ACTIVITY: [
          {
            NAF: "6201Z",
            activity: {
              fr: "Programmation informatique",
              en: "Computer programming",
            },
          },
        ],
      },
    });
    await activitySector1.save();
    activitySector1Id = activitySector1._id;

    const activitySector2 = new ActivitySector({
      ACTIVITY_SECTOR: {
        Title: {
          fr: "Commerce",
          en: "Commerce",
        },
        ACTIVITY: [
          {
            NAF: "4711F",
            activity: {
              fr: "Hypermarchés",
              en: "Hypermarkets",
            },
          },
        ],
      },
    });
    await activitySector2.save();
    activitySector2Id = activitySector2._id;

    // Create projects
    const project1 = new Project({
      usagerId: usager._id,
      title: "Projet Tech 1",
      activitySector: activitySector1Id,
      description: "Description du projet tech",
      location: {
        city: ["Paris"],
        department: ["75"],
        region: ["Île-de-France"],
        country: ["France"],
        installationSites: ["Paris"],
      },
      marketAvailability: {
        local: true,
      },
      financingNeeds: 50000,
    });
    await project1.save();
    project1Id = project1._id;

    const project2 = new Project({
      usagerId: usager._id,
      title: "Projet Commerce 1",
      activitySector: activitySector2Id,
      description: "Description du projet commerce",
      location: {
        city: ["Lyon"],
        department: ["69"],
        region: ["Auvergne-Rhône-Alpes"],
        country: ["France"],
        installationSites: ["Lyon"],
      },
      marketAvailability: {
        regional: true,
      },
      financingNeeds: 75000,
    });
    await project2.save();
    project2Id = project2._id;

    // Create a third project with the same activity sector as project1
    const project3 = new Project({
      usagerId: usager._id,
      title: "Projet Tech 2",
      activitySector: activitySector1Id,
      description: "Deuxième projet tech",
      location: {
        city: ["Marseille"],
        department: ["13"],
        region: ["Provence-Alpes-Côte d'Azur"],
        country: ["France"],
        installationSites: ["Marseille"],
      },
      marketAvailability: {
        national: true,
      },
      financingNeeds: 30000,
    });
    await project3.save();

    // Create program
    const program = new Program({
      name: "Programme Test",
      aim: "formation",
      generalObjectives: "Objectifs généraux",
      status: "open",
    });
    await program.save();
    programId = program._id;

    // Create program-project relationships
    await ProgramProject.create({
      programId: programId,
      projectId: project1Id,
    });

    await ProgramProject.create({
      programId: programId,
      projectId: project2Id,
    });

    await ProgramProject.create({
      programId: programId,
      projectId: project3._id,
    });
  });

  afterAll(async () => {
    // Clean up test data
    await Program.deleteMany({});
    await Project.deleteMany({});
    await ProgramProject.deleteMany({});
    await ActivitySector.deleteMany({});
    await Usager.deleteMany({});
  });

  describe("Success cases", () => {
    test("should return activity sectors with correct counts", async () => {
      const response = await request(app)
        .get(`/activity-sector/program/${programId}`)
        .expect(200);

      expect(response.body).toEqual({
        success: true,
        message: "Activity sectors by program retrieved successfully",
        data: expect.arrayContaining([
          expect.objectContaining({
            _id: activitySector1Id.toString(),
            "ACTIVITY_SECTOR.Title.fr": "Technologie",
            "ACTIVITY_SECTOR.Title.en": "Technology",
            number: 2, // Two projects with this activity sector
          }),
          expect.objectContaining({
            _id: activitySector2Id.toString(),
            "ACTIVITY_SECTOR.Title.fr": "Commerce",
            "ACTIVITY_SECTOR.Title.en": "Commerce",
            number: 1, // One project with this activity sector
          }),
        ]),
      });

      // Verify the data is sorted by count (descending)
      expect(response.body.data[0].number).toBeGreaterThanOrEqual(
        response.body.data[1].number
      );
    });
  });

  describe("Error cases", () => {
    test("should return 404 for non-existent program", async () => {
      const nonExistentProgramId = new mongoose.Types.ObjectId();

      const response = await request(app)
        .get(`/activity-sector/program/${nonExistentProgramId}`)
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Programme non trouvé",
      });
    });

    test("should return 400 for invalid program ID format", async () => {
      const response = await request(app)
        .get("/activity-sector/program/invalid-id")
        .expect(400);

      expect(response.body).toEqual({
        success: false,
        code: "INVALID_PROGRAM_ID",
        message: "Invalid program ID format",
      });
    });

    test("should return 400 when program ID is missing", async () => {
      const response = await request(app)
        .get("/activity-sector/program/")
        .expect(404); // Express route will return 404 for missing parameter
    });
  });

  describe("Empty program", () => {
    test("should return 404 for program with no projects", async () => {
      // Create a program with no projects
      const emptyProgram = new Program({
        name: "Programme Vide",
        aim: "formation",
        generalObjectives: "Aucun projet",
        status: "open",
      });
      await emptyProgram.save();

      const response = await request(app)
        .get(`/activity-sector/program/${emptyProgram._id}`)
        .expect(404);

      expect(response.body).toEqual({
        success: false,
        code: "PROGRAM_NOT_FOUND",
        message: "Programme non trouvé",
      });

      // Clean up
      await Program.findByIdAndDelete(emptyProgram._id);
    });
  });
}); 