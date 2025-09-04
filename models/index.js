// Modèles selon la structure UML "UTILISATEURS & AUTHENTICATION"

// Modèle de base pour les utilisateurs
const User = require("./User");

// Modèle de base pour les organisations
const Organization = require("./Organization");

// Modèles spécialisés héritant d'Organization
const Company = require("./Company");
const Institution = require("./Institution");

// Modèles de liaison
const UserOrganisation = require("./UserOrganisation");
const Auditor = require("./Auditor");

// Modèles de localisation selon UML "MODULE LOCALISATION"
const Continent = require("./Continent");
const SousContinent = require("./SousContinent");
const Country = require("./Country");
const Region = require("./Region");
const City = require("./City");
const Adresse = require("./Adresse");

// Nouveaux modèles financiers
const Currency = require("./Currency");
const ProgramAmount = require("./ProgramAmount");

// Modèle de gestion des acteurs de programmes
const ProgIntActors = require("./Prog_Int_Actors");

// Modèle de gestion des projets d'entreprise
const CorporateProject = require("./CorporateProject");

// Modèle de localisation des programmes
const ProgramLocation = require("./ProgramLocation");

// Modèle de liaison empreinte-examen
const ImprintExam = require("./Imprint_Exam");

// Modèle de liaison empreinte-organisation
const ImprintOrganisation = require("./ImprintOrganisation");

// Autres modèles existants
const Person = require("./Person");
const OrganisationVariable = require("./OrganisationVariable");

module.exports = {
  // Modèles principaux selon UML "UTILISATEURS & AUTHENTICATION"
  User,
  Organization,
  Company,
  Institution,
  UserOrganisation,
  Auditor,

  // Modèles de localisation selon UML "MODULE LOCALISATION"
  Continent,
  SousContinent,
  Country,
  Region,
  City,
  Adresse,

  // Modèles financiers
  Currency,
  ProgramAmount,

  // Modèle de gestion des acteurs de programmes
  ProgIntActors,

  // Modèle de gestion des projets d'entreprise
  CorporateProject,

  // Modèle de localisation des programmes
  ProgramLocation,

  // Modèle de liaison empreinte-examen
  ImprintExam,

  // Modèle de liaison empreinte-organisation
  ImprintOrganisation,

  // Modèles existants
  Person,
  OrganisationVariable,

  // Note: Les autres modèles existants restent inchangés
  // et peuvent être importés individuellement selon les besoins
};
