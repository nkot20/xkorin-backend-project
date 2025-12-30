require("dotenv").config();
const mongoose = require("mongoose");
const path = require("path");
const Imprint = require("../models/Imprint");
const Variable = require("../models/Variable");
const Question = require("../models/Question");
const Option = require("../models/Option");
const Language = require("../models/Language");
const QuestionTranslation = require("../models/QuestionTranslation");
const VariableTranslation = require("../models/VariableTranslation");
const PropositionTranslation = require("../models/PropositionTranslation");
const Answer = require("../models/Answer");
const Exam = require("../models/Exam");
const Person = require("../models/Person");
const companyService = require("../services/CompanyService");
const subcategoryImprintRepository = require("../repositories/SubCategoryImprintRepository");
const { ObjectId } = require("mongodb");
const Helper = require("../common/Helper");
const fs = require("fs");
const { setCache, getCache, clearCache } = require("../common/cache");
const Examen = require("../models/Exam");
const Institution = require("../models/Institution");
const Company = require("../models/Company");
const ExamState = require("../models/ExamState");
const imprintInstitutionRepository = require("../repositories/ImprintInstitutionRepository");
const InvalidIsoCodeError = require("../exceptions/imprints/InvalidIsoCodeError");
const NoDataAvailableError = require("../exceptions/imprints/NoDataAvailableError");
const VariableTreeBuildError = require("../exceptions/imprints/VariableTreeBuildError");
const logger = require("../logger");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ListFetchError = require("../exceptions/imprints/ListFetchError");
const VariablesFetchError = require("../exceptions/imprints/VariablesFetchError");
const ExamIncomplete = require("../exceptions/imprints/ExamIncompleteError");
const ImprintNotFoundError = require("../exceptions/imprints/ImprintNotFoundError");
const ImprintCalculationFailedError = require("../exceptions/imprints/ImprintCalculationFailedError");
const CiiCalculation = require("../exceptions/imprints/CiiCalculationError");
const CiiCalculationError = require("../exceptions/imprints/CiiCalculationError");
const StatisticsCalculationError = require("../exceptions/imprints/StatisticsCalculationError");
const FileGenerationError = require("../exceptions/imprints/FileGenerationError");
const ExamRepository = require("../repositories/ExamRepository");
const personRepository = require("./PersonRepository");
const CustomError = require("../exceptions/CustomError");
const precomputedImprint = require("../models/PrecomputedImprint");
const PrecomputedImprintRepository = require("./PrecomputedImprintRepository");
const { Marginal_Category } = require("../utils/enum");
const mustache = require("mustache");
const puppeteer = require("puppeteer");
const ProgramProject = require("../models/ProgramProject");
const Project = require("../models/Project");
const Program = require("../models/Program");
const CorporateProject = require("../models/CorporateProject");
const UserOrganisation = require("../models/UserOrganisation");
const User = require("../models/User");
const { ProgIntActors } = require("../models/Prog_Int_Actors");
class ImprintRepository {
  async createImprint(datas) {
    try {
      const imprint = await Imprint.create(datas);
      if (datas.isAddedForAnInstitution) {
        const imprintInstitution = {
          imprintId: imprint._id,
          institutionId: datas.institutionId,
          status: "Able",
          isAddedForAnInstitution: true,
        };
        await imprintInstitutionRepository.create(imprintInstitution);
      }
      return imprint;
    } catch (error) {
      logger.error("Error during imprint creation:", error);
      throw GeneralInternalServerError();
    }
  }

  async getListImprint() {
    try {
      return await Imprint.find();
    } catch (error) {
      throw ListFetchError();
    }
  }

  /**
   * Helper function to get user information from an exam
   * @param {String} examId - The exam ID
   * @returns {Promise<Object>} User and UserOrganisation information
   */
  async getUserFromExam(examId) {
    try {
      const exam = await Exam.findById(examId);
      if (!exam || !exam.corporateProjectId) {
        throw new Error("Exam or corporateProjectId not found");
      }

      const corporateProject = await CorporateProject.findById(
        exam.corporateProjectId
      );
      if (
        !corporateProject ||
        !corporateProject.userOrganisationId ||
        corporateProject.userOrganisationId.length === 0
      ) {
        throw new Error("CorporateProject or userOrganisationId not found");
      }

      // Take the first userOrganisationId
      const userOrgId = corporateProject.userOrganisationId[0];
      const userOrganisation = await UserOrganisation.findById(
        userOrgId
      ).populate("user_id");

      if (!userOrganisation) {
        throw new Error("UserOrganisation not found");
      }

      return {
        userOrganisation,
        user: userOrganisation.user_id,
      };
    } catch (error) {
      logger.error("Error in getUserFromExam:", error);
      throw error;
    }
  }

  selectLabel(obj, isoCode) {
    if (!obj) return obj;

    const { fr, en, ...rest } = obj; // Exclure fr et en
    const label = isoCode === "en" ? fr : en;

    // Handle nested multilingual fields (e.g., objective: {fr: "...", en: "..."})
    const transformedRest = {};
    for (const [key, value] of Object.entries(rest)) {
      if (
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        (value.fr || value.en)
      ) {
        // Transform nested multilingual field to selected language
        transformedRest[key] = value[isoCode] || value.fr || value.en;
      } else {
        transformedRest[key] = value;
      }
    }

    return {
      ...transformedRest,
      label: label || obj.name || "", // Fallback sur `name` si `fr`/`en` est absent
    };
  }

  /**
   * Retrieves the variables of a single imprint, along with their
   * children (up to the leaf variables), and the translated questions
   * for each leaf variable, using the `label` field.
   */

  async getVariablesForImprints(imprintId, isoCode, profilId) {
    try {
      // 1. Fetch the imprint
      const imprint = await Imprint.findById(imprintId).lean();
      if (!imprint) {
        throw new ImprintNotFoundError(isoCode); // Imprint not found
      }

      // Define the wellbeing imprint ID
      const WELLBEING_IMPRINT_ID = "68f63fe41ed06f37fa6247f3";

      // Only use profilId filter if this is the wellbeing imprint
      const shouldFilterByProfil =
        imprintId === WELLBEING_IMPRINT_ID && profilId;

      // 2. Retrieve root variables (those without a parent)
      const variables = await Variable.find({
        imprintId: imprint._id,
        parent: null,
      }).lean();

      if (!variables || variables.length === 0) {
        throw new NoDataAvailableError(isoCode); // No variables found
      }

      // 3. Build the list of variables with their children (up to leaf nodes)
      const variablesWithFirstChild = await Promise.all(
        variables.map(async (variable) => {
          // Fetch direct children
          const firstsChild = await Variable.find({
            parent: variable._id,
          }).lean();

          // Fetch leaf children
          const orphanVariables = await this.getLastChildrenForOrphans(
            firstsChild,
            isoCode
          );

          return {
            variable: this.selectLabel(variable, isoCode),
            children: orphanVariables,
          };
        })
      );

      // 4. Function to fetch translated question(s) for a variable
      const getTranslatedQuestionForVariable = async (variableId) => {
        // Build the filter conditionally based on profilId
        const filter = { variableId };
        if (shouldFilterByProfil) {
          filter.profilId = profilId;
        }

        const questions = await Question.find(filter).lean();

        // Transform each question using `selectLabel`
        return questions.map((question) => this.selectLabel(question, isoCode));
      };

      // 5. Iterate through orphan variables to inject translations
      const updatedOrphanVariables = await Promise.all(
        variablesWithFirstChild.map(async (variableObj) => {
          const updatedChildren = await Promise.all(
            variableObj.children.map(async (child) => {
              const translatedChild = this.selectLabel(child, isoCode);

              // Check if this child has leaf variables
              const hasLeaves = child.leaves && child.leaves.length > 0;

              let allQuestions = [];

              if (hasLeaves) {
                // This child has leaves, so questions are on the leaves only
                // Retrieve questions for all leaf nodes
                const updatedLeaves = await Promise.all(
                  child.leaves.map(async (leaf) => {
                    const translatedLeaf = this.selectLabel(leaf, isoCode);
                    const questions = await getTranslatedQuestionForVariable(
                      leaf._id
                    );
                    return { ...translatedLeaf, questions };
                  })
                );

                // Collect all questions from leaves
                allQuestions = updatedLeaves.flatMap(
                  (leafObj) => leafObj.questions
                );
              } else {
                // This child is itself a leaf, so questions are directly on it
                allQuestions = await getTranslatedQuestionForVariable(
                  child._id
                );
              }

              // Do not return `leaves` or `lastChildren` ⇒ remove them
              return {
                ...translatedChild,
                questions: allQuestions,
              };
            })
          );

          // Replace `children` with `updatedChildren`
          return {
            ...variableObj,
            children: updatedChildren,
          };
        })
      );

      // 6. Translate the imprint if necessary (optional)
      // If the imprint contains `fr` and `en` fields, apply `selectLabel`.
      // Otherwise, leave it as is or add a label based on `imprint.name`.
      const transformedImprint = this.selectLabel(imprint, isoCode);

      // 7. Return the final result
      return {
        imprint: transformedImprint,
        variables: updatedOrphanVariables,
      };
    } catch (error) {
      console.error("Error fetching variables for imprints:", error);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new VariableTreeBuildError(isoCode); // Wrap unexpected errors
    }
  }

  /**
   * Retrieve the last children (leaf variables) for an array of orphan variables.
   * Uses the `label` field according to `isoCode`.
   */
  async getLastChildrenForOrphans(orphanVariables, isoCode) {
    try {
      // Recursive function to find the leaf nodes
      const findLastChildrenWithoutChildren = async (variableId) => {
        const children = await Variable.find({ parent: variableId }).lean();
        if (!children) throw new VariablesFetchError();

        if (children.length === 0) {
          // It is a leaf node
          const variable = await Variable.findById(variableId).lean();
          if (!variable) throw new ImprintNotFoundError();
          return [this.selectLabel(variable, isoCode)];
        }

        // Otherwise, go deeper
        const lastChildrenArrays = await Promise.all(
          children.map((child) => findLastChildrenWithoutChildren(child._id))
        );
        return lastChildrenArrays.flat();
      };

      // Iterate through each orphan variable
      const responsePromises = orphanVariables.map(async (variable) => {
        const transformedVariable = this.selectLabel(variable, isoCode);

        // Fetch the leaf children for this variable
        const leaves = await findLastChildrenWithoutChildren(variable._id);

        return {
          ...transformedVariable,
          leaves, // Add the leaves so they can be used to fetch questions
        };
      });

      return await Promise.all(responsePromises);
    } catch (error) {
      console.error("Error fetching last children for orphans:", error);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new VariableTreeBuildError();
    }
  }

  getVariableLabelByIsoCode(variable, isoCode) {
    if (!variable) return "";
    if (isoCode === "en" && variable.fr) {
      return variable.fr;
    } else if (isoCode === "en" && variable.en) {
      return variable.en;
    }
    // Possible fallback to a default "name"
    return variable.name || "";
  }

  async buildVariableTreeForImprint(imprintId, examId) {
    try {
      const imprint = await Imprint.findById(imprintId);

      // Step 1: Retrieve all variables associated with the imprint
      const variables = await Variable.find({ imprintId }).lean();
      const variableMap = new Map();

      // Create a map for quick access by ID
      variables.forEach((variable) => {
        variableMap.set(variable._id.toString(), {
          ...variable,
          children: [],
          value: 0,
        });
      });

      // Step 2: Build the tree structure
      const rootVariables = [];
      variables.forEach((variable) => {
        if (variable.parent) {
          const parentVariable = variableMap.get(variable.parent.toString());
          if (parentVariable) {
            parentVariable.children.push(
              variableMap.get(variable._id.toString())
            );
          }
        } else {
          rootVariables.push(variableMap.get(variable._id.toString()));
        }
      });

      const profilId = await ExamRepository.aggregateUsagerProfile(examId);

      // Step 3: Retrieve all questions and answers in a single query
      const questions = await Question.find({
        variableId: { $in: variables.map((v) => v._id) },
        weighting: false,
        profilId,
      }).lean();
      const answers = await Answer.find({
        questionId: { $in: questions.map((q) => q._id) },
        examId,
      }).lean();

      // Create a map for options by ID
      const options = await Option.find({
        _id: { $in: answers.map((a) => a.optionId) },
      }).lean();
      const optionMap = new Map(
        options.map((option) => [option._id.toString(), option])
      );

      // Step 4: Compute values for leaf variables
      let countAnswer = 0;
      const leafVariables = variables.filter(
        (variable) => !variable.children.length
      );

      leafVariables.forEach((variable) => {
        const variableQuestions = questions.filter(
          (q) => q.variableId.toString() === variable._id.toString()
        );
        const variableAnswers = variableQuestions.map((q) =>
          answers.find((a) => a.questionId.toString() === q._id.toString())
        );
        const values = variableAnswers.map((answer) => {
          if (answer) {
            countAnswer++;
            const option = optionMap.get(answer.optionId.toString());
            return option ? option.value : 0;
          }
          return 0;
        });

        // Compute the value of the leaf variable
        variableMap.get(variable._id.toString()).value = Math.ceil(
          values.reduce((sum, val) => sum + val, 0) / values.length
        );
      });

      if (countAnswer === leafVariables.length) {
        logger.info("Completed");
      }

      // Step 5: Compute values for parent variables
      function calculateParentValues(variable) {
        if (variable.children.length > 0) {
          variable.children.forEach(calculateParentValues);

          const totalValue = variable.children.reduce(
            (sum, child) => sum + child.value,
            0
          );
          variable.value = Math.ceil(totalValue / variable.children.length);
        }
      }
      rootVariables.forEach(calculateParentValues);

      // Step 6: Build the subtree with root variables and their direct children
      function getRootWithFirstChildren(variable) {
        return {
          ...variable,
          children: variable.children,
        };
      }
      const variablesResponse = rootVariables.map(getRootWithFirstChildren);

      // Return the root variables with only their direct children
      if (variablesResponse.length > 0) {
        Helper.exportDashboardExamAsPdf(
          {
            date: Helper.formatDate(new Date()),
            dateExpiration: Helper.formatDate(
              Helper.addYearsToDate(new Date(), 1)
            ),
            imprintName: imprint.name + " imprint",
            variables: variablesResponse,
            // diamantlogo: this.imageFileToBase64('./public/logos/diamant_logo.jpg'),
            imprintIsAvailable:
              countAnswer === leafVariables.length && leafVariables.length > 0,
          },
          examId,
          imprint.name
        ).then(() => { });
      }

      return {
        isAvailable:
          countAnswer === leafVariables.length && leafVariables.length > 0,
        variables: variablesResponse,
      };
    } catch (error) {
      logger.error("error build", error);
      throw new VariableTreeBuildError();
    }
  }

  /**
   *
   * @param imprintId
   * @param isoCode (language)
   * @param profilId
   * @param examId
   * @returns {Promise<*[]>}
   */

  async getRemainingVariablesForImprints(imprintId, isoCode, profilId, examId) {
    try {
      // Get the imprint with the given ID
      const imprint = await Imprint.findById(imprintId);
      if (!imprint) throw new ImprintNotFoundError(isoCode);

      // Helper to check if a variable (by its _id) has already been evaluated
      const isVariableEvaluated = async (variableId) => {
        // First check if the ExamState exists
        const examStateExists = await ExamState.exists({ variableId, examId });

        // If ExamState doesn't exist, the variable is certainly not evaluated
        if (!examStateExists) {
          return false;
        }

        // Get all questions for this variable
        const questions = await Question.find({ variableId, profilId }).lean();

        // If there are no questions, consider the variable as evaluated
        if (!questions || questions.length === 0) {
          return true;
        }

        // Check that all questions have answers
        let allQuestionsAnswered = true;
        for (const question of questions) {
          const answered = await Answer.exists({
            questionId: question._id,
            examId,
          });

          // If a question has no answer, the variable is not completely evaluated
          if (!answered) {
            allQuestionsAnswered = false;
          }
        }

        // All questions have answers
        return allQuestionsAnswered;
      };

      // Function to retrieve and translate questions associated with a variable
      const getTranslatedQuestionForVariable = async (variableId) => {
        const questions = await Question.find({ variableId, profilId }).lean();
        // Use selectLabel for each question
        return questions.map((question) => this.selectLabel(question, isoCode));
      };

      // Recursive function to process a variable and its potential children
      // Only leaf nodes (variables without children) will receive the 'finished' property and translated questions
      const processVariable = async (variable) => {
        // Search for children of the current variable
        const children = await Variable.find({ parent: variable._id });
        if (children && children.length > 0) {
          // If the variable has children, process them recursively
          const processedChildren = await Promise.all(
            children.map((child) => processVariable(child))
          );
          return {
            ...variable.toObject(),
            children: processedChildren,
          };
        } else {
          // The variable is a leaf: add 'finished' status and translated questions
          const finished = await isVariableEvaluated(variable._id);
          const questions = await getTranslatedQuestionForVariable(
            variable._id
          );
          return {
            ...variable.toObject(),
            finished: !!finished,
            questions,
          };
        }
      };

      // Get root variables (without parent) associated with the imprint
      const rootVariables = await Variable.find({ imprintId, parent: null });
      const processedVariables = await Promise.all(
        rootVariables.map((v) => processVariable(v))
      );

      return {
        imprint,
        variables: processedVariables,
      };
    } catch (error) {
      console.error("Error fetching remaining variables:", error);
      throw new VariablesFetchError(isoCode);
    }
  }

  /**
   * @description Check if exam is complete
   * @param {String} subcategoryId
   * @param {String} examId
   * @param {String} isoCode
   * @returns {Promise<Boolean>}
   */
  async isExamComplete(subcategoryId, examId, isoCode) {
    try {
      // 1. Get all imprint IDs for the given subcategory
      const imprintIds =
        await subcategoryImprintRepository.findImprintIdsBySubcategoryId(
          subcategoryId
        );

      // 2. Retrieve the corresponding imprints, sorted by their "number" field
      const imprints = await Imprint.find({ _id: { $in: imprintIds } })
        .sort({ number: 1 })
        .lean();

      // 3. This array will hold all variable IDs (leaf nodes) that need to be answered
      let allVariableIds = [];

      // 4. For each imprint, fetch the root variables (those without a parent)
      await Promise.all(
        imprints.map(async (imprint) => {
          const rootVariables = await Variable.find({
            imprintId: imprint._id,
            parent: null,
          }).lean();

          await Promise.all(
            rootVariables.map(async (variable) => {
              const firstLevelChildren = await Variable.find({
                parent: mongoose.Types.ObjectId(variable._id),
              }).lean();

              // Pass the isoCode instead of languageId
              const orphanVariables = await this.getLastChildrenForOrphans(
                firstLevelChildren,
                isoCode
              );

              // Ensure orphanVariables is an array and has _id
              if (Array.isArray(orphanVariables)) {
                orphanVariables.forEach((child) => {
                  if (child && child._id) {
                    allVariableIds.push(child._id.toString());
                  }
                });
              }
            })
          );
        })
      );

      // 6. Get the IDs of all variables that have already been answered
      const answeredVariableIds = await ExamState.find({ examId }).distinct(
        "variableId"
      );

      // 7. Check if every required variable ID is in the list of answered variable IDs
      const isComplete = allVariableIds.every((variableId) =>
        answeredVariableIds.includes(variableId)
      );

      return isComplete;
    } catch (error) {
      logger.error("Error in isExamComplete:", error);
      // Example: Throw a custom error indicating the exam might be incomplete or invalid
      throw new ExamIncomplete(isoCode);
    }
  }

