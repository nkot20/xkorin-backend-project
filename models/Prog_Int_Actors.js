const mongoose = require("mongoose");
const aggregatePaginate = require("mongoose-aggregate-paginate-v2");
const { Schema } = require("mongoose");

// Import stakeholder roles and utilities
const {
  StakeholderRoles,
  StakeholderSubRoles,
  StakeholderUtils,
} = require("../utils/stakeholderRoles");

const ProgIntActorsSchema = new mongoose.Schema(
  {
    creator: {
      type: Boolean,
      required: false,
    },
    role: {
      type: String,
      enum: Object.values(StakeholderRoles),
      required: true,
    },
    subRole: {
      type: String,
      required: false,
      validate: {
        validator: function (value) {
          if (!value) return true; // Sub-role is optional

          const mainRole = this.role;
          if (!mainRole) return false;

          return StakeholderUtils.isValidRoleCombination(mainRole, value);
        },
        message: "Invalid sub-role for the selected main role",
      },
    },
    UserOrganisationId: {
      type: Schema.Types.ObjectId,
      ref: "userOrganization",
      required: true,
    },
    ProgramId: {
      type: Schema.Types.ObjectId,
      ref: "Program",
      required: false, // Can be null initially, updated later
    },

    // Enhanced fields for better stakeholder management
    status: {
      type: String,
      enum: ["active", "inactive", "pending", "invited", "declined"],
      default: "pending",
    },

    // Invitation and acceptance tracking
    invitedAt: {
      type: Date,
      required: false,
    },
    acceptedAt: {
      type: Date,
      required: false,
    },
    declinedAt: {
      type: Date,
      required: false,
    },
    invitationToken: {
      type: String,
      unique: true,
      sparse: true, // Allow null values but ensure uniqueness when present
    },

    // Custom permissions override (if needed)
    customPermissions: {
      type: Map,
      of: Boolean,
      default: new Map(),
    },

    // Additional metadata
    notes: {
      type: String,
      maxLength: 1000,
      required: false,
    },
    areaOfExpertise: {
      type: String,
      required: false,
      maxLength: 500,
    },

    // Coordinator signature for certificates
    coordinatorSignature: {
      type: String,
      required: false,
      comment: "Path to coordinator signature image for certificates",
    },

    // Role validity period
    expirationDate: {
      type: Date,
      required: false,
      comment: "Role expiration date (optional)",
    },
    activationDate: {
      type: Date,
      default: Date.now,
      comment: "Role activation date",
    },

    // Status tracking
    isActive: {
      type: Boolean,
      default: true,
    },

    // Legacy fields (maintained for backward compatibility)
    created_date: {
      type: Date,
      default: Date.now,
    },
    updated_date: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual fields
ProgIntActorsSchema.virtual("displayName").get(function () {
  return StakeholderUtils.getDisplayName(this.role, this.subRole);
});

ProgIntActorsSchema.virtual("permissions").get(function () {
  return StakeholderUtils.getPermissions(this.role, this.subRole);
});

ProgIntActorsSchema.virtual("isExpired").get(function () {
  if (!this.expirationDate) return false;
  return new Date() > this.expirationDate;
});

ProgIntActorsSchema.virtual("isAccessValid").get(function () {
  const now = new Date();
  return (
    this.isActive &&
    !this.isExpired &&
    now >= this.activationDate &&
    this.status === "active"
  );
});

ProgIntActorsSchema.virtual("rolePriority").get(function () {
  return StakeholderUtils.getRolePriority(this.role, this.subRole);
});

// Instance methods
ProgIntActorsSchema.methods.hasPermission = function (permission) {
  const permissions = StakeholderUtils.getPermissions(this.role, this.subRole);
  const customPerms = this.customPermissions || new Map();

  // Custom permissions override default ones
  if (customPerms.has(permission)) {
    return customPerms.get(permission);
  }

  return permissions[permission] === true;
};

ProgIntActorsSchema.methods.activate = function () {
  this.status = "active";
  this.acceptedAt = new Date();
  this.isActive = true;
  return this.save();
};

ProgIntActorsSchema.methods.deactivate = function () {
  this.status = "inactive";
  this.isActive = false;
  return this.save();
};

ProgIntActorsSchema.methods.decline = function () {
  this.status = "declined";
  this.declinedAt = new Date();
  this.isActive = false;
  return this.save();
};

// Static methods
ProgIntActorsSchema.statics.findByRole = function (
  programId,
  role,
  subRole = null
) {
  const query = { ProgramId: programId, role };
  if (subRole) query.subRole = subRole;

  return this.find(query)
    .populate("UserOrganisationId")
    .sort({ rolePriority: -1, createdAt: 1 });
};

ProgIntActorsSchema.statics.findActiveStakeholders = function (programId) {
  return this.find({
    ProgramId: programId,
    status: "active",
    isActive: true,
  })
    .populate("UserOrganisationId")
    .sort({ rolePriority: -1, createdAt: 1 });
};

ProgIntActorsSchema.statics.getStakeholdersByPermission = function (
  programId,
  permission
) {
  return this.find({ ProgramId: programId, status: "active" })
    .populate("UserOrganisationId")
    .then((stakeholders) => {
      return stakeholders.filter((stakeholder) =>
        stakeholder.hasPermission(permission)
      );
    });
};

// Middleware
ProgIntActorsSchema.pre("save", function (next) {
  this.updated_date = new Date();

  // Auto-generate invitation token if needed
  if (this.status === "invited" && !this.invitationToken) {
    this.invitationToken = require("crypto").randomBytes(32).toString("hex");
    this.invitedAt = new Date();
  }

  next();
});

// Indexes
ProgIntActorsSchema.index(
  {
    UserOrganisationId: 1,
    ProgramId: 1,
    role: 1,
    subRole: 1,
  },
  {
    unique: true,
    name: "unique_stakeholder_role",
  }
);

ProgIntActorsSchema.index({ ProgramId: 1, status: 1 });
ProgIntActorsSchema.index({ ProgramId: 1, role: 1 });
ProgIntActorsSchema.index({ invitationToken: 1 }, { sparse: true });

ProgIntActorsSchema.plugin(aggregatePaginate);

const ProgIntActors = mongoose.model("progIntActors", ProgIntActorsSchema);

module.exports = {
  ProgIntActors,
  StakeholderRoles,
  StakeholderSubRoles,
};
