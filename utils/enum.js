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
  IDENTIFICATION_OF_BENEFICIARIES: "Identification of the beneficiaries",
  PRE_ALLOCATION_OF_RESSOURCES_SUPPORT: "Pre-allocation of ressources support",
  ALLOCATION_OF_RESSOURCES_SUPPORT: "Allocation of ressources support",
  POST_ALLOCATION_OF_RESSOURCES_SUPPORT:
    "Post-allocation of ressources support",
});

const OptionType = Object.freeze({
  ASSESSMENT: "Assessment",
  IMPORTANCE: "Importance",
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
