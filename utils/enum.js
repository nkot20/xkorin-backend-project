const InstitutionStatus = Object.freeze({
  ACTIVE: "Active",
  INACTIVE: "Inactive",
});

const InstitutionType = Object.freeze({
  FINANCING: "Financing",
  GRANT: "Grant",
  SUPPORT: "Support",
});

const AimType = Object.freeze({
  FINANCING: "Financing",
  GRANT: "Grant",
  SUPPORT: "Support",
});

const ImprintCategory = Object.freeze({
  EXPLORER: "Explorer",
  BRONZE: "Bronze",
  SILVER: "Silver",
  CRISTAL: "Cristal",
  GOLD: "Gold",
  DIAMOND: "Diamond",
  ULTIMATE: "Ultimate",
});

const ParticipantStatus = Object.freeze({
  PENDING: "pending",
  INVITED: "invited",
  REGISTERED: "registered",
  APPROVED: "approved",
  PRESELECTED: "preselected",
  REJECTED: "rejected",
  COMPLETED: "completed",
});

const Marginal_Category = [
  { name: "Explorer", threshold: 360 },
  { name: "Bronze", threshold: 626 },
  { name: "Silver", threshold: 823 },
  { name: "Cristal", threshold: 969 },
  { name: "Gold", threshold: 1077 },
  { name: "Diamond", threshold: 1157 },
  { name: "Ultimate", threshold: 1216 },
];

const ProgramStatus = Object.freeze({
  OPEN: "Open",
  CLOSED: "Not open",
});

const OptionType = Object.freeze({
  ASSESSMENT: "Assessment",
  IMPORTANCE: "Importance",
  ASSESSMENT_CRITERIA: "AssessmentCriteria",
});

const OptionPosition = Object.freeze({
  LEFT: "left",
  CENTER: "center",
  RIGHT: "right",
});

module.exports = {
  InstitutionStatus,
  InstitutionType,
  AimType,
  ProgramStatus,
  ImprintCategory,
  Marginal_Category,
  OptionType,
  OptionPosition,
  ParticipantStatus,
};