  /**
   * @description Add a variable to an imprint
   * @param {String} footprintId
   * @param {String} variableId
   * @returns {Promise<Object>}
   */
  async addVariableToFootprint(footprintId, variableId) {
    try {
      logger.log("info", "variable " + variableId);
      const footprint = await Imprint.findById(footprintId);

      // Check if imprint exists
      if (!footprint) {
        // Throw a custom error if imprint doesn't exist
        throw new ImprintNotFoundError();
      }

      // Add the variable ID to the imprint
      let variables = [];
      if (!Array.isArray(footprint.variables)) {
        variables.push(variableId);
      } else {
        variables = footprint.variables;
        variables.push(variableId);
      }

      let newData = {
        name: footprint.name,
        variables: variables,
      };
      logger.log("info", newData);

      // Save changes
      return await Imprint.updateOne({ _id: footprint._id }, newData, {
        new: true,
      });
    } catch (error) {
      logger.error(
        "Erreur lors de l'ajout de la variable à l'empreinte:",
        error
      );
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Get all imprints
   * @returns {Promise<Array>}
   */
  async getAll() {
    try {
      return await Imprint.find();
    } catch (error) {
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Build the variable tree for each imprint
   * @returns {Promise<Array>}
   */
  async getFootprintVariableTree() {
    try {
      // Retrieve all imprints
      const imprints = await Imprint.find({});

      // Use Promise.all to process them in parallel
      return await Promise.all(
        imprints.map(async (fp) => {
          // Retrieve root variables for this imprint
          const rootVariables = await Variable.find({
            imprintId: fp._id,
            parent: null,
          });

          // Recursive function to build the variable tree
          let heightTree = 0;
          const buildVariableTree = async (parentId, imprintId) => {
            const children = await Variable.find({
              imprintId: fp._id,
              parent: parentId,
            });
            if (children.length === 0) {
              return [];
            }

            const tree = [];
            await Promise.all(
              children.map(async (child) => {
                const subtree = await buildVariableTree(child._id, imprintId);

                if (subtree.length === 0 && child.isFactor) {
                  tree.push({
                    text: child.name,
                    value: child._id + "-" + fp._id + "-leaf",
                    children: subtree,
                  });
                } else {
                  tree.push({
                    text: child.name,
                    value: child._id + "-" + fp._id,
                    children: subtree,
                  });
                }
              })
            );
            return tree;
          };

          const tree = await buildVariableTree(null);

          // Return the imprint + the variable tree
          return {
            text: fp.name,
            value: fp._id + "-" + "imprint",
            children: tree,
          };
        })
      );
    } catch (error) {
      logger.error("Error while retrieving the variable tree:", error);
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Build the variable tree for each imprint associated with an exam
   * @param {String} examId
   * @returns {Promise<Array>}
   */
  async buildVariableTree(examId, isoCode) {
    try {
      // Fetch all imprints at once
      const imprints = await Imprint.find().lean();
      logger.info("imprint ids", imprints);
      // Map imprints to variable trees
      return await Promise.all(
        imprints.map((imprint) =>
          this.buildVariableTreeForImprint(imprint._id, examId, isoCode).then(
            ({ isAvailable, variables }) => ({
              imprint,
              isAvailable,
              variables,
            })
          )
        )
      );
    } catch (error) {
      logger.error("error during fetch", error);
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Build the variable tree for a specific imprint
   * @param {String} imprintId
   * @param {String} examId
   * @returns {Promise<Object>}
   */
  async calculateImprintValue(imprintId, examId) {
    // Cache key based on examId and imprintId
    const cacheKey = `${examId}_${imprintId}`;

    try {
      // 1. Check the cache first
      const cachedData = await getCache(cacheKey);
      if (cachedData) {
        return cachedData;
      }

      // Convert examId and imprintId to ObjectId if needed
      const examObjectId =
        typeof examId === "string" ? mongoose.Types.ObjectId(examId) : examId;
      const imprintObjectId =
        typeof imprintId === "string"
          ? mongoose.Types.ObjectId(imprintId)
          : imprintId;

      // Aggregate from the "Variable" collection (or the corresponding Mongoose model),
      // targeting only "leaf" variables (where children is absent or empty).
      const result = await Variable.aggregate([
        // Match variables for the given imprint
        {
          $match: { imprintId: imprintObjectId },
        },
        // Keep only leaf variables
        {
          $match: {
            $or: [{ children: { $exists: false } }, { children: { $size: 0 } }],
          },
        },
        // Lookup questions for each variable
        {
          $lookup: {
            from: "questions",
            localField: "_id",
            foreignField: "variableId",
            as: "questions",
          },
        },
        // Unwind the questions array
        {
          $unwind: {
            path: "$questions",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Lookup answers for each question, then look up their options
        {
          $lookup: {
            from: "answers",
            let: { qId: "$questions._id" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$questionId", "$$qId"] },
                      { $eq: ["$examId", examObjectId] },
                    ],
                  },
                },
              },
              {
                $lookup: {
                  from: "options",
                  localField: "optionId",
                  foreignField: "_id",
                  as: "option",
                },
              },
              {
                $unwind: {
                  path: "$option",
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            as: "answers",
          },
        },
        // Unwind the answers array to compute values at the variable level
        {
          $unwind: {
            path: "$answers",
            preserveNullAndEmptyArrays: true,
          },
        },
        // Group by variable ID to aggregate weight and value
        {
          $group: {
            _id: "$_id", // _id here corresponds to the variable
            // Use $max if multiple questions with "weighting = true" exist,
            // so we don't overwrite it with the last value.
            // (Here we assume there is only one "weighted" question per variable, otherwise adapt logic)
            weight: {
              $max: {
                $cond: ["$questions.weighting", "$answers.option.value", 0],
              },
            },
            // Same logic for the "non-weighted" value
            value: {
              $max: {
                $cond: [
                  { $not: "$questions.weighting" },
                  "$answers.option.value",
                  0,
                ],
              },
            },
          },
        },
        // Second grouping to get the total sum of weights and collect all variables
        {
          $group: {
            _id: null,
            totalWeight: { $sum: "$weight" },
            variables: {
              $push: {
                weight: "$weight",
                value: "$value",
              },
            },
          },
        },
        // Project only the required fields
        {
          $project: {
            _id: 0,
            totalWeight: 1,
            variables: 1,
          },
        },
      ]);

      let score = 0;
      if (result && result.length > 0) {
        const { totalWeight, variables } = result[0];

        // Compute the overall score: weighted sum, then normalization
        const weightedSum = variables.reduce((sum, v) => {
          // Avoid division by zero
          if (!totalWeight) return sum;
          return sum + (v.weight / totalWeight) * v.value;
        }, 0);

        score = Math.ceil((weightedSum / 7) * 1216);

        // Handle NaN score
        if (isNaN(score)) {
          score = 0;
        }
      }

      // 4. update the cache
      await setCache(cacheKey, parseInt(score));

      return score;
    } catch (error) {
      logger.error(error);
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * @description Get confidence index to the exam
   * @param {String} examId
   * @returns {Promise<Number>}
   */
  async getConfidenceIndex(examId) {
    try {
      // Get all imprints
      const imprints = await Imprint.find();

      // Calculate each imprint's score concurrently
      const scores = await Promise.all(
        imprints.map((imprint) =>
          this.calculateImprintValue(imprint.id, examId)
        )
      );

      // Sum them to get the Confidence Index (CCI)
      const cci = scores.reduce((sum, val) => sum + val, 0);
      logger.info(`CCI: ${cci} for exam ${examId}`);

      // Build result with imprint scores + categories
      const imprintScores = imprints.reduce((acc, imprint, idx) => {
        const score = scores[idx];
        // The fix: do NOT multiply by (1/7)*1216 again;
        // `score` is already the final rating from calculateImprintValue.
        const category = this.determineCategory(score);

        acc[imprint.id] = {
          score,
          category,
        };
        return acc;
      }, {});

      const result = {
        imprintScores, // Each imprint + category
        confidenceIndex: cci, // Sum of all imprint scores
      };

      return result;
    } catch (error) {
      logger.error(error);
      throw new CiiCalculationError();
    }
  }
  async getConfidenceIndexNoCategory(examId) {
    try {
      return new Promise(async (resolve, reject) => {
        const cacheKey = `${examId}_cci`;

        // Vérifier le cache
        const cachedData = await getCache(cacheKey);
        if (cachedData) {
          return resolve(cachedData);
        } else {
          // Si les données ne sont pas dans le cache, les calculer
          const imprints = await Imprint.find();
          let response = [];

          await Promise.all(
            imprints.map(async (imprint) => {
              this.calculateImprintValue(imprint.id, examId).then((value) => {
                response.push(value);
              });
            })
          );
          const cci = response.reduce((sum, value) => sum + value, 0);
          console.log(
            "CCI ------------------------------------------------------------------",
            cci,
            examId
          );
          resolve(cci);
        }
      });
    } catch (error) {
      throw error;
    }
  }

  determineCategory(score) {
    let left = 0;
    let right = Marginal_Category.length - 1;

    // binary search to find the appropriate category
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (score < Marginal_Category[mid].threshold) {
        right = mid - 1; // search in the left half
      } else {
        left = mid + 1; // search in the right half
      }
    }

    // if the score is less than the first threshold, return the first category
    if (right < 0) {
      return Marginal_Category[0].name;
    }

    // return the corresponding category
    return Marginal_Category[right].name;
  }

  // Specific category determination for global index using explicit ranges
  determineGlobalIndexCategory(score, lang = "en") {
    const ranges = [
      {
        min: 5641,
        max: 6080,
        name: "O-∞",
        description: {
          fr: "Niveau d'exemplarité totale. Alliance éthique entre bailleurs et bénéficiaires. L'impact est collectif, mesuré et partagé.",
          en: "Level of Total Exemplarity. Ethical alliance between funders and beneficiaries. The impact is collective, measured, and shared.",
        },
      },
      {
        min: 5201,
        max: 5640,
        name: "O-E",
        description: {
          fr: "Modèle de confiance intégrée. Xkorin devient catalyseur d'écosystèmes.",
          en: "Integrated Confidence Model. Xkorin becomes an ecosystem catalyst.",
        },
      },
      {
        min: 4801,
        max: 5200,
        name: "O-S",
        description: {
          fr: "Leadership inclusif et responsabilité sociale. Les impacts positifs sont démontrés.",
          en: "Inclusive Leadership and Social Responsibility. Positive impacts are demonstrated.",
        },
      },
      {
        min: 4501,
        max: 4800,
        name: "O-AAA+",
        description: {
          fr: "Performance durable. Les résultats sont audités, vérifiables et socialement partagés.",
          en: "Sustainable Performance. Results are audited, verifiable, and socially shared.",
        },
      },
      {
        min: 4201,
        max: 4500,
        name: "O-AAA",
        description: {
          fr: "Confiance optimale. Gouvernance digitale, conformité totale, communication proactive.",
          en: "Optimal Confidence. Digital governance, full compliance, proactive communication.",
        },
      },
      {
        min: 3901,
        max: 4200,
        name: "O-AAA-",
        description: {
          fr: "Excellence technique et éthique. L'organisation inspire confiance à long terme.",
          en: "Technical and Ethical Excellence. The organization inspires long-term confidence.",
        },
      },
      {
        min: 3601,
        max: 3900,
        name: "O-AA+",
        description: {
          fr: "Sécurité des flux et transparence des opérations. Xkorin devient un label de référence.",
          en: "Flow Security and Operational Transparency. Xkorin becomes a benchmark label.",
        },
      },
      {
        min: 3301,
        max: 3600,
        name: "O-AA",
        description: {
          fr: "Confiance forte. Les porteurs de projets sont considérés comme partenaires durables.",
          en: "Strong Confidence. Project leaders are considered sustainable partners.",
        },
      },
      {
        min: 3001,
        max: 3300,
        name: "O-AA-",
        description: {
          fr: "Alignement stratégique avec les ODD et normes internationales.",
          en: "Strategic Alignment with SDGs and international standards.",
        },
      },
      {
        min: 2801,
        max: 3000,
        name: "O-A+",
        description: {
          fr: "Maturité confirmée. Impacts mesurables, coordination inter-acteurs fluide.",
          en: "Confirmed Maturity. Measurable impacts, fluid inter-stakeholder coordination.",
        },
      },
      {
        min: 2601,
        max: 2800,
        name: "O-A",
        description: {
          fr: "Niveau de fiabilité reconnu. Le bailleur perçoit une gestion saine et responsable.",
          en: "Recognized Reliability Level. The funder perceives sound and responsible management.",
        },
      },
      {
        min: 2401,
        max: 2600,
        name: "O-A-",
        description: {
          fr: "Solide intégration des processus. Indicateurs stables, reporting régulier.",
          en: "Solid Process Integration. Stable indicators, regular reporting.",
        },
      },
      {
        min: 2201,
        max: 2400,
        name: "O-BBB+",
        description: {
          fr: "Gouvernance participative. Traçabilité financière et sociale crédible.",
          en: "Participatory Governance. Credible financial and social traceability.",
        },
      },
      {
        min: 2001,
        max: 2200,
        name: "O-BBB",
        description: {
          fr: "Risque maîtrisé. La confiance s'installe, les partenaires commencent à déléguer.",
          en: "Risk Controlled. Confidence sets in, partners begin to delegate.",
        },
      },
      {
        min: 1801,
        max: 2000,
        name: "O-BBB-",
        description: {
          fr: "Niveau de confiance intermédiaire. Capacité de gestion démontrée, suivi-évaluation en place.",
          en: "Intermediate Confidence Level. Demonstrated management capacity, monitoring-evaluation in place.",
        },
      },
      {
        min: 1621,
        max: 1800,
        name: "O-BB+",
        description: {
          fr: "Cohérence interne atteinte. Communication transparente mais impact modéré.",
          en: "Internal Consistency Achieved. Transparent communication but moderate impact.",
        },
      },
      {
        min: 1441,
        max: 1620,
        name: "O-BB",
        description: {
          fr: "Maturité opérationnelle croissante, mais encore dépendante de soutiens externes.",
          en: "Increasing Operational Maturity, but still dependent on external support.",
        },
      },
      {
        min: 1261,
        max: 1440,
        name: "O-BB-",
        description: {
          fr: "Efforts de structuration visibles. Début de conformité documentaire et comptable.",
          en: "Visible Structuring Efforts. Beginning of documentary and accounting compliance.",
        },
      },
      {
        min: 1081,
        max: 1260,
        name: "O-B+",
        description: {
          fr: "Données partiellement fiables. La confiance externe se reconstruit lentement.",
          en: "Partially Reliable Data. External confidence is slowly being rebuilt.",
        },
      },
      {
        min: 901,
        max: 1080,
        name: "O-B",
        description: {
          fr: "Stabilisation des données. Le projet montre des signes de gouvernance émergente.",
          en: "Data Stabilization. The project shows signs of emerging governance.",
        },
      },
      {
        min: 721,
        max: 900,
        name: "O-B-",
        description: {
          fr: "Risque en amélioration. Les acteurs reconnaissent les failles et amorcent un redressement.",
          en: "Risk Improving. Stakeholders acknowledge flaws and initiate a recovery.",
        },
      },
      {
        min: 601,
        max: 720,
        name: "O-C",
        description: {
          fr: "Phase de reconstruction. Les premiers indicateurs apparaissent, mais la confiance reste instable.",
          en: "Reconstruction Phase. First indicators emerge, but confidence remains unstable.",
        },
      },
      {
        min: 481,
        max: 600,
        name: "O-CC",
        description: {
          fr: "Risque social et financier majeur. Les processus de base sont inexistants ou non fiables.",
          en: "Major Social and Financial Risk. Basic processes are non-existent or unreliable.",
        },
      },
      {
        min: 241,
        max: 480,
        name: "O-CD",
        description: {
          fr: "Défaillance critique. Absence de gouvernance, rupture de transparence, désorganisation structurelle.",
          en: "Critical Failure. Absence of governance, breakdown of transparency, structural disorganization.",
        },
      },
      {
        min: 0,
        max: 240,
        name: "O-D",
        description: {
          fr: "Défaut total. Données incohérentes, opacité totale, absence de traçabilité. Le projet ou l'organisation présente un risque systémique élevé.",
          en: "Total Default. Inconsistent data, total opacity, absence of traceability. The project or organization presents a high systemic risk.",
        },
      },
    ];

    for (const r of ranges) {
      if (score >= r.min && score <= r.max) {
        const description = r.description[lang] || r.description.en || "";
        return { name: r.name || "", description };
      }
    }

    return { name: "", description: "" };
  }

  /**
   * @description Calculate imprint statistics for all exams
   * @returns {Promise<Array>}
   */
  async calculateImprintStatisticsForAllExams() {
    try {
      // Step 1: Retrieve all exams and imprints in parallel
      const [exams, imprints] = await Promise.all([
        Exam.find().lean(),
        Imprint.find().lean(),
      ]);

      // Sort imprints by number
      imprints.sort((a, b) => {
        if (a.number > b.number) return -1;
        else return 1;
      });

      // Dictionary to store the values of imprints for each exam
      const imprintValuesMap = new Map();

      // Step 3: Calculate values for each exam
      await Promise.allSettled(
        exams.map(async (exam) => {
          const examId = exam._id;
          const imprintValues = await Promise.all(
            imprints.map(async (imprint) => {
              const value = await this.calculateImprintValue(
                imprint._id,
                examId
              );
              return { imprint: imprint.name, value };
            })
          );

          imprintValues.forEach(({ imprint, value }) => {
            if (!imprintValuesMap.has(imprint)) {
              imprintValuesMap.set(imprint, []);
            }
            imprintValuesMap.get(imprint).push(value);
          });
        })
      );

      // Compute statistics
      const imprintStatistics = Array.from(imprintValuesMap.entries()).map(
        ([imprint, values]) => {
          const validValues = values.filter((value) => !isNaN(value));
          const minValue = Math.min(...validValues);
          const maxValue = Math.max(...validValues);
          const averageValue =
            validValues.reduce((sum, val) => sum + val, 0) / validValues.length;

          return {
            imprint,
            minValue,
            maxValue,
            averageValue,
          };
        }
      );

      return imprintStatistics;
    } catch (error) {
      logger.error(
        "Erreur lors du calcul des statistiques des empreintes pour tous les examens:",
        error
      );
      throw new StatisticsCalculationError();
    }
  }

  /**
   * @description Get value for each imprint in the exam
   * @param {String} examId
   * @returns {Promise<Array>}
   */
  async getValueToEachImprint(examId) {
    try {
      let imprints = await Imprint.find();
      imprints = imprints.sort((a, b) => {
        if (a.number > b.number) return 1;
        else return -1;
      });
      logger.info("Imprints sorted", imprints);
      let response = [];

      await Promise.all(
        imprints.map(async (imprint) => {
          const exam = await Exam.findById(examId);
          logger.info("Exam found", exam);
          const usager = await usager.findById(exam.usagerId);
          await this.calculateImprintValue(imprint.id, examId).then((value) => {
            response.push({ imprint, value });
          });
        })
      ).then(async (value) => {
        //await Helper.combinePdfs("./public/certificats/imprints/"+examId, "./public/certificats/imprints-fusion/"+examId+".pdf")
      });
      response = response.sort((a, b) => {
        if (a.imprint.number > b.imprint.number) return 1;
        else return -1;
      });
      let imprintsValues = [];
      response.forEach((item) => {
        imprintsValues.push(item.value);
      });
      return imprintsValues;
    } catch (error) {
      logger.info(error);
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Print certificates for exam
   * @param {String} examId
   * @returns {Promise<Array>}
   */
  async printCertificate(examId, isoCode) {
    try {
      let imprints = await Imprint.find();
      imprints = imprints.sort((a, b) => {
        if (a.number > b.number) return 1;
        else return -1;
      });
      logger.info("Imprints sorted", imprints);
      let response = [];

      await Promise.all(
        imprints.map(async (imprint) => {
          const exam = await Exam.findById(examId);
          const person = await Person.findById(exam.personId);
          await this.calculateImprintValue(imprint.id, examId).then(
            async (value) => {
              const institution = await ExamRepository.aggregateInstitution(
                examId
              );

              const basePathGrades = "./public/grades";
              let gradeLogo = basePathGrades + "/1.PNG";
              if (value > 0 && value < 174)
                gradeLogo = basePathGrades + "/1.PNG";
              if (value > 175 && value < 195)
                gradeLogo = basePathGrades + "/2.PNG";
              if (value > 196 && value < 386)
                gradeLogo = basePathGrades + "/3.PNG";
              if (value > 387 && value < 577)
                gradeLogo = basePathGrades + "/4.PNG";
              if (value > 578 && value < 896)
                gradeLogo = basePathGrades + "/5.PNG";
              if (value > 897 && value < 1215)
                gradeLogo = basePathGrades + "/6.PNG";
              if (value >= 1215 && value < 1217)
                gradeLogo = basePathGrades + "/7.PNG";
              logger.info(gradeLogo, value);
              Helper.exportCertificatExamAsPdf(
                {
                  date: Helper.formatDate(new Date()),
                  dateExpiration: Helper.formatDate(
                    Helper.addYearsToDate(new Date(), 1)
                  ),
                  lastname: person.name,
                  firstname: "",
                  formation: imprint.name + " imprint",
                  points: value,
                  qrcode: Helper.imageFileToBase64(
                    "./public/qrcode/" +
                    imprint.name +
                    "_" +
                    examId +
                    "_" +
                    person._id +
                    ".png"
                  ),
                  logoentetegauche: institution.customization.logo,
                  logoentetedroit: Helper.imageFileToBase64(
                    "./public/logos/wellbin.PNG"
                  ),
                  diamantlogo: Helper.imageFileToBase64(gradeLogo),
                  humanbetlogo: Helper.imageFileToBase64(
                    "./public/logos/humanbet_logo.jpg"
                  ),
                  mmlogo: Helper.imageFileToBase64(
                    "./public/logos/mm_logo.jpg"
                  ),
                  signature1: Helper.imageFileToBase64(
                    "./public/logos/signaturebossou.PNG"
                  ),
                  signature2: Helper.imageFileToBase64(
                    "./public/logos/signaturemondo.PNG"
                  ),
                },
                examId,
                imprint.name,
                person._id
              );

              response.push({ imprint, value });
            }
          );
        })
      );
      response = response.sort((a, b) => {
        if (a.imprint.number > b.imprint.number) return 1;
        else return -1;
      });
      let imprintsValues = [];
      response.forEach((item) => {
        imprintsValues.push(item.value);
      });
      return imprintsValues;
    } catch (error) {
      logger.error(error);
      throw new FileGenerationError();
    }
  }

  /**
   * @description Get available exam
   * @param {String} examId
   * @returns {Promise<Boolean>}
   */
  async getAvailableExam(examId, isoCode) {
    try {
      const imprints = await Imprint.find();
      let response = [];

      await Promise.all(
        imprints.map(async (imprint) => {
          const { isAvailable } = await this.buildVariableTreeForImprint(
            imprint.id,
            examId,
            isoCode
          );
          response.push(isAvailable);
        })
      );
      return response.every((value) => value);
    } catch (error) {
      throw new VariablesFetchError();
    }
  }

  /**
   * @description Get index and imprints for all exam that we allow to have graphic evolution
   * @param {String} institutionId
   * @param {String} usagerId
   * @returns {Promise<Object>}
   */
  async getDatasForEachExamOfInstitution(institutionId, userId) {
    try {
      const company = await Company.findById(institutionId);
      if (!company) {
        const foundUsers = await Institution.findById(institutionId);
        const usersId = foundUsers.usersId;
        const persons = await personRepository.getPersonsByIds(usersId);
        const newData = {
          institution: foundUsers,
          persons: persons.map((p) => ({ person: p, exam: {} })),
        };
        return newData;
      }

      // Find all UserOrganisations for this company
      const userOrganisations = await UserOrganisation.find({
        organisation_id: company._id,
      }).populate("user_id");

      // Get all userOrganisation IDs
      const userOrgIds = userOrganisations.map((uo) => uo._id);

      // Find all CorporateProjects for these users
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: userOrgIds },
      });

      // Get all corporateProject IDs
      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Find all exams for these corporate projects
      const exams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
      }).sort({ createdAt: -1 });

      // Group exams by userOrganisationId (taking the first one from each corporateProject)
      const latestExams = {};
      for (const exam of exams) {
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        );
        if (
          corporateProject &&
          corporateProject.userOrganisationId.length > 0
        ) {
          const userOrgId = corporateProject.userOrganisationId[0].toString();
          if (
            !latestExams[userOrgId] ||
            exam.createdAt > latestExams[userOrgId].createdAt
          ) {
            latestExams[userOrgId] = exam;
          }
        }
      }

      const userWithExams = [];
      for (const uo of userOrganisations) {
        const examLatest = latestExams[uo._id.toString()];
        if (examLatest) {
          const examDetails = await Exam.findById(examLatest._id).populate(
            "corporateProjectId"
          );
          userWithExams.push({
            person: uo.user_id,
            exam: examDetails || {},
          });
        } else {
          userWithExams.push({
            person: uo.user_id,
            exam: {},
          });
        }
      }

      const newData = {
        institution: company,
        persons: userWithExams,
      };
      return newData;
    } catch (error) {
      console.error("Error in getDatasForEachExamOfInstitution:", error);
      throw new Error(
        "An error occurred while retrieving the data for each exam of the institution"
      );
    }
  }

  /**
   * @description Get data for each exam of a person
   * @param {String} userId
   * @returns {Promise<Object>}
   */
  async getDatasForEachExamOfUsager(userId, isoCode) {
    try {
      // Find all UserOrganisations for this user
      const userOrganisations = await UserOrganisation.find({
        user_id: userId,
      });

      if (!userOrganisations || userOrganisations.length === 0) {
        return [];
      }

      const userOrgIds = userOrganisations.map((uo) => uo._id);

      // Find all CorporateProjects for these userOrganisations
      const corporateProjects = await CorporateProject.find({
        userOrganisationId: { $in: userOrgIds },
      });

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Find all exams for these corporate projects
      const exams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
      }).sort({
        createdAt: -1,
      });

      const result = [];
      // For each exam, we get the imprint data
      for (const e of exams) {
        try {
          const exam = await Exam.findById(e._id).populate(
            "corporateProjectId"
          );
          if (exam && exam.corporateProjectId) {
            const confidenceIndex = await this.getConfidenceIndex(exam._id);
            if (confidenceIndex) {
              result.push({
                confidence_index: confidenceIndex,
                created_at: exam.createdAt,
                corporateProject: exam.corporateProjectId,
              });
            }
          }
        } catch (error) {
          logger.error("Error getting exam data:", error);
          // We continue the loop even if there's an error with one exam
        }
      }

      return result;
    } catch (error) {
      console.error("Error in getDatasForEachExamOfUsager:", error);
      throw new Error(
        "An error occurred while retrieving the data for each exam of the user"
      );
    }
  }

  /**
   * @description Get files for an exam
   * @param {String} examId
   * @returns {Promise<void>}
   */
  async getFiles(examId, isoCode) {
    try {
      await this.printCertificate(examId, isoCode).then(async (value) => {
        return await Helper.combinePdfs(
          "public/certificats/imprints/" + examId,
          "public/dashboard/" + examId,
          "public/certificats/imprints-fusion/" + examId + ".pdf"
        );
      });
    } catch (error) {
      throw new FileGenerationError(isoCode);
    }
  }

  async findImprintIdsBySubcategoryId(subcategoryId) {
    return subcategoryImprintRepository.findImprintIdsBySubcategoryId(
      subcategoryId
    );
  }

  async findLanguageByIsoCode(isoCode) {
    return Language.findOne({ isoCode });
  }

  async findImprintsByIds(imprintIds) {
    return Imprint.find({ _id: { $in: imprintIds } }).sort({ number: 1 });
  }

  async findVariablesByImprint(imprintId) {
    return Variable.find({ imprintId, parent: null });
  }

  async findChildVariables(parentId) {
    return Variable.find({ parent: parentId });
  }

  async findQuestionsByVariableAndProfile(variableId, profilId) {
    return Question.find({ variableId, profilId });
  }

  async findQuestionTranslations(questionIds, languageId) {
    return QuestionTranslation.find({
      questionId: { $in: questionIds },
      languageId,
    });
  }

  async isVariableEvaluated(variableId, examId) {
    return ExamState.exists({ variableId, examId });
  }

  // Retrieve imprint IDs associated with a subcategory
  async getImprintIdsBySubcategoryId(subcategoryId) {
    return subcategoryImprintRepository.getImprintIdBySubcategoryId(
      subcategoryId
    );
  }

  // Fetch root variables for a specific imprint
  async findRootVariablesByImprint(imprintId) {
    return Variable.find({ imprintId, parent: null });
  }

  // Fetch children for a variable (leaf nodes)
  async findLastChildrenWithoutChildren(variableId) {
    return Variable.find({ parent: variableId });
  }

  // Fetch the translation for a variable in a specific language
  async findVariableTranslation(variableId, languageId) {
    const translation = await VariableTranslation.findOne({
      variableId,
      languageId,
    });
    return translation ? translation.label : null;
  }

  // Fetch IDs of variables already answered in the exam
  async findAnsweredVariableIds(examId) {
    try {
      return ExamState.find({ examId }).distinct("variableId");
    } catch (error) {
      logger.error("Error in findAnsweredVariableIds:", error);
      throw error;
    }
  }
  async findVariablesByImprintId(imprintId) {
    return Variable.find({ imprintId }).lean();
  }

  // Fetch questions by variable IDs
  async findQuestionsByVariableIds(variableIds) {
    return Question.find({ variableId: { $in: variableIds } }).lean();
  }

  // Fetch answers by question IDs and exam ID
  async findAnswersByQuestionIdsAndExamId(questionIds, examId) {
    return Answer.find({ questionId: { $in: questionIds }, examId }).lean();
  }

  // Fetch options by option IDs
  async findOptionsByIds(optionIds) {
    return Option.find({ _id: { $in: optionIds } }).lean();
  }

  // Retrieve cached data
  async getCachedData(key) {
    return getCache(key);
  }

  // Set data in cache
  async setCachedData(key, value) {
    return setCache(key, value);
  }

  // Fetch exams by person ID
  async getExamsByPersonId(personId) {
    return Exam.find({ personId }).lean();
  }

  // Fetch the latest exam by person ID
  async getLatestExamByUserId(userId) {
    // Find all UserOrganisations for this user
    const userOrganisations = await UserOrganisation.find({
      user_id: userId,
    });

    if (!userOrganisations || userOrganisations.length === 0) {
      return null;
    }

    const userOrgIds = userOrganisations.map((uo) => uo._id);

    // Find all CorporateProjects for these userOrganisations
    const corporateProjects = await CorporateProject.find({
      userOrganisationId: { $in: userOrgIds },
    });

    const corporateProjectIds = corporateProjects.map((cp) => cp._id);

    // Find the latest exam for these corporate projects
    return Exam.findOne({ corporateProjectId: { $in: corporateProjectIds } })
      .sort({ createdAt: -1 })
      .lean();
  }

  // Fetch exam details by exam ID
  async getExamById(examId) {
    return await Exam.findById(examId).lean();
  }

  // Fetch imprint by ID
  async findImprintById(imprintId) {
    return Imprint.findById(imprintId).lean();
  }

  // Get all imprints
  async getAllImprints() {
    return Imprint.find({}).sort({ number: 1 }).lean();
  }

  // Fetch person by ID
  async getPersonById(personId) {
    return Person.findById(personId).lean();
  }

  /**
   * @description Get variables of an imprint with their evaluation status
   * @param {String} imprintId
   * @param {String} isoCode
   * @param {String} profilId
   * @param {String} examId
   * @returns {Promise<Object>}
   */
  async getVariablesWithEvaluationStatus(imprintId, isoCode, profilId, examId) {
    try {
      // 1. Fetch the imprint
      const imprint = await Imprint.findById(imprintId).lean();
      if (!imprint) {
        throw new ImprintNotFoundError(isoCode);
      }

      // Define the wellbeing imprint ID
      const WELLBEING_IMPRINT_ID = "68f63fe41ed06f37fa6247f3";

      // Only use profilId filter if this is the wellbeing imprint
      const shouldFilterByProfil =
        imprintId === WELLBEING_IMPRINT_ID && profilId;

      // 2. Get root variables (those without a parent)
      const variables = await Variable.find({
        imprintId: imprint._id,
        parent: null,
      }).lean();

      if (!variables || variables.length === 0) {
        throw new NoDataAvailableError(isoCode);
      }

      // 3. Function to check if a variable has been evaluated
      const isVariableEvaluated = async (variableId) => {
        // First check if the ExamState exists
        const examStateExists = await ExamState.exists({ variableId, examId });

        // If ExamState doesn't exist, the variable is certainly not evaluated
        if (!examStateExists) {
          return false;
        }

        // Build the filter conditionally based on profilId
        const questionFilter = { variableId };
        if (shouldFilterByProfil) {
          questionFilter.profilId = profilId;
        }

        // Get all questions for this variable
        const questions = await Question.find(questionFilter).lean();

        // If there are no questions, consider the variable as evaluated
        if (!questions || questions.length === 0) {
          return true;
        }

        // Check that all questions have answers
        let allQuestionsAnswered = true;
        for (const question of questions) {
          const answered = await Answer.exists({
            questionId: question._id,
            examId,
          });

          // If a question has no answer, the variable is not completely evaluated
          if (!answered) {
            allQuestionsAnswered = false;
          }
        }

        // All questions have answers
        return allQuestionsAnswered;
      };

      // 4. Function to get translated questions for a variable
      const getTranslatedQuestionForVariable = async (variableId) => {
        // Build the filter conditionally based on profilId
        const questionFilter = { variableId };
        if (shouldFilterByProfil) {
          questionFilter.profilId = profilId;
        }

        const questions = await Question.find(questionFilter).lean();

        // For each question, check if it's been answered
        const questionsWithAnswerStatus = await Promise.all(
          questions.map(async (question) => {
            const answered = await Answer.exists({
              questionId: question._id,
              examId,
            });

            return {
              ...this.selectLabel(question, isoCode),
              finished: !!answered,
            };
          })
        );

        return questionsWithAnswerStatus;
      };

      // 5. Build the list of variables with their children (up to leaf nodes)
      const variablesWithFirstChild = await Promise.all(
        variables.map(async (variable) => {
          // Get direct children
          const firstsChild = await Variable.find({
            parent: variable._id,
          }).lean();

          // Get leaf children
          const orphanVariables = await this.getLastChildrenForOrphans(
            firstsChild,
            isoCode
          );

          return {
            variable: this.selectLabel(variable, isoCode),
            children: orphanVariables,
          };
        })
      );

      // 6. Iterate through orphan variables to inject translations and evaluation status
      const updatedOrphanVariables = await Promise.all(
        variablesWithFirstChild.map(async (variableObj) => {
          const updatedChildren = await Promise.all(
            variableObj.children.map(async (child) => {
              const translatedChild = this.selectLabel(child, isoCode);

              // Check if this child has leaf variables
              const hasLeaves = child.leaves && child.leaves.length > 0;

              let allQuestions = [];
              let finished = false;

              if (hasLeaves) {
                // This child has leaves, so questions are on the leaves
                // Process all leaf nodes
                const updatedLeaves = await Promise.all(
                  child.leaves.map(async (leaf) => {
                    const translatedLeaf = this.selectLabel(leaf, isoCode);
                    const leafFinished = await isVariableEvaluated(leaf._id);
                    const questions = await getTranslatedQuestionForVariable(
                      leaf._id
                    );
                    return {
                      ...translatedLeaf,
                      questions,
                      finished: !!leafFinished,
                    };
                  })
                );

                // Collect all questions from leaves
                allQuestions = updatedLeaves.flatMap(
                  (leafObj) => leafObj.questions
                );

                // The child is finished if ALL its leaves are finished
                finished = updatedLeaves.every((leaf) => leaf.finished);
              } else {
                // This child is itself a leaf, so questions are directly on it
                allQuestions = await getTranslatedQuestionForVariable(
                  child._id
                );
                finished = await isVariableEvaluated(child._id);
              }

              // Don't return `leaves` or `lastChildren` => remove them
              return {
                ...translatedChild,
                questions: allQuestions,
                finished: !!finished,
              };
            })
          );

          // Replace `children` with `updatedChildren`
          return {
            ...variableObj,
            children: updatedChildren,
          };
        })
      );

      // 7. Translate the imprint if necessary
      const transformedImprint = this.selectLabel(imprint, isoCode);

      // 8. Return the final result
      return {
        imprint: transformedImprint,
        variables: updatedOrphanVariables,
      };
    } catch (error) {
      console.error(
        "Error while fetching variables with evaluation status:",
        error
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new VariableTreeBuildError(isoCode);
    }
  }

  /**
   * Calculate imprint for a population
   * @description Calculates the imprint based on the latest exams of each evaluated project
   * @returns {Promise<Object>} Population imprint data
   */
  async calculatePopulationImprint() {
    try {
      logger.info("Starting population imprint calculation");

      // 1. First, retrieve all completed exams
      const exams = await Exam.find({ status: "completed" }).lean();

      // Create a Map to store the latest exam for each project
      const projectExamMap = new Map();

      // Find the latest exam for each project
      for (const exam of exams) {
        const corporateProjectId = exam.corporateProjectId
          ? exam.corporateProjectId.toString()
          : null;

        // Ignore exams without corporateProjectId
        if (!corporateProjectId) continue;

        // Get the CorporateProject to retrieve the projectId
        const corporateProject = await CorporateProject.findById(
          corporateProjectId
        ).lean();

        if (
          !corporateProject ||
          !corporateProject.projectId ||
          corporateProject.projectId.length === 0
        ) {
          continue;
        }

        // Use the first projectId from the array
        const projectId = corporateProject.projectId[0].toString();

        // If this project has no exam recorded or if this exam is more recent
        if (
          !projectExamMap.has(projectId) ||
          new Date(exam.createdAt) >
          new Date(projectExamMap.get(projectId).createdAt)
        ) {
          projectExamMap.set(projectId, exam);
        }
      }

      // Convert the Map to an array of latest exams
      const latestExams = Array.from(projectExamMap.values());

      logger.info(`Found ${latestExams.length} latest exams for projects`);

      // 2. Retrieve all importance questions (weighting=true)
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      logger.info(`Found ${weightingQuestions.length} weighting questions`);

      // List of IDs of exams and questions for step 3
      const examIds = latestExams.map((exam) => exam._id);
      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Retrieve the answers for these exams and these questions
      const answers = await Answer.find({
        examId: { $in: examIds },
        questionId: { $in: questionIds },
      }).lean();

      logger.info(
        `Found ${answers.length} answers for latest exams and weighting questions`
      );

      // Retrieve the IDs of options for these answers
      const optionIds = answers.map((answer) => answer.optionId);

      // Retrieve the important options
      const importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      logger.info(`Found ${importantOptions.length} important options`);

      // Create a Set of IDs of important options for faster search
      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      // Filter to keep only the answers with important options
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      logger.info(`Found ${importantAnswers.length} important answers`);

      // Create a Map of options to easily access their values
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      // Create a Map of questions to easily retrieve the variable ID associated with each question
      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 4. Build the importance dictionary by variable
      const importances = {};

      for (const answer of importantAnswers) {
        // Retrieve the variable ID associated with this question
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) {
          logger.warn(`Could not find variable for question ${questionId}`);
          continue;
        }

        // Retrieve the importance value of the option
        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) {
          logger.warn(`Could not find option ${optionId}`);
          continue;
        }

        const importanceValue = option.value;

        // Add to the importance dictionary with sum and counter
        if (importances[variableId]) {
          importances[variableId].sum += importanceValue;
          importances[variableId].count += 1;
        } else {
          importances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      logger.info(
        `Built importance dictionary for ${Object.keys(importances).length
        } variables`
      );

      // Return the collected data
      return {
        latestExams,
        weightingQuestions,
        importantAnswers,
        importances,
      };
    } catch (error) {
      logger.error("Error calculating population imprint:", error);
      throw new GeneralInternalServerError();
    }
  }

  /**
   * Calculate imprint for a specific exam using population importance values
   * @description Calculates the imprint value for a specific exam using the importance values from the population
   * @param {String} imprintId - ID of the imprint to calculate
   * @param {String} examId - ID of the exam
   * @returns {Promise<Object>} Calculated imprint value and related data
   */
  async calculatePopulationImprintForExam(imprintId, examId) {
    try {
      logger.info(
        `Calculating population imprint for exam ${examId} and imprint ${imprintId}`
      );

      // 1. Get the importance dictionary
      const { importances } = await this.calculatePopulationImprint();

      logger.info(
        `Got importance dictionary with ${Object.keys(importances).length
        } variables`
      );

      // 2. Find all leaf variables of the imprint
      const allVariables = await Variable.find({ imprintId }).lean();

      // Identify leaf variables (those without children)
      const leafVariableIds = [];
      const variableMap = new Map();

      // Create a map for quick access
      allVariables.forEach((variable) => {
        variableMap.set(variable._id.toString(), variable);
      });

      // Find the leaves (variables without children)
      for (const variable of allVariables) {
        const variableId = variable._id.toString();
        let hasChildren = false;

        for (const potentialChild of allVariables) {
          if (
            potentialChild.parent &&
            potentialChild.parent.toString() === variableId
          ) {
            hasChildren = true;
            break;
          }
        }

        if (!hasChildren) {
          leafVariableIds.push(variable._id);
        }
      }

      logger.info(
        `Found ${leafVariableIds.length} leaf variables for imprint ${imprintId}`
      );

      // 3. Find all questions related to these variables (with weighting=false)
      const questions = await Question.find({
        variableId: { $in: leafVariableIds },
        weighting: false,
      }).lean();

      logger.info(`Found ${questions.length} questions with weighting=false`);

      // 4. Create mapping from questions to variables
      const variableQuestion = {};
      for (const question of questions) {
        variableQuestion[question._id.toString()] =
          question.variableId.toString();
      }

      // 5. Find all answers for this exam
      const answers = await Answer.find({
        examId,
        questionId: { $in: questions.map((q) => q._id) },
      }).lean();

      logger.info(`Found ${answers.length} answers for exam ${examId}`);

      // 6. Retrieve options to get their values
      const optionIds = answers.map((answer) => answer.optionId);
      const options = await Option.find({ _id: { $in: optionIds } }).lean();

      // Create a map of options for quick access
      const optionMap = new Map();
      options.forEach((option) => {
        optionMap.set(option._id.toString(), option);
      });

      // 7. Calculate the imprint
      let sumProd = 0;
      let totalPound = 0;
      let skippedNoOption = 0;
      let skippedNoImportance = 0;
      let skippedNoVariableMapping = 0;
      let processedCount = 0;

      for (const answer of answers) {
        const questionId = answer.questionId.toString();
        const variableId = variableQuestion[questionId];

        // Check if question has variable mapping
        if (!variableId) {
          skippedNoVariableMapping++;
          logger.warn(`No variable mapping found for question ${questionId}`);
          continue;
        }

        // Get the value of the option
        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);
        if (!option) {
          skippedNoOption++;
          logger.warn(`Option ${optionId} not found for answer`);
          continue;
        }

        const value = option.value;

        // Get the importance weight for this variable
        if (!importances[variableId]) {
          skippedNoImportance++;
          logger.warn(`No importance found for variable ${variableId}`);
          continue;
        }

        const pound =
          importances[variableId].sum / importances[variableId].count;

        // Add to calculation
        sumProd += value * pound;
        totalPound += pound;
        processedCount++;

        logger.debug(
          `Answer for question ${questionId}: value=${value}, pound=${pound}`
        );
      }

      logger.info(`Calculation summary:
        - Total answers: ${answers.length}
        - Processed: ${processedCount}
        - Skipped (no variable mapping): ${skippedNoVariableMapping}
        - Skipped (no option): ${skippedNoOption}
        - Skipped (no importance): ${skippedNoImportance}
      `);

      // Calculate final imprint value
      let imprintValue = 0;
      if (totalPound > 0) {
        imprintValue = sumProd / totalPound;
        // Normalize without rounding (real value)
        imprintValue = (imprintValue / 7) * 1216;
      }
      const category = this.determineCategory(imprintValue);
      logger.info(
        `Calculated imprint value for exam ${examId}: ${imprintValue}`
      );

      return {
        imprintId,
        examId,
        imprintValue: parseInt(imprintValue),
        value: imprintValue,
        category,
        calculationDetails: {
          sumProd,
          totalPound,
          numberOfAnswers: answers.length,
          numberOfQuestions: questions.length,
        },
      };
    } catch (error) {
      logger.error(`Error calculating population imprint for exam: ${error}`);
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * @description Calculate the imprint index for a specific program
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} programId - ID of the program to consider (optional, will be determined from the examId if not provided)
   * @param {Boolean} forceInitialSave - Force saving as initial index even if it already exists (default: false)
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateProgramPopulationIndex(
    examId,
    programId = null,
    forceInitialSave = false
  ) {
    try {
      logger.info(`Calculating program population index for exam ${examId}`);

      // IMPORTANT: Check if this is a GROUP exam (parent)
      // Group exams should NOT calculate scores directly - they are averages of individual exams
      const currentExam = await Exam.findById(examId).lean();
      if (!currentExam) {
        logger.error(`Exam ${examId} not found`);
        throw new NoDataAvailableError();
      }

      // If parentExamId is null, this is a GROUP exam
      if (!currentExam.parentExamId) {
        logger.info(`Exam ${examId} is a GROUP exam - returning average scores from individual exams for program`);

        // Find all completed individual exams for this group
        const individualExams = await Exam.find({
          parentExamId: examId,
          status: "completed",
          score: { $ne: null },
        }).lean();

        if (individualExams.length === 0) {
          logger.warn(`No completed individual exams found for group ${examId}`);
          // Return 0 scores if no individual exams are completed yet
          const imprints = await this.getAllImprints();
          const imprintIndexes = imprints.map(imprint => ({
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: 0,
            category: this.determineCategory(0),
          }));

          return {
            examId,
            programId: programId || null,
            imprintIndexes,
            globalIndex: 0,
            category: this.determineGlobalIndexCategory(0),
          };
        }

        // Recalculate group scores from individual exams
        await this.recalculateGroupImprintScores(examId);
        await this.recalculateGroupExamScore(examId);

        // Fetch updated group exam with recalculated score
        const updatedGroupExam = await Exam.findById(examId).lean();
        const globalScore = updatedGroupExam.score || 0;

        // Fetch group ImprintExam scores
        const ImprintExam = require("../models/Imprint_Exam");
        const groupImprintExams = await ImprintExam.find({
          examId: examId,
          parentImprintExamId: null,
        }).lean();

        const imprints = await this.getAllImprints();
        const imprintIndexes = imprints.map(imprint => {
          const imprintExam = groupImprintExams.find(
            ie => ie.imprintId.toString() === imprint._id.toString()
          );
          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: imprintExam?.score || 0,
            category: this.determineCategory(imprintExam?.score || 0),
          };
        });

        const globalCategory = this.determineGlobalIndexCategory(globalScore);

        logger.info(`Returning program group exam ${examId} scores (average of ${individualExams.length} individual exams)`);

        // Determine programId if not provided
        let finalProgramId = programId;
        if (!finalProgramId && currentExam.corporateProjectId) {
          const corporateProject = await CorporateProject.findById(
            currentExam.corporateProjectId
          ).lean();
          if (corporateProject?.projectId?.length > 0) {
            const projectId = corporateProject.projectId[0];
            const programProject = await ProgramProject.findOne({
              projectId: projectId,
            }).lean();
            if (programProject) {
              finalProgramId = programProject.programId;
            }
          }
        }

        return {
          examId,
          programId: finalProgramId,
          imprintIndexes,
          globalIndex: parseInt(globalScore),
          category: globalCategory,
        };
      }

      // If we reach here, this is an INDIVIDUAL exam - proceed with normal calculation
      logger.info(`Exam ${examId} is an INDIVIDUAL exam - calculating program scores directly`);

      if (!programId) {
        // currentExam already fetched above
        if (!currentExam.corporateProjectId) {
          logger.warn(`No corporateProject found for exam ${examId}`);
          throw new NoDataAvailableError();
        }

        // Get the CorporateProject to find the projectId
        const corporateProject = await CorporateProject.findById(
          currentExam.corporateProjectId
        ).lean();
        if (
          !corporateProject ||
          !corporateProject.projectId ||
          corporateProject.projectId.length === 0
        ) {
          logger.warn(
            `No projectId found in corporateProject ${currentExam.corporateProjectId}`
          );
          throw new NoDataAvailableError();
        }

        // Take the first projectId
        const projectId = corporateProject.projectId[0];

        const programProject = await ProgramProject.findOne({
          projectId: projectId,
        }).lean();

        if (!programProject) {
          logger.warn(`No program associated with project ${projectId}`);
          throw new NoDataAvailableError();
        }

        programId = programProject.programId;
      }

      // 1. Get all exams for the program
      // First, get all projects associated with this program
      const programProjects = await ProgramProject.find({
        programId,
      }).lean();

      if (programProjects.length === 0) {
        logger.warn(`No projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      // Get all projectIds
      const projectIds = programProjects.map((pp) => pp.projectId);

      // Find all CorporateProjects that have these projectIds
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      if (corporateProjects.length === 0) {
        logger.warn(`No corporate projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Get all exams associated with these corporate projects
      const programExams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        status: "completed",
      }).lean();

      if (programExams.length === 0) {
        logger.warn(`No completed exams found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const programExamIds = programExams.map((exam) => exam._id);

      // 2. Get the weighting questions
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Get the answers for these exams and these questions
      const answers = await Answer.find({
        examId: { $in: programExamIds },
        questionId: { $in: questionIds },
      }).lean();

      // 4. Get the important options
      const optionIds = answers.map((answer) => answer.optionId);
      const importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      // 5. Filter the important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      // 6. Create the mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build the program-specific importance dictionary
      const programImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (programImportances[variableId]) {
          programImportances[variableId].sum += importanceValue;
          programImportances[variableId].count += 1;
        } else {
          programImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      // 8. Calculate the index for each imprint
      const imprints = await this.getAllImprints();

      const indexResults = await Promise.all(
        imprints.map(async (imprint) => {
          // Calculate the imprint index using the program importance
          const result = await this.calculateCustomImprintValue(
            imprint._id,
            examId,
            programImportances
          );

          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: result.imprintValue,
            category: result.category,
          };
        })
      );

      // 9. Calculate the global index
      const globalIndex = indexResults.reduce(
        (sum, result) => sum + result.indexValue,
        0
      );

      const resultData = {
        examId,
        programId,
        imprintIndexes: indexResults,
        globalIndex,
        category: this.determineGlobalIndexCategory(globalIndex),
      };

      // 10. Get the exam to find the projectId
      const exam = await Exam.findById(examId).lean();
      let programProject = null;
      let projectId = null;

      if (exam && exam.corporateProjectId) {
        // Get the CorporateProject to find the projectId
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        ).lean();
        if (
          !corporateProject ||
          !corporateProject.projectId ||
          corporateProject.projectId.length === 0
        ) {
          logger.warn(
            `No projectId found in corporateProject ${exam.corporateProjectId}`
          );
          return resultData; // Return results even if we can't update programProject
        }

        // Take the first projectId
        projectId = corporateProject.projectId[0];

        // 11. Find the programProject document
        programProject = await ProgramProject.findOne({
          programId,
          projectId: projectId,
        });

        if (programProject) {
          // 12. Automatically determine if it's the first calculation
          // and save to initialIndex or lastIndex accordingly
          // If forceInitialSave is true, we always save to initialIndex
          const isFirstCalculation =
            !programProject.initialIndex || forceInitialSave;
          const indexField = isFirstCalculation ? "initialIndex" : "lastIndex";

          logger.info(
            `Index calculation details: examId=${examId}, programProject.initialIndex=${!!programProject.initialIndex}, forceInitialSave=${forceInitialSave}, isFirstCalculation=${isFirstCalculation}, indexField=${indexField}`
          );

          // 13. Update the programProject document with the correct index structure
          programProject[indexField] = {
            examId: examId,
            score: globalIndex,
          };

          // Save without validation to bypass the audits array validation
          await programProject.save({ validateBeforeSave: false });
          logger.info(
            `Updated ${indexField} for programProject ${programProject._id}`
          );

          // 14. Check if this is the first calculation and handle project-level transitions
          if (isFirstCalculation) {
            logger.info(
              `First calculation detected for exam ${examId}, handling project-level transitions...`
            );
            try {
              // Get the exam to find the user for email notification
              const examWithUser = await Exam.findById(examId).populate({
                path: "corporateProjectId",
                populate: {
                  path: "userOrganisationId",
                  model: "userOrganization",
                  populate: {
                    path: "user_id",
                    model: "users",
                  },
                },
              });

              logger.info(
                `Exam with user data: ${examWithUser ? "found" : "not found"}`
              );

              // Handle project-level phase transition: mark project as preselected and ready for selection
              try {
                const phaseTransitionService = require("../services/PhaseTransitionService");
                const transitionResult =
                  await phaseTransitionService.transitionToSelectionStep(
                    programId,
                    projectId
                  );

                if (transitionResult.success) {
                  logger.info(
                    `Project successfully preselected for project ${projectId}: ${transitionResult.data.previousStep} -> ${transitionResult.data.currentStep}`
                  );
                } else {
                  logger.warn(
                    `Project preselection transition failed for project ${projectId}: ${transitionResult.message}`
                  );
                }
              } catch (phaseError) {
                logger.error(
                  `Error during project preselection transition: ${phaseError.message}`,
                  {
                    examId,
                    projectId: projectId,
                    programId,
                    error: phaseError,
                  }
                );
                // Don't fail the entire process if phase transition fails
              }

              // Send notification email to project owner if user data is available
              if (
                examWithUser &&
                examWithUser.corporateProjectId &&
                examWithUser.corporateProjectId.userOrganisationId &&
                examWithUser.corporateProjectId.userOrganisationId.length > 0
              ) {
                const userOrg =
                  examWithUser.corporateProjectId.userOrganisationId[0];
                const user = userOrg.user_id;
                logger.info(`User found: ${user ? user.email : "no email"}`);

                if (user && user.email) {
                  // Find participant for email purposes (but don't update their status)
                  const participant =
                    await require("../models/Participant").findOne({
                      email: user.email,
                      programId: programId,
                    });

                  logger.info(
                    `Participant found for email notification: ${participant
                      ? `${participant._id} (${participant.status})`
                      : "not found"
                    }`
                  );

                  // Send preselection notification regardless of participant status
                  // (since this is project-level completion, not participant-level)
                  if (participant) {
                    // Get program details for email
                    const Program = require("../models/Program");
                    const program = await Program.findById(programId);

                    if (program) {
                      // Send project preselection completion email
                      const emailService = require("../services/emailService");
                      await emailService.sendPreselectionEmail({
                        email: participant.email,
                        participantName:
                          participant.promoterName || "Participant",
                        programName: program.name,
                        programAcronym: program.acronym,
                        globalIndex: Math.round(globalIndex),
                        category: resultData.category,
                        language: "fr", // Default to French, can be enhanced later
                      });

                      logger.info(
                        `Project preselection notification email sent to participant ${participant._id} (${participant.email}) - project ${projectId} is now preselected and ready for selection`
                      );
                    } else {
                      logger.warn(
                        `Program not found for programId: ${programId}`
                      );
                    }
                  } else {
                    logger.warn(
                      `No participant found for email notification - project owner: ${user.email}`
                    );
                  }
                } else {
                  logger.warn(`User or user email not found`);
                }
              } else {
                logger.warn(
                  `Exam user data incomplete: examWithUser=${!!examWithUser}, corporateProjectId=${!!examWithUser?.corporateProjectId}, userOrganisationId length=${examWithUser?.corporateProjectId?.userOrganisationId
                    ?.length || 0
                  }`
                );
              }
            } catch (emailError) {
              logger.error(
                `Error sending project completion notification: ${emailError.message}`,
                {
                  examId,
                  programId,
                  projectId: projectId,
                  error: emailError,
                }
              );
              // Don't fail the entire process if email fails
            }
          } else {
            logger.info(
              `No first calculation for exam ${examId}, skipping project-level transitions. ForceInitialSave: ${forceInitialSave}`
            );
          }
        }
      }

      // Update step status for evaluation completion
      try {
        const ProgramProjectStepService = require("../services/ProgramProjectStepService");
        if (programProject) {
          await ProgramProjectStepService.updateStepStatus(
            programProject._id,
            "EVALUATION_COMPLETED",
            {
              globalIndex,
              category: resultData.category,
              examId,
              evaluationCompletedAt: new Date(),
            }
          );
          logger.info(
            `Updated step status for evaluation completion: ${programProject._id}`
          );
        }
      } catch (stepError) {
        logger.error(
          `Error updating step status for evaluation: ${stepError.message}`
        );
        // Don't fail the entire process if step update fails
      }

      return resultData;
    } catch (error) {
      logger.error(`Error calculating program population index: ${error}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * Calculate program population index for a single specific imprint
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint to calculate
   * @param {String} programId - ID of the program (optional, will be derived from exam if not provided)
   * @returns {Promise<Object>} Single imprint index result
   */
  async calculateProgramPopulationIndexForSingleImprint(
    examId,
    imprintId,
    programId = null
  ) {
    try {
      logger.info(
        `Calculating program population index for single imprint ${imprintId} and exam ${examId}`
      );

      if (!programId) {
        const exam = await Exam.findById(examId).lean();
        if (!exam || !exam.corporateProjectId) {
          logger.warn(`No corporateProject found for exam ${examId}`);
          throw new NoDataAvailableError();
        }

        // Get the CorporateProject to find the projectId
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        ).lean();
        if (
          !corporateProject ||
          !corporateProject.projectId ||
          corporateProject.projectId.length === 0
        ) {
          logger.warn(
            `No projectId found in corporateProject ${exam.corporateProjectId}`
          );
          throw new NoDataAvailableError();
        }

        // Take the first projectId
        const projectId = corporateProject.projectId[0];

        const programProject = await ProgramProject.findOne({
          projectId: projectId,
        }).lean();

        if (!programProject) {
          logger.warn(`No program associated with project ${projectId}`);
          throw new NoDataAvailableError();
        }

        programId = programProject.programId;
      }

      // 1. Get all exams for the program
      const programProjects = await ProgramProject.find({
        programId,
      }).lean();

      if (programProjects.length === 0) {
        logger.warn(`No projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      // Get all projectIds
      const projectIds = programProjects.map((pp) => pp.projectId);

      // Find all CorporateProjects that have these projectIds
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      if (corporateProjects.length === 0) {
        logger.warn(`No corporate projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Get all exams associated with these corporate projects
      const programExams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        status: "completed",
      }).lean();

      if (programExams.length === 0) {
        logger.warn(`No completed exams found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const programExamIds = programExams.map((exam) => exam._id);

      // 2. Get the weighting questions
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Get the answers for these exams and these questions
      const answers = await Answer.find({
        examId: { $in: programExamIds },
        questionId: { $in: questionIds },
      }).lean();

      // 4. Get the important options
      const optionIds = answers.map((answer) => answer.optionId);
      const importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      // 5. Filter the important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      // 6. Create the mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build the program-specific importance dictionary
      const programImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (programImportances[variableId]) {
          programImportances[variableId].sum += importanceValue;
          programImportances[variableId].count += 1;
        } else {
          programImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      // 8. Verify the imprint exists
      const imprint = await this.findImprintById(imprintId);
      if (!imprint) {
        throw new ImprintNotFoundError();
      }

      // 9. Calculate the index for the specific imprint only
      const result = await this.calculateCustomImprintValue(
        imprintId,
        examId,
        programImportances
      );

      const imprintResult = {
        imprintId: imprint._id,
        imprintName: imprint.name,
        indexValue: result.imprintValue,
        category: result.category,
      };

      const resultData = {
        examId,
        programId,
        imprintId,
        imprintResult,
        // programExamsCount: programExams.length,
        // programImportancesCount: Object.keys(programImportances).length,
      };

      logger.info(
        `Successfully calculated single imprint index for ${imprintId}: ${result.imprintValue}`
      );
      return resultData;
    } catch (error) {
      logger.error(
        `Error calculating program population index for single imprint: ${error}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * @description Calculate the imprint index for audited exams in a specific program
   * @param {String} examId - ID of the exam to evaluate
   * @param {String} programId - ID of the program to consider (optional, will be determined from the examId if not provided)
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateAuditedProgramPopulationIndex(examId, programId = null) {
    try {
      logger.info(
        `Calculating audited program population index for exam ${examId}`
      );

      // If programId is not provided, we need to determine it from the examId
      if (!programId) {
        // 1. Get the exam to obtain the corporateProjectId
        const exam = await Exam.findById(examId).lean();
        if (!exam || !exam.corporateProjectId) {
          logger.warn(`No corporateProject found for exam ${examId}`);
          throw new NoDataAvailableError();
        }

        // Get the CorporateProject to find the projectId
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        ).lean();
        if (
          !corporateProject ||
          !corporateProject.projectId ||
          corporateProject.projectId.length === 0
        ) {
          logger.warn(
            `No projectId found in corporateProject ${exam.corporateProjectId}`
          );
          throw new NoDataAvailableError();
        }

        // Take the first projectId
        const projectId = corporateProject.projectId[0];

        // 2. Look for the programId associated with the project in the ProgramProject collection
        const programProject = await ProgramProject.findOne({
          projectId: projectId,
        }).lean();

        if (!programProject) {
          logger.warn(`No program associated with project ${projectId}`);
          throw new NoDataAvailableError();
        }

        programId = programProject.programId;
      }

      // 1. Get all audited exams of the program
      // First, retrieve all projects associated with this program
      const programProjects = await ProgramProject.find({
        programId,
      }).lean();

      if (programProjects.length === 0) {
        logger.warn(`No projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      // Get all projectIds
      const projectIds = programProjects.map((pp) => pp.projectId);

      // Find all CorporateProjects that have these projectIds
      const corporateProjects = await CorporateProject.find({
        projectId: { $in: projectIds },
      }).lean();

      if (corporateProjects.length === 0) {
        logger.warn(`No corporate projects found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const corporateProjectIds = corporateProjects.map((cp) => cp._id);

      // Get all audited exams associated with these corporate projects
      const programExams = await Exam.find({
        corporateProjectId: { $in: corporateProjectIds },
        audited: true,
      }).lean();

      if (programExams.length === 0) {
        logger.warn(`No audited exams found for program ${programId}`);
        throw new NoDataAvailableError();
      }

      const programExamIds = programExams.map((exam) => exam._id);

      // 2. Get the weighting questions
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Get answers for these exams and questions
      const answers = await Answer.find({
        examId: { $in: programExamIds },
        questionId: { $in: questionIds },
      }).lean();

      // 4. Get the important options
      const optionIds = answers.map((answer) => answer.optionId);
      const importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      // 5. Filter important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      // 6. Create mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build program-specific importance dictionary
      const programImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (programImportances[variableId]) {
          programImportances[variableId].sum += importanceValue;
          programImportances[variableId].count += 1;
        } else {
          programImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      // 8. Calculate index for each imprint
      const imprints = await this.getAllImprints();

      const indexResults = await Promise.all(
        imprints.map(async (imprint) => {
          // Calculate imprint index using program importance
          const result = await this.calculateCustomImprintValue(
            imprint._id,
            examId,
            programImportances
          );

          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: result.imprintValue,
            category: result.category,
          };
        })
      );

      // 9. Calculate global index
      const globalIndex = indexResults.reduce(
        (sum, result) => sum + result.indexValue,
        0
      );

      return {
        examId,
        programId,
        imprintIndexes: indexResults,
        globalIndex,
        category: this.determineCategory(globalIndex),
      };
    } catch (error) {
      logger.error(
        `Error calculating audited program population index: ${error}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * Calculate the imprint index using a specific importance dictionary
   * @description Calculate the imprint index for a given exam using a specific importance dictionary
   * @param {String} imprintId - ID of the imprint to calculate
   * @param {String} examId - ID of the exam
   * @param {Object} customImportances - Specific importance dictionary
   * @returns {Promise<Object>} Calculated index for the imprint
   */
  async calculateCustomImprintValue(imprintId, examId, customImportances) {
    try {
      logger.info(
        `Calculating custom imprint value for exam ${examId} and imprint ${imprintId}`
      );

      // 1. Get the importance dictionary
      const importances = customImportances;

      logger.info(
        `Got importance dictionary with ${Object.keys(importances).length
        } variables`
      );

      // 2. Find all leaf variables of the imprint
      const allVariables = await Variable.find({ imprintId }).lean();

      // Identify leaf variables (those without children)
      const leafVariableIds = [];
      const variableMap = new Map();

      // Create a map for quick access
      allVariables.forEach((variable) => {
        variableMap.set(variable._id.toString(), variable);
      });

      // Find the leaves (variables without children)
      for (const variable of allVariables) {
        const variableId = variable._id.toString();
        let hasChildren = false;

        for (const potentialChild of allVariables) {
          if (
            potentialChild.parent &&
            potentialChild.parent.toString() === variableId
          ) {
            hasChildren = true;
            break;
          }
        }

        if (!hasChildren) {
          leafVariableIds.push(variable._id);
        }
      }

      logger.info(
        `Found ${leafVariableIds.length} leaf variables for imprint ${imprintId}`
      );

      // 3. Find all questions related to these variables (with weighting=false)
      const questions = await Question.find({
        variableId: { $in: leafVariableIds },
        weighting: false,
      }).lean();

      logger.info(`Found ${questions.length} questions with weighting=false`);

      // 4. Create mapping from questions to variables
      const variableQuestion = {};
      for (const question of questions) {
        variableQuestion[question._id.toString()] =
          question.variableId.toString();
      }

      // 5. Find all answers for this exam
      const answers = await Answer.find({
        examId,
        questionId: { $in: questions.map((q) => q._id) },
      }).lean();

      logger.info(`Found ${answers.length} answers for exam ${examId}`);

      // 6. Retrieve options to get their values
      const optionIds = answers.map((answer) => answer.optionId);
      const options = await Option.find({ _id: { $in: optionIds } }).lean();

      // Create a map of options for quick access
      const optionMap = new Map();
      options.forEach((option) => {
        optionMap.set(option._id.toString(), option);
      });

      // 7. Calculate the imprint
      let sumProd = 0;
      let totalPound = 0;

      for (const answer of answers) {
        const questionId = answer.questionId.toString();
        const variableId = variableQuestion[questionId];

        // Get the value of the option
        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);
        if (!option) {
          logger.warn(`Option ${optionId} not found for answer`);
          continue;
        }

        const value = option.value;

        // Get the importance weight for this variable
        if (!importances[variableId]) {
          logger.warn(`No importance found for variable ${variableId}`);
          continue;
        }

        const pound =
          importances[variableId].sum / importances[variableId].count;

        // Add to calculation
        sumProd += value * pound;
        totalPound += pound;

        logger.debug(
          `Answer for question ${questionId}: value=${value}, pound=${pound}`
        );
      }

      // Calculate final imprint value
      let imprintValue = 0;
      if (totalPound > 0) {
        imprintValue = sumProd / totalPound;
        // Normalize without rounding (real value)
        imprintValue = (imprintValue / 7) * 1216;
      }
      const category = this.determineCategory(imprintValue);
      logger.info(
        `Calculated imprint value for exam ${examId}: ${imprintValue}`
      );

      return {
        imprintId,
        examId,
        imprintValue,
        value: parseInt(imprintValue),
        category,
        calculationDetails: {
          sumProd,
          totalPound,
          numberOfAnswers: answers.length,
          numberOfQuestions: questions.length,
        },
      };
    } catch (error) {
      logger.error(`Error calculating custom imprint value: ${error}`);
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * @description Calculate the imprint index for all available exams
   * @param {String} examId - ID of the exam to evaluate
   * @returns {Promise<Object>} Calculated indices for all imprints
   */
  async calculateGlobalPopulationIndex(examId) {
    try {
      logger.info(`Calculating global population index for exam ${examId}`);

      // IMPORTANT: Check if this is a GROUP exam (parent)
      // Group exams should NOT calculate scores directly - they are averages of individual exams
      const currentExam = await Exam.findById(examId).lean();
      if (!currentExam) {
        logger.error(`Exam ${examId} not found`);
        throw new NoDataAvailableError();
      }

      // If parentExamId is null, this is a GROUP exam
      if (!currentExam.parentExamId) {
        logger.info(`Exam ${examId} is a GROUP exam - returning average scores from individual exams`);

        // Find all completed individual exams for this group
        const individualExams = await Exam.find({
          parentExamId: examId,
          status: "completed",
          score: { $ne: null },
        }).lean();

        if (individualExams.length === 0) {
          logger.warn(`No completed individual exams found for group ${examId}`);
          // Return 0 scores if no individual exams are completed yet
          const ImprintExam = require("../models/Imprint_Exam");
          const groupImprintExams = await ImprintExam.find({
            examId: examId,
            parentImprintExamId: null,
          }).lean();

          const imprints = await this.getAllImprints();
          const imprintIndexes = imprints.map(imprint => {
            const imprintExam = groupImprintExams.find(
              ie => ie.imprintId.toString() === imprint._id.toString()
            );
            return {
              imprintId: imprint._id,
              imprintName: imprint.name,
              indexValue: imprintExam?.score || 0,
              category: this.determineCategory(imprintExam?.score || 0),
            };
          });

          return {
            examId,
            imprintIndexes,
            globalIndex: 0,
            value: 0,
            category: this.determineGlobalIndexCategory(0),
          };
        }

        // Recalculate group scores from individual exams
        await this.recalculateGroupImprintScores(examId);
        await this.recalculateGroupExamScore(examId);

        // Fetch updated group exam with recalculated score
        const updatedGroupExam = await Exam.findById(examId).lean();
        const globalScore = updatedGroupExam.score || 0;

        // Fetch group ImprintExam scores
        const ImprintExam = require("../models/Imprint_Exam");
        const groupImprintExams = await ImprintExam.find({
          examId: examId,
          parentImprintExamId: null,
        }).lean();

        const imprints = await this.getAllImprints();
        const imprintIndexes = imprints.map(imprint => {
          const imprintExam = groupImprintExams.find(
            ie => ie.imprintId.toString() === imprint._id.toString()
          );
          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: imprintExam?.score || 0,
            category: this.determineCategory(imprintExam?.score || 0),
          };
        });

        const globalCategory = this.determineGlobalIndexCategory(globalScore);

        logger.info(`Returning group exam ${examId} scores (average of ${individualExams.length} individual exams)`);

        return {
          examId,
          imprintIndexes,
          globalIndex: parseInt(globalScore),
          value: globalScore,
          category: globalCategory,
        };
      }

      // If we reach here, this is an INDIVIDUAL exam - proceed with normal calculation
      logger.info(`Exam ${examId} is an INDIVIDUAL exam - calculating scores directly`);

      // 1. Get all exams
      let allExams = await Exam.find({
        status: "completed",
      }).lean();

      // Bootstrap fallback: if no completed exams, use the current exam
      let isBootstrap = false;
      if (allExams.length === 0) {
        logger.warn(
          `No completed exams found, using current exam as bootstrap`
        );
        // currentExam already fetched above
        allExams = [currentExam];
        isBootstrap = true;
      }

      const allExamIds = allExams.map((exam) => exam._id);

      logger.info(
        `Using ${allExams.length} exam(s) for global population calculation ${isBootstrap ? "(bootstrap mode)" : ""
        }`
      );

      // 2. Get the weighting questions
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Get the answers for these exams and these questions
      const answers = await Answer.find({
        examId: { $in: allExamIds },
        questionId: { $in: questionIds },
      }).lean();

      // 4. Get the important options
      const optionIds = answers.map((answer) => answer.optionId);
      let importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      // Fallback: if no important options, use all options
      if (importantOptions.length === 0) {
        logger.warn(
          `No important options found, using all options as fallback`
        );
        importantOptions = await Option.find({
          _id: { $in: optionIds },
        }).lean();
      }

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      logger.info(
        `Found ${importantOptions.length} option(s) to use for global importance calculation`
      );

      // 5. Filter the important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      logger.info(
        `Filtered to ${importantAnswers.length} answer(s) with selected options`
      );

      // 6. Create the mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build the population-specific importance dictionary
      const populationImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (populationImportances[variableId]) {
          populationImportances[variableId].sum += importanceValue;
          populationImportances[variableId].count += 1;
        } else {
          populationImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      // 8. Calculate the index for each imprint
      const imprints = await this.getAllImprints();

      const indexResults = await Promise.all(
        imprints.map(async (imprint) => {
          // Calculate the imprint index using the population importance
          const result = await this.calculateCustomImprintValue(
            imprint._id,
            examId,
            populationImportances
          );

          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: result.imprintValue,
            category: result.category,
          };
        })
      );

      // 9. Calculate the global index
      const globalIndex = indexResults.reduce(
        (sum, result) => sum + result.indexValue,
        0
      );

      // For the global index, use specific category determination with thresholds multiplied by 5
      const globalCategory = this.determineGlobalIndexCategory(globalIndex);

      // 10. Update the score and status fields in the Exam document
      try {
        // Use findByIdAndUpdate to update the exam score and mark as completed
        await Exam.findByIdAndUpdate(
          examId,
          {
            score: globalIndex,
            status: "completed",
          },
          { new: true }
        );
        logger.info(
          `Updated exam ${examId}: score=${globalIndex}, status=completed`
        );
      } catch (updateError) {
        logger.warn(`Error updating exam: ${updateError.message}`);
        // We continue even if the update fails
      }

      // 11. Store ImprintExam scores for each imprint
      // This is essential for individual/group evaluation system
      try {
        const ImprintExam = require("../models/Imprint_Exam");
        // currentExam already fetched at the beginning of this function

        for (const imprintResult of indexResults) {
          let parentImprintExamId = null;

          // If this is an individual exam, link to the group's ImprintExam
          if (currentExam && currentExam.parentExamId) {
            const groupImprintExam = await ImprintExam.findOne({
              examId: currentExam.parentExamId,
              imprintId: imprintResult.imprintId,
              parentImprintExamId: null,
            }).lean();

            if (!groupImprintExam) {
              // Create group ImprintExam if it doesn't exist
              const newGroupIE = await ImprintExam.create({
                examId: currentExam.parentExamId,
                imprintId: imprintResult.imprintId,
                parentImprintExamId: null,
                score: null, // Will be calculated as average
                status: "Active",
              });
              parentImprintExamId = newGroupIE._id;
            } else {
              parentImprintExamId = groupImprintExam._id;
            }
          }

          // Create or update ImprintExam for this exam
          await ImprintExam.findOneAndUpdate(
            {
              examId: examId,
              imprintId: imprintResult.imprintId,
            },
            {
              examId: examId,
              imprintId: imprintResult.imprintId,
              parentImprintExamId: parentImprintExamId,
              score: imprintResult.indexValue,
              status: "Completed",
            },
            { upsert: true, new: true }
          );
        }

        logger.info(`Stored ${indexResults.length} ImprintExam scores for exam ${examId}`);

        // 12. If this is an individual exam, recalculate group scores
        if (currentExam && currentExam.parentExamId) {
          await this.recalculateGroupImprintScores(currentExam.parentExamId);
          await this.recalculateGroupExamScore(currentExam.parentExamId);
        }
      } catch (imprintExamError) {
        logger.warn(`Error storing ImprintExam scores: ${imprintExamError.message}`);
        // Continue even if ImprintExam storage fails
      }

      return {
        examId,
        imprintIndexes: indexResults,
        globalIndex: parseInt(globalIndex),
        value: globalIndex, // Explicit value field to match controller expectations
        category: globalCategory,
      };
    } catch (error) {
      logger.error(`Error calculating global population index: ${error}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }
  async calculateGlobalPopulationIndex_NOTOCOMPLETED(examId) {
    try {
      logger.info(`Calculating global population index for exam ${examId}`);

      // 1. Get all exams
      let allExams = await Exam.find({
        status: "completed",
      }).lean();

      // Bootstrap fallback: if no completed exams, use the current exam
      let isBootstrap = false;
      if (allExams.length === 0) {
        logger.warn(
          `No completed exams found, using current exam as bootstrap`
        );
        const currentExam = await Exam.findById(examId).lean();
        if (!currentExam) {
          logger.error(`Current exam ${examId} not found`);
          throw new NoDataAvailableError();
        }
        allExams = [currentExam];
        isBootstrap = true;
      }

      const allExamIds = allExams.map((exam) => exam._id);

      logger.info(
        `Using ${allExams.length} exam(s) for global population calculation ${isBootstrap ? "(bootstrap mode)" : ""
        }`
      );

      // 2. Get the weighting questions
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      // 3. Get the answers for these exams and these questions
      const answers = await Answer.find({
        examId: { $in: allExamIds },
        questionId: { $in: questionIds },
      }).lean();

      // 4. Get the important options
      const optionIds = answers.map((answer) => answer.optionId);
      let importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      // Fallback: if no important options, use all options
      if (importantOptions.length === 0) {
        logger.warn(
          `No important options found, using all options as fallback`
        );
        importantOptions = await Option.find({
          _id: { $in: optionIds },
        }).lean();
      }

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      logger.info(
        `Found ${importantOptions.length} option(s) to use for global importance calculation`
      );

      // 5. Filter the important answers
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      logger.info(
        `Filtered to ${importantAnswers.length} answer(s) with selected options`
      );

      // 6. Create the mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build the population-specific importance dictionary
      const populationImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (populationImportances[variableId]) {
          populationImportances[variableId].sum += importanceValue;
          populationImportances[variableId].count += 1;
        } else {
          populationImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      // 8. Calculate the index for each imprint
      const imprints = await this.getAllImprints();

      const indexResults = await Promise.all(
        imprints.map(async (imprint) => {
          // Calculate the imprint index using the population importance
          const result = await this.calculateCustomImprintValue(
            imprint._id,
            examId,
            populationImportances
          );

          return {
            imprintId: imprint._id,
            imprintName: imprint.name,
            indexValue: result.imprintValue,
            category: result.category,
          };
        })
      );

      // 9. Calculate the global index
      const globalIndex = indexResults.reduce(
        (sum, result) => sum + result.indexValue,
        0
      );

      // For the global index, use specific category determination with thresholds multiplied by 5
      const globalCategory = this.determineGlobalIndexCategory(globalIndex);

      // 10. Update the score and status fields in the Exam document
      try {
        // Use findByIdAndUpdate to update the exam score and mark as completed
        await Exam.findByIdAndUpdate(
          examId,
          {
            score: globalIndex,
          },
          { new: true }
        );
        logger.info(
          `Updated exam ${examId}: score=${globalIndex}, status=completed`
        );
      } catch (updateError) {
        logger.warn(`Error updating exam: ${updateError.message}`);
        // We continue even if the update fails
      }

      return {
        examId,
        imprintIndexes: indexResults,
        globalIndex: parseInt(globalIndex),
        value: globalIndex, // Explicit value field to match controller expectations
        category: globalCategory,
      };
    } catch (error) {
      logger.error(`Error calculating global population index: ${error}`);
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * Calculate population index for a single imprint and exam
   * Uses the same population-based importance calculation as calculateGlobalPopulationIndex
   * but returns the result for only ONE specific imprint
   *
   * @param {String} imprintId - ID of the imprint to calculate
   * @param {String} examId - ID of the exam
   * @returns {Promise<Object>} Calculated imprint index value and related data
   */
  async calculateSingleImprintPopulationIndex(imprintId, examId) {
    try {
      logger.info(
        `Calculating population index for imprint ${imprintId} and exam ${examId}`
      );

      // 1. Get all completed exams to build population importance
      let allExams = await Exam.find({
        status: "completed",
      }).lean();

      // Bootstrap fallback: if no completed exams, use the current exam
      let isBootstrap = false;
      if (allExams.length === 0) {
        logger.warn(
          `No completed exams found, using current exam as bootstrap`
        );
        const currentExam = await Exam.findById(examId).lean();
        if (!currentExam) {
          logger.error(`Current exam ${examId} not found`);
          throw new NoDataAvailableError();
        }
        allExams = [currentExam];
        isBootstrap = true;
      }

      const allExamIds = allExams.map((exam) => exam._id);

      logger.info(
        `Using ${allExams.length} exam(s) for population calculation ${isBootstrap ? "(bootstrap mode)" : ""
        }`
      );

      // 2. Get the weighting questions (questions used for importance calculation)
      const weightingQuestions = await Question.find({
        weighting: true,
      }).lean();

      const questionIds = weightingQuestions.map((q) => q._id);

      logger.info(`Found ${weightingQuestions.length} weighting questions`);

      // 3. Get the answers for all completed exams and weighting questions
      const answers = await Answer.find({
        examId: { $in: allExamIds },
        questionId: { $in: questionIds },
      }).lean();

      logger.info(`Found ${answers.length} answers for weighting questions`);

      // 4. Get the important options (options marked as important)
      const optionIds = answers.map((answer) => answer.optionId);
      let importantOptions = await Option.find({
        _id: { $in: optionIds },
        isItImportant: true,
      }).lean();

      // Fallback: if no important options, use all options
      if (importantOptions.length === 0) {
        logger.warn(
          `No important options found, using all options as fallback`
        );
        importantOptions = await Option.find({
          _id: { $in: optionIds },
        }).lean();
      }

      const importantOptionIds = new Set(
        importantOptions.map((option) => option._id.toString())
      );

      logger.info(
        `Found ${importantOptions.length} option(s) to use for importance calculation`
      );

      // 5. Filter to keep only answers with these options
      const importantAnswers = answers.filter(
        (answer) =>
          answer.optionId && importantOptionIds.has(answer.optionId.toString())
      );

      logger.info(
        `Filtered to ${importantAnswers.length} answer(s) with selected options`
      );

      // 6. Create mappings for quick access
      const optionMap = new Map(
        importantOptions.map((option) => [option._id.toString(), option])
      );

      const questionVariableMap = new Map(
        weightingQuestions.map((question) => [
          question._id.toString(),
          question.variableId.toString(),
        ])
      );

      // 7. Build the population-specific importance dictionary
      const populationImportances = {};

      for (const answer of importantAnswers) {
        const questionId = answer.questionId.toString();
        const variableId = questionVariableMap.get(questionId);

        if (!variableId) continue;

        const optionId = answer.optionId.toString();
        const option = optionMap.get(optionId);

        if (!option) continue;

        const importanceValue = option.value;

        if (populationImportances[variableId]) {
          populationImportances[variableId].sum += importanceValue;
          populationImportances[variableId].count += 1;
        } else {
          populationImportances[variableId] = {
            sum: importanceValue,
            count: 1,
          };
        }
      }

      logger.info(
        `Built importance dictionary with ${Object.keys(populationImportances).length
        } variables`
      );

      // 8. Calculate the imprint index using the population importance
      const result = await this.calculateCustomImprintValue(
        imprintId,
        examId,
        populationImportances
      );

      logger.info(
        `Calculated imprint index for imprint ${imprintId}: ${result.imprintValue}`
      );
      return {
        imprintId,
        examId,
        imprintValue: result.value,
        value: result.imprintValue,
        category: result.category,
        calculationDetails: result.calculationDetails || {},
      };
    } catch (error) {
      logger.error(
        `Error calculating single imprint population index: ${error}`
      );
      if (error instanceof CustomError) {
        throw error;
      }
      throw new ImprintCalculationFailedError();
    }
  }

  /**
   * Generate a certificate for a specific imprint using the new template
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language ISO code
   * @param {Number} precomputedScore - Optional precomputed score from ImprintExam
   * @param {String} recipientName - Optional recipient name (for group certificates, use project name)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificate(examId, imprintId, isoCode, precomputedScore = null, recipientName = null) {
    try {
      // Load the new certificate template
      const templateNewCertificate = fs.readFileSync(
        "./public/templates/certificat2.html",
        "utf8"
      );

      // Get necessary data
      const imprint = await Imprint.findById(imprintId);
      if (!imprint) {
        throw new Error(`Imprint not found with ID: ${imprintId}`);
      }

      const exam = await Exam.findById(examId);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${examId}`);
      }

      // Get user from CorporateProject and UserOrganisation (new architecture)
      let user = null;
      let userOrganisation = null;

      if (exam.corporateProjectId) {
        const corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        );

        if (corporateProject && corporateProject.userOrganisationId) {
          const userOrgId = Array.isArray(corporateProject.userOrganisationId)
            ? corporateProject.userOrganisationId[0]
            : corporateProject.userOrganisationId;

          userOrganisation = await UserOrganisation.findById(
            userOrgId
          ).populate("user_id");

          if (userOrganisation && userOrganisation.user_id) {
            user = userOrganisation.user_id;
          }
        }
      }

      if (!user) {
        throw new Error(`User not found for exam: ${examId}`);
      }

      // Use precomputed score from ImprintExam if provided, otherwise calculate
      let score;
      if (precomputedScore !== null && precomputedScore !== undefined) {
        score = precomputedScore;
        logger.info(`Using precomputed score from ImprintExam: ${score}`);
      } else {
        score = await this.calculateImprintValue(imprintId, examId);
        logger.info(`Calculated score: ${score}`);
      }

      // determine category based on score
      const category = this.determineCategory(score);

      // get institution info for the template context
      const institution = await ExamRepository.aggregateInstitution(examId);
      const institutionId = institution?._id || null;
      const programId = exam.programId || null;

      // get certificate template based on context
      const certificateTemplateService = require("../services/CertificateTemplateService");
      const templateData =
        await certificateTemplateService.getTemplateDataForCertificate(
          programId ? { programId } : { institutionId },
          isoCode
        );

      // utility to load an image from a file
      const loadImageFromFile = (path) => {
        try {
          // Normalize path to absolute if it's relative
          let absolutePath = path;
          if (!path.startsWith("/") && !path.includes(":\\")) {
            // Remove leading ./ if present
            const cleanPath = path.replace(/^\.\//, "");
            absolutePath = `${process.cwd()}/${cleanPath}`;
          }

          logger.info(`Attempting to load image from: ${absolutePath}`);

          if (fs.existsSync(absolutePath)) {
            const imageData = fs.readFileSync(absolutePath, "base64");
            logger.info(`Successfully loaded image from: ${absolutePath}`);
            return imageData;
          } else {
            logger.warn(`Image file not found: ${absolutePath}`);
          }
        } catch (error) {
          logger.error(
            `Erreur lors du chargement de l'image ${path}: ${error.message}`
          );
        }
        return null;
      };

      // get original paths from logs
      const originalTemplate =
        await require("../models/CertificateTemplate").findOne(
          programId
            ? { programId }
            : { institutionId: institutionId, isDefault: true }
        );

      // function to normalize and load an image
      const loadImageWithFallbacks = async (
        originalPath,
        description,
        fallbackPath
      ) => {
        if (!originalPath) {
          return fallbackPath ? loadImageFromFile(fallbackPath) : "";
        }

        // Tenter de charger directement avec le CertificateTemplateRepository
        const templateRepo =
          new (require("../repositories/CertificateTemplateRepository"))();
        const imageContent = await templateRepo.getImageBase64(originalPath);

        if (imageContent) {
          return imageContent;
        }

        // Si échec, essayer en normalisant le chemin
        let normalizedPath = originalPath.replace(/^\./, "");
        normalizedPath = normalizedPath.replace(/^\/?(public\/)?/, "/public/");
        const absolutePath = process.cwd() + normalizedPath;

        const directContent = loadImageFromFile(absolutePath);

        if (directContent) {
          return directContent;
        }

        // if still fails, try with the fallback path
        if (fallbackPath) {
          const fallbackContent = loadImageFromFile(fallbackPath);
          if (fallbackContent) {
            return fallbackContent;
          }
        }

        return "";
      };

      // load images with multiple attempts
      let xkorinLogo = "";
      let partnerLogo = "";
      let bandImage = "";
      let technicalReferentSignature = "";
      let coordinatorSignature = "";

      if (originalTemplate) {
        // Charger toutes les images en parallèle
        [
          xkorinLogo,
          partnerLogo,
          bandImage,
          technicalReferentSignature,
          coordinatorSignature,
        ] = await Promise.all([
          loadImageWithFallbacks(
            originalTemplate.logos?.main,
            "logo principal",
            "./public/logos/xkorin.png"
          ),
          loadImageWithFallbacks(
            originalTemplate.logos?.partner,
            "logo partenaire",
            "./public/logos/main_humanbet.png"
          ),
          loadImageWithFallbacks(
            originalTemplate.logos?.band,
            "bande",
            "./public/templates/bande.png"
          ),
          loadImageWithFallbacks(
            originalTemplate.technicalReferent?.signature,
            "signature technique",
            null
          ),
          loadImageWithFallbacks(
            originalTemplate.coordinator?.signature,
            "signature coordinateur",
            null
          ),
        ]);
      } else {
        // load fallback images if no template is found
        xkorinLogo = loadImageFromFile("./public/logos/xkorin.png");
        partnerLogo = loadImageFromFile("./public/logos/main_humanbet.png");
        bandImage = loadImageFromFile("./public/templates/bande.png");
        // Keep signatures empty so users can sign manually
        technicalReferentSignature = "";
        coordinatorSignature = "";
      }

      // load additional images needed
      let patternHumanBetBase64 = "";
      try {
        patternHumanBetBase64 = fs.readFileSync(
          "./public/templates/pattern_humanbetv2.png",
          "base64"
        );
      } catch (error) {
        logger.error("Error while loading pattern_humanbetv2.png", error);
      }

      // Generate verification code (alphanumeric)
      const verificationCode =
        "TIS" +
        Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0") +
        "V";

      // Generate QR code for certificate verification
      const qrCodeData = {
        examId,
        imprintId,
        userId: user._id,
        verified: true,
        date: new Date().toISOString(),
        verificationCode,
      };

      // Convert date objects to formatted strings
      const currentDate = new Date();
      // Set expiration date to 3 months after evaluation date
      const expirationDate = new Date(currentDate);
      expirationDate.setMonth(expirationDate.getMonth() + 3);

      // Extract the imprint name based on the language (isoCode)
      let imprintName = imprint.name;
      if (typeof imprintName === "object" && imprintName !== null) {
        imprintName =
          imprintName[isoCode] ||
          imprintName.en ||
          imprintName.fr ||
          "Training Imprint";
      }

      // Extract the imprint description based on the language (isoCode)
      let imprintDescription = imprint.description;
      if (
        typeof imprintDescription === "object" &&
        imprintDescription !== null
      ) {
        imprintDescription =
          imprintDescription[isoCode] ||
          imprintDescription.en ||
          imprintDescription.fr ||
          "";
      }

      // Ensure xkorinLogo is loaded with ultimate fallback
      let finalXkorinLogo = xkorinLogo || templateData.xkorinLogo;
      if (!finalXkorinLogo) {
        logger.warn("xkorinLogo not found, attempting final fallback");
        const fallbackPath = `${process.cwd()}/public/logos/xkorin.png`;
        try {
          if (fs.existsSync(fallbackPath)) {
            finalXkorinLogo = fs.readFileSync(fallbackPath, "base64");
            logger.info("xkorinLogo loaded successfully from fallback path");
          } else {
            logger.error(`Fallback xkorin logo not found at: ${fallbackPath}`);
          }
        } catch (error) {
          logger.error(`Failed to load fallback xkorin logo: ${error.message}`);
        }
      }

      // Translations for certificate texts
      const translations = {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de cette notation",
          technical_referent_title: "Référent technique",
          coordinator_title: "Coordinateur Général",
          evaluation_text: "Compte tenu de l'évaluation du",
          decision_text: "Compte tenu de la décision du",
          additional_info: "Des informations complémentaires concernant son champ d'application sont disponibles sur demande, conformément aux réglementations en vigueur sur la plateforme Xkorin.",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this certificate",
          technical_referent_title: "Technical referent",
          coordinator_title: "General Coordinator",
          evaluation_text: "Given the assessment of",
          decision_text: "Given the decision of",
          additional_info: "Additional information regarding its scope of application is available on request, in accordance with the regulations in force on the Xkorin platform.",
        },
      };

      const lang = translations[isoCode] || translations["en"];

      // Prepare data for the template by combining template data with specific certificate data
      const certificateData = {
        ...templateData,
        xkorinLogo: finalXkorinLogo,
        mainLogo: templateData.mainLogo || "",
        partnerLogo: partnerLogo || templateData.partnerLogo,
        bandImage: bandImage || templateData.bandImage,
        technicalReferentSignature:
          technicalReferentSignature || templateData.technicalReferentSignature,
        coordinatorSignature:
          coordinatorSignature || templateData.coordinatorSignature,
        bandeImage: bandImage || "",
        patternHumanBet: patternHumanBetBase64,
        recipientName: recipientName || user?.name || "Name not available",
        imprintName: imprintName, // Add imprint name to certificate data
        description: imprintDescription, // Use localized description
        imprintType: imprint.type,
        awardedTo: lang.awarded_to,
        validity: lang.validity,
        verificationTitle: lang.verification_title,
        technicalReferentTitle: lang.technical_referent_title,
        coordinatorTitle: lang.coordinator_title,
        additionalInfo: lang.additional_info,
        evaluationText: lang.evaluation_text,
        category: category.toUpperCase(), // EXPLORER, BRONZE, SILVER, etc.
        score: score.toFixed(0),
        evaluationDate: Helper.formatDate(currentDate),
        // Decision date only for programs
        decisionText: programId ? lang.decision_text : null,
        decisionDate: programId
          ? Helper.formatDate(
            new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
          )
          : null, // 2 days after evaluation
        expirationDate: Helper.formatDate(expirationDate),
        verificationCode: verificationCode,
      };

      // Create directory for certificates if it doesn't exist
      const outputDir = `./public/certificats/imprints-nouveau/${examId}`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Output file path
      const outputPath = `${outputDir}/${imprintId}.pdf`;

      // replace image references in the HTML
      let modifiedTemplate = templateNewCertificate;

      // function to insert base64 images into the HTML
      const replaceImageInTemplate = (
        html,
        searchString,
        base64Data,
        imgType = "png"
      ) => {
        if (!base64Data) return html;
        return html.replace(
          new RegExp(searchString, "g"),
          `src="data:image/${imgType};base64,${base64Data}"`
        );
      };

      // replace all images dynamically
      if (certificateData.bandeImage) {
        modifiedTemplate = modifiedTemplate.replace(
          /src="bande.png"/g,
          `src="data:image/png;base64,${certificateData.bandeImage}"`
        );
      }

      if (certificateData.patternHumanBet) {
        modifiedTemplate = modifiedTemplate.replace(
          /url\("pattern_humanbetv2.png"\)/g,
          `url("data:image/png;base64,${certificateData.patternHumanBet}")`
        );
      }

      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/xkorin.png"',
          certificateData.xkorinLogo
        );
      }

      if (certificateData.partnerLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/main_humanbet.png"',
          certificateData.partnerLogo
        );
      }

      if (certificateData.technicalReferentSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/signaturemondo.PNG"',
          certificateData.technicalReferentSignature
        );
      }

      if (certificateData.coordinatorSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/signatureCoordonateur.png"',
          certificateData.coordinatorSignature
        );
      }

      // Render template with data
      const html = mustache.render(modifiedTemplate, certificateData);

      // Save HTML for inspection
      fs.writeFileSync(`${outputDir}/${imprintId}_debug.html`, html);

      // Launch puppeteer to generate PDF
      const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // Create a new page
      const page = await browser.newPage();

      await page.setContent(html, { waitUntil: "networkidle0" });

      // Wait for all images to load
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener("load", resolve);
              img.addEventListener("error", () => {
                logger.error(`Error in : ${img.src.substring(0, 30)}...`);
                resolve(); // Resolve even if there's an error to avoid blocking other images
              });
            });
          })
        );
      });

      // Emulate screen media for better rendering
      await page.emulateMediaType("screen");

      // Generate PDF
      await page.pdf({
        path: outputPath,
        margin: { top: "5px", right: "10px", bottom: "5px", left: "10px" },
        printBackground: true,
        format: "A4",
      });

      // Close browser
      await browser.close();

      return outputPath;
    } catch (error) {
      logger.error(`Error generating certificate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Downloads certificates for all imprints of an exam
   * @param {String} examId - ID of the exam
   * @param {String} isoCode - Language code
   * @returns {Promise<Object>} Generated PDF file paths and statistics
   */
  async downloadAllImprintCertificates(examId, isoCode) {
    try {
      // Get all imprints
      const imprints = await Imprint.find().sort({ number: 1 });

      // Generate certificates for each imprint in parallel
      const certificatePaths = await Promise.all(
        imprints.map(async (imprint) => {
          try {
            const pdfPath = await this.generateImprintCertificate(
              examId,
              imprint._id,
              isoCode
            );
            return {
              imprintId: imprint._id,
              imprintName: imprint.name,
              pdfPath,
              success: true,
            };
          } catch (error) {
            logger.error(
              `Error generating certificate for imprint ${imprint._id}: ${error.message}`
            );
            return {
              imprintId: imprint._id,
              imprintName: imprint.name,
              error: error.message,
              success: false,
            };
          }
        })
      );

      // Create output directory for the merged file if needed
      const outputDir = `./public/certificats/imprints-fusion`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Merge all PDFs into a single file
      const successfulPaths = certificatePaths
        .filter((result) => result.success)
        .map((result) => result.pdfPath);

      if (successfulPaths.length > 0) {
        const mergedPdfPath = `${outputDir}/${examId}.pdf`;
        await Helper.combinePdfs(
          `public/certificats/imprints-nouveau/${examId}`,
          null,
          mergedPdfPath
        );

        return {
          individualCertificates: certificatePaths,
          mergedPdfPath,
          totalGenerated: successfulPaths.length,
          totalFailed: certificatePaths.length - successfulPaths.length,
        };
      }

      throw new FileGenerationError(isoCode);
    } catch (error) {
      logger.error(`Error downloading certificates: ${error.message}`);
      throw new FileGenerationError(isoCode);
    }
  }

  /**
   * Generates a certificate for a specific imprint using program information
   * @param {String} examId - Exam ID
   * @param {String} imprintId - Specific imprint ID
   * @param {String} isoCode - Language ISO code (default: 'en')
   * @returns {Promise<String>} Path to the generated PDF file
   *
   * Note: This function only generates the PDF file and does not display it directly.
   */
  async generateImprintCertificateFromProgram(
    examId,
    imprintId,
    isoCode = "en",
    precomputedScore = null,
    recipientName = null
  ) {
    try {
      // Load the HTML template for the certificate
      const templateNewCertificate = fs.readFileSync(
        "./public/templates/certificat2.html",
        "utf8"
      );

      // Retrieve necessary data
      const imprint = await Imprint.findById(imprintId);
      if (!imprint) {
        throw new Error(`Imprint not found with ID: ${imprintId}`);
      }

      const exam = await Exam.findById(examId);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${examId}`);
      }

      // Retrieve the CorporateProject associated with the exam
      const corporateProject = await CorporateProject.findById(
        exam.corporateProjectId
      );
      if (!corporateProject) {
        throw new Error(`CorporateProject not found for exam: ${examId}`);
      }

      // Retrieve the project from the CorporateProject
      if (
        !corporateProject.projectId ||
        corporateProject.projectId.length === 0
      ) {
        throw new Error(
          `No project found in CorporateProject: ${exam.corporateProjectId}`
        );
      }

      const project = await Project.findById(corporateProject.projectId[0]);
      if (!project) {
        throw new Error(
          `Project not found with ID: ${corporateProject.projectId[0]}`
        );
      }

      // Retrieve the program associated with the project
      const programProject = await ProgramProject.findOne({
        projectId: project._id,
      });
      if (!programProject) {
        throw new Error(
          `Program-project relation not found for project: ${project._id}`
        );
      }

      const program = await Program.findById(programProject.programId);
      if (!program) {
        throw new Error(`Program not found for project: ${project._id}`);
      }

      // Retrieve the user
      const { userOrganisation, user } = await this.getUserFromExam(examId);
      if (!user) {
        throw new Error(`User not found for exam: ${examId}`);
      }

      // Use precomputed score from ImprintExam if provided, otherwise calculate
      let score;
      if (precomputedScore !== null && precomputedScore !== undefined) {
        score = precomputedScore;
        logger.info(`Using precomputed score from ImprintExam: ${score}`);
      } else {
        score = await this.calculateImprintValue(imprintId, examId);
        logger.info(`Calculated score: ${score}`);
      }

      // Determine the category based on the score
      const category = this.determineCategory(score);

      // Utility to load an image from a file
      const loadImageFromFile = (path) => {
        try {
          if (fs.existsSync(path)) {
            return fs.readFileSync(path, "base64");
          }
        } catch (error) {
          logger.error(`Error loading image ${path}: ${error.message}`);
        }
        return null;
      };

      // Load default images
      let xkorinLogo = loadImageFromFile("./public/logos/xkorin.png") || "";

      // Ultimate fallback for xkorinLogo
      if (!xkorinLogo) {
        logger.warn("xkorinLogo not found, attempting final fallback");
        const fallbackPath = `${process.cwd()}/public/logos/xkorin.png`;
        try {
          if (fs.existsSync(fallbackPath)) {
            xkorinLogo = fs.readFileSync(fallbackPath, "base64");
            logger.info("xkorinLogo loaded successfully from fallback path");
          } else {
            logger.error(`Fallback xkorin logo not found at: ${fallbackPath}`);
          }
        } catch (error) {
          logger.error(`Failed to load fallback xkorin logo: ${error.message}`);
        }
      }

      let partnerLogo =
        loadImageFromFile("./public/logos/main_humanbet.png") || "";
      let bandImage = loadImageFromFile("./public/templates/bande.png") || "";

      // Technical referent logo (main_humanbet.png)
      let mainLogo =
        loadImageFromFile("./public/logos/main_humanbet.png") || "";
      // Technical referent signature (signaturemondo.PNG)
      let technicalReferentSignature =
        loadImageFromFile("./public/logos/signaturemondo.PNG") || "";
      let coordinatorSignature = "";

      // If the program has a logo, use it
      if (program.logoProgram && fs.existsSync(program.logoProgram)) {
        partnerLogo = loadImageFromFile(program.logoProgram) || partnerLogo;
      }

      // Get coordinator from ProgIntActors
      let coordinatorName = "";
      const coordinator = await ProgIntActors.findOne({
        ProgramId: program._id,
        role: "COORDINATOR",
        status: "active",
      }).populate("UserOrganisationId");

      if (coordinator && coordinator.UserOrganisationId) {
        const coordinatorUser = await User.findById(
          coordinator.UserOrganisationId.user_id
        );
        if (coordinatorUser) {
          coordinatorName = coordinatorUser.name;
        }
      }

      // Use the coordinator's signature if available
      if (
        coordinator &&
        coordinator.coordinatorSignature &&
        fs.existsSync(coordinator.coordinatorSignature)
      ) {
        coordinatorSignature =
          loadImageFromFile(coordinator.coordinatorSignature) ||
          coordinatorSignature;
      } else {
        coordinatorSignature =
          loadImageFromFile("./public/logos/signatureCoordonateur.png") || "";
      }

      // Load background pattern
      let patternHumanBetBase64 = "";
      try {
        patternHumanBetBase64 = fs.readFileSync(
          "./public/templates/pattern_humanbetv2.png",
          "base64"
        );
      } catch (error) {
        logger.error("Error loading pattern_humanbetv2.png", error);
      }

      // Generate a verification code (alphanumeric)
      const verificationCode =
        "TIS" +
        Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0") +
        "V";

      // Generate QR data for certificate verification
      const qrCodeData = {
        examId,
        imprintId,
        userId: user._id,
        verified: true,
        date: new Date().toISOString(),
        verificationCode,
      };

      // Convert Date objects to formatted strings
      const currentDate = new Date();
      // Use the program's certification period or a default value
      const certificationPeriod = 12; // 12 months by default
      const expirationDate = Helper.addYearsToDate(
        currentDate,
        certificationPeriod / 12
      );

      // Check if audits exist for this programProject
      const hasAudits =
        programProject.audits && programProject.audits.length > 0;

      // Prepare translations
      const translations = {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de cette notation",
          technical_referent_title: "Référent technique",
          coordinator_title: "Coordinateur Général",
          auditor_title: "AUDITEUR CERTIFIÉ",
          evaluation_text: "Compte tenu de l'évaluation du",
          decision_text: "Compte tenu de la décision du",
          additional_info: "Des informations complémentaires concernant son champ d'application sont disponibles sur demande, conformément aux réglementations en vigueur sur la plateforme Xkorin.",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this certificate",
          technical_referent_title: "Technical referent",
          coordinator_title: "General Coordinator",
          auditor_title: "CERTIFIED AUDITOR",
          evaluation_text: "Given the assessment of",
          decision_text: "Given the decision of",
          additional_info: "Additional information regarding its scope of application is available on request, in accordance with the regulations in force on the Xkorin platform.",
        },
      };

      const lang = translations[isoCode] || translations["en"];

      // Extract the imprint name based on the language (isoCode)
      let imprintName = imprint.name;
      if (typeof imprintName === "object" && imprintName !== null) {
        imprintName =
          imprintName[isoCode] ||
          imprintName.en ||
          imprintName.fr ||
          "Imprint Not Available";
      }

      // Extract the imprint description based on the language (isoCode)
      let imprintDescription = imprint.description;
      if (typeof imprintDescription === "object" && imprintDescription !== null) {
        imprintDescription =
          imprintDescription[isoCode] ||
          imprintDescription.en ||
          imprintDescription.fr ||
          "";
      }

      // Prepare data for the template
      const certificateData = {
        xkorinLogo,
        mainLogo, // Use main_humanbet.png as technical-reference logo
        partnerLogo,
        bandImage,
        bandeImage: bandImage,
        technicalReferentSignature, // Use signaturemondo.PNG as technical-reference signature
        coordinatorSignature,
        patternHumanBet: patternHumanBetBase64,
        recipientName: recipientName || user?.name || "Name not available",
        imprintName: imprintName,
        description: imprintDescription,
        imprintType: imprint.type || "",
        category: category.toUpperCase(), // EXPLORER, BRONZE, SILVER, etc.
        score: score.toFixed(0),
        evaluationDate: Helper.formatDate(currentDate),
        decisionDate: Helper.formatDate(
          new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        ), // 2 days after evaluation
        expirationDate: Helper.formatDate(expirationDate),
        verificationCode: verificationCode,
        // program-specific information (multilingual)
        programName: program.name,
        coordinatorName: coordinatorName,
        coordinatorTitle: lang.coordinator_title,
        technicalReferentName: process.env.TECHNICAL_REFERENT_NAME || "",
        technicalReferentTitle: lang.technical_referent_title,
        // translations
        awardedTo: lang.awarded_to,
        validity: lang.validity,
        verificationTitle: lang.verification_title,
        auditorTitle: lang.auditor_title,
        // show or hide the auditor section
        showAuditor: hasAudits,
        // additional program information (multilingual)
        additionalInfo: lang.additional_info,
        objectives: program.generalObjective || "",
        // translation for evaluation and decision section
        evaluationText: lang.evaluation_text,
        decisionText: lang.decision_text,
      };

      // create directory for certificates if it doesn't exist
      const outputDir = `./public/certificats/imprints-nouveau/${examId}`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // output file path
      const outputPath = `${outputDir}/${imprintId}_program.pdf`;

      // replace image references in the HTML
      let modifiedTemplate = templateNewCertificate;

      // function to insert base64 images into the HTML
      const replaceImageInTemplate = (
        html,
        searchString,
        base64Data,
        imgType = "png"
      ) => {
        if (!base64Data) return html;
        return html.replace(
          new RegExp(searchString, "g"),
          `src="data:image/${imgType};base64,${base64Data}"`
        );
      };

      // replace all images dynamically
      if (certificateData.bandeImage) {
        modifiedTemplate = modifiedTemplate.replace(
          /src="bande.png"/g,
          `src="data:image/png;base64,${certificateData.bandeImage}"`
        );
      }

      if (certificateData.patternHumanBet) {
        modifiedTemplate = modifiedTemplate.replace(
          /url\("pattern_humanbetv2.png"\)/g,
          `url("data:image/png;base64,${certificateData.patternHumanBet}")`
        );
      }

      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/xkorin.png"',
          certificateData.xkorinLogo
        );
      }

      if (certificateData.partnerLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/main_humanbet.png"',
          certificateData.partnerLogo
        );
      }

      if (certificateData.technicalReferentSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/signaturemondo.PNG"',
          certificateData.technicalReferentSignature
        );
      }

      if (certificateData.coordinatorSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="logos/signatureCoordonateur.png"',
          certificateData.coordinatorSignature
        );
      }

      // render the template with the data
      const html = mustache.render(modifiedTemplate, certificateData);

      // save the HTML for inspection
      fs.writeFileSync(`${outputDir}/${imprintId}_program_debug.html`, html);

      // launch puppeteer to generate the PDF
      const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // create a new page
      const page = await browser.newPage();

      await page.setContent(html, { waitUntil: "networkidle0" });

      // wait for all images to be loaded
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener("load", resolve);
              img.addEventListener("error", () => {
                logger.error(`Error in : ${img.src.substring(0, 30)}...`);
                resolve();
              });
            });
          })
        );
      });

      await page.emulateMediaType("screen");

      await page.pdf({
        path: outputPath,
        margin: { top: "5px", right: "10px", bottom: "5px", left: "10px" },
        printBackground: true,
        format: "A4",
      });

      await browser.close();

      return outputPath;
    } catch (error) {
      logger.error(`Error in generate certificate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate a confidence inclusive index certificate for an exam
   * @param {String} examId - ID of the exam
   * @param {String} programId - ID of the program (optional)
   * @param {String} isoCode - Language code (fr, en, etc.)
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateIndexCertificateFromProgram(
    examId,
    programId = null,
    isoCode = "en"
  ) {
    try {
      // Load the QR code library
      const QRCode = require("qrcode");

      // Load the HTML template for the index certificate
      const templateIndexCertificate = fs.readFileSync(
        "./public/certificats/modele/indice_certificate_html.html",
        "utf8"
      );

      // Get the necessary data
      const exam = await Exam.findById(examId);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${examId}`);
      }

      logger.info(
        `Exam found: ${exam._id}, corporateProjectId: ${exam.corporateProjectId}`
      );

      // Get the project associated with the exam via CorporateProject
      let project = null;
      let programProject = null;
      let program = null;
      let corporateProject = null;
      let userOrganisation = null;

      if (exam.corporateProjectId) {
        corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        );
        logger.info(
          `CorporateProject lookup result: ${corporateProject ? corporateProject._id : "not found"
          }`
        );

        if (corporateProject) {
          // Get userOrganisation from corporateProject
          if (
            corporateProject.userOrganisationId &&
            corporateProject.userOrganisationId.length > 0
          ) {
            userOrganisation = await UserOrganisation.findById(
              corporateProject.userOrganisationId[0]
            );
            logger.info(
              `UserOrganisation lookup result: ${userOrganisation ? userOrganisation._id : "not found"
              }`
            );
          }

          // Get the project from corporateProject
          if (
            corporateProject.projectId &&
            corporateProject.projectId.length > 0
          ) {
            project = await Project.findById(corporateProject.projectId[0]);
            logger.info(
              `Project lookup result: ${project ? project._id : "not found"}`
            );

            if (project) {
              // Get the program associated with the project
              programProject = await ProgramProject.findOne({
                projectId: project._id,
              });
              logger.info(
                `ProgramProject lookup result: ${programProject ? programProject._id : "not found"
                }`
              );

              if (programProject) {
                program = await Program.findById(programProject.programId);
                logger.info(
                  `Program lookup result: ${program ? program._id : "not found"
                  }`
                );
              }
            }
          }
        }
      }

      // If we haven't found the project via the exam, try with the provided programId
      if (!project && programId) {
        logger.info(`Attempting to find project via programId: ${programId}`);
        programProject = await ProgramProject.findOne({
          programId: programId,
        });

        if (programProject) {
          project = await Project.findById(programProject.projectId);
          program = await Program.findById(programProject.programId);
          logger.info(
            `Found via programId - Project: ${project?._id}, Program: ${program?._id}`
          );
        }
      }

      // Default values if we don't find the data
      const projectName = project ? project.title : `Project ${examId}`;
      const programName = program
        ? program.name
        : isoCode === "en"
          ? "Default Program"
          : "Programme par défaut";

      logger.info(
        `Final values - Project: ${projectName}, Program: ${programName}`
      );

      // Get the user from UserOrganisation
      if (!userOrganisation) {
        throw new Error(`UserOrganisation not found for exam: ${examId}`);
      }

      const user = await User.findById(userOrganisation.user_id);
      if (!user) {
        throw new Error(`User not found for exam: ${examId}`);
      }

      // Calculate the population index of the program
      const indexData = await this.calculateProgramPopulationIndex(
        examId,
        programId || (programProject ? programProject.programId : null),
        false
      );

      // Determine the category based on the global score
      const category = this.determineGlobalIndexCategory(
        indexData.globalIndex,
        isoCode
      );

      // Function to convert the new O-rating category to a CSS class
      const getCategoryClass = (category) => {
        const key = (category || "").toUpperCase();
        const map = {
          "O-∞": "o-infinity",
          "O-E": "o-e",
          "O-S": "o-s",
          "O-AAA+": "o-aaa-plus",
          "O-AAA": "o-aaa",
          "O-AAA-": "o-aaa-minus",
          "O-AA+": "o-aa-plus",
          "O-AA": "o-aa",
          "O-AA-": "o-aa-minus",
          "O-A+": "o-a-plus",
          "O-A": "o-a",
          "O-A-": "o-a-minus",
          "O-BBB+": "o-bbb-plus",
          "O-BBB": "o-bbb",
          "O-BBB-": "o-bbb-minus",
          "O-BB+": "o-bb-plus",
          "O-BB": "o-bb",
          "O-BB-": "o-bb-minus",
          "O-B+": "o-b-plus",
          "O-B": "o-b",
          "O-B-": "o-b-minus",
          "O-C": "o-c",
          "O-CC": "o-cc",
          "O-CD": "o-cd",
          "O-D": "o-d",
        };
        return map[key] || "o-unknown";
      };

      // Utility function to load an image from a file
      const loadImageFromFile = (path) => {
        try {
          // Normalize path to absolute if it's relative
          let absolutePath = path;
          if (!path.startsWith("/") && !path.includes(":\\")) {
            // Remove leading ./ if present
            const cleanPath = path.replace(/^\.\//, "");
            absolutePath = `${process.cwd()}/${cleanPath}`;
          }

          logger.info(`Attempting to load image from: ${absolutePath}`);

          if (fs.existsSync(absolutePath)) {
            const imageData = fs.readFileSync(absolutePath, "base64");
            logger.info(`Successfully loaded image from: ${absolutePath}`);
            return imageData;
          } else {
            logger.warn(`Image file not found: ${absolutePath}`);
          }
        } catch (error) {
          logger.error(`Error loading image ${path}: ${error.message}`);
        }
        return null;
      };

      // Load default images
      let xkorinLogo = loadImageFromFile("./public/logos/xkorin.png") || "";

      // Ultimate fallback for xkorinLogo
      if (!xkorinLogo) {
        logger.warn("xkorinLogo not found, attempting final fallback");
        const fallbackPath = `${process.cwd()}/public/logos/xkorin.png`;
        try {
          if (fs.existsSync(fallbackPath)) {
            xkorinLogo = fs.readFileSync(fallbackPath, "base64");
            logger.info("xkorinLogo loaded successfully from fallback path");
          } else {
            logger.error(`Fallback xkorin logo not found at: ${fallbackPath}`);
          }
        } catch (error) {
          logger.error(`Failed to load fallback xkorin logo: ${error.message}`);
        }
      }

      let partnerLogo = "";
      let bandImage = loadImageFromFile("./public/templates/bande.png") || "";
      let patternHumanBet = loadImageFromFile(
        "./public/templates/pattern_humanbetv2.png"
      );
      if (!patternHumanBet) {
        logger.warn(
          "Pattern humanbet not found, the border will not be displayed"
        );
        patternHumanBet = "";
      }

      // Technical referent logo (main_humanbet.png)
      let mainLogo =
        loadImageFromFile("./public/logos/main_humanbet.png") || "";

      // Technical referent signature (signaturemondo.PNG)
      let technicalReferentSignature =
        loadImageFromFile("./public/logos/signaturemondo.PNG") || "";
      let coordinatorSignature = "";

      // If the program has a logo, use it as the main logo
      if (
        program &&
        program.logoProgram &&
        fs.existsSync(program.logoProgram)
      ) {
        partnerLogo = loadImageFromFile(program.logoProgram);
        logger.info(`Program logo loaded: ${program.logoProgram}`);
      } else {
        logger.warn(
          `Program logo not found or not defined, using default logo`
        );
        partnerLogo =
          loadImageFromFile("./public/logos/main_humanbet.png") || "";
      }

      // Get coordinator from ProgIntActors for generateIndexCertificateFromProgram
      let coordinatorName = "";
      if (program) {
        const coordinator = await ProgIntActors.findOne({
          ProgramId: program._id,
          role: "COORDINATOR",
          status: "active",
        }).populate("UserOrganisationId");

        if (coordinator && coordinator.UserOrganisationId) {
          const coordinatorUser = await User.findById(
            coordinator.UserOrganisationId.user_id
          );
          if (coordinatorUser) {
            coordinatorName = coordinatorUser.name;
          }
        }

        // Use the coordinator's signature if available
        if (
          coordinator &&
          coordinator.coordinatorSignature &&
          fs.existsSync(coordinator.coordinatorSignature)
        ) {
          coordinatorSignature =
            loadImageFromFile(coordinator.coordinatorSignature) || "";
        } else {
          coordinatorSignature =
            loadImageFromFile("./public/logos/signatureCoordonateur.png") || "";
        }
      } else {
        coordinatorSignature =
          loadImageFromFile("./public/logos/signatureCoordonateur.png") || "";
      }

      // Load the background pattern
      let patternHumanBetBase64 = "";
      try {
        patternHumanBetBase64 = fs.readFileSync(
          "./public/templates/pattern_humanbetv2.png",
          "base64"
        );
      } catch (error) {
        logger.error("Error loading pattern_humanbetv2.png", error);
      }

      // Generate a verification code (alphanumeric)
      const verificationCode =
        "IIC" +
        Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0") +
        "V";

      const currentDate = new Date();
      // Use the program certification period or a default value
      const certificationPeriod = 12; // 12 months by default
      const expirationDate = Helper.addYearsToDate(
        currentDate,
        certificationPeriod / 12
      );

      // Check if audits exist for this programProject
      const hasAudits =
        programProject &&
        programProject.audits &&
        programProject.audits.length > 0;

      // Check if the program has an auditedIndex
      const isAudited =
        programProject &&
        programProject.auditedIndex &&
        programProject.auditedIndex.score !== undefined;
      let auditedDate = null;
      if (isAudited) {
        const auditExam = await Exam.findById(
          programProject.auditedIndex.examId
        );
        if (auditExam) {
          auditedDate = Helper.formatDate(auditExam.createdAt || new Date());
        }
      }

      const MAX_SCORE = 1216;

      // Convert only the imprint scores to percentages
      const imprintScoresWithPercentages = (indexData.imprintIndexes || []).map(
        (imprint) => {
          // Extract the name based on the language (isoCode)
          let imprintName = imprint.imprintName || imprint.name;
          if (typeof imprintName === "object" && imprintName !== null) {
            imprintName =
              imprintName[isoCode] ||
              imprintName.en ||
              imprintName.fr ||
              "Unknown";
          }

          return {
            name: imprintName,
            score: imprint.indexValue || imprint.score || 0,
            percentage: Math.round(
              ((imprint.indexValue || imprint.score || 0) / MAX_SCORE) * 100
            ),
          };
        }
      );

      // Create the data for the QR code
      const qrData = {
        type: "index_certificate",
        examId: examId,
        score: indexData.globalIndex.toFixed(0), // Absolute score, not in percentage
        category: category,
        verificationCode: verificationCode,
        issuedDate: currentDate.toISOString(),
        recipient: user?.name || "Name not available",
        program: programName,
        project: projectName,
        isAudited: isAudited,
        auditedDate: auditedDate,
        verifyUrl: `${process.env.FRONTEND_URL || "https://xkorin.com"
          }/verify/${verificationCode}`,
      };

      // Generate the QR code in base64
      let qrCodeDataUrl = "";
      try {
        qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
          errorCorrectionLevel: "M",
          type: "image/png",
          quality: 0.92,
          margin: 1,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
      } catch (error) {
        logger.error("Error generating QR code:", error);
        // Use the logo as fallback
        qrCodeDataUrl = `data:image/png;base64,${xkorinLogo}`;
      }

      // Prepare the translations
      const translations = {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de ce score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Directeur des Opérations",
          confidence_title: "VOTRE INDICE INCLUSIF DE CONFIANCE",
          imprints_summary: "RÉCAPITULATIFS DE VOS EMPREINTES",
          confidence_level: "Niveau",
          given_evaluation: "Vu l'évaluation du",
          given_decision: "Vu la décision du",
          program_project: "Programme / Projet",
          confidence_optimal: "Confiance optimale",
          confidence_high: "Confiance élevée",
          confidence_medium: "Confiance modérée",
          confidence_low: "Confiance faible",
          confidence_explorer: "Explorateur",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Operations Director",
          confidence_title: "YOUR INCLUSIVE CONFIDENCE INDEX",
          imprints_summary: "SUMMARY OF YOUR IMPRINTS",
          confidence_level: "Level",
          given_evaluation: "Given the assessment of",
          given_decision: "Given the decision of",
          program_project: "Program / Project",
          confidence_optimal: "Optimal confidence",
          confidence_high: "High confidence",
          confidence_medium: "Moderate confidence",
          confidence_low: "Low confidence",
          confidence_explorer: "Explorer",
        },
      };

      const lang = translations[isoCode] || translations["fr"];

      // Prepare the data for the template
      const certificateData = {
        xkorinLogo,
        mainLogo,
        partnerLogo,
        programLogo: partnerLogo, // Program logo for the header
        bandImage,
        patternHumanBet,
        bandeImage: bandImage,
        technicalReferentSignature,
        coordinatorSignature,
        patternHumanBet: patternHumanBetBase64,
        recipientName: user?.name || "Name not available",
        category: category.name.toUpperCase(),
        categoryDescription: category.description,
        categoryClass: getCategoryClass(category.name), // CSS class for the color
        globalIndex: `${indexData.globalIndex.toFixed(0)} /6080`,
        confidenceScore: `${indexData.globalIndex.toFixed(0)} /6080`, // Absolute score, not in percentage
        evaluationDate: Helper.formatDate(currentDate),
        decisionDate: Helper.formatDate(
          new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        ),
        expirationDate: Helper.formatDate(expirationDate),
        verificationCode: verificationCode,
        qrCodeDataUrl: qrCodeDataUrl, // Generated QR code
        // Program specific information
        programName: programName,
        coordinatorName: coordinatorName,
        coordinatorTitle: lang.coordinator_title,
        technicalReferentName: process.env.TECHNICAL_REFERENT_NAME || "",
        technicalReferentTitle: lang.technical_referent_title,
        // Program/project information instead of company/project
        companyProject: `${programName} / ${projectName}`,
        // Translations
        awardedTo: lang.awarded_to,
        validity: lang.validity,
        verificationTitle: lang.verification_title,
        confidenceTitle: lang.confidence_title,
        imprintsSummary: lang.imprints_summary,
        confidenceLevelLabel: lang.confidence_level,
        givenEvaluation: lang.given_evaluation,
        givenDecision: lang.given_decision,
        companyProjectLabel: lang.program_project, // Changed to "Program / Project"
        // Imprint scores (formatted in percentage)
        imprintScores: imprintScoresWithPercentages,
        // Show or hide the auditor section
        showAuditor: hasAudits,
        // Audit information
        isAudited: isAudited,
        auditedDate: auditedDate,
      };

      // Create the directory for the certificates if it doesn't exist
      const outputDir = `./public/certificats/indice/${examId}`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Output file path
      const outputPath = `${outputDir}/index_certificate.pdf`;

      // Replace image references in the HTML
      let modifiedTemplate = templateIndexCertificate;

      // Function to insert base64 images in the HTML
      const replaceImageInTemplate = (
        html,
        searchString,
        base64Data,
        imgType = "png"
      ) => {
        if (!base64Data) return html;
        return html.replace(
          new RegExp(searchString, "g"),
          `src="data:image/${imgType};base64,${base64Data}"`
        );
      };

      // Replace all images dynamically
      if (certificateData.bandeImage) {
        modifiedTemplate = modifiedTemplate.replace(
          /src="\/bande\.png"/g,
          `src="data:image/png;base64,${certificateData.bandeImage}"`
        );
      }

      if (certificateData.patternHumanBet) {
        modifiedTemplate = modifiedTemplate.replace(
          /url\("\/pattern_humanbetv2\.png"\)/g,
          `url("data:image/png;base64,${certificateData.patternHumanBet}")`
        );
      }

      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/xkorin.PNG"',
          certificateData.xkorinLogo
        );
      }

      if (certificateData.programLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{programLogo}}"',
          certificateData.programLogo,
          "jpg"
        );
      }

      if (certificateData.mainLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{mainLogo}}"',
          certificateData.mainLogo
        );
      }

      if (certificateData.technicalReferentSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureMondo.png"',
          certificateData.technicalReferentSignature
        );
      }

      if (certificateData.coordinatorSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureCoordonateur.png"',
          certificateData.coordinatorSignature
        );
      }

      // QR Code placeholder - for now we use the logo
      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/logo192.png"',
          certificateData.xkorinLogo
        );
      }

      // Render the template with the data
      const html = mustache.render(modifiedTemplate, certificateData);

      // Save the HTML for inspection
      fs.writeFileSync(`${outputDir}/index_certificate_debug.html`, html);

      // Launch puppeteer to generate the PDF
      const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // Create a new page
      const page = await browser.newPage();

      await page.setContent(html, { waitUntil: "networkidle0" });

      // Wait for all images to load
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener("load", resolve);
              img.addEventListener("error", () => {
                console.error(`Error in : ${img.src.substring(0, 30)}...`);
                resolve();
              });
            });
          })
        );
      });

      await page.emulateMediaType("screen");

      // Generate the PDF in A4 format with smaller margins
      await page.pdf({
        path: outputPath,
        margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
        printBackground: true,
        format: "A4",
        preferCSSPageSize: true,
      });

      await browser.close();

      logger.info(`Certificate generated successfully at: ${outputPath}`);
      return outputPath;
    } catch (error) {
      logger.error(`Error in generate index certificate: ${error.message}`);
      throw error;
    }
  }

  /**
   * Generate an index certificate for a specific imprint (without program context)
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language ISO code
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintIndexCertificate(examId, imprintId, isoCode = "en") {
    try {
      // Load the QR code library
      const QRCode = require("qrcode");

      // Load the HTML template for the index certificate
      const templateIndexCertificate = fs.readFileSync(
        "./public/certificats/modele/indice_certificate_html.html",
        "utf8"
      );

      // Get the necessary data
      const exam = await Exam.findById(examId);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${examId}`);
      }

      // Get the imprint
      const imprint = await Imprint.findById(imprintId);
      if (!imprint) {
        throw new Error(`Imprint not found with ID: ${imprintId}`);
      }

      logger.info(
        `Generating index certificate for imprint: ${imprint.name}, exam: ${exam._id}`
      );

      // Get the project associated with the exam via CorporateProject
      let project = null;
      let programProject = null;
      let program = null;
      let corporateProject = null;
      let userOrganisation = null;

      if (exam.corporateProjectId) {
        corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        );
        logger.info(
          `CorporateProject lookup result: ${corporateProject ? corporateProject._id : "not found"
          }`
        );

        if (corporateProject) {
          // Get userOrganisation from corporateProject
          if (
            corporateProject.userOrganisationId &&
            corporateProject.userOrganisationId.length > 0
          ) {
            userOrganisation = await UserOrganisation.findById(
              corporateProject.userOrganisationId[0]
            );
            logger.info(
              `UserOrganisation lookup result: ${userOrganisation ? userOrganisation._id : "not found"
              }`
            );
          }

          // Get the project from corporateProject
          if (
            corporateProject.projectId &&
            corporateProject.projectId.length > 0
          ) {
            project = await Project.findById(corporateProject.projectId[0]);
            logger.info(
              `Project lookup result: ${project ? project._id : "not found"}`
            );

            if (project) {
              // Get the program associated with the project
              programProject = await ProgramProject.findOne({
                projectId: project._id,
              });

              if (programProject) {
                program = await Program.findById(programProject.programId);
                logger.info(
                  `Program lookup result: ${program ? program._id : "not found"
                  }`
                );
              }
            }
          }
        }
      }

      // Default values if we don't find the data
      const projectName = project
        ? project.title
        : isoCode === "en"
          ? `Project ${examId}`
          : `Projet ${examId}`;
      const programName = program
        ? program.name
        : isoCode === "en"
          ? "Individual Assessment"
          : "Évaluation individuelle";

      logger.info(
        `Final values - Project: ${projectName}, Program: ${programName}, Imprint: ${imprint.name}`
      );

      // Get the user from UserOrganisation
      if (!userOrganisation) {
        throw new Error(`UserOrganisation not found for exam: ${examId}`);
      }

      const user = await User.findById(userOrganisation.user_id);
      if (!user) {
        throw new Error(`User not found for exam: ${examId}`);
      }

      // Calculate the imprint score specifically
      const imprintScore = await this.calculateImprintValue(imprintId, examId);

      // Determine the category based on the imprint score
      // Use determineGlobalIndexCategory which returns an object with name and description
      const category = this.determineGlobalIndexCategory(imprintScore, isoCode);

      // Create a mock index data structure for this specific imprint
      const indexData = {
        globalIndex: imprintScore,
        imprintIndexes: [
          {
            imprintName: imprint.name,
            indexValue: imprintScore,
            score: imprintScore,
          },
        ],
        category: category,
      };

      // Function to convert the category to a CSS class
      const getCategoryClass = (category) => {
        const key = (category || "").toUpperCase();
        const map = {
          EXPLORER: "explorer",
          BRONZE: "bronze",
          SILVER: "silver",
          GOLD: "gold",
          PLATINUM: "platinum",
          DIAMOND: "diamond",
          // Add O-rating categories if needed
          "O-AAA": "o-aaa",
          "O-AA+": "o-aa-plus",
          "O-AA": "o-aa",
          "O-AA-": "o-aa-minus",
          "O-A+": "o-a-plus",
          "O-A": "o-a",
          "O-A-": "o-a-minus",
          "O-BBB+": "o-bbb-plus",
          "O-BBB": "o-bbb",
          "O-BBB-": "o-bbb-minus",
          "O-BB+": "o-bb-plus",
          "O-BB": "o-bb",
          "O-BB-": "o-bb-minus",
          "O-B+": "o-b-plus",
          "O-B": "o-b",
          "O-B-": "o-b-minus",
          "O-CCC+": "o-ccc-plus",
          "O-CCC": "o-ccc",
          "O-CC": "o-cc",
          "O-C": "o-c",
          "O-DDD": "o-ddd",
          "O-DD": "o-dd",
          "O-D": "o-d",
        };
        return map[key] || "unknown";
      };

      // Utility function to load an image from a file
      const loadImageFromFile = (path) => {
        try {
          // Normalize path to absolute if it's relative
          let absolutePath = path;
          if (!path.startsWith("/") && !path.includes(":\\")) {
            // Remove leading ./ if present
            const cleanPath = path.replace(/^\.\//, "");
            absolutePath = `${process.cwd()}/${cleanPath}`;
          }

          logger.info(`Attempting to load image from: ${absolutePath}`);

          if (fs.existsSync(absolutePath)) {
            const imageData = fs.readFileSync(absolutePath, "base64");
            logger.info(`Successfully loaded image from: ${absolutePath}`);
            return imageData;
          } else {
            logger.warn(`Image file not found: ${absolutePath}`);
          }
        } catch (error) {
          logger.error(`Error loading image ${path}: ${error.message}`);
        }
        return null;
      };

      // Load default images
      let xkorinLogo = loadImageFromFile("./public/logos/xkorin.png") || "";

      // Ultimate fallback for xkorinLogo
      if (!xkorinLogo) {
        logger.warn("xkorinLogo not found, attempting final fallback");
        const fallbackPath = `${process.cwd()}/public/logos/xkorin.png`;
        try {
          if (fs.existsSync(fallbackPath)) {
            xkorinLogo = fs.readFileSync(fallbackPath, "base64");
            logger.info("xkorinLogo loaded successfully from fallback path");
          } else {
            logger.error(`Fallback xkorin logo not found at: ${fallbackPath}`);
          }
        } catch (error) {
          logger.error(`Failed to load fallback xkorin logo: ${error.message}`);
        }
      }

      let partnerLogo = "";
      let bandImage = loadImageFromFile("./public/templates/bande.png") || "";
      let patternHumanBet = loadImageFromFile(
        "./public/templates/pattern_humanbetv2.png"
      );
      if (!patternHumanBet) {
        logger.warn(
          "Pattern humanbet not found, the border will not be displayed"
        );
        patternHumanBet = "";
      }

      // Technical referent logo (main_humanbet.png)
      let mainLogo =
        loadImageFromFile("./public/logos/main_humanbet.png") || "";

      // Technical referent signature (signaturemondo.PNG)
      let technicalReferentSignature =
        loadImageFromFile("./public/logos/signaturemondo.PNG") || "";
      let coordinatorSignature = "";

      // If the program has a logo, use it as the partner logo
      if (
        program &&
        program.logoProgram &&
        fs.existsSync(program.logoProgram)
      ) {
        partnerLogo = loadImageFromFile(program.logoProgram);
        logger.info(`Program logo loaded: ${program.logoProgram}`);
      } else {
        logger.warn(
          `Program logo not found or not defined, using default logo`
        );
        partnerLogo =
          loadImageFromFile("./public/logos/main_humanbet.png") || "";
      }

      // Get coordinator from ProgIntActors for generateImprintIndexCertificate
      let coordinatorName = "";
      if (program) {
        const coordinator = await ProgIntActors.findOne({
          ProgramId: program._id,
          role: "COORDINATOR",
          status: "active",
        }).populate("UserOrganisationId");

        // Get coordinator name from UserOrganisation
        if (coordinator && coordinator.UserOrganisationId) {
          const userOrg = coordinator.UserOrganisationId;
          const coordinatorUser = await User.findById(userOrg.user_id);
          if (coordinatorUser) {
            coordinatorName = coordinatorUser.name || "";
          }
        }

        // Use the coordinator's signature if available
        if (
          coordinator &&
          coordinator.coordinatorSignature &&
          fs.existsSync(coordinator.coordinatorSignature)
        ) {
          coordinatorSignature =
            loadImageFromFile(coordinator.coordinatorSignature) || "";
        } else {
          coordinatorSignature =
            loadImageFromFile("./public/logos/signatureCoordonateur.png") || "";
        }
      } else {
        coordinatorSignature =
          loadImageFromFile("./public/logos/signatureCoordonateur.png") || "";
      }

      // Load the background pattern
      let patternHumanBetBase64 = "";
      try {
        patternHumanBetBase64 = fs.readFileSync(
          "./public/templates/pattern_humanbetv2.png",
          "base64"
        );
      } catch (error) {
        logger.error("Error loading pattern_humanbetv2.png", error);
      }

      // Generate a verification code (alphanumeric)
      const verificationCode =
        "IIP" +
        Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0") +
        "V";

      const currentDate = new Date();
      // Use a default certification period
      const certificationPeriod = 12; // 12 months by default
      const expirationDate = Helper.addYearsToDate(
        currentDate,
        certificationPeriod / 12
      );

      const MAX_SCORE = 76; // Maximum score for a single imprint

      // Convert the imprint score to percentage
      // Extract the name based on the language (isoCode)
      let imprintName = imprint.name;
      if (typeof imprintName === "object" && imprintName !== null) {
        imprintName =
          imprintName[isoCode] || imprintName.en || imprintName.fr || "Unknown";
      }

      const imprintScoresWithPercentages = [
        {
          name: imprintName,
          score: imprintScore,
          percentage: Math.round((imprintScore / MAX_SCORE) * 100),
        },
      ];

      // Create the data for the QR code
      const qrData = {
        type: "imprint_index_certificate",
        examId: examId,
        imprintId: imprintId,
        score: imprintScore.toFixed(0),
        category: category,
        verificationCode: verificationCode,
        issuedDate: currentDate.toISOString(),
        recipient: user?.name || "Name not available",
        imprint: imprint.name,
        project: projectName,
        verifyUrl: `${process.env.FRONTEND_URL || "https://xkorin.com"
          }/verify/${verificationCode}`,
      };

      // Generate the QR code in base64
      let qrCodeDataUrl = "";
      try {
        qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
          errorCorrectionLevel: "M",
          type: "image/png",
          quality: 0.92,
          margin: 1,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
      } catch (error) {
        logger.error("Error generating QR code:", error);
        // Use the logo as fallback
        qrCodeDataUrl = `data:image/png;base64,${xkorinLogo}`;
      }

      // Prepare the translations
      const translations = {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de ce score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Directeur des Opérations",
          confidence_title: "VOTRE INDICE D'EMPREINTE",
          imprints_summary: "DÉTAIL DE VOTRE EMPREINTE",
          confidence_level: "Niveau",
          given_evaluation: "Vu l'évaluation du",
          given_decision: "Vu la décision du",
          program_project: "Évaluation / Projet",
          confidence_optimal: "Confiance optimale",
          confidence_high: "Confiance élevée",
          confidence_medium: "Confiance modérée",
          confidence_low: "Confiance faible",
          confidence_explorer: "Explorateur",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Operations Director",
          confidence_title: "YOUR IMPRINT INDEX",
          imprints_summary: "YOUR IMPRINT DETAILS",
          confidence_level: "Level",
          given_evaluation: "Given the assessment of",
          given_decision: "Given the decision of",
          program_project: "Assessment / Project",
          confidence_optimal: "Optimal confidence",
          confidence_high: "High confidence",
          confidence_medium: "Moderate confidence",
          confidence_low: "Low confidence",
          confidence_explorer: "Explorer",
        },
      };

      const lang = translations[isoCode] || translations["fr"];

      // Prepare the data for the template
      const certificateData = {
        xkorinLogo,
        mainLogo,
        partnerLogo,
        programLogo: partnerLogo, // Program logo for the header
        bandImage,
        patternHumanBet,
        bandeImage: bandImage,
        technicalReferentSignature,
        coordinatorSignature,
        patternHumanBet: patternHumanBetBase64,
        recipientName: user?.name || "Name not available",
        category: category.name.toUpperCase(),
        categoryDescription: category.description,
        categoryClass: getCategoryClass(category.name), // CSS class for the color
        globalIndex: imprintScore.toFixed(0),
        confidenceScore: imprintScore.toFixed(0),
        evaluationDate: Helper.formatDate(currentDate),
        decisionDate: Helper.formatDate(
          new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        ),
        expirationDate: Helper.formatDate(expirationDate),
        verificationCode: verificationCode,
        qrCodeDataUrl: qrCodeDataUrl, // Generated QR code
        // Program specific information
        programName: programName,
        coordinatorName: coordinatorName,
        coordinatorTitle: lang.coordinator_title,
        technicalReferentName: process.env.TECHNICAL_REFERENT_NAME || "",
        technicalReferentTitle: lang.technical_referent_title,
        // Program/project information
        companyProject: `${programName} / ${projectName}`,
        // Translations
        awardedTo: lang.awarded_to,
        validity: "VALID UNTIL",
        verificationTitle: lang.verification_title,
        confidenceTitle: lang.confidence_title,
        imprintsSummary: lang.imprints_summary,
        confidenceLevelLabel: lang.confidence_level,
        givenEvaluation: lang.given_evaluation,
        givenDecision: lang.given_decision,
        evaluationText: "Given the assessment of",
        companyProjectLabel: lang.program_project,
        // Imprint scores (formatted in percentage)
        imprintScores: imprintScoresWithPercentages,
        // Show or hide the auditor section (false for individual imprints)
        showAuditor: false,
        // Audit information (not applicable for individual imprints)
        isAudited: false,
        auditedDate: null,
      };

      // Create the directory for the certificates if it doesn't exist
      const outputDir = `./public/certificats/imprint-index/${examId}`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Output file path
      const outputPath = `${outputDir}/imprint_${imprintId}_index_certificate.pdf`;

      // Replace image references in the HTML
      let modifiedTemplate = templateIndexCertificate;

      // Function to insert base64 images in the HTML
      const replaceImageInTemplate = (
        html,
        searchString,
        base64Data,
        imgType = "png"
      ) => {
        if (!base64Data) return html;
        return html.replace(
          new RegExp(searchString, "g"),
          `src="data:image/${imgType};base64,${base64Data}"`
        );
      };

      // Replace all images dynamically
      if (certificateData.bandeImage) {
        modifiedTemplate = modifiedTemplate.replace(
          /src="\/bande\.png"/g,
          `src="data:image/png;base64,${certificateData.bandeImage}"`
        );
      }

      if (certificateData.patternHumanBet) {
        modifiedTemplate = modifiedTemplate.replace(
          /url\("\/pattern_humanbetv2\.png"\)/g,
          `url("data:image/png;base64,${certificateData.patternHumanBet}")`
        );
      }

      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/xkorin.PNG"',
          certificateData.xkorinLogo
        );
      }

      if (certificateData.programLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{programLogo}}"',
          certificateData.programLogo,
          "jpg"
        );
      }

      if (certificateData.mainLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{mainLogo}}"',
          certificateData.mainLogo
        );
      }

      if (certificateData.technicalReferentSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureMondo.png"',
          certificateData.technicalReferentSignature
        );
      }

      if (certificateData.coordinatorSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureCoordonateur.png"',
          certificateData.coordinatorSignature
        );
      }

      // QR Code placeholder
      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/logo192.png"',
          certificateData.xkorinLogo
        );
      }

      // Render the template with the data
      const html = mustache.render(modifiedTemplate, certificateData);

      // Save the HTML for inspection
      fs.writeFileSync(
        `${outputDir}/imprint_${imprintId}_index_certificate_debug.html`,
        html
      );

      // Launch puppeteer to generate the PDF
      const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // Create a new page
      const page = await browser.newPage();

      await page.setContent(html, { waitUntil: "networkidle0" });

      // Wait for all images to load
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener("load", resolve);
              img.addEventListener("error", () => {
                console.error(`Error in : ${img.src.substring(0, 30)}...`);
                resolve();
              });
            });
          })
        );
      });

      await page.emulateMediaType("screen");

      // Generate the PDF in A4 format with smaller margins
      await page.pdf({
        path: outputPath,
        margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
        printBackground: true,
        format: "A4",
        preferCSSPageSize: true,
      });

      await browser.close();

      logger.info(
        `Imprint index certificate generated successfully at: ${outputPath}`
      );
      return outputPath;
    } catch (error) {
      logger.error(
        `Error in generate imprint index certificate: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Generate an index certificate from exam data (without program context)
   * @param {String} examId - ID of the exam
   * @param {String} isoCode - Language ISO code
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateIndexCertificateFromExam(examId, isoCode = "en") {
    try {
      // Load the QR code library
      const QRCode = require("qrcode");

      // Load the HTML template for the index certificate
      const templateIndexCertificate = fs.readFileSync(
        "./public/certificats/modele/indice_certificate_html.html",
        "utf8"
      );

      // Get the necessary data
      const exam = await Exam.findById(examId);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${examId}`);
      }

