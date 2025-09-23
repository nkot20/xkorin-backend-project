const swaggerJSDoc = require("swagger-jsdoc");

const isProd = process.env.NODE_ENV === "production";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Xkorin API",
    version: "1.0.0",
    description: "API documentation for Xkorin backend",
  },
  servers: [{ url: "/xkorin/api/v1", description: "Base path" }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      SigninRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 1 },
        },
      },
      SigninResponse: {
        type: "object",
        properties: {
          user: { $ref: "#/components/schemas/User" },
          requiresPasswordChange: { type: "boolean" },
          isTemporaryPassword: { type: "boolean" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          email: { type: "string", format: "email" },
          role: { type: "array", items: { type: "integer" } },
          type: { type: "string", enum: ["company", "institution"] },
          status: { type: "string", enum: ["Active", "Inactive"] },
          keycloakId: { type: "string" },
          userOrganisationId: {
            type: "string",
            description: "ID of the UserOrganisation link",
          },
          organisationId: {
            type: "string",
            description: "ID of the associated organization",
          },
          organisation: {
            $ref: "#/components/schemas/Organization",
            description: "Full organization details",
          },
          organisationRole: {
            type: "string",
            description: "Role in the organization",
          },
          organisationFunction: {
            type: "string",
            description: "Function in the organization",
          },
          // Profile completion fields (added during signin)
          isProfileComplete: {
            type: "boolean",
            description:
              "Indicates if all required profile fields are completed",
          },
          completionPercentage: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            description: "Profile completion percentage",
          },
          missingFields: {
            type: "array",
            items: { type: "string" },
            description: "List of missing required and optional fields",
          },
          profileCompletion: {
            $ref: "#/components/schemas/ProfileCompletion",
            description: "Detailed profile completion status",
          },
        },
      },
      Organization: {
        type: "object",
        properties: {
          id: { type: "string" },
          self_organization: { type: "boolean" },
          legalName: { type: "string" },
          commercialName: { type: "string" },
          email: { type: "string", format: "email" },
          phone: { type: "string" },
          status: {
            type: "string",
            enum: ["Active", "Inactive", "NeedsValidation"],
          },
        },
      },
      UserOrganisation: {
        type: "object",
        properties: {
          id: { type: "string" },
          organisation_id: { type: "string" },
          user_id: { type: "string" },
          function: { type: "string" },
          role: { type: "string" },
          status: { type: "string" },
        },
      },
      SignupRequest: {
        type: "object",
        required: ["username", "email", "password", "type"],
        properties: {
          username: { type: "string", minLength: 3, maxLength: 30 },
          email: { type: "string", format: "email" },
          password: { type: "string", minLength: 6 },
          type: { type: "string", enum: ["company", "institution"] },
          company: { type: "string" },
          profil: { type: "string" },
        },
      },
      SignupResponse: {
        type: "object",
        properties: {
          success: { type: "boolean" },
          user: { $ref: "#/components/schemas/User" },
          organization: { $ref: "#/components/schemas/Organization" },
          userOrganization: { $ref: "#/components/schemas/UserOrganisation" },
        },
      },
      ProfileCompletion: {
        type: "object",
        properties: {
          userType: {
            type: "string",
            enum: ["company", "institution", "basic"],
            description: "Type of user determined by User.type",
          },
          isComplete: {
            type: "boolean",
            description: "Indicates if all required fields are completed",
          },
          completionPercentage: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            description: "Percentage of profile completion",
          },
          totalFields: {
            type: "integer",
            description: "Total number of fields (required + optional)",
          },
          completedFields: {
            type: "integer",
            description: "Number of completed fields",
          },
          requiredFields: {
            type: "object",
            properties: {
              total: {
                type: "integer",
                description: "Total number of required fields",
              },
              completed: {
                type: "integer",
                description: "Number of completed required fields",
              },
              missing: {
                type: "array",
                items: { type: "string" },
                description: "List of missing required fields",
              },
            },
          },
          optionalFields: {
            type: "object",
            properties: {
              total: {
                type: "integer",
                description: "Total number of optional fields",
              },
              completed: {
                type: "integer",
                description: "Number of completed optional fields",
              },
              missing: {
                type: "array",
                items: { type: "string" },
                description: "List of missing optional fields",
              },
            },
          },
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                priority: {
                  type: "string",
                  enum: ["high", "medium", "low"],
                  description: "Priority level of the recommendation",
                },
                field: {
                  type: "string",
                  description: "Name of the field to complete",
                },
                label: {
                  type: "string",
                  description: "Localized recommendation message",
                },
              },
            },
            description: "List of recommendations to improve the profile",
          },
        },
      },
    },
  },
};

const options = {
  definition: swaggerDefinition,
  apis: ["routes/**/*.js"],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
