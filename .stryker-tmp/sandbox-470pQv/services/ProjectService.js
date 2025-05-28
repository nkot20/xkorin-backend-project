// @ts-nocheck
function stryNS_9fa48() {
  var g = typeof globalThis === 'object' && globalThis && globalThis.Math === Math && globalThis || new Function("return this")();
  var ns = g.__stryker__ || (g.__stryker__ = {});
  if (ns.activeMutant === undefined && g.process && g.process.env && g.process.env.__STRYKER_ACTIVE_MUTANT__) {
    ns.activeMutant = g.process.env.__STRYKER_ACTIVE_MUTANT__;
  }
  function retrieveNS() {
    return ns;
  }
  stryNS_9fa48 = retrieveNS;
  return retrieveNS();
}
stryNS_9fa48();
function stryCov_9fa48() {
  var ns = stryNS_9fa48();
  var cov = ns.mutantCoverage || (ns.mutantCoverage = {
    static: {},
    perTest: {}
  });
  function cover() {
    var c = cov.static;
    if (ns.currentTestId) {
      c = cov.perTest[ns.currentTestId] = cov.perTest[ns.currentTestId] || {};
    }
    var a = arguments;
    for (var i = 0; i < a.length; i++) {
      c[a[i]] = (c[a[i]] || 0) + 1;
    }
  }
  stryCov_9fa48 = cover;
  cover.apply(null, arguments);
}
function stryMutAct_9fa48(id) {
  var ns = stryNS_9fa48();
  function isActive(id) {
    if (ns.activeMutant === id) {
      if (ns.hitCount !== void 0 && ++ns.hitCount > ns.hitLimit) {
        throw new Error('Stryker: Hit count limit reached (' + ns.hitCount + ')');
      }
      return true;
    }
    return false;
  }
  stryMutAct_9fa48 = isActive;
  return isActive(id);
}
const projectRepository = require("../repositories/ProjectRepository");
const usagerRepository = require("../repositories/UsagerRepository");
const logger = require("../logger");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const CustomError = require("../exceptions/CustomError");
const ProjectCreationFailedError = require("../exceptions/project/ProjectCreationFailedError");
const ProjectUpdateFailedError = require("../exceptions/project/ProjectUpdateFailedError");
const ProjectDeleteFailedError = require("../exceptions/project/ProjectDeleteFailedError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const mongoose = require("mongoose");

/**
 * Service class for Project
 * Contains business logic for project operations
 */
class ProjectService {
  /**
   * Validates MongoDB ObjectId format
   * @param {string} id - ID to validate
   * @returns {boolean} - True if valid
   */
  isValidObjectId(id) {
    if (stryMutAct_9fa48("9965")) {
      {}
    } else {
      stryCov_9fa48("9965");
      return mongoose.Types.ObjectId.isValid(id);
    }
  }

  /**
   * Verifies if usager exists
   * @param {string} usagerId - Usager ID
   * @throws {UsagerNotFoundError} - If usager not found or ID invalid
   */
  async verifyUsagerExists(usagerId) {
    if (stryMutAct_9fa48("9966")) {
      {}
    } else {
      stryCov_9fa48("9966");
      // First check if ID is valid MongoDB ObjectID
      if (stryMutAct_9fa48("9969") ? false : stryMutAct_9fa48("9968") ? true : stryMutAct_9fa48("9967") ? this.isValidObjectId(usagerId) : (stryCov_9fa48("9967", "9968", "9969"), !this.isValidObjectId(usagerId))) {
        if (stryMutAct_9fa48("9970")) {
          {}
        } else {
          stryCov_9fa48("9970");
          logger.warn(`Invalid usager ID format: ${usagerId}`);
          throw new UsagerNotFoundError();
        }
      }

      // Then check if usager exists in database
      const usager = await usagerRepository.getUsagerById(usagerId);
      if (stryMutAct_9fa48("9974") ? false : stryMutAct_9fa48("9973") ? true : stryMutAct_9fa48("9972") ? usager : (stryCov_9fa48("9972", "9973", "9974"), !usager)) {
        if (stryMutAct_9fa48("9975")) {
          {}
        } else {
          stryCov_9fa48("9975");
          logger.warn(`Usager not found with ID: ${usagerId}`);
          throw new UsagerNotFoundError();
        }
      }
      return usager;
    }
  }

  /**
   * Create a new project
   * @param {string} usagerId - Usager ID from URL parameter
   * @param {Object} projectData - Project data
   * @returns {Promise<Object>} Created project
   */
  async createProject(usagerId, projectData) {
    if (stryMutAct_9fa48("9977")) {
      {}
    } else {
      stryCov_9fa48("9977");
      try {
        if (stryMutAct_9fa48("9978")) {
          {}
        } else {
          stryCov_9fa48("9978");
          logger.info(`Creating new project for usager: ${usagerId}`);

          // Verify usager exists
          await this.verifyUsagerExists(usagerId);

          // Combine the usagerId with project data
          const projectWithUsager = stryMutAct_9fa48("9980") ? {} : (stryCov_9fa48("9980"), {
            ...projectData,
            usagerId: usagerId
          });

          // Verify activitySector is a valid ID
          if (stryMutAct_9fa48("9983") ? !projectWithUsager.activitySector && !this.isValidObjectId(projectWithUsager.activitySector) : stryMutAct_9fa48("9982") ? false : stryMutAct_9fa48("9981") ? true : (stryCov_9fa48("9981", "9982", "9983"), (stryMutAct_9fa48("9984") ? projectWithUsager.activitySector : (stryCov_9fa48("9984"), !projectWithUsager.activitySector)) || (stryMutAct_9fa48("9985") ? this.isValidObjectId(projectWithUsager.activitySector) : (stryCov_9fa48("9985"), !this.isValidObjectId(projectWithUsager.activitySector))))) {
            if (stryMutAct_9fa48("9986")) {
              {}
            } else {
              stryCov_9fa48("9986");
              logger.error(`Invalid activitySector ID: ${projectWithUsager.activitySector}`);
              throw new CustomError("Invalid activitySector ID", 400);
            }
          }
          const project = await projectRepository.create(projectWithUsager);
          if (stryMutAct_9fa48("9991") ? false : stryMutAct_9fa48("9990") ? true : stryMutAct_9fa48("9989") ? project : (stryCov_9fa48("9989", "9990", "9991"), !project)) {
            if (stryMutAct_9fa48("9992")) {
              {}
            } else {
              stryCov_9fa48("9992");
              logger.error(`Failed to create project for usager: ${usagerId}`);
              throw new ProjectCreationFailedError();
            }
          }
          logger.info(`Project created successfully with ID: ${project._id}`);
          return project;
        }
      } catch (error) {
        if (stryMutAct_9fa48("9995")) {
          {}
        } else {
          stryCov_9fa48("9995");
          if (stryMutAct_9fa48("9997") ? false : stryMutAct_9fa48("9996") ? true : (stryCov_9fa48("9996", "9997"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("9998")) {
              {}
            } else {
              stryCov_9fa48("9998");
              throw error;
            }
          }
          logger.error(`Error creating project: ${error.message}`);
          throw new ProjectCreationFailedError();
        }
      }
    }
  }

  /**
   * Get project by ID
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Project data
   */
  async getProjectById(id) {
    if (stryMutAct_9fa48("10000")) {
      {}
    } else {
      stryCov_9fa48("10000");
      try {
        if (stryMutAct_9fa48("10001")) {
          {}
        } else {
          stryCov_9fa48("10001");
          logger.info(`Getting project by ID: ${id}`);

          // Check if ID is valid MongoDB ObjectID
          if (stryMutAct_9fa48("10005") ? false : stryMutAct_9fa48("10004") ? true : stryMutAct_9fa48("10003") ? this.isValidObjectId(id) : (stryCov_9fa48("10003", "10004", "10005"), !this.isValidObjectId(id))) {
            if (stryMutAct_9fa48("10006")) {
              {}
            } else {
              stryCov_9fa48("10006");
              logger.warn(`Invalid project ID format: ${id}`);
              throw new ProjectNotFoundError();
            }
          }
          const project = await projectRepository.findById(id);
          if (stryMutAct_9fa48("10010") ? false : stryMutAct_9fa48("10009") ? true : stryMutAct_9fa48("10008") ? project : (stryCov_9fa48("10008", "10009", "10010"), !project)) {
            if (stryMutAct_9fa48("10011")) {
              {}
            } else {
              stryCov_9fa48("10011");
              logger.warn(`Project not found with ID: ${id}`);
              throw new ProjectNotFoundError();
            }
          }
          return project;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10013")) {
          {}
        } else {
          stryCov_9fa48("10013");
          if (stryMutAct_9fa48("10015") ? false : stryMutAct_9fa48("10014") ? true : (stryCov_9fa48("10014", "10015"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10016")) {
              {}
            } else {
              stryCov_9fa48("10016");
              throw error;
            }
          }
          logger.error(`Error getting project by ID: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get projects for a user
   * @param {string} userId - User ID
   * @returns {Promise<Array>} List of user's projects
   */
  async getProjectsByUserId(userId) {
    if (stryMutAct_9fa48("10018")) {
      {}
    } else {
      stryCov_9fa48("10018");
      try {
        if (stryMutAct_9fa48("10019")) {
          {}
        } else {
          stryCov_9fa48("10019");
          logger.info(`Getting projects for user: ${userId}`);
          const projects = await projectRepository.findByUserId(userId);
          return projects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10021")) {
          {}
        } else {
          stryCov_9fa48("10021");
          logger.error(`Error getting projects for user: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get projects for an usager
   * @param {string} usagerId - Usager ID
   * @returns {Promise<Array>} List of usager's projects
   */
  async getProjectsByUsagerId(usagerId) {
    if (stryMutAct_9fa48("10023")) {
      {}
    } else {
      stryCov_9fa48("10023");
      try {
        if (stryMutAct_9fa48("10024")) {
          {}
        } else {
          stryCov_9fa48("10024");
          logger.info(`Getting projects for usager: ${usagerId}`);

          // Verify usager exists
          await this.verifyUsagerExists(usagerId);
          const projects = await projectRepository.findByUsagerId(usagerId);
          return projects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10026")) {
          {}
        } else {
          stryCov_9fa48("10026");
          if (stryMutAct_9fa48("10028") ? false : stryMutAct_9fa48("10027") ? true : (stryCov_9fa48("10027", "10028"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10029")) {
              {}
            } else {
              stryCov_9fa48("10029");
              throw error;
            }
          }
          logger.error(`Error getting projects for usager: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get projects by activity sector
   * @param {string} sectorId - Activity sector ID
   * @returns {Promise<Array>} Projects in the specified sector
   */
  async getProjectsByActivitySector(sectorId) {
    if (stryMutAct_9fa48("10031")) {
      {}
    } else {
      stryCov_9fa48("10031");
      try {
        if (stryMutAct_9fa48("10032")) {
          {}
        } else {
          stryCov_9fa48("10032");
          logger.info(`Getting projects for activity sector: ${sectorId}`);
          const projects = await projectRepository.findByActivitySector(sectorId);
          return projects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10034")) {
          {}
        } else {
          stryCov_9fa48("10034");
          logger.error(`Error getting projects by activity sector: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Get all projects with optional filtering
   * @param {Object} filters - Query filters
   * @param {number} page - Page number
   * @param {number} limit - Items per page
   * @returns {Promise<Object>} Paginated projects
   */
  async getAllProjects(filters = {}, page = 1, limit = 10) {
    if (stryMutAct_9fa48("10036")) {
      {}
    } else {
      stryCov_9fa48("10036");
      try {
        if (stryMutAct_9fa48("10037")) {
          {}
        } else {
          stryCov_9fa48("10037");
          logger.info(`Getting all projects with filters: ${JSON.stringify(filters)}`);
          const paginatedProjects = await projectRepository.findWithPagination(filters, page, limit);
          return paginatedProjects;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10039")) {
          {}
        } else {
          stryCov_9fa48("10039");
          logger.error(`Error getting all projects: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Update a project
   * @param {string} id - Project ID
   * @param {Object} updateData - Updated project data
   * @returns {Promise<Object>} Updated project
   */
  async updateProject(id, updateData) {
    if (stryMutAct_9fa48("10041")) {
      {}
    } else {
      stryCov_9fa48("10041");
      try {
        if (stryMutAct_9fa48("10042")) {
          {}
        } else {
          stryCov_9fa48("10042");
          logger.info(`Updating project with ID: ${id}`);

          // Verify project ID is valid
          if (stryMutAct_9fa48("10046") ? false : stryMutAct_9fa48("10045") ? true : stryMutAct_9fa48("10044") ? this.isValidObjectId(id) : (stryCov_9fa48("10044", "10045", "10046"), !this.isValidObjectId(id))) {
            if (stryMutAct_9fa48("10047")) {
              {}
            } else {
              stryCov_9fa48("10047");
              logger.warn(`Invalid project ID format: ${id}`);
              throw new ProjectNotFoundError();
            }
          }

          // Verify project exists
          const existingProject = await projectRepository.findById(id);
          if (stryMutAct_9fa48("10051") ? false : stryMutAct_9fa48("10050") ? true : stryMutAct_9fa48("10049") ? existingProject : (stryCov_9fa48("10049", "10050", "10051"), !existingProject)) {
            if (stryMutAct_9fa48("10052")) {
              {}
            } else {
              stryCov_9fa48("10052");
              logger.warn(`Project not found for update with ID: ${id}`);
              throw new ProjectNotFoundError();
            }
          }

          // Always verify usagerId permissions - changed to mandatory check
          if (stryMutAct_9fa48("10056") ? false : stryMutAct_9fa48("10055") ? true : stryMutAct_9fa48("10054") ? updateData.usagerId : (stryCov_9fa48("10054", "10055", "10056"), !updateData.usagerId)) {
            if (stryMutAct_9fa48("10057")) {
              {}
            } else {
              stryCov_9fa48("10057");
              logger.warn(`UsagerId is required for project update`);
              throw new CustomError("MISSING_USAGER_ID", 400, stryMutAct_9fa48("10060") ? {} : (stryCov_9fa48("10060"), {
                en: "Usager ID is required to update a project",
                fr: "L'ID de l'usager est requis pour mettre à jour un projet"
              }));
            }
          }

          // Verify usager exists and ID is valid
          await this.verifyUsagerExists(updateData.usagerId);

          // Verify usager has permission to update this project
          logger.info(`Existing project usagerId: ${existingProject.usagerId}`);
          logger.info(`Update request usagerId: ${updateData.usagerId}`);

          // Convert IDs to strings for comparison
          const existingUsagerId = existingProject.usagerId.toString();
          const requestUsagerId = updateData.usagerId.toString();
          logger.info(`Comparing: ${existingUsagerId} === ${requestUsagerId}`);
          if (stryMutAct_9fa48("10068") ? existingUsagerId === requestUsagerId : stryMutAct_9fa48("10067") ? false : stryMutAct_9fa48("10066") ? true : (stryCov_9fa48("10066", "10067", "10068"), existingUsagerId !== requestUsagerId)) {
            if (stryMutAct_9fa48("10069")) {
              {}
            } else {
              stryCov_9fa48("10069");
              logger.warn(`AUTHORIZATION FAILURE: Usager ${requestUsagerId} does not own project ${id} (owned by ${existingUsagerId})`);

              // Always throw the unauthorized error for non-matching IDs
              throw new CustomError("UNAUTHORIZED_PROJECT_UPDATE", 401, stryMutAct_9fa48("10072") ? {} : (stryCov_9fa48("10072"), {
                en: "You are not authorized to update this project",
                fr: "Vous n'êtes pas autorisé à mettre à jour ce projet"
              }));
            }
          }
          logger.info(`Authorization check passed for usager ${requestUsagerId} on project ${id}`);
          const updatedProject = await projectRepository.update(id, updateData);
          if (stryMutAct_9fa48("10078") ? false : stryMutAct_9fa48("10077") ? true : stryMutAct_9fa48("10076") ? updatedProject : (stryCov_9fa48("10076", "10077", "10078"), !updatedProject)) {
            if (stryMutAct_9fa48("10079")) {
              {}
            } else {
              stryCov_9fa48("10079");
              logger.error(`Failed to update project with ID: ${id}`);
              throw new ProjectUpdateFailedError();
            }
          }
          logger.info(`Project updated successfully: ${updatedProject._id}`);
          return updatedProject;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10082")) {
          {}
        } else {
          stryCov_9fa48("10082");
          if (stryMutAct_9fa48("10084") ? false : stryMutAct_9fa48("10083") ? true : (stryCov_9fa48("10083", "10084"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10085")) {
              {}
            } else {
              stryCov_9fa48("10085");
              throw error;
            }
          }
          logger.error(`Error updating project: ${error.message}`);
          throw new ProjectUpdateFailedError();
        }
      }
    }
  }

  /**
   * Delete a project
   * @param {string} id - Project ID
   * @returns {Promise<Object>} Deletion result
   */
  async deleteProject(id) {
    if (stryMutAct_9fa48("10087")) {
      {}
    } else {
      stryCov_9fa48("10087");
      try {
        if (stryMutAct_9fa48("10088")) {
          {}
        } else {
          stryCov_9fa48("10088");
          logger.info(`Deleting project with ID: ${id}`);

          // Verify project exists
          const existingProject = await projectRepository.findById(id);
          if (stryMutAct_9fa48("10092") ? false : stryMutAct_9fa48("10091") ? true : stryMutAct_9fa48("10090") ? existingProject : (stryCov_9fa48("10090", "10091", "10092"), !existingProject)) {
            if (stryMutAct_9fa48("10093")) {
              {}
            } else {
              stryCov_9fa48("10093");
              logger.warn(`Project not found for deletion with ID: ${id}`);
              throw new ProjectNotFoundError();
            }
          }
          const result = await projectRepository.delete(id);
          if (stryMutAct_9fa48("10097") ? false : stryMutAct_9fa48("10096") ? true : stryMutAct_9fa48("10095") ? result : (stryCov_9fa48("10095", "10096", "10097"), !result)) {
            if (stryMutAct_9fa48("10098")) {
              {}
            } else {
              stryCov_9fa48("10098");
              logger.error(`Failed to delete project with ID: ${id}`);
              throw new ProjectDeleteFailedError();
            }
          }
          logger.info(`Project deleted successfully: ${id}`);
          return stryMutAct_9fa48("10101") ? {} : (stryCov_9fa48("10101"), {
            success: stryMutAct_9fa48("10102") ? false : (stryCov_9fa48("10102"), true),
            message: "Project deleted successfully"
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("10104")) {
          {}
        } else {
          stryCov_9fa48("10104");
          if (stryMutAct_9fa48("10106") ? false : stryMutAct_9fa48("10105") ? true : (stryCov_9fa48("10105", "10106"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10107")) {
              {}
            } else {
              stryCov_9fa48("10107");
              throw error;
            }
          }
          logger.error(`Error deleting project: ${error.message}`);
          throw new ProjectDeleteFailedError();
        }
      }
    }
  }

  /**
   * Get project with populated fields
   * @param {string} id - Project ID
   * @param {Array|String} fields - Fields to populate
   * @returns {Promise<Object>} Project with populated fields
   */
  async getProjectWithDetails(id, fields = stryMutAct_9fa48("10109") ? [] : (stryCov_9fa48("10109"), ["activitySector"])) {
    if (stryMutAct_9fa48("10111")) {
      {}
    } else {
      stryCov_9fa48("10111");
      try {
        if (stryMutAct_9fa48("10112")) {
          {}
        } else {
          stryCov_9fa48("10112");
          logger.info(`Getting project with details, ID: ${id}`);
          const project = await projectRepository.findWithPopulate(stryMutAct_9fa48("10114") ? {} : (stryCov_9fa48("10114"), {
            _id: id
          }), fields);
          if (stryMutAct_9fa48("10117") ? !project && project.length === 0 : stryMutAct_9fa48("10116") ? false : stryMutAct_9fa48("10115") ? true : (stryCov_9fa48("10115", "10116", "10117"), (stryMutAct_9fa48("10118") ? project : (stryCov_9fa48("10118"), !project)) || (stryMutAct_9fa48("10120") ? project.length !== 0 : stryMutAct_9fa48("10119") ? false : (stryCov_9fa48("10119", "10120"), project.length === 0)))) {
            if (stryMutAct_9fa48("10121")) {
              {}
            } else {
              stryCov_9fa48("10121");
              logger.warn(`Project not found with ID: ${id}`);
              throw new ProjectNotFoundError();
            }
          }
          return project[0];
        }
      } catch (error) {
        if (stryMutAct_9fa48("10123")) {
          {}
        } else {
          stryCov_9fa48("10123");
          if (stryMutAct_9fa48("10125") ? false : stryMutAct_9fa48("10124") ? true : (stryCov_9fa48("10124", "10125"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("10126")) {
              {}
            } else {
              stryCov_9fa48("10126");
              throw error;
            }
          }
          logger.error(`Error getting project with details: ${error.message}`);
          throw error;
        }
      }
    }
  }

  /**
   * Checks if an usager exists without returning the usager object
   * @param {string} usagerId - Usager ID
   * @returns {Promise<boolean>} True if exists, false otherwise
   */
  async checkUsagerExists(usagerId) {
    if (stryMutAct_9fa48("10128")) {
      {}
    } else {
      stryCov_9fa48("10128");
      try {
        if (stryMutAct_9fa48("10129")) {
          {}
        } else {
          stryCov_9fa48("10129");
          // For empty string or undefined/null, return false immediately
          if (stryMutAct_9fa48("10132") ? false : stryMutAct_9fa48("10131") ? true : stryMutAct_9fa48("10130") ? usagerId : (stryCov_9fa48("10130", "10131", "10132"), !usagerId)) {
            if (stryMutAct_9fa48("10133")) {
              {}
            } else {
              stryCov_9fa48("10133");
              return stryMutAct_9fa48("10134") ? true : (stryCov_9fa48("10134"), false);
            }
          }

          // Check if ID is valid MongoDB ObjectID
          if (stryMutAct_9fa48("10137") ? false : stryMutAct_9fa48("10136") ? true : stryMutAct_9fa48("10135") ? this.isValidObjectId(usagerId) : (stryCov_9fa48("10135", "10136", "10137"), !this.isValidObjectId(usagerId))) {
            if (stryMutAct_9fa48("10138")) {
              {}
            } else {
              stryCov_9fa48("10138");
              logger.warn(`Invalid usager ID format: ${usagerId}`);
              return stryMutAct_9fa48("10140") ? true : (stryCov_9fa48("10140"), false);
            }
          }
          const usager = await usagerRepository.getUsagerById(usagerId);
          return stryMutAct_9fa48("10141") ? !usager : (stryCov_9fa48("10141"), !(stryMutAct_9fa48("10142") ? usager : (stryCov_9fa48("10142"), !usager)));
        }
      } catch (error) {
        if (stryMutAct_9fa48("10143")) {
          {}
        } else {
          stryCov_9fa48("10143");
          logger.error(`Error checking if usager exists: ${error.message}`);
          // Never throw errors, just return false to ensure 404 response
          return stryMutAct_9fa48("10145") ? true : (stryCov_9fa48("10145"), false);
        }
      }
    }
  }
}
module.exports = new ProjectService();