      logger.info(
        `Exam found: ${exam._id}, corporateProjectId: ${exam.corporateProjectId}`
      );

      // Get the project associated with the exam via CorporateProject
      let project = null;
      let programProject = null;
      let program = null;
      let corporateProject = null;
      let userOrganisation = null;

      if (exam.corporateProjectId) {
        corporateProject = await CorporateProject.findById(
          exam.corporateProjectId
        );
        logger.info(
          `CorporateProject lookup result: ${corporateProject ? corporateProject._id : "not found"
          }`
        );

        if (corporateProject) {
          // Get userOrganisation from corporateProject
          if (
            corporateProject.userOrganisationId &&
            corporateProject.userOrganisationId.length > 0
          ) {
            userOrganisation = await UserOrganisation.findById(
              corporateProject.userOrganisationId[0]
            );
            logger.info(
              `UserOrganisation lookup result: ${userOrganisation ? userOrganisation._id : "not found"
              }`
            );
          }

          // Get the project from corporateProject
          if (
            corporateProject.projectId &&
            corporateProject.projectId.length > 0
          ) {
            project = await Project.findById(corporateProject.projectId[0]);
            logger.info(
              `Project lookup result: ${project ? project._id : "not found"}`
            );

            if (project) {
              // Get the program associated with the project
              programProject = await ProgramProject.findOne({
                projectId: project._id,
              });

              if (programProject) {
                program = await Program.findById(programProject.programId);
                logger.info(
                  `Program lookup result: ${program ? program._id : "not found"
                  }`
                );
              }
            }
          }
        }
      }

