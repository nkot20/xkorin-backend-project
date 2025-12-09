/**
 * Script to seed Phase 1 actions (Identification of Beneficiaries)
 * This script creates actions for the 3 steps of Phase 1:
 * 1. Candidature
 * 2. Présélection (Pre-selection)
 * 3. Sélection (Selection)
 */

const mongoose = require("mongoose");
const Action = require("../models/Action");
const Step = require("../models/Step");
const Phase = require("../models/Phase");
const logger = require("../logger");

async function seedPhase1Actions() {
  try {
    logger.info("Starting Phase 1 actions seeding...");

    // 1. Find Phase 1: "Identification of the Beneficiaries"
    const phase1 = await Phase.findOne({
      name: { $regex: /identification.*beneficiaries/i },
    });

    if (!phase1) {
      logger.error("Phase 'Identification of the Beneficiaries' not found!");
      return;
    }

    logger.info(`Found Phase 1: ${phase1.name} (${phase1._id})`);

    // 2. Find the 3 steps in Phase 1
    const candidatureStep = await Step.findOne({
      phaseId: phase1._id,
      name: { $regex: /candidature|application/i },
    });

    const preselectionStep = await Step.findOne({
      phaseId: phase1._id,
      name: { $regex: /pre.?selected/i },
    });

    const selectionStep = await Step.findOne({
      phaseId: phase1._id,
      name: { $regex: /^selected$/i },
    });

    if (!candidatureStep || !preselectionStep || !selectionStep) {
      logger.error("One or more steps not found!");
      logger.info(
        `Candidature: ${!!candidatureStep}, Preselection: ${!!preselectionStep}, Selection: ${!!selectionStep}`
      );
      return;
    }

    logger.info("Found all 3 steps:");
    logger.info(`  - Candidature: ${candidatureStep.name}`);
    logger.info(`  - Preselection: ${preselectionStep.name}`);
    logger.info(`  - Selection: ${selectionStep.name}`);

    // ==========================================
    // 3. CREATE ACTIONS FOR CANDIDATURE STEP
    // ==========================================
    logger.info("\n=== Creating Candidature Actions ===");

    // Action: Fill the form (pending_action)
    const fillFormAction = await Action.create({
      label: "Fill the form",
      status: "enabled",
      actionState: "Please submit your application form.",
      type: "OPEN_APPLICATION_MODAL",
      params: {},
    });
    logger.info(`Created action: ${fillFormAction.label}`);

    // Action: View my application (completed)
    const viewSubmissionAction = await Action.create({
      label: "View my application",
      status: "enabled",
      actionState: "Your application has been validated.",
      type: "OPEN_VIEW_SUBMISSION_MODAL",
      params: {},
    });
    logger.info(`Created action: ${viewSubmissionAction.label}`);

    // Update Candidature Step with actions
    candidatureStep.actionsByStatus = new Map([
      ["pending_action", [fillFormAction._id]],
      ["completed", [viewSubmissionAction._id]],
    ]);
    await candidatureStep.save();
    logger.info("✓ Candidature step updated with actions");

    // ==========================================
    // 4. CREATE ACTIONS FOR PRESELECTION STEP
    // ==========================================
    logger.info("\n=== Creating Preselection Actions ===");

    // Action: Start evaluation (pending_action - no CI)
    const startEvaluationAction = await Action.create({
      label: "Start evaluation",
      status: "enabled",
      actionState: "An evaluation is required.",
      type: "GOTO_EVALUATION_FORM",
      params: {
        // projectId will be injected dynamically
      },
    });
    logger.info(`Created action: ${startEvaluationAction.label}`);

    // Action: View my confidence index (completed)
    const viewConfidenceIndexAction = await Action.create({
      label: "View my confidence index",
      status: "enabled",
      actionState: "Evaluation completed. Index: {score}.",
      type: "GOTO_EVALUATION_RESULTS",
      params: {
        // projectId will be injected dynamically
      },
    });
    logger.info(`Created action: ${viewConfidenceIndexAction.label}`);

    // Update Preselection Step with actions
    preselectionStep.actionsByStatus = new Map([
      ["pending_action", [startEvaluationAction._id]],
      ["completed", [viewConfidenceIndexAction._id]],
    ]);
    await preselectionStep.save();
    logger.info("✓ Preselection step updated with actions");

    // ==========================================
    // 5. CREATE ACTIONS FOR SELECTION STEP
    // ==========================================
    logger.info("\n=== Creating Selection Actions ===");

    // Action: Submit my needs (pending_action)
    const submitNeedsAction = await Action.create({
      label: "Submit my needs",
      status: "enabled",
      actionState: "Submit your needs before the jury.",
      type: "GOTO_NEEDS_FORM",
      params: {
        // candidatureId will be injected dynamically
      },
    });
    logger.info(`Created action: ${submitNeedsAction.label}`);

    // Action: View my submitted needs (pending_review)
    const viewSubmittedNeedsAction = await Action.create({
      label: "View my submitted needs",
      status: "enabled",
      actionState: "Jury date: {juryDate}.",
      type: "GOTO_VIEW_NEEDS",
      params: {
        // programId will be injected dynamically
      },
    });
    logger.info(`Created action: ${viewSubmittedNeedsAction.label}`);

    // Update Selection Step with actions
    selectionStep.actionsByStatus = new Map([
      ["pending_action", [submitNeedsAction._id]],
      ["pending_review", [viewSubmittedNeedsAction._id]],
    ]);
    await selectionStep.save();
    logger.info("✓ Selection step updated with actions");

    // ==========================================
    // 6. SUMMARY
    // ==========================================
    logger.info("\n=== Summary ===");
    logger.info(`✓ Created ${8} actions`);
    logger.info(`✓ Updated ${3} steps with actionsByStatus`);
    logger.info("\nPhase 1 actions seeding completed successfully!");

    return {
      success: true,
      actionsCreated: 8,
      stepsUpdated: 3,
    };
  } catch (error) {
    logger.error("Error seeding Phase 1 actions:", error);
    throw error;
  }
}

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.DB_URI);
    logger.info("✅ Connected to MongoDB");
  } catch (error) {
    logger.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

// Run the script if called directly
if (require.main === module) {
  require("dotenv").config();

  (async () => {
    try {
      await connectDB();
      await seedPhase1Actions();
      await mongoose.connection.close();
      logger.info("✅ Database connection closed");
      process.exit(0);
    } catch (error) {
      logger.error("Script failed:", error);
      process.exit(1);
    }
  })();
}

module.exports = seedPhase1Actions;
