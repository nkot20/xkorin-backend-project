const request = require("supertest");
const app = require("../../../app");
const mongoose = require("mongoose");
const Project = require("../../../models/Project");
const Usager = require("../../../models/Usager");
const User = require("../../../models/User");
const ActivitySector = require("../../../models/ActivitySector");
const jwt = require("jsonwebtoken");

describe("Project Update Integration Tests", () => {
  let authToken;
  let testUser;
  let testUsager;
  let testProject;
  let testActivitySector;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_TEST_URI || "mongodb://localhost:27017/xkorin-test");
    }
  });

  beforeEach(async () => {
    // Clean up collections
    await User.deleteMany({});
    await Usager.deleteMany({});
    await Project.deleteMany({});
    await ActivitySector.deleteMany({});

    // Create test activity sector
    testActivitySector = await ActivitySector.create({
      name: "Technology",
      description: "Tech sector"
    });

    // Create test user
    testUser = await User.create({
      email: "testuser@example.com",
      password: "hashedpassword",
      isEmailConfirmed: true
    });

    // Create test usager
    testUsager = await Usager.create({
      user_id: [testUser._id],
      matrimonial_status: "Single",
      level_of_education: "Masters",
      mobile_no: "1234567890",
      birthdate: new Date("1990-01-01"),
      gender: "Male"
    });

    // Create test project
    testProject = await Project.create({
      usagerId: testUsager._id,
      title: "Original Project Title",
      description: "Original project description",
      activitySector: testActivitySector._id,
      location: {
        city: ["Paris"],
        department: ["75"],
        region: ["Île-de-France"],
        country: ["France"],
        installationSites: ["Main Site"]
      },
      marketAvailability: {
        local: true,
        departmental: false,
        regional: false,
        national: false,
        international: false
      },
      hasBusinessPlan: false,
      financingNeeds: 100000
    });

    // Generate auth token
    authToken = jwt.sign(
      { id: testUser._id },
      process.env.JWT_SECRET || "test-secret",
      { expiresIn: "1h" }
    );
  });

  afterEach(async () => {
    // Clean up after each test
    await User.deleteMany({});
    await Usager.deleteMany({});
    await Project.deleteMany({});
    await ActivitySector.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe("PUT /api/projects/:id", () => {
    describe("Successful updates", () => {
      it("should update project title successfully", async () => {
        const updateData = {
          title: "Updated Project Title"
        };

        const response = await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        expect(response.body).toHaveProperty("title", "Updated Project Title");
        expect(response.body).toHaveProperty("description", "Original project description"); // Unchanged
        expect(response.body).toHaveProperty("_id", testProject._id.toString());

        // Verify in database
        const updatedProject = await Project.findById(testProject._id);
        expect(updatedProject.title).toBe("Updated Project Title");
      });

      it("should update multiple fields successfully", async () => {
        const updateData = {
          title: "New Title",
          description: "New Description",
          financingNeeds: 200000,
          hasBusinessPlan: true,
          marketAvailability: {
            local: true,
            regional: true,
            national: true
          }
        };

        const response = await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        expect(response.body.title).toBe("New Title");
        expect(response.body.description).toBe("New Description");
        expect(response.body.financingNeeds).toBe(200000);
        expect(response.body.hasBusinessPlan).toBe(true);
        expect(response.body.marketAvailability.local).toBe(true);
        expect(response.body.marketAvailability.regional).toBe(true);
        expect(response.body.marketAvailability.national).toBe(true);
      });

      it("should update location successfully", async () => {
        const updateData = {
          location: {
            city: ["Lyon", "Marseille"],
            department: ["69", "13"],
            region: ["Auvergne-Rhône-Alpes", "Provence-Alpes-Côte d'Azur"],
            country: ["France"],
            installationSites: ["Site A", "Site B"]
          }
        };

        const response = await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        expect(response.body.location.city).toEqual(["Lyon", "Marseille"]);
        expect(response.body.location.department).toEqual(["69", "13"]);
        expect(response.body.location.installationSites).toEqual(["Site A", "Site B"]);
      });
    });

    describe("Authentication and authorization", () => {
      it("should return 401 without authorization token", async () => {
        const updateData = { title: "Updated Title" };

        await request(app)
          .put(`/api/projects/${testProject._id}`)
          .send(updateData)
          .expect(401);
      });

      it("should return 401 with invalid token", async () => {
        const updateData = { title: "Updated Title" };

        await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", "Bearer invalid-token")
          .send(updateData)
          .expect(401);
      });

      it("should return 401 when user tries to update another user's project", async () => {
        // Create another user
        const anotherUser = await User.create({
          email: "anotheruser@example.com",
          password: "hashedpassword",
          isEmailConfirmed: true
        });

        const anotherUsager = await Usager.create({
          user_id: [anotherUser._id],
          matrimonial_status: "Single",
          level_of_education: "Masters"
        });

        // Create project owned by another user
        const anotherProject = await Project.create({
          usagerId: anotherUsager._id,
          title: "Another User's Project",
          description: "Description",
          activitySector: testActivitySector._id,
          location: {
            city: ["Paris"],
            department: ["75"],
            region: ["Île-de-France"],
            country: ["France"],
            installationSites: ["Site"]
          },
          financingNeeds: 50000
        });

        const updateData = { title: "Trying to hack" };

        await request(app)
          .put(`/api/projects/${anotherProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(401);
      });
    });

    describe("Validation errors", () => {
      it("should return 400 when body is empty", async () => {
        await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send({})
          .expect(400);
      });

      it("should return 422 when data format is invalid", async () => {
        const updateData = {
          financingNeeds: "not-a-number" // Invalid format
        };

        await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(422);
      });

      it("should return 404 when project doesn't exist", async () => {
        const nonExistentId = new mongoose.Types.ObjectId();
        const updateData = { title: "Updated Title" };

        await request(app)
          .put(`/api/projects/${nonExistentId}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(404);
      });

      it("should return 404 when project ID is invalid", async () => {
        const updateData = { title: "Updated Title" };

        await request(app)
          .put("/api/projects/invalid-id")
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(404);
      });
    });

    describe("Data integrity", () => {
      it("should maintain unchanged fields", async () => {
        const originalProject = await Project.findById(testProject._id);
        
        const updateData = {
          title: "Only Title Changed"
        };

        const response = await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        // Verify only title changed
        expect(response.body.title).toBe("Only Title Changed");
        expect(response.body.description).toBe(originalProject.description);
        expect(response.body.financingNeeds).toBe(originalProject.financingNeeds);
        expect(response.body.hasBusinessPlan).toBe(originalProject.hasBusinessPlan);
      });

      it("should update timestamp", async () => {
        const originalProject = await Project.findById(testProject._id);
        const originalUpdatedAt = originalProject.updatedAt;

        // Wait a bit to ensure timestamp difference
        await new Promise(resolve => setTimeout(resolve, 10));

        const updateData = { title: "Updated Title" };

        await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        const updatedProject = await Project.findById(testProject._id);
        expect(updatedProject.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
      });
    });

    describe("Response format", () => {
      it("should return complete project object", async () => {
        const updateData = { title: "Updated Title" };

        const response = await request(app)
          .put(`/api/projects/${testProject._id}`)
          .set("Authorization", `Bearer ${authToken}`)
          .send(updateData)
          .expect(200);

        // Verify response structure
        expect(response.body).toHaveProperty("_id");
        expect(response.body).toHaveProperty("usagerId");
        expect(response.body).toHaveProperty("title");
        expect(response.body).toHaveProperty("description");
        expect(response.body).toHaveProperty("activitySector");
        expect(response.body).toHaveProperty("location");
        expect(response.body).toHaveProperty("marketAvailability");
        expect(response.body).toHaveProperty("hasBusinessPlan");
        expect(response.body).toHaveProperty("financingNeeds");
        expect(response.body).toHaveProperty("createdAt");
        expect(response.body).toHaveProperty("updatedAt");
      });
    });
  });
});