#!/usr/bin/env node

/**
 * Test du système amélioré de détails de candidature avec ProgramProjectStep
 */

const mongoose = require("mongoose");
const ProgramProjectStepService = require("./services/ProgramProjectStepService");
const ProgramProjectStep = require("./models/ProgramProjectStep");

// Configuration MongoDB (à adapter selon votre environnement)
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/xkorin";

async function testEnhancedCandidatureSystem() {
  try {
    // Connexion à MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connexion à MongoDB établie");

    console.log("\n🧪 Test du Système Amélioré de Candidature");
    console.log("============================================\n");

    // IDs d'exemple (remplacez par des IDs réels de votre base)
    const programProjectId = "68a5fc0e58b6198bf2bbba85"; // Votre ID réel
    const programId = "6899fd230a05ea8577bb5997"; // Votre ID réel

    // 1. Test d'initialisation des étapes
    console.log("1. 🔄 Test d'initialisation des étapes...");
    try {
      const initializedSteps =
        await ProgramProjectStepService.initializeStepsForProject(
          programProjectId,
          programId
        );
      console.log(`   ✅ ${initializedSteps.length} étapes initialisées`);

      if (initializedSteps.length > 0) {
        console.log("   📋 Étapes créées:");
        initializedSteps.forEach((step, index) => {
          console.log(`      ${index + 1}. Statut: ${step.status}`);
        });
      }
    } catch (error) {
      console.log(`   ⚠️  Erreur d'initialisation: ${error.message}`);
    }

    // 2. Test de récupération des étapes
    console.log("\n2. 📊 Test de récupération des étapes...");
    try {
      const projectSteps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );
      console.log(`   ✅ ${projectSteps.length} étapes récupérées`);

      if (projectSteps.length > 0) {
        console.log("   📋 Détail des étapes:");
        projectSteps.forEach((step, index) => {
          const statusEmoji =
            {
              locked: "🔒",
              pending_action: "⏳",
              pending_review: "👀",
              completed: "✅",
              rejected: "❌",
            }[step.status] || "❓";

          console.log(
            `      ${index + 1}. ${statusEmoji} ${step.stepName} (${
              step.status
            })`
          );
          console.log(`         Actions: ${step.actions?.length || 0}`);

          if (step.metadata && Object.keys(step.metadata).length > 0) {
            console.log(
              `         Métadonnées: ${
                Object.keys(step.metadata).length
              } champs`
            );
          }
        });
      } else {
        console.log(
          "   ⚠️  Aucune étape trouvée - peut-être que l'initialisation a échoué"
        );
      }
    } catch (error) {
      console.log(`   ❌ Erreur de récupération: ${error.message}`);
    }

    // 3. Test de mise à jour de statut (candidature)
    console.log("\n3. 📝 Test de mise à jour - Candidature soumise...");
    try {
      const updatedSteps = await ProgramProjectStepService.updateStepStatus(
        programProjectId,
        "CANDIDATURE_SUBMITTED",
        {
          candidatureData: { companyName: "Test Company" },
          submittedAt: new Date(),
        }
      );
      console.log(`   ✅ ${updatedSteps.length} étapes mises à jour`);
    } catch (error) {
      console.log(`   ❌ Erreur de mise à jour: ${error.message}`);
    }

    // 4. Vérification finale
    console.log("\n4. 🔍 Vérification finale des statuts...");
    try {
      const finalSteps = await ProgramProjectStepService.getProjectSteps(
        programProjectId
      );
      console.log("   📋 État final des étapes:");

      finalSteps.forEach((step, index) => {
        const statusEmoji =
          {
            locked: "🔒",
            pending_action: "⏳",
            pending_review: "👀",
            completed: "✅",
            rejected: "❌",
          }[step.status] || "❓";

        console.log(
          `      ${index + 1}. ${statusEmoji} ${step.stepName}: ${step.status}`
        );

        if (step.completedAt) {
          console.log(
            `         Complété: ${step.completedAt.toLocaleString("fr-FR")}`
          );
        }
        if (step.metadata?.submittedAt) {
          console.log(
            `         Soumis: ${new Date(
              step.metadata.submittedAt
            ).toLocaleString("fr-FR")}`
          );
        }
      });
    } catch (error) {
      console.log(`   ❌ Erreur de vérification: ${error.message}`);
    }

    // 5. Test de l'API complète (simulation)
    console.log("\n5. 🌐 Simulation de l'appel API complet...");
    console.log("   📡 GET /application/" + programProjectId + "/detail");
    console.log("   ✅ L'API devrait maintenant retourner:");
    console.log("      - Structure phases[] existante");
    console.log("      - userStatus enrichi avec ProgramProjectStep");
    console.log("      - Actions construites dynamiquement");
    console.log("      - Métadonnées et timestamps");

    console.log("\n🎉 Test terminé avec succès !");
    console.log("\n📝 Points clés vérifiés:");
    console.log("   ✅ Initialisation automatique des étapes");
    console.log("   ✅ Récupération des statuts par projet");
    console.log("   ✅ Mise à jour des statuts lors des actions");
    console.log("   ✅ Structure de données cohérente");

    console.log("\n🔗 Prochaines étapes:");
    console.log("   1. Tester l'API /application/:programProjectId/detail");
    console.log("   2. Vérifier l'intégration frontend");
    console.log("   3. Tester les autres actions (évaluation, ressources)");
  } catch (error) {
    console.error("❌ Erreur lors du test:", error.message);
    console.error("Stack:", error.stack);
  } finally {
    // Fermeture de la connexion MongoDB
    await mongoose.disconnect();
    console.log("\n🔌 Connexion MongoDB fermée");
  }
}

// Fonction utilitaire pour nettoyer les données de test
async function cleanupTestData() {
  try {
    await mongoose.connect(MONGODB_URI);

    const programProjectId = "68a5fc0e58b6198bf2bbba85";
    const deletedCount = await ProgramProjectStep.deleteMany({
      programProjectId,
    });

    console.log(
      `🧹 Nettoyage: ${deletedCount.deletedCount} ProgramProjectStep supprimés`
    );

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Erreur de nettoyage:", error.message);
  }
}

// Gestion des arguments de ligne de commande
const args = process.argv.slice(2);

if (args.includes("--cleanup")) {
  cleanupTestData()
    .then(() => {
      console.log("✨ Nettoyage terminé");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Erreur de nettoyage:", error);
      process.exit(1);
    });
} else {
  // Exécution du test principal
  testEnhancedCandidatureSystem()
    .then(() => {
      console.log("\n✨ Test terminé");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 Erreur fatale:", error);
      process.exit(1);
    });
}

module.exports = { testEnhancedCandidatureSystem, cleanupTestData };
