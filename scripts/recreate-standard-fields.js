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

// StandardFields for APPLICANT (naturalPerson) - Informations sur la personne qui postule
const naturalPersonApplicantFields = [
  {
    name: "Full Name",
    description: "Full name of the natural person",
    type: "TEXT",
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "Email",
    description: "Person's email address",
    type: "EMAIL",
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "Gender",
    description: "Person's gender",
    type: "SELECT",
    options: ["Male", "Female", "Other"],
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "Phone Number",
    description: "Mobile phone number",
    type: "PHONE",
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "Country Code",
    description: "Country code for phone number",
    type: "TEXT",
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "Address",
    description: "Person's residential address",
    type: "TEXT",
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
  {
    name: "User Status",
    description: "Current user status",
    type: "SELECT",
    options: ["Active", "Inactive"],
    applicableFor: ["naturalPerson"],
    entity: ["applicant"],
  },
];

// StandardFields for APPLICANT (legalEntity) - Informations sur l'entité qui postule
const legalEntityApplicantFields = [
  {
    name: "Legal Organization Name",
    description: "Official legal name of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Trade Name",
    description: "Commercial name of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Acronym",
    description: "Organization acronym or abbreviation",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organization Email",
    description: "Official organization email address",
    type: "EMAIL",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organization Phone",
    description: "Official organization phone number",
    type: "PHONE",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Website",
    description: "Organization website URL",
    type: "URL",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organization Description",
    description: "Description of organization activities",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Registration Number",
    description: "Official registration number of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Tax ID",
    description: "Tax identification number",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Incorporation Date",
    description: "Date of organization creation/incorporation",
    type: "DATE",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organization Status",
    description: "Current organization status",
    type: "SELECT",
    options: ["Active", "Inactive", "NeedsValidation"],
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organization Address",
    description: "Complete headquarters address",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Position in Organization",
    description: "Representative's position in the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Organizational Role",
    description: "Representative's role in the organization",
    type: "SELECT",
    options: ["admin", "manager", "employee", "owner", "director"],
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
  {
    name: "Representative Status",
    description: "Representative's status in the organization",
    type: "SELECT",
    options: ["active", "inactive", "pending"],
    applicableFor: ["legalEntity"],
    entity: ["applicant"],
  },
];

// StandardFields for PROJECT - Informations sur le projet proposé
const projectFields = [
  {
    name: "Project Title",
    description: "Title of the proposed project",
    type: "TEXT",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Project Description",
    description: "Detailed description of the project",
    type: "TEXT",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Activity Sector",
    description: "Project activity sector",
    type: "SELECT",
    options: [
      "Agriculture",
      "Industry",
      "Services",
      "Commerce",
      "Technology",
      "Education",
      "Health",
      "Transport",
    ],
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Project City",
    description: "City(ies) where the project will be implemented",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Project Region",
    description: "Project region(s)",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Project Country",
    description: "Country where the project will be implemented",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Local Market Available",
    description: "Does the project target the local market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "National Market Available",
    description: "Does the project target the national market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "International Market Available",
    description: "Does the project target the international market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Business Plan Available",
    description: "Does the project have a business plan",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
  {
    name: "Financing Needs",
    description: "Amount required for project financing",
    type: "NUMBER",
    applicableFor: ["naturalPerson", "legalEntity"],
    entity: ["project"],
  },
];

async function recreateStandardFields() {
  try {
    console.log("🔄 Starting StandardFields recreation...");

    // 1. Delete all existing StandardFields
    console.log("🗑️  Deleting existing StandardFields...");
    const deleteResult = await StandardField.deleteMany({});
    console.log(
      `✅ Deleted ${deleteResult.deletedCount} existing StandardFields`
    );

    // 2. Insert new StandardFields for naturalPerson APPLICANT
    console.log("📝 Creating StandardFields for naturalPerson APPLICANT...");
    const naturalPersonApplicantResult = await StandardField.insertMany(
      naturalPersonApplicantFields
    );
    console.log(
      `✅ Created ${naturalPersonApplicantResult.length} StandardFields for naturalPerson APPLICANT`
    );

    // 3. Insert new StandardFields for legalEntity APPLICANT
    console.log("📝 Creating StandardFields for legalEntity APPLICANT...");
    const legalEntityApplicantResult = await StandardField.insertMany(
      legalEntityApplicantFields
    );
    console.log(
      `✅ Created ${legalEntityApplicantResult.length} StandardFields for legalEntity APPLICANT`
    );

    // 4. Insert new StandardFields for PROJECT
    console.log("📝 Creating StandardFields for PROJECT...");
    const projectResult = await StandardField.insertMany(projectFields);
    console.log(
      `✅ Created ${projectResult.length} StandardFields for PROJECT`
    );

    console.log("\n📊 Summary:");
    console.log(
      `- NaturalPerson APPLICANT fields: ${naturalPersonApplicantResult.length}`
    );
    console.log(
      `- LegalEntity APPLICANT fields: ${legalEntityApplicantResult.length}`
    );
    console.log(`- PROJECT fields: ${projectResult.length}`);
    console.log(
      `- Total fields created: ${
        naturalPersonApplicantResult.length +
        legalEntityApplicantResult.length +
        projectResult.length
      }`
    );

    console.log("\n🎉 StandardFields recreation completed successfully!");
    console.log("\n📋 Field Categories:");
    console.log(
      "   👤 APPLICANT fields: Information about the person/entity applying"
    );
    console.log("   📋 PROJECT fields: Information about the proposed project");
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