      // Default values if we don't find the data
      const projectName = project
        ? project.title
        : isoCode === "en"
          ? `Assessment ${examId}`
          : `Évaluation ${examId}`;
      const programName = program
        ? program.name
        : isoCode === "en"
          ? "Global Assessment"
          : "Évaluation globale";

      logger.info(
        `Final values - Project: ${projectName}, Program: ${programName}`
      );

      // Get the user from UserOrganisation
      if (!userOrganisation) {
        throw new Error(`UserOrganisation not found for exam: ${examId}`);
      }

      const user = await User.findById(userOrganisation.user_id);
      if (!user) {
        throw new Error(`User not found for exam: ${examId}`);
      }

      // Determine recipient name based on exam type
      // Group exam (parentExamId === null): use project name
      // Individual exam (parentExamId !== null): use user name
      const isGroupExam = !exam.parentExamId;
      const recipientName = isGroupExam
        ? projectName // Group exam: use project name
        : (user?.name || "Name not available"); // Individual exam: use user name

      // Calculate the global population index (without program restriction)
      const indexData = await this.calculateGlobalPopulationIndex(examId);

      // Determine the category based on the global score
      const category = this.determineGlobalIndexCategory(
        indexData.globalIndex,
        isoCode
      );

      // Function to convert the new O-rating category to a CSS class
      const getCategoryClass = (category) => {
        const key = (category || "").toUpperCase();
        const map = {
          "O-∞": "o-infinity",
          "O-E": "o-e",
          "O-S": "o-s",
          "O-AAA+": "o-aaa-plus",
          "O-AAA": "o-aaa",
          "O-AAA-": "o-aaa-minus",
          "O-AA+": "o-aa-plus",
          "O-AA": "o-aa",
          "O-AA-": "o-aa-minus",
          "O-A+": "o-a-plus",
          "O-A": "o-a",
          "O-A-": "o-a-minus",
          "O-BBB+": "o-bbb-plus",
          "O-BBB": "o-bbb",
          "O-BBB-": "o-bbb-minus",
          "O-BB+": "o-bb-plus",
          "O-BB": "o-bb",
          "O-BB-": "o-bb-minus",
          "O-B+": "o-b-plus",
          "O-B": "o-b",
          "O-B-": "o-b-minus",
          "O-C": "o-c",
          "O-CC": "o-cc",
          "O-CD": "o-cd",
          "O-D": "o-d",
        };
        return map[key] || "o-unknown";
      };

