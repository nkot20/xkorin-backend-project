const axios = require("axios");

// Configuration
const BASE_URL = "http://localhost:3000/api";
const PROGRAM_ID = "507f1f77bcf86cd799439011"; // Example program ID

/**
 * Example: Get projects for selection by jury
 * This endpoint returns all projects that are in the "selection" step
 * after being preselected (having their confidence index calculated)
 */
async function getProjectsForSelection() {
  try {
    console.log("=== Getting Projects for Selection ===\n");

    const response = await axios.get(
      `${BASE_URL}/programs/${PROGRAM_ID}/jury/projects-for-selection`
    );

    console.log("✅ Projects retrieved successfully!");
    console.log("📊 Statistics:");
    console.log(
      `   - Total projects: ${response.data.data.statistics.totalProjects}`
    );
    console.log(
      `   - Average confidence score: ${response.data.data.statistics.averageConfidenceScore}`
    );
    console.log(
      `   - Ready for evaluation: ${response.data.data.statistics.readyForEvaluation}`
    );
    console.log(
      `   - Projects with improvements: ${response.data.data.statistics.projectsWithImprovement}`
    );

    console.log("\n🏢 Program Information:");
    console.log(`   - Name: ${response.data.data.program.name}`);
    console.log(`   - Acronym: ${response.data.data.program.acronym}`);

    console.log("\n📋 Projects List:");
    response.data.data.projects.forEach((project, index) => {
      console.log(`\n${index + 1}. ${project.project.title}`);
      console.log(`   Promoter: ${project.promoter?.name || "N/A"}`);
      console.log(
        `   Confidence Score: ${project.evaluationReadiness.confidenceScore}`
      );
      console.log(
        `   Financing Needs: €${
          project.project.financingNeeds?.toLocaleString() || "N/A"
        }`
      );
      console.log(
        `   Activity Sector: ${project.project.activitySector?.name || "N/A"}`
      );
      console.log(
        `   Has Business Plan: ${
          project.project.hasBusinessPlan ? "Yes" : "No"
        }`
      );

      // Show indices information
      if (project.indices.initial && project.indices.last) {
        const improvement = project.indices.improvements[0];
        console.log(
          `   Progress: ${project.indices.initial.score} → ${
            project.indices.last.score
          } (${improvement.improvement > 0 ? "+" : ""}${
            improvement.improvement
          })`
        );
      } else if (project.indices.initial) {
        console.log(`   Initial Score: ${project.indices.initial.score}`);
      } else if (project.indices.last) {
        console.log(`   Current Score: ${project.indices.last.score}`);
      }
    });

    // Response structure example:
    /*
    {
      "success": true,
      "message": "Projects for selection retrieved successfully",
      "data": {
        "success": true,
        "program": {
          "id": "507f1f77bcf86cd799439011",
          "name": "Innovation Program 2024",
          "acronym": "INNOV2024",
          "description": "Supporting innovative projects"
        },
        "selectionPhase": {
          "phaseId": "507f1f77bcf86cd799439012",
          "phaseName": "Identification of the Beneficiaries",
          "stepId": "507f1f77bcf86cd799439013",
          "stepName": "Selected"
        },
        "projects": [
          {
            "programProjectId": "507f1f77bcf86cd799439014",
            "project": {
              "id": "507f1f77bcf86cd799439015",
              "title": "Smart Agriculture Platform",
              "description": "IoT solution for precision farming",
              "financingNeeds": 150000,
              "location": {
                "city": ["Paris"],
                "department": ["75"],
                "region": ["Île-de-France"],
                "country": ["France"]
              },
              "marketAvailability": {
                "local": true,
                "departmental": true,
                "regional": false,
                "national": false,
                "international": false
              },
              "hasBusinessPlan": true,
              "activitySector": {
                "id": "507f1f77bcf86cd799439016",
                "name": "Agriculture & Technology",
                "description": "Agricultural innovation"
              }
            },
            "promoter": {
              "name": "Jean Dupont",
              "email": "jean.dupont@example.com",
              "mobile": "+33123456789",
              "function": "Agricultural Engineer"
            },
            "participant": {
              "id": "507f1f77bcf86cd799439017",
              "status": "preselected",
              "registeredAt": "2024-01-15T10:30:00.000Z",
              "preselectedAt": "2024-01-20T14:45:00.000Z",
              "eligibilityPercentage": 85
            },
            "indices": {
              "initial": {
                "examId": "507f1f77bcf86cd799439018",
                "score": 72.5,
                "calculatedAt": "2024-01-15T10:30:00.000Z"
              },
              "audited": null,
              "last": {
                "examId": "507f1f77bcf86cd799439019",
                "score": 78.3,
                "calculatedAt": "2024-01-20T14:45:00.000Z"
              },
              "improvements": [
                {
                  "type": "initial_to_last",
                  "improvement": 5.8,
                  "percentage": 8.0
                }
              ]
            },
            "selectionStatus": {
              "stepId": "507f1f77bcf86cd799439013",
              "stepName": "Selected",
              "status": "in_progress",
              "enteredSelectionAt": "2024-01-20T14:45:00.000Z"
            },
            "evaluationReadiness": {
              "hasInitialIndex": true,
              "hasLastIndex": true,
              "isReadyForEvaluation": true,
              "confidenceScore": 78.3
            }
          }
        ],
        "statistics": {
          "totalProjects": 15,
          "averageConfidenceScore": 74.2,
          "projectsWithInitialIndex": 15,
          "projectsWithLastIndex": 12,
          "projectsWithImprovement": 8,
          "readyForEvaluation": 15,
          "activitySectors": ["Agriculture & Technology", "Digital Innovation", "Green Energy"]
        },
        "generatedAt": "2024-01-21T09:00:00.000Z"
      }
    }
    */
  } catch (error) {
    console.error(
      "❌ Error getting projects for selection:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example: Filter projects by confidence score
 */
async function getHighConfidenceProjects(minScore = 75) {
  try {
    const response = await axios.get(
      `${BASE_URL}/programs/${PROGRAM_ID}/jury/projects-for-selection`
    );

    const highConfidenceProjects = response.data.data.projects.filter(
      (project) => project.evaluationReadiness.confidenceScore >= minScore
    );

    console.log(`\n🎯 High Confidence Projects (Score ≥ ${minScore}):`);
    console.log(
      `Found ${highConfidenceProjects.length} out of ${response.data.data.projects.length} projects`
    );

    highConfidenceProjects.forEach((project, index) => {
      console.log(
        `${index + 1}. ${project.project.title} - Score: ${
          project.evaluationReadiness.confidenceScore
        }`
      );
    });
  } catch (error) {
    console.error(
      "Error filtering projects:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example: Get projects by activity sector
 */
async function getProjectsBySector(targetSector) {
  try {
    const response = await axios.get(
      `${BASE_URL}/programs/${PROGRAM_ID}/jury/projects-for-selection`
    );

    const sectorProjects = response.data.data.projects.filter((project) =>
      project.project.activitySector?.name
        .toLowerCase()
        .includes(targetSector.toLowerCase())
    );

    console.log(`\n🏭 Projects in "${targetSector}" sector:`);
    console.log(`Found ${sectorProjects.length} projects`);

    sectorProjects.forEach((project, index) => {
      console.log(`${index + 1}. ${project.project.title}`);
      console.log(`   Sector: ${project.project.activitySector?.name}`);
      console.log(`   Score: ${project.evaluationReadiness.confidenceScore}`);
    });
  } catch (error) {
    console.error(
      "Error filtering by sector:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example workflow for jury evaluation
 */
async function juryEvaluationWorkflow() {
  console.log("=== Jury Evaluation Workflow ===\n");

  console.log("1. Getting all projects for selection...");
  const projectsResponse = await getProjectsForSelection();

  console.log("\n2. Filtering high-confidence projects...");
  await getHighConfidenceProjects(75);

  console.log("\n3. Analyzing projects by sector...");
  await getProjectsBySector("technology");

  console.log("\n4. Getting detailed view of a specific project...");
  // Use first project ID for example (in real scenario, this would be provided)
  const exampleProjectId = "507f1f77bcf86cd799439015";
  await getProjectDetail(exampleProjectId);

  console.log("\n=== Evaluation Complete ===");
}

/**
 * Example: Get detailed information about a specific project
 */
async function getProjectDetail(projectId) {
  try {
    console.log(`\n=== Getting Project Detail for ${projectId} ===\n`);

    const response = await axios.get(
      `${BASE_URL}/programs/${PROGRAM_ID}/jury/project/${projectId}/detail`
    );

    console.log("✅ Project detail retrieved successfully!");
    const project = response.data.data;

    console.log("\n🏢 Program Information:");
    console.log(`   - Name: ${project.program.name}`);
    console.log(`   - Acronym: ${project.program.acronym}`);

    console.log("\n📋 Project Details:");
    console.log(`   - Title: ${project.project.title}`);
    console.log(
      `   - Description: ${project.project.description.substring(0, 100)}...`
    );
    console.log(
      `   - Financing Needs: €${project.project.financingNeeds?.toLocaleString()}`
    );
    console.log(
      `   - Has Business Plan: ${
        project.project.hasBusinessPlan ? "Yes" : "No"
      }`
    );
    console.log(
      `   - Activity Sector: ${project.project.activitySector?.name || "N/A"}`
    );

    console.log("\n📍 Location:");
    console.log(`   - Cities: ${project.project.location.city.join(", ")}`);
    console.log(`   - Regions: ${project.project.location.region.join(", ")}`);
    console.log(
      `   - Countries: ${project.project.location.country.join(", ")}`
    );

    console.log("\n🎯 Market Availability:");
    Object.entries(project.project.marketAvailability).forEach(
      ([level, available]) => {
        console.log(
          `   - ${level.charAt(0).toUpperCase() + level.slice(1)}: ${
            available ? "Yes" : "No"
          }`
        );
      }
    );

    console.log("\n📊 Evaluation Metrics:");
    console.log(
      `   - Current Confidence Score: ${project.evaluation.confidenceScore}`
    );
    console.log(
      `   - Has Been Audited: ${
        project.evaluation.hasBeenAudited ? "Yes" : "No"
      }`
    );
    console.log(
      `   - Total Evaluations: ${project.evaluation.totalEvaluations}`
    );

    if (project.evaluation.indices.initial) {
      console.log(
        `   - Initial Score: ${project.evaluation.indices.initial.score}`
      );
    }
    if (project.evaluation.indices.last) {
      console.log(
        `   - Latest Score: ${project.evaluation.indices.last.score}`
      );
    }
    if (project.evaluation.indices.improvements.length > 0) {
      const improvement = project.evaluation.indices.improvements[0];
      console.log(
        `   - Improvement: ${improvement.improvement > 0 ? "+" : ""}${
          improvement.improvement
        } (${improvement.percentage}%)`
      );
    }

    console.log("\n📈 Selection Status:");
    console.log(`   - Phase: ${project.selectionStatus.phaseName}`);
    console.log(`   - Step: ${project.selectionStatus.stepName}`);
    console.log(`   - Status: ${project.selectionStatus.status}`);
    console.log(
      `   - Entered Selection: ${new Date(
        project.selectionStatus.enteredSelectionAt
      ).toLocaleDateString()}`
    );

    if (project.participantStatus) {
      console.log("\n👤 Participant Status (Anonymous):");
      console.log(`   - Status: ${project.participantStatus.status}`);
      console.log(
        `   - Eligibility: ${project.participantStatus.eligibilityPercentage}%`
      );
      if (project.participantStatus.preselectedAt) {
        console.log(
          `   - Preselected: ${new Date(
            project.participantStatus.preselectedAt
          ).toLocaleDateString()}`
        );
      }
    }

    if (project.evaluation.auditTrail.length > 0) {
      console.log("\n🔍 Audit Trail:");
      project.evaluation.auditTrail.forEach((audit, index) => {
        console.log(
          `   ${index + 1}. Score: ${audit.score} (${new Date(
            audit.auditedAt
          ).toLocaleDateString()})`
        );
      });
    }

    console.log("\n📅 Timeline:");
    console.log(
      `   - Project Submitted: ${new Date(
        project.metadata.submissionDate
      ).toLocaleDateString()}`
    );
    console.log(
      `   - Last Updated: ${new Date(
        project.metadata.lastUpdateDate
      ).toLocaleDateString()}`
    );

    /* Response structure example:
    {
      "success": true,
      "message": "Project detail retrieved successfully",
      "data": {
        "programProjectId": "507f1f77bcf86cd799439014",
        "program": {
          "id": "507f1f77bcf86cd799439011",
          "name": "Innovation Program 2024",
          "acronym": "INNOV2024",
          "description": "Supporting innovative projects"
        },
        "project": {
          "id": "507f1f77bcf86cd799439015",
          "title": "Smart Agriculture Platform",
          "description": "IoT solution for precision farming that helps farmers optimize their crop yields through real-time monitoring and data analytics.",
          "financingNeeds": 150000,
          "location": {
            "city": ["Paris", "Lyon"],
            "department": ["75", "69"],
            "region": ["Île-de-France", "Auvergne-Rhône-Alpes"],
            "country": ["France"],
            "installationSites": ["Farm locations in rural areas"]
          },
          "marketAvailability": {
            "local": true,
            "departmental": true,
            "regional": false,
            "national": false,
            "international": false
          },
          "hasBusinessPlan": true,
          "createdAt": "2024-01-15T10:30:00.000Z",
          "updatedAt": "2024-01-20T14:45:00.000Z",
          "activitySector": {
            "id": "507f1f77bcf86cd799439016",
            "name": "Agriculture & Technology",
            "description": "Agricultural innovation and technology solutions"
          }
        },
        "evaluation": {
          "indices": {
            "initial": {
              "examId": "507f1f77bcf86cd799439018",
              "score": 72.5,
              "calculatedAt": "2024-01-15T10:30:00.000Z"
            },
            "audited": null,
            "last": {
              "examId": "507f1f77bcf86cd799439019",
              "score": 78.3
            },
            "improvements": [
              {
                "type": "initial_to_last",
                "improvement": 5.8,
                "percentage": 8.0
              }
            ]
          },
          "auditTrail": [],
          "confidenceScore": 78.3,
          "hasBeenAudited": false,
          "totalEvaluations": 2
        },
        "selectionStatus": {
          "phaseId": "507f1f77bcf86cd799439012",
          "phaseName": "Identification of the Beneficiaries",
          "stepId": "507f1f77bcf86cd799439013",
          "stepName": "Selected",
          "status": "in_progress",
          "enteredSelectionAt": "2024-01-20T14:45:00.000Z"
        },
        "participantStatus": {
          "status": "preselected",
          "registeredAt": "2024-01-15T10:30:00.000Z",
          "preselectedAt": "2024-01-20T14:45:00.000Z",
          "eligibilityPercentage": 85
        },
        "metadata": {
          "submissionDate": "2024-01-15T10:30:00.000Z",
          "lastUpdateDate": "2024-01-20T14:45:00.000Z",
          "dataGeneratedAt": "2024-01-21T09:00:00.000Z"
        }
      }
    }
    */
  } catch (error) {
    console.error(
      "❌ Error getting project detail:",
      error.response?.data || error.message
    );
  }
}

// Export functions for use in other files
module.exports = {
  getProjectsForSelection,
  getHighConfidenceProjects,
  getProjectsBySector,
  juryEvaluationWorkflow,
  getProjectDetail,
};

// Run workflow if this file is executed directly
if (require.main === module) {
  juryEvaluationWorkflow().catch(console.error);
}
