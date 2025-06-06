/**
 * Phase Transition API Usage Examples
 *
 * This file demonstrates how to use the phase transition APIs
 * for managing program phases and participant statuses.
 */

const axios = require("axios");

const BASE_URL = "http://localhost:3000/api/v2/back-office/phase-transition";

/**
 * Example function to check phase status for a program
 */
async function checkPhaseStatus() {
  try {
    const programId = "6576f4a8e123456789abcdef";

    const response = await axios.get(`${BASE_URL}/status/${programId}`);

    console.log("Program Phase Status:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase status retrieved successfully",
    //   "data": {
    //     "programId": "6576f4a8e123456789abcdef",
    //     "totalProjects": 15,
    //     "phases": [
    //       {
    //         "phaseId": "657...",
    //         "phaseName": "Identification of the Beneficiaries",
    //         "startDate": "2024-01-01T00:00:00.000Z",
    //         "endDate": "2024-02-28T23:59:59.000Z",
    //         "isActive": false,
    //         "isExpired": true,
    //         "projectsInPhase": 5,
    //         "canTransition": true
    //       }
    //     ]
    //   }
    // }
  } catch (error) {
    console.error(
      "Error checking phase status:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to manually trigger preselection transition
 */
async function triggerPreselectionTransition() {
  try {
    const programId = "6576f4a8e123456789abcdef";
    const projectId = "6576f4a8e123456789abcde0";

    const response = await axios.post(
      `${BASE_URL}/preselection/${programId}/${projectId}`
    );

    console.log("Preselection Transition Result:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition to preselection completed",
    //   "data": {
    //     "success": true,
    //     "message": "Transition to preselection phase completed",
    //     "data": {
    //       "projectId": "6576f4a8e123456789abcde0",
    //       "programId": "6576f4a8e123456789abcdef",
    //       "previousPhase": "Candidature",
    //       "currentPhase": "Pre-selected"
    //     }
    //   }
    // }
  } catch (error) {
    console.error(
      "Error triggering preselection transition:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to manually trigger selection transition
 */
async function triggerSelectionTransition() {
  try {
    const programId = "6576f4a8e123456789abcdef";

    const response = await axios.post(`${BASE_URL}/selection/${programId}`);

    console.log("Selection Transition Result:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition to selection completed",
    //   "data": {
    //     "success": true,
    //     "message": "Automatic phase transitions completed",
    //     "data": {
    //       "programId": "6576f4a8e123456789abcdef",
    //       "totalProjects": 8,
    //       "successfulTransitions": 8,
    //       "failedTransitions": 0,
    //       "fromPhase": "Pre-selected",
    //       "toPhase": "Selected"
    //     }
    //   }
    // }
  } catch (error) {
    console.error(
      "Error triggering selection transition:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to process all automatic transitions
 */
async function processAllTransitions() {
  try {
    const response = await axios.post(`${BASE_URL}/process-all`);

    console.log("All Transitions Result:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Automatic phase transitions processing completed",
    //   "data": {
    //     "summary": {
    //       "totalPrograms": 5,
    //       "successfulTransitions": 3,
    //       "failedTransitions": 2
    //     },
    //     "details": [
    //       {
    //         "programId": "657...",
    //         "programName": "Innovation Program 2024",
    //         "success": true,
    //         "data": {...}
    //       }
    //     ]
    //   }
    // }
  } catch (error) {
    console.error(
      "Error processing all transitions:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to check cron job status
 */
async function checkJobStatus() {
  try {
    const response = await axios.get(`${BASE_URL}/job/status`);

    console.log("Cron Job Status:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition job status",
    //   "data": {
    //     "isScheduled": true,
    //     "isRunning": false,
    //     "nextExecution": "Daily at 2:00 AM",
    //     "timezone": "Africa/Porto-Novo"
    //   }
    // }
  } catch (error) {
    console.error(
      "Error checking job status:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to run cron job immediately
 */
async function runJobNow() {
  try {
    const response = await axios.post(`${BASE_URL}/job/run-now`);

    console.log("Manual Job Execution:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition job executed successfully",
    //   "data": {
    //     "executedAt": "2024-01-15T10:30:00.000Z",
    //     "manual": true
    //   }
    // }
  } catch (error) {
    console.error(
      "Error running job manually:",
      error.response?.data || error.message
    );
  }
}

/**
 * Example function to start cron job
 */
async function startJob() {
  try {
    const response = await axios.post(`${BASE_URL}/job/start`);

    console.log("Job Started:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition cron job started",
    //   "data": {
    //     "isScheduled": true,
    //     "isRunning": false,
    //     "nextExecution": "Daily at 2:00 AM",
    //     "timezone": "Africa/Porto-Novo"
    //   }
    // }
  } catch (error) {
    console.error("Error starting job:", error.response?.data || error.message);
  }
}

/**
 * Example function to stop cron job
 */
async function stopJob() {
  try {
    const response = await axios.post(`${BASE_URL}/job/stop`);

    console.log("Job Stopped:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Phase transition cron job stopped",
    //   "data": {
    //     "isScheduled": false,
    //     "isRunning": false,
    //     "nextExecution": null,
    //     "timezone": "Africa/Porto-Novo"
    //   }
    // }
  } catch (error) {
    console.error("Error stopping job:", error.response?.data || error.message);
  }
}

/**
 * Mark participant as ready for selection (individual status)
 */
async function markParticipantReady() {
  try {
    const participantId = "6576f4a8e123456789abcde1";

    const response = await axios.post(
      `${BASE_URL}/participant/${participantId}/ready-for-selection`
    );

    console.log("Participant Ready for Selection:", response.data);

    // Response example:
    // {
    //   "status": true,
    //   "message": "Participant marked as ready for selection",
    //   "data": {
    //     "participantId": "6576f4a8e123456789abcde1",
    //     "status": "PRESELECTED",
    //     "readyForSelection": true,
    //     "readyForSelectionAt": "2024-01-15T10:30:00.000Z"
    //   }
    // }
  } catch (error) {
    console.error(
      "Error marking participant ready:",
      error.response?.data || error.message
    );
  }
}

/**
 * Complete workflow example
 */
async function completeWorkflow() {
  console.log("=== Phase Transition Complete Workflow ===\n");

  console.log("1. Checking initial phase status...");
  await checkPhaseStatus();

  console.log("\n2. Checking cron job status...");
  await checkJobStatus();

  console.log("\n3. Running manual preselection transition...");
  await triggerPreselectionTransition();

  console.log("\n4. Marking participant as ready for selection...");
  await markParticipantReady();

  console.log("\n5. Running manual selection transition...");
  await triggerSelectionTransition();

  console.log("\n6. Processing all automatic transitions...");
  await processAllTransitions();

  console.log("\n7. Running job manually...");
  await runJobNow();

  console.log("\n8. Checking final phase status...");
  await checkPhaseStatus();

  console.log("\n=== Workflow Complete ===");
}

// Export functions for use in other files
module.exports = {
  checkPhaseStatus,
  triggerPreselectionTransition,
  triggerSelectionTransition,
  processAllTransitions,
  checkJobStatus,
  runJobNow,
  startJob,
  stopJob,
  markParticipantReady,
  completeWorkflow,
};

// Run complete workflow if this file is executed directly
if (require.main === module) {
  completeWorkflow().catch(console.error);
}