      // Utility function to load an image from a file
      const loadImageFromFile = (path) => {
        try {
          // Normalize path to absolute if it's relative
          let absolutePath = path;
          if (!path.startsWith("/") && !path.includes(":\\")) {
            // Remove leading ./ if present
            const cleanPath = path.replace(/^\.\//, "");
            absolutePath = `${process.cwd()}/${cleanPath}`;
          }

          logger.info(`Attempting to load image from: ${absolutePath}`);

          if (fs.existsSync(absolutePath)) {
            const imageData = fs.readFileSync(absolutePath, "base64");
            logger.info(`Successfully loaded image from: ${absolutePath}`);
            return imageData;
          } else {
            logger.warn(`Image file not found: ${absolutePath}`);
          }
        } catch (error) {
          logger.error(`Error loading image ${path}: ${error.message}`);
        }
        return null;
      };

      // Load default images
      let xkorinLogo = loadImageFromFile("./public/logos/xkorin.png");

      // Ultimate fallback for xkorinLogo
      if (!xkorinLogo) {
        logger.warn("xkorinLogo not found, attempting final fallback");
        const fallbackPath = `${process.cwd()}/public/logos/xkorin.png`;
        try {
          if (fs.existsSync(fallbackPath)) {
            xkorinLogo = fs.readFileSync(fallbackPath, "base64");
            logger.info("xkorinLogo loaded successfully from fallback path");
          } else {
            logger.error(`Fallback xkorin logo not found at: ${fallbackPath}`);
          }
        } catch (error) {
          logger.error(`Failed to load fallback xkorin logo: ${error.message}`);
        }
      }

      let partnerLogo = "";
      let bandImage = loadImageFromFile("./public/templates/bande.png") || "";
      let patternHumanBet = loadImageFromFile(
        "./public/templates/pattern_humanbetv2.png"
      );
      if (!patternHumanBet) {
        logger.warn(
          "Pattern humanbet not found, the border will not be displayed"
        );
        patternHumanBet = "";
      }

      // Technical referent logo (main_humanbet.png)
      let mainLogo =
        loadImageFromFile("./public/logos/main_humanbet.png") || "";

      // Keep signatures empty for manual signing
      let technicalReferentSignature = "";
      let coordinatorSignature = "";

      // If the program has a logo, use it as the main logo
      if (
        program &&
        program.logoProgram &&
        fs.existsSync(program.logoProgram)
      ) {
        partnerLogo = loadImageFromFile(program.logoProgram);
        logger.info(`Program logo loaded: ${program.logoProgram}`);
      } else {
        logger.warn(
          `Program logo not found or not defined, using default logo`
        );
        partnerLogo =
          loadImageFromFile("./public/logos/main_humanbet.png") || "";
      }

      // Get coordinator from ProgIntActors for generateIndexCertificateFromExam
      let coordinatorName = "";
      if (program) {
        const coordinator = await ProgIntActors.findOne({
          ProgramId: program._id,
          role: "COORDINATOR",
          status: "active",
        }).populate("UserOrganisationId");

        if (coordinator && coordinator.UserOrganisationId) {
          const coordinatorUser = await User.findById(
            coordinator.UserOrganisationId.user_id
          );
          if (coordinatorUser) {
            coordinatorName = coordinatorUser.name;
          }
        }
      }
      // Signatures are kept empty for manual signing

      // Load the background pattern
      let patternHumanBetBase64 = "";
      try {
        patternHumanBetBase64 = fs.readFileSync(
          "./public/templates/pattern_humanbetv2.png",
          "base64"
        );
      } catch (error) {
        logger.error("Error loading pattern_humanbetv2.png", error);
      }

      // Generate a verification code (alphanumeric)
      const verificationCode =
        "IIE" +
        Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, "0") +
        "V";

