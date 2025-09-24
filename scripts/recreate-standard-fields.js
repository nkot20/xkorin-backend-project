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
    name: "Full Name",
    description: "Full name of the natural person",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Email",
    description: "Person's email address",
    type: "EMAIL",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Gender",
    description: "Person's gender",
    type: "SELECT",
    options: ["Male", "Female", "Other"],
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Phone Number",
    description: "Mobile phone number",
    type: "PHONE",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Country Code",
    description: "Country code for phone number",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Address",
    description: "Person's residential address",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "User Status",
    description: "Current user status",
    type: "SELECT",
    options: ["Active", "Inactive"],
    applicableFor: ["naturalPerson"]
  },
  
  // Project fields
  {
    name: "Project Title",
    description: "Title of the proposed project",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Project Description",
    description: "Detailed description of the project",
    type: "TEXT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Activity Sector",
    description: "Project activity sector",
    type: "SELECT",
    options: ["Agriculture", "Industry", "Services", "Commerce", "Technology", "Education", "Health", "Transport"],
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Project City",
    description: "City(ies) where the project will be implemented",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Project Region",
    description: "Project region(s)",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Project Country",
    description: "Country where the project will be implemented",
    type: "MULTI_SELECT",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Local Market Available",
    description: "Does the project target the local market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "National Market Available",
    description: "Does the project target the national market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "International Market Available",
    description: "Does the project target the international market",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Business Plan Available",
    description: "Does the project have a business plan",
    type: "BOOLEAN",
    applicableFor: ["naturalPerson"]
  },
  {
    name: "Financing Needs",
    description: "Amount required for project financing",
    type: "NUMBER",
    applicableFor: ["naturalPerson"]
  }
];

// StandardFields for legalEntity (based on Organization + UserOrganisation models)
const legalEntityFields = [
  // Organization fields
  {
    name: "Legal Organization Name",
    description: "Official legal name of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Trade Name",
    description: "Commercial name of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Acronym",
    description: "Organization acronym or abbreviation",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organization Email",
    description: "Official organization email address",
    type: "EMAIL",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organization Phone",
    description: "Official organization phone number",
    type: "PHONE",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Website",
    description: "Organization website URL",
    type: "URL",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organization Description",
    description: "Description of organization activities",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Registration Number",
    description: "Official registration number of the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Tax ID",
    description: "Tax identification number",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Incorporation Date",
    description: "Date of organization creation/incorporation",
    type: "DATE",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organization Status",
    description: "Current organization status",
    type: "SELECT",
    options: ["Active", "Inactive", "NeedsValidation"],
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organization Address",
    description: "Complete headquarters address",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  
  // UserOrganisation fields
  {
    name: "Position in Organization",
    description: "Representative's position in the organization",
    type: "TEXT",
    applicableFor: ["legalEntity"]
  },
  {
    name: "Organizational Role",
    description: "Representative's role in the organization",
    type: "SELECT",
    options: ["admin", "manager", "employee", "owner", "director"],
    applicableFor: ["legalEntity"]
  },
  {
    name: "Representative Status",
    description: "Representative's status in the organization",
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