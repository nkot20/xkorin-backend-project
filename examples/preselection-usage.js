/**
 * Exemple d'utilisation de la fonctionnalité de présélection automatique
 */

// Fonction principale pour démontrer le flow
async function demonstratePreselectionFlow() {
  console.log("🚀 Flow de présélection automatique");
  console.log("");
  console.log("1. Participant invité → INVITED");
  console.log("2. Participant s'inscrit → REGISTERED");
  console.log("3. Admin valide le dossier → APPROVED");
  console.log("4. Participant répond aux questions d'évaluation");
  console.log("5. Premier calcul d'indice → PRESELECTED + Email automatique");
  console.log("");
  console.log("✨ La transition APPROVED → PRESELECTED est automatique!");
}

// Configuration pour l'envoi d'email de test
const emailData = {
  email: "participant@example.com",
  participantName: "Jean Dupont",
  programName: "Programme Innovation 2024",
  programAcronym: "PI2024",
  globalIndex: 850,
  category: "Silver",
  language: "fr",
};

console.log("📧 Exemple d'email de présélection:");
console.log(JSON.stringify(emailData, null, 2));

module.exports = { demonstratePreselectionFlow, emailData };
