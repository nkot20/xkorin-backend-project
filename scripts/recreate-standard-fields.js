const mongoose = require("mongoose");
require("dotenv").config();

// Import models
const StandardField = require("../models/StandardField");

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || process.env.DB_URI);
    console.log("✅ Connected to MongoDB");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    process.exit(1);
  }
}

// StandardFields for naturalPerson (based on User + Project models)
const naturalPersonFields = [
  // User fields
  {
    name: "Nom complet",
    description: "Nom complet de la personne physique",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Email",
    description: "Adresse email de la personne",
    type: "EMAIL",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Genre",
    description: "Genre de la personne",
    type: "SELECT",
    options: ["Male", "Feminin", "Other"],
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Numéro de téléphone",
    description: "Numéro de téléphone mobile",
    type: "PHONE",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Code pays",
    description: "Code pays pour le numéro de téléphone",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Adresse",
    description: "Adresse de résidence de la personne",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Statut utilisateur",
    description: "Statut actuel de l'utilisateur",
    type: "SELECT",
    options: ["Active", "Inactive"],
    applicableFor: ["naturalPerson"]
  },
  
  // Project fields
  {
    name: "Titre du projet",
    description: "Titre du projet proposé",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Description du projet",
    description: "Description détaillée du projet",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Secteur d'activité",
    description: "Secteur d'activité du projet",
    type: "SELECT",
    options: ["Agriculture", "Industrie", "Services", "Commerce", "Technologie", "Éducation", "Santé", "Transport"],
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Ville du projet",
    description: "Ville(s) où le projet sera implémenté",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Région du projet",
    description: "Région(s) du projet",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Pays du projet",
    description: "Pays où le projet sera implémenté",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Marché local disponible",
    description: "Le projet cible-t-il le marché local",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Marché national disponible",
    description: "Le projet cible-t-il le marché national",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Marché international disponible",
    description: "Le projet cible-t-il le marché international",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Plan d'affaires disponible",
    description: "Le projet dispose-t-il d'un plan d'affaires",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Besoins de financement",
    description: "Montant requis pour le financement du projet",
    type: "NUMBER",
    applicableFor: ["naturalPerson"]
  }
];

// StandardFields for legalEntity (based on Organization + UserOrganisation models)
const legalEntityFields = [
  // Organization fields
  {
    name: "Nom légal de l'organisation",
    description: "Nom légal officiel de l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Nom commercial",
    description: "Nom commercial de l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Acronyme",
    description: "Acronyme ou sigle de l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Email de l'organisation",
    description: "Adresse email officielle de l'organisation",
    type: "EMAIL",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Téléphone de l'organisation",
    description: "Numéro de téléphone officiel de l'organisation",
    type: "PHONE",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Site web",
    description: "URL du site web de l'organisation",
    type: "URL",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Description de l'organisation",
    description: "Description des activités de l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Numéro d'enregistrement",
    description: "Numéro d'enregistrement officiel de l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Identifiant fiscal",
    description: "Numéro d'identification fiscale",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Date de création",
    description: "Date de création/fondation de l'organisation",
    type: "DATE",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Statut de l'organisation",
    description: "Statut actuel de l'organisation",
    type: "SELECT",
    options: ["Active", "Inactive", "NeedsValidation"],
    applicableFor: ["legalEntity"]
  },
  {
    name: "Adresse de l'organisation",
    description: "Adresse complète du siège social",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  
  // UserOrganisation fields
  {
    name: "Fonction dans l'organisation",
    description: "Fonction du représentant dans l'organisation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Rôle organisationnel",
    description: "Rôle du représentant dans l'organisation",
    type: "SELECT",
    options: ["admin", "manager", "employee", "owner", "director"],
    applicableFor: ["legalEntity"]
  },
  {
    name: "Statut du représentant",
    description: "Statut du représentant dans l'organisation",
    type: "SELECT",
    options: ["active", "inactive", "pending"],
    applicableFor: ["legalEntity"]
  }
];

async function recreateStandardFields() {
  try {
    console.log("🔄 Starting StandardFields recreation...");
    
    // 1. Delete all existing StandardFields
    console.log("🗑️  Deleting existing StandardFields...");
    const deleteResult = await StandardField.deleteMany({});
    console.log(`✅ Deleted ${deleteResult.deletedCount} existing StandardFields`);
    
    // 2. Insert new StandardFields for naturalPerson
    console.log("📝 Creating StandardFields for naturalPerson...");
    const naturalPersonResult = await StandardField.insertMany(naturalPersonFields);
    console.log(`✅ Created ${naturalPersonResult.length} StandardFields for naturalPerson`);
    
    // 3. Insert new StandardFields for legalEntity
    console.log("📝 Creating StandardFields for legalEntity...");
    const legalEntityResult = await StandardField.insertMany(legalEntityFields);
    console.log(`✅ Created ${legalEntityResult.length} StandardFields for legalEntity`);
    
    console.log("\n📊 Summary:");
    console.log(`- NaturalPerson fields: ${naturalPersonResult.length}`);
    console.log(`- LegalEntity fields: ${legalEntityResult.length}`);
    console.log(`- Total fields created: ${naturalPersonResult.length + legalEntityResult.length}`);
    
    console.log("\n🎉 StandardFields recreation completed successfully!");
    
  } catch (error) {
    console.error("❌ Error recreating StandardFields:", error);
    throw error;
  }
}

async function main() {
  try {
    await connectDB();
    await recreateStandardFields();
  } catch (error) {
    console.error("❌ Script failed:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
    process.exit(0);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { recreateStandardFields };