      const currentDate = new Date();
      // Use a default certification period
      const certificationPeriod = 12; // 12 months by default
      const expirationDate = Helper.addYearsToDate(
        currentDate,
        certificationPeriod / 12
      );

      // No audit information for exam-only certificates
      const hasAudits = false;
      const isAudited = false;
      const auditedDate = null;

      const MAX_SCORE = 1216;

      // Convert only the imprint scores to percentages
      const imprintScoresWithPercentages = (indexData.imprintIndexes || []).map(
        (imprint) => {
          // Extract the name based on the language (isoCode)
          let imprintName = imprint.imprintName || imprint.name;
          if (typeof imprintName === "object" && imprintName !== null) {
            imprintName =
              imprintName[isoCode] ||
              imprintName.en ||
              imprintName.fr ||
              "Unknown";
          }

          return {
            name: imprintName,
            score: imprint.indexValue || imprint.score || 0,
            percentage: Math.round(
              ((imprint.indexValue || imprint.score || 0) / MAX_SCORE) * 100
            ),
          };
        }
      );

      // Create the data for the QR code
      const qrData = {
        type: "exam_index_certificate",
        examId: examId,
        score: indexData.globalIndex.toFixed(0), // Absolute score, not in percentage
        category: category,
        verificationCode: verificationCode,
        issuedDate: currentDate.toISOString(),
        recipient: recipientName,
        program: programName,
        project: projectName,
        isAudited: isAudited,
        auditedDate: auditedDate,
        verifyUrl: `${process.env.FRONTEND_URL || "https://xkorin.com"
          }/verify/${verificationCode}`,
      };

