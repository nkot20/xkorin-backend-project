#!/usr/bin/env node

/**
 * Test de l'API améliorée pour les détails de candidature avec étapes
 */

const axios = require("axios");

// Configuration (à adapter selon votre environnement)
const BASE_URL = process.env.API_BASE_URL || "http://localhost:3000";
const API_ENDPOINT = `${BASE_URL}/xkorin/api/v1/front-office/program`;

/**
 * Test de l'API getCandidatureDetail avec les nouvelles informations d'étapes
 */
async function testCandidatureDetailWithSteps() {
  console.log("🧪 Test de l'API Détails de Candidature avec Étapes");
  console.log("====================================================\n");

  // ID d'exemple (remplacez par un ID réel de votre base)
  const programProjectId = "64f7a1b2c3d4e5f6789abcde";

  try {
    console.log(
      `📡 Appel API: GET ${API_ENDPOINT}/application/${programProjectId}/detail`
    );

    const response = await axios.get(
      `${API_ENDPOINT}/application/${programProjectId}/detail`,
      {
        headers: {
          "Accept-Language": "fr",
        },
      }
    );

    console.log("✅ Réponse reçue avec succès\n");

    const { candidatureDetail } = response.data;

    // Affichage des informations de base
    console.log("📋 Informations de candidature:");
    console.log(`   Programme: ${candidatureDetail.programName || "N/A"}`);
    console.log(`   Projet: ${candidatureDetail.projectTitle || "N/A"}`);
    console.log(`   Statut: ${candidatureDetail.participantStatus || "N/A"}`);

    // Affichage des nouvelles informations d'étapes
    if (candidatureDetail.projectSteps) {
      const { progress, steps } = candidatureDetail.projectSteps;

      console.log("\n🚀 Informations sur les étapes:");

      if (progress) {
        console.log(
          `   Progrès global: ${progress.progressPercentage}% (${progress.completedSteps}/${progress.totalSteps})`
        );

        if (progress.currentStep) {
          console.log(
            `   Étape courante: ${progress.currentStep.stepName} (${progress.currentStep.status})`
          );
          console.log(
            `   Actions disponibles: ${progress.currentStep.actions.length}`
          );

          progress.currentStep.actions.forEach((action, index) => {
            console.log(`      ${index + 1}. ${action.label} (${action.type})`);
            if (action.actionState) {
              console.log(`         État: ${action.actionState}`);
            }
          });
        }
      }

      console.log("\n📝 Détail des étapes:");
      steps.forEach((step, index) => {
        const statusEmoji =
          {
            locked: "🔒",
            pending_action: "⏳",
            pending_review: "👀",
            completed: "✅",
            rejected: "❌",
          }[step.status] || "❓";

        console.log(`   ${index + 1}. ${statusEmoji} ${step.stepName}`);
        console.log(`      Statut: ${step.status}`);
        console.log(`      Actions: ${step.actions.length}`);

        if (step.completedAt) {
          console.log(
            `      Complété le: ${new Date(step.completedAt).toLocaleString(
              "fr-FR"
            )}`
          );
        }

        if (step.metadata && Object.keys(step.metadata).length > 0) {
          console.log(
            `      Métadonnées: ${Object.keys(step.metadata).length} champs`
          );
        }
      });

      // Démonstration d'utilisation frontend
      console.log("\n💡 Exemples d'utilisation frontend:");

      // Barre de progrès
      if (progress) {
        console.log(
          `   Barre de progrès: <ProgressBar value={${progress.progressPercentage}} max={100} />`
        );
      }

      // Actions utilisateur
      const currentActions = progress?.currentStep?.actions || [];
      if (currentActions.length > 0) {
        console.log("   Actions utilisateur disponibles:");
        currentActions.forEach((action) => {
          console.log(`      - ${action.type}: ${action.label}`);
          if (action.params) {
            console.log(`        Paramètres: ${JSON.stringify(action.params)}`);
          }
        });
      }

      // Styles UI
      if (progress?.currentStep?.statusStyle) {
        const style = progress.currentStep.statusStyle;
        console.log(`   Style UI pour étape courante:`);
        console.log(`      Couleur texte: ${style.textColor}`);
        console.log(`      Couleur fond: ${style.backgroundColor}`);
        console.log(`      Couleur bordure: ${style.borderColor}`);
      }
    } else {
      console.log("\n⚠️  Aucune information d'étapes disponible");
    }

    console.log("\n🎉 Test terminé avec succès !");

    // Recommandations d'implémentation
    console.log("\n📚 Recommandations d'implémentation:");
    console.log(
      "   1. Utilisez progress.progressPercentage pour la barre de progrès"
    );
    console.log("   2. Affichez progress.currentStep pour l'étape active");
    console.log("   3. Utilisez statusStyle pour les couleurs UI");
    console.log("   4. Implémentez les actions selon leur type");
    console.log(
      "   5. Affichez metadata pour les informations supplémentaires"
    );
  } catch (error) {
    console.error("❌ Erreur lors du test:", error.message);

    if (error.response) {
      console.error("   Statut HTTP:", error.response.status);
      console.error(
        "   Données:",
        JSON.stringify(error.response.data, null, 2)
      );
    }

    console.log("\n💡 Conseils de dépannage:");
    console.log("   1. Vérifiez que l'API est démarrée");
    console.log("   2. Utilisez un programProjectId valide");
    console.log("   3. Vérifiez la base de données MongoDB");
    console.log("   4. Consultez les logs du serveur");
  }
}

/**
 * Test de simulation d'actions utilisateur
 */
function simulateUserActions(actions) {
  console.log("\n🎮 Simulation d'actions utilisateur:");

  actions.forEach((action) => {
    switch (action.type) {
      case "OPEN_APPLICATION_MODAL":
        console.log("   → Ouverture du modal de candidature");
        break;
      case "GOTO_EVALUATION_FORM":
        console.log(
          `   → Redirection vers l'évaluation: /evaluation/${action.params?.projectId}`
        );
        break;
      case "GOTO_NEEDS_FORM":
        console.log(
          `   → Redirection vers les besoins: /needs/${action.params?.programProjectId}`
        );
        break;
      case "GOTO_VIEW_NEEDS":
        console.log("   → Affichage des besoins soumis");
        break;
      case "OPEN_VIEW_SUBMISSION_MODAL":
        console.log("   → Ouverture du modal de visualisation de candidature");
        break;
      default:
        console.log(`   → Action inconnue: ${action.type}`);
    }
  });
}

// Exécution du test si le script est appelé directement
if (require.main === module) {
  testCandidatureDetailWithSteps()
    .then(() => {
      console.log("\n✨ Test terminé");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n💥 Erreur fatale:", error);
      process.exit(1);
    });
}

module.exports = { testCandidatureDetailWithSteps };
