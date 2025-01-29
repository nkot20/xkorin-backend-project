const InstitutionStatus = Object.freeze({
    ACTIVE: "Active",
    INACTIVE: "Inactive",
  });
  
  const InstitutionType = Object.freeze({
    FINANCING: "Financing",
    GRANT: "Grant",
    SUPPORT: "Support",
  });

  const AimStatus = Object.freeze(({
    FINANCING: "Financing",
    GRANT: "Grant",
    SUPPORT: "Support",
  }))
  
  const ProgramStatus = Object.freeze({
    IDENTIFICATION_OF_BENEFICIARIES: "Identification of the beneficiaries",
    PRE_ALLOCATION_OF_RESSOURCES_SUPPORT: "Pre-allocation of ressources support",
    ALLOCATION_OF_RESSOURCES_SUPPORT: "Allocation of ressources support",
    POST_ALLOCATION_OF_RESSOURCES_SUPPORT: "Post-allocation of ressources support",
  });
  
  module.exports = {
    InstitutionStatus,
    InstitutionType,
    ProgramStatus, 
    AimStatus
  };