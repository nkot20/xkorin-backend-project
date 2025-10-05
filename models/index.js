// Base model for users
const User = require("./User");

// Base model for organizations
const Organization = require("./Organization");

// Specialized models inheriting from Organization
const Company = require("./Company");
const Institution = require("./Institution");

// Link models
const UserOrganisation = require("./UserOrganisation");
const Auditor = require("./Auditor");

// Location models
const Continent = require("./Continent");
const SousContinent = require("./SousContinent");
const Country = require("./Country");
const Region = require("./Region");
const City = require("./City");
const Adresse = require("./Adresse");

// New financial models
const Currency = require("./Currency");
const ProgramAmount = require("./ProgramAmount");

// Program actors management model
const { ProgIntActors } = require("./Prog_Int_Actors");

// Corporate project management model
const CorporateProject = require("./CorporateProject");

// Program location model
const ProgramLocation = require("./ProgramLocation");

// Imprint-exam link model
const ImprintExam = require("./Imprint_Exam");

// Imprint-organization link model
const ImprintOrganisation = require("./ImprintOrganisation");

// Other existing models
const Person = require("./Person");
const OrganisationVariable = require("./OrganisationVariable");

module.exports = {
  // Main models according to UML "UTILISATEURS & AUTHENTICATION"
  User,
  Organization,
  Company,
  Institution,
  UserOrganisation,
  Auditor,

  // Location models according to UML "MODULE LOCALISATION"
  Continent,
  SousContinent,
  Country,
  Region,
  City,
  Adresse,

  // Financial models
  Currency,
  ProgramAmount,

  // Program actors management model
  ProgIntActors,

  // Corporate project management model
  CorporateProject,

  // Program location model
  ProgramLocation,

  // Imprint-exam link model
  ImprintExam,

  // Imprint-organization link model
  ImprintOrganisation,

  // Existing models
  Person,
  OrganisationVariable,

  // Note: The other existing models remain unchanged
  // and can be imported individually as needed
};
