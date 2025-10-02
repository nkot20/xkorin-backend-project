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
      EligibilityValidationRule: {
        type: "object",
        properties: {
          type: {
            type: "string",
            description: "Validation rule type",
            enum: [
              "REQUIRED",
              "MIN_VALUE",
              "MAX_VALUE",
              "MIN_LENGTH",
              "MAX_LENGTH",
              "REGEX",
              "MIN_DATE",
              "MAX_DATE",
              "IN_LIST",
              "NOT_IN_LIST",
              "EQUALS",
              "NOT_EQUALS",
              "GREATER_THAN",
              "LESS_THAN",
              "BETWEEN",
            ],
          },
          value: {
            description: "Primary value used for validation",
          },
          values: {
            type: "array",
            items: {},
            description: "Array of values used for validation (if applicable)",
          },
          errorMessage: {
            type: "string",
            description: "Custom error message to display when validation fails",
          },
        },
      },
      EligibilityCriterionField: {
        type: "object",
        properties: {
          id: { type: "string", nullable: true },
          key: { type: "string", nullable: true },
          name: { type: "string", nullable: true },
          label: { type: "string", nullable: true },
          type: { type: "string", nullable: true },
          dataType: { type: "string", nullable: true },
          description: { type: "string", nullable: true },
        },
      },
      EligibilityCriterion: {
        type: "object",
        properties: {
          id: { type: "string" },
          programId: { type: "string" },
          entity: {
            type: "string",
            enum: ["applicant", "project"],
            description: "Entity on which the criterion applies",
          },
          isActive: { type: "boolean" },
          field: {
            $ref: "#/components/schemas/EligibilityCriterionField",
          },
          option: {
            type: "object",
            nullable: true,
            properties: {
              id: { type: "string" },
              value: { type: "number" },
              label: { type: "string" },
              isImportant: { type: "boolean" },
            },
          },
          validationRules: {
            type: "array",
            items: { $ref: "#/components/schemas/EligibilityValidationRule" },
          },
          createdAt: {
            type: "string",
            format: "date-time",
          },
          updatedAt: {
            type: "string",
            format: "date-time",
          },
        },
      },
      Project: {
        type: "object",
        properties: {
          _id: { type: "string" },
          title: { type: "string" },
          activitySector: { type: "string" },
          description: { type: "string" },
          location: {
            type: "object",
            properties: {
              city: { type: "array", items: { type: "string" } },
              department: { type: "array", items: { type: "string" } },
              region: { type: "array", items: { type: "string" } },
              country: { type: "array", items: { type: "string" } },
              installationSites: { type: "array", items: { type: "string" } },
            },
          },
          marketAvailability: {
            type: "object",
            properties: {
              local: { type: "boolean" },
              departmental: { type: "boolean" },
              regional: { type: "boolean" },
              national: { type: "boolean" },
              international: { type: "boolean" },
            },
          },
          hasBusinessPlan: { type: "boolean" },
          financingNeeds: { type: "number" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Program: {
        type: "object",
        properties: {
          _id: { type: "string" },
          imprintIds: { type: "array", items: { type: "string" } },
          name: { type: "string" },
          acronym: { type: "string" },
          category: { 
            type: "string", 
            enum: ["Financing", "Training", "Support"] 
          },
          description: { type: "string" },
          generalObjective: { type: "string" },
          specificObjectives: { type: "array", items: { type: "string" } },
          totalAmountAllocated: { type: "number" },
          currency: { type: "string" },
          participantCount: { type: "number" },
          location: { type: "array", items: { type: "string" } },
          eligibility: {
            type: "object",
            properties: {
              applicantType: { 
                type: "string", 
                enum: ["naturalPerson", "legalEntity"] 
              },
              criteria: { type: "array", items: { type: "string" } },
            },
          },
          criteriaAssessmentIds: {
            type: "object",
            properties: {
              criteria: { type: "array", items: { type: "string" } },
            },
          },
          archived: { type: "boolean" },
          amount: { type: "number" },
          numberOfParticipants: { type: "number" },
          status: { type: "string" },
          aim: { type: "string" },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time" },
          logoProgram: { type: "string" },
          executionLocation: { type: "string" },
          numberOfEvaluationsForParticipant: { type: "number" },
          code: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      ProgramStep: {
        type: "object",
        properties: {
          _id: { type: "string" },
          step: { type: "string" },
          programId: { type: "string" },
          statut: {
            type: "string",
            enum: ["pending", "active", "completed", "cancelled"],
          },
          startDate: { type: "string", format: "date-time" },
          endDate: { type: "string", format: "date-time" },
          durationInDays: { type: "number" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      ProgramProject: {
        type: "object",
        properties: {
          _id: { type: "string" },
          programId: { type: "string" },
          projectId: { type: "string" },
          initialIndex: {
            type: "object",
            properties: {
              examId: { type: "string" },
              score: { type: "number" },
            },
          },
          auditedIndex: {
            type: "object",
            properties: {
              examId: { type: "string" },
              score: { type: "number" },
            },
          },
          lastIndex: {
            type: "object",
            properties: {
              examId: { type: "string" },
              score: { type: "number" },
            },
          },
          phases_status: {
            type: "array",
            items: {
              type: "object",
              properties: {
                phaseId: { type: "string" },
                status: {
                  type: "string",
                  enum: ["pending", "in progress", "completed", "failed"],
                },
                steps: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      stepId: { type: "string" },
                      status: {
                        type: "string",
                        enum: ["pending", "in progress", "completed", "failed"],
                      },
                    },
                  },
                },
              },
            },
          },
          audits: {
            type: "array",
            items: {
              type: "object",
              properties: {
                examId: { type: "string" },
                score: { type: "number" },
                createdAt: { type: "string", format: "date-time" },
              },
            },
          },
          formData: { type: "object" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },
      Action: {
        type: "object",
        properties: {
          _id: { type: "string" },
          label: { type: "string", description: "Text displayed on the button" },
          status: { 
            type: "string", 
            enum: ["enabled", "disabled"],
            description: "State of the button for the interface"
          },
          actionState: { 
            type: "string", 
            description: "Descriptive message displayed near the button"
          },
          type: { 
            type: "string", 
            description: "Semantic name of the action that the frontend must perform"
          },
          params: { 
            type: "object",
            description: "Object containing the necessary parameters, like IDs"
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      ActivitySector: {
        type: "object",
        properties: {
          _id: { type: "string" },
          ACTIVITY_SECTOR: {
            type: "object",
            properties: {
              Title: {
                type: "object",
                properties: {
                  fr: { type: "string" },
                  en: { type: "string" }
                }
              },
              ACTIVITY: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    NAF: { type: "string" },
                    activity: {
                      type: "object",
                      properties: {
                        fr: { type: "string" },
                        en: { type: "string" }
                      }
                    }
                  }
                }
              }
            }
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Adresse: {
        type: "object",
        properties: {
          _id: { type: "string" },
          rue: { type: "string" },
          rue2: { type: "string" },
          codePostal: { type: "string" },
          cityId: { type: "string", description: "Reference to City model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Answer: {
        type: "object",
        properties: {
          _id: { type: "string" },
          questionId: { type: "string", description: "Reference to Question model" },
          optionId: { type: "string", description: "Reference to Option model" },
          examId: { type: "string", description: "Reference to Exam model" },
          lastImprintQuestion: { type: "boolean", default: false },
          answerType: { 
            type: "string", 
            enum: ["audited", "assessment", "updated"]
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      AssessmentAnswer: {
        allOf: [
          { $ref: "#/components/schemas/Answer" },
          {
            type: "object",
            properties: {}
          }
        ]
      },
      AuditedAnswer: {
        allOf: [
          { $ref: "#/components/schemas/Answer" },
          {
            type: "object",
            properties: {}
          }
        ]
      },
      Auditor: {
        type: "object",
        properties: {
          _id: { type: "string" },
          company_id: { 
            type: "array", 
            items: { type: "string", description: "Reference to Organization model" }
          },
          user_id: { 
            type: "array", 
            items: { type: "string", description: "Reference to User model" }
          },
          role: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      AuditorExam: {
        type: "object",
        properties: {
          _id: { type: "string" },
          auditorId: { type: "string", description: "Reference to Auditor model" },
          examId: { type: "string", description: "Reference to Exam model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Category: {
        type: "object",
        properties: {
          _id: { type: "string" },
          label: { type: "string" },
          type: { 
            type: "string", 
            enum: ["company", "institution", "other"]
          },
          archived: { type: "boolean", default: false },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CategoryTranslation: {
        type: "object",
        properties: {
          _id: { type: "string" },
          label: { type: "string" },
          languageId: { type: "string", description: "Reference to Language model" },
          categoryId: { type: "string", description: "Reference to Category model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CertificateTemplate: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          programId: { type: "string", description: "Reference to Program model" },
          isDefault: { type: "boolean", default: false },
          technicalReferent: {
            type: "object",
            properties: {
              name: { type: "string" },
              title: { type: "string", default: "Référent technique" },
              signature: { type: "string", description: "Path to signature image" }
            }
          },
          coordinator: {
            type: "object",
            properties: {
              name: { type: "string" },
              title: { type: "string", default: "Coordinateur Général" },
              signature: { type: "string", description: "Path to signature image" }
            }
          },
          logos: {
            type: "object",
            properties: {
              main: { type: "string", description: "Path to main logo image" },
              partner: { type: "string", description: "Path to partner logo image" }
            }
          },
          certificationPeriod: { type: "number", default: 12, description: "Validity period in months" },
          additionalInfo: { type: "string" },
          translations: {
            type: "object",
            additionalProperties: {
              type: "object",
              properties: {
                awarded_to: { type: "string" },
                validity: { type: "string" },
                verification_title: { type: "string" },
                technical_referent_title: { type: "string" },
                coordinator_title: { type: "string" },
                auditor_title: { type: "string" }
              }
            }
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      City: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          regionId: { type: "string", description: "Reference to Region model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Company: {
        type: "object",
        properties: {
          _id: { type: "string" },
          sector: { type: "string" },
          industryCode: { type: "string" },
          numberOfEmployees: { type: "number" },
          annualRevenue: { type: "number" },
          currency: { type: "string" },
          capital: { type: "number" },
          stockTicker: { type: "string" },
          self_organization: { type: "boolean", default: false },
          legalName: { type: "string" },
          commercialName: { type: "string" },
          acronym: { type: "string" },
          address: { type: "object" },
          email: { type: "string", format: "email" },
          phone: { type: "string" },
          websiteUrl: { type: "string" },
          logoUrl: { type: "string" },
          description: { type: "string" },
          registrationNumber: { type: "string" },
          taxId: { type: "string" },
          foundingDate: { type: "string", format: "date-time" },
          status: { 
            type: "string", 
            enum: ["Active", "Inactive", "NeedsValidation"],
            default: "Active"
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Continent: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          code: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CorporateProject: {
        type: "object",
        properties: {
          _id: { type: "string" },
          userOrganisationId: { 
            type: "array", 
            items: { type: "string", description: "Reference to UserOrganisation model" }
          },
          projectId: { 
            type: "array", 
            items: { type: "string", description: "Reference to Project model" }
          },
          isOwner: { type: "boolean", default: true },
          created_date: { type: "string", format: "date-time" },
          updated_date: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Country: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          isoCode: { type: "string" },
          sousContinentId: { type: "string", description: "Reference to SousContinent model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CriteriaAssessment: {
        type: "object",
        properties: {
          _id: { type: "string" },
          programId: { type: "string", description: "Reference to Program model" },
          title: { type: "string" },
          optionId: { type: "string", description: "Reference to Option model" },
          description: { type: "string" },
          isActive: { type: "boolean", default: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      CriteriaEligibility: {
        type: "object",
        properties: {
          _id: { type: "string" },
          programId: { type: "string", description: "Reference to Program model" },
          entity: { 
            type: "string", 
            enum: ["applicant", "project"],
            default: "applicant"
          },
          standardFieldId: { type: "string", description: "Reference to StandardField model" },
          optionId: { type: "string", description: "Reference to Option model" },
          name: { type: "string" },
          description: { type: "string" },
          validationRules: {
            type: "array",
            items: {
              type: "object",
              properties: {
                type: { 
                  type: "string", 
                  enum: ["REQUIRED", "MIN_VALUE", "MAX_VALUE", "MIN_LENGTH", "MAX_LENGTH", "REGEX", "MIN_DATE", "MAX_DATE", "IN_LIST", "NOT_IN_LIST", "EQUALS", "NOT_EQUALS", "GREATER_THAN", "LESS_THAN", "BETWEEN"]
                },
                value: { type: "string" },
                values: { type: "array", items: { type: "string" } },
                errorMessage: { type: "string" }
              }
            }
          },
          isActive: { type: "boolean", default: true },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Currency: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          isoCode: { type: "string" },
          USD_value: { type: "number" },
          USD_value_date: { type: "string", format: "date-time" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Exam: {
        type: "object",
        properties: {
          _id: { type: "string" },
          corporateProjectId: { type: "string", description: "Reference to CorporateProject model" },
          audited: { type: "boolean", default: false },
          status: { 
            type: "string", 
            enum: ["todo", "in progress", "completed"],
            default: "todo"
          },
          score: { type: "number" },
          createdAt: { type: "string", format: "date-time" }
        }
      },
      ExamState: {
        type: "object",
        properties: {
          _id: { type: "string" },
          variableId: { type: "string", description: "Reference to Variable model" },
          examId: { type: "string", description: "Reference to Exam model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Imprint: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          color: { type: "string" },
          number: { type: "number" },
          preambule: { type: "string" },
          isAddedForAnInstitution: { type: "boolean", default: false },
          institutionId: { type: "string", description: "Reference to Institution model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Institution: {
        type: "object",
        properties: {
          _id: { type: "string" },
          champ: { type: "string" },
          type: { type: "string" },
          missionStatement: { type: "string" },
          visionStatement: { type: "string" },
          fundingSources: { type: "array", items: { type: "string" } },
          geographicScope: { type: "string" },
          isNonProfit: { type: "boolean", default: false },
          self_organization: { type: "boolean", default: false },
          legalName: { type: "string" },
          commercialName: { type: "string" },
          acronym: { type: "string" },
          address: { type: "object" },
          email: { type: "string", format: "email" },
          phone: { type: "string" },
          websiteUrl: { type: "string" },
          logoUrl: { type: "string" },
          description: { type: "string" },
          registrationNumber: { type: "string" },
          taxId: { type: "string" },
          foundingDate: { type: "string", format: "date-time" },
          status: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Language: {
        type: "object",
        properties: {
          _id: { type: "string" },
          label: { type: "string" },
          isoCode: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Option: {
        type: "object",
        properties: {
          _id: { type: "string" },
          value: { type: "number" },
          isItImportant: { type: "boolean", default: false },
          en: { type: "string" },
          fr: { type: "string" },
          type: { type: "string" },
          position: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Participant: {
        type: "object",
        properties: {
          _id: { type: "string" },
          email: { type: "string", format: "email" },
          tel: { type: "string" },
          code: { type: "string" },
          programId: { type: "string", description: "Reference to Program model" },
          promoterName: { type: "string" },
          companyName: { type: "string" },
          status: { type: "string" },
          invitationSentAt: { type: "string", format: "date-time" },
          registeredAt: { type: "string", format: "date-time" },
          completedAt: { type: "string", format: "date-time" },
          approvedAt: { type: "string", format: "date-time" },
          preselectedAt: { type: "string", format: "date-time" },
          readyForSelection: { type: "boolean", default: false },
          readyForSelectionAt: { type: "string", format: "date-time" },
          rejectedAt: { type: "string", format: "date-time" },
          eligibilityPercentage: { type: "number", minimum: 0, maximum: 100, default: 0 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Phase: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          number: { type: "number" },
          userStatus: { 
            type: "string", 
            enum: ["locked", "pending_action", "pending_review", "completed", "rejected"],
            default: "locked"
          },
          programStatusStyle: {
            type: "object",
            properties: {
              textColor: { type: "string", default: "#6B7280" },
              backgroundColor: { type: "string", default: "#F3F4F6" },
              borderColor: { type: "string", default: "#E5E7EB" }
            }
          },
          userStatusStyle: {
            type: "object",
            properties: {
              textColor: { type: "string", default: "#6B7280" },
              backgroundColor: { type: "string", default: "#F3F4F6" },
              borderColor: { type: "string", default: "#E5E7EB" }
            }
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Question: {
        type: "object",
        properties: {
          _id: { type: "string" },
          label: { type: "string" },
          weighting: { type: "boolean", default: false },
          variableId: { type: "string", description: "Reference to Variable model" },
          profilId: { type: "string", description: "Reference to Profil model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Region: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          countryId: { type: "string", description: "Reference to Country model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      StandardField: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          type: { 
            type: "string", 
            enum: ["TEXT", "NUMBER", "DATE", "BOOLEAN", "SELECT", "MULTI_SELECT", "RANGE", "EMAIL", "PHONE", "URL"]
          },
          options: { type: "array", items: { type: "string" } },
          applicableFor: { 
            type: "array", 
            items: { 
              type: "string", 
              enum: ["naturalPerson", "legalEntity"]
            }
          },
          entity: { 
            type: "array", 
            items: { 
              type: "string", 
              enum: ["applicant", "project"]
            }
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      Step: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          phaseId: { type: "string", description: "Reference to Phase model" },
          number: { type: "number" },
          userStatus: { 
            type: "string", 
            enum: ["locked", "pending_action", "pending_review", "completed", "rejected"],
            default: "locked"
          },
          programStatusStyle: {
            type: "object",
            properties: {
              textColor: { type: "string", default: "#6B7280" },
              backgroundColor: { type: "string", default: "#F3F4F6" },
              borderColor: { type: "string", default: "#E5E7EB" }
            }
          },
          userStatusStyle: {
            type: "object",
            properties: {
              textColor: { type: "string", default: "#6B7280" },
              backgroundColor: { type: "string", default: "#F3F4F6" },
              borderColor: { type: "string", default: "#E5E7EB" }
            }
          },
          actions: { 
            type: "array", 
            items: { type: "string", description: "Reference to Action model" }
          },
          data: { type: "object", description: "Additional data for an action" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
      UpdatedAnswer: {
        allOf: [
          { $ref: "#/components/schemas/Answer" },
          {
            type: "object",
            properties: {}
          }
        ]
      },
      Variable: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          isAddedByCompany: { type: "boolean", default: false },
          dafaultWeight: { type: "number", default: 7 },
          definition: { type: "string" },
          problem: { type: "string" },
          isFactor: { type: "boolean", default: false },
          parent: { type: "string", description: "Reference to Variable model" },
          children: { 
            type: "array", 
            items: { type: "string", description: "Reference to Variable model" }
          },
          imprintId: { type: "string", description: "Reference to Imprint model" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" }
        }
      },
    },
  },
};

const options = {
  definition: swaggerDefinition,
  apis: [
    "routes/**/*.js",
    "routes/**/**/*.js",
    "routes/**/**/**/*.js"
  ],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