      // Generate the QR code in base64
      let qrCodeDataUrl = "";
      try {
        qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(qrData), {
          errorCorrectionLevel: "M",
          type: "image/png",
          quality: 0.92,
          margin: 1,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        });
      } catch (error) {
        logger.error("Error generating QR code:", error);
        // Use the logo as fallback
        qrCodeDataUrl = `data:image/png;base64,${xkorinLogo}`;
      }

      // Prepare the translations
      const translations = {
        fr: {
          awarded_to: "EST DÉCERNÉ À",
          validity: "VALIDITÉ",
          verification_title: "Pour vérifier l'authenticité de ce score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Directeur des Opérations",
          confidence_title: "VOTRE INDICE INCLUSIF DE CONFIANCE",
          imprints_summary: "RÉCAPITULATIFS DE VOS EMPREINTES",
          confidence_level: "Niveau",
          given_evaluation: "Vu l'évaluation du",
          given_decision: "Vu la décision du",
          program_project: "Évaluation / Projet",
          confidence_optimal: "Confiance optimale",
          confidence_high: "Confiance élevée",
          confidence_medium: "Confiance modérée",
          confidence_low: "Confiance faible",
          confidence_explorer: "Explorateur",
        },
        en: {
          awarded_to: "AWARDED TO",
          validity: "VALID UNTIL",
          verification_title: "To verify the authenticity of this score",
          technical_referent_title: "Technical referent",
          coordinator_title: "Operations Director",
          confidence_title: "YOUR INCLUSIVE CONFIDENCE INDEX",
          imprints_summary: "SUMMARY OF YOUR IMPRINTS",
          confidence_level: "Level",
          given_evaluation: "Given the assessment of",
          given_decision: "Given the decision of",
          program_project: "Assessment / Project",
          confidence_optimal: "Optimal confidence",
          confidence_high: "High confidence",
          confidence_medium: "Moderate confidence",
          confidence_low: "Low confidence",
          confidence_explorer: "Explorer",
        },
      };

      const lang = translations[isoCode] || translations["fr"];

      // Prepare the data for the template
      const certificateData = {
        xkorinLogo,
        mainLogo,
        partnerLogo,
        programLogo: partnerLogo, // Program logo for the header
        bandImage,
        patternHumanBet,
        bandeImage: bandImage,
        technicalReferentSignature,
        coordinatorSignature,
        patternHumanBet: patternHumanBetBase64,
        recipientName: recipientName,
        category: category.name.toUpperCase(),
        categoryDescription: category.description,
        categoryClass: getCategoryClass(category.name), // CSS class for the color
        globalIndex: `${indexData.globalIndex.toFixed(0)} /6080`,
        confidenceScore: `${indexData.globalIndex.toFixed(0)} /6080`, // Absolute score, not in percentage
        evaluationDate: Helper.formatDate(currentDate),
        decisionDate: Helper.formatDate(
          new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        ),
        expirationDate: Helper.formatDate(expirationDate),
        verificationCode: verificationCode,
        qrCodeDataUrl: qrCodeDataUrl, // Generated QR code
        // Program specific information
        programName: programName,
        coordinatorName: coordinatorName,
        coordinatorTitle: lang.coordinator_title,
        technicalReferentName: process.env.TECHNICAL_REFERENT_NAME || "",
        technicalReferentTitle: lang.technical_referent_title,
        // Program/project information instead of company/project
        companyProject: `${programName} / ${projectName}`,
        // Translations
        awardedTo: lang.awarded_to,
        validity: "VALID UNTIL",
        verificationTitle: lang.verification_title,
        confidenceTitle: lang.confidence_title,
        imprintsSummary: lang.imprints_summary,
        confidenceLevelLabel: lang.confidence_level,
        givenEvaluation: lang.given_evaluation,
        givenDecision: lang.given_decision,
        companyProjectLabel: lang.program_project,
        // Imprint scores (formatted in percentage)
        imprintScores: imprintScoresWithPercentages,
        // Show or hide the auditor section
        showAuditor: hasAudits,
        // Audit information
        isAudited: isAudited,
        auditedDate: auditedDate,
      };

      // Create the directory for the certificates if it doesn't exist
      const outputDir = `./public/certificats/exam-index/${examId}`;
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      // Output file path
      const outputPath = `${outputDir}/exam_index_certificate.pdf`;

      // Replace image references in the HTML
      let modifiedTemplate = templateIndexCertificate;

      // Function to insert base64 images in the HTML
      const replaceImageInTemplate = (
        html,
        searchString,
        base64Data,
        imgType = "png"
      ) => {
        if (!base64Data) return html;
        return html.replace(
          new RegExp(searchString, "g"),
          `src="data:image/${imgType};base64,${base64Data}"`
        );
      };

      // Replace all images dynamically
      if (certificateData.bandeImage) {
        modifiedTemplate = modifiedTemplate.replace(
          /src="\/bande\.png"/g,
          `src="data:image/png;base64,${certificateData.bandeImage}"`
        );
      }

      if (certificateData.patternHumanBet) {
        modifiedTemplate = modifiedTemplate.replace(
          /url\("\/pattern_humanbetv2\.png"\)/g,
          `url("data:image/png;base64,${certificateData.patternHumanBet}")`
        );
      }

      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/xkorin.png"',
          certificateData.xkorinLogo
        );
      }

      if (certificateData.programLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{programLogo}}"',
          certificateData.programLogo,
          "jpg"
        );
      }

      if (certificateData.mainLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="{{mainLogo}}"',
          certificateData.mainLogo
        );
      }

      if (certificateData.technicalReferentSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureMondo.png"',
          certificateData.technicalReferentSignature
        );
      }

      if (certificateData.coordinatorSignature) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/signatureCoordonateur.png"',
          certificateData.coordinatorSignature
        );
      }

      // QR Code placeholder - for now we use the logo
      if (certificateData.xkorinLogo) {
        modifiedTemplate = replaceImageInTemplate(
          modifiedTemplate,
          'src="/xkorin.png.png"',
          certificateData.xkorinLogo
        );
      }

      // Render the template with the data
      const html = mustache.render(modifiedTemplate, certificateData);

      // Save the HTML for inspection
      fs.writeFileSync(`${outputDir}/exam_index_certificate_debug.html`, html);

      // Launch puppeteer to generate the PDF
      const browser = await puppeteer.launch({
        headless: "new",
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      // Create a new page
      const page = await browser.newPage();

      await page.setContent(html, { waitUntil: "networkidle0" });

      // Wait for all images to load
      await page.evaluate(async () => {
        const imgs = Array.from(document.querySelectorAll("img"));
        await Promise.all(
          imgs.map((img) => {
            if (img.complete) return Promise.resolve();
            return new Promise((resolve, reject) => {
              img.addEventListener("load", resolve);
              img.addEventListener("error", () => {
                console.error(`Error in : ${img.src.substring(0, 30)}...`);
                resolve();
              });
            });
          })
        );
      });

      await page.emulateMediaType("screen");

      // Generate the PDF in A4 format with smaller margins
      await page.pdf({
        path: outputPath,
        margin: { top: "8mm", right: "8mm", bottom: "8mm", left: "8mm" },
        printBackground: true,
        format: "A4",
        preferCSSPageSize: true,
      });

      await browser.close();

      logger.info(
        `Exam index certificate generated successfully at: ${outputPath}`
      );
      return outputPath;
    } catch (error) {
      logger.error(
        `Error in generate exam index certificate: ${error.message}`
      );
      throw error;
    }
  }

  // ===================================================================
  // INDIVIDUAL / GROUP EVALUATION HELPER METHODS
  // ===================================================================

  /**
   * Recalculate all ImprintExam scores for a group exam
   * Each group ImprintExam score becomes the average of individual ImprintExam scores
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<void>}
   */
  async recalculateGroupImprintScores(groupExamId) {
    try {
      const ImprintExam = require("../models/Imprint_Exam");

      logger.info(`Recalculating group ImprintExam scores for exam ${groupExamId}`);

      // Get all group-level ImprintExams (parentImprintExamId = null)
      const groupImprintExams = await ImprintExam.find({
        examId: groupExamId,
        parentImprintExamId: null,
      }).lean();

      if (groupImprintExams.length === 0) {
        logger.info(`No group ImprintExams found for exam ${groupExamId}`);
        return;
      }

      for (const groupIE of groupImprintExams) {
        // Find all individual ImprintExams that reference this group ImprintExam
        const individualIEs = await ImprintExam.find({
          parentImprintExamId: groupIE._id,
          score: { $ne: null },
        }).lean();

        if (individualIEs.length > 0) {
          // Calculate average score
          const totalScore = individualIEs.reduce(
            (sum, ie) => sum + (ie.score || 0),
            0
          );
          const avgScore = Math.round(totalScore / individualIEs.length);

          // Update group ImprintExam score
          await ImprintExam.findByIdAndUpdate(groupIE._id, {
            score: avgScore,
          });

          logger.info(
            `Updated group ImprintExam ${groupIE._id} (imprint: ${groupIE.imprintId}) score: ${avgScore}`
          );
        }
      }

      logger.info(
        `Completed recalculating ${groupImprintExams.length} group ImprintExam scores`
      );
    } catch (error) {
      logger.error(
        `Error recalculating group ImprintExam scores: ${error.message}`
      );
      throw error;
    }
  }

  /**
   * Recalculate group exam score as the average of all completed individual exams
   *
   * @param {String} groupExamId - ID of the group exam
   * @returns {Promise<Object>} Updated group exam with new average score
   */
  async recalculateGroupExamScore(groupExamId) {
    try {
      logger.info(`Recalculating group score for exam ${groupExamId}`);

      // Find all completed individual exams for this group
      const individualExams = await Exam.find({
        parentExamId: groupExamId,
        status: "completed",
        score: { $ne: null },
      }).lean();

      if (individualExams.length === 0) {
        logger.info(
          `No completed individual exams found for group ${groupExamId}`
        );
        return null;
      }

      // Calculate average score
      const totalScore = individualExams.reduce(
        (sum, exam) => sum + (exam.score || 0),
        0
      );
      const avgScore = Math.round(totalScore / individualExams.length);

      // Update group exam score
      const updatedGroupExam = await Exam.findByIdAndUpdate(
        groupExamId,
        { score: avgScore },
        { new: true }
      );

      logger.info(
        `Recalculated group exam ${groupExamId} score: ${avgScore} (from ${individualExams.length} individual exams)`
      );

      return updatedGroupExam;
    } catch (error) {
      logger.error(`Error recalculating group score: ${error.message}`);
      throw error;
    }
  }
}

module.exports = new ImprintRepository();
