require("dotenv").config();
const mongoose = require("mongoose");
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
const examService = require("../services/ExamService");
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
const usager = require("../models/Usager");
const mustache = require("mustache");
const puppeteer = require("puppeteer");
const UsagerRepository = require("./UsagerRepository");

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
      logger.error("Erreur lors de la création de l'empreinte:", error);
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

  selectLabel(obj, isoCode) {
    if (!obj) return obj;

    const { fr, en, ...rest } = obj; // Exclure fr et en
    const label = isoCode === "fr" ? fr : en;
    return {
      ...rest,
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
        const questions = await Question.find({ variableId, profilId }).lean();

        // Transform each question using `selectLabel`
        return questions.map((question) => this.selectLabel(question, isoCode));
      };

      // 5. Iterate through orphan variables to inject translations
      const updatedOrphanVariables = await Promise.all(
        variablesWithFirstChild.map(async (variableObj) => {
          const updatedChildren = await Promise.all(
            variableObj.children.map(async (child) => {
              const translatedChild = this.selectLabel(child, isoCode);

              // `child.leaves` contains all the leaves
              // Retrieve their questions:
              const updatedLeaves = await Promise.all(
                (child.leaves || []).map(async (leaf) => {
                  const translatedLeaf = this.selectLabel(leaf, isoCode);
                  const questions = await getTranslatedQuestionForVariable(
                    leaf._id
                  );
                  return { ...translatedLeaf, questions };
                })
              );

              // Also retrieve possible questions on `child` itself
              const childQuestions = await getTranslatedQuestionForVariable(
                child._id
              );

              // Merge questions (child + leaves)
              const allQuestions = [
                ...childQuestions,
                ...updatedLeaves.flatMap((leafObj) => leafObj.questions),
              ];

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

        // **Here**, we DO NOT return `lastChildren`,
        // we return `leaves` or another suitable structure
        return {
          ...transformedVariable,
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
    if (isoCode === "fr" && variable.fr) {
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
        ).then(() => {});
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
      logger.error(
        "Erreur lors de la récupération de l'arbre de variables:",
        error
      );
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
      logger.info("id imprint", imprints);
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
      logger.error("error duiring fetch", error);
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
      await setCache(cacheKey, score);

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
      logger.info("Imprint sorted", imprints);
      let response = [];

      await Promise.all(
        imprints.map(async (imprint) => {
          const exam = await Exam.findById(examId);
          logger.info(
            "Exam find out/////////////////////////////////////////////////////",
            exam
          );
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
      logger.info("Imprint sorted", imprints);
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
  async getDatasForEachExamOfInstitution(institutionId, usagerId) {
    try {
      const exams = await examService.getLatestExamByUsagerAndInstitution(
        usagerId,
        institutionId
      );
      const companyInfos = await companyService.getCompanyByUsagerId(usagerId);
      logger.info("exam", exams);
      const evolution = [];
      const indexValues = [];
      let imprintsData = [];
      await Promise.all(
        exams.map(async (value) => {
          let imprints = await this.getValueToEachImprint(value._id);
          const cii = imprints.reduce((sum, value) => sum + value, 0);
          indexValues.push({
            date: Helper.formatDate(value.createdAt),
            value: cii,
          });
          evolution.push({
            imprints,
            date: Helper.formatDate(value.createdAt),
          });
        })
      );
      evolution.forEach((item) => {
        item.imprints.forEach((imprint, index) => {
          if (!imprintsData[index]) {
            imprintsData[index] = [];
          }
          imprintsData[index].push({ date: item.date, value: imprint });
        });
      });
      logger.info(usagerId, institutionId);
      const latestExam = await examService.getLatestExamByUsagerAndInstitution(
        usagerId,
        institutionId
      );
      logger.info("last exam", latestExam);
      const examDetails = await examService.getExamById(latestExam._id);
      examDetails.company = companyInfos.name;
      const imprintValue = await this.getValueToEachImprint(latestExam._id);
      const variableTree = await this.buildVariableTree(latestExam._id);
      return {
        examDetails,
        evolution: { indexValues, imprintsData },
        imprintValue,
        variableTree,
        company: companyInfos,
      };
    } catch (error) {
      logger.error("Error During Fetch", error);
      throw new NoDataAvailableError();
    }
  }

  /**
   * @description Get data for each exam of a person
   * @param {String} usagerId
   * @returns {Promise<Object>}
   */
  async getDatasForEachExamOfUsager(usagerId, isoCode) {
    try {
      const exams = await examService.getExamByUsagerId(usagerId);
      logger.log(
        "info",
        "////////////////////////////////////////////////////////////// " +
          JSON.stringify(exams)
      );
      const evolution = [];
      const indexValues = [];
      let imprintsData = [];

      await Promise.all(
        exams.map(async (value) => {
          let imprints = await this.getValueToEachImprint(value.exam._id);
          const cii = imprints.reduce((sum, val) => sum + val, 0);
          indexValues.push({
            date: Helper.formatDate(value.exam.createdAt),
            value: cii,
          });
          evolution.push({
            imprints,
            date: Helper.formatDate(value.exam.createdAt),
          });
        })
      );

      evolution.forEach((item) => {
        item.imprints.forEach((imprint, index) => {
          if (!imprintsData[index]) {
            imprintsData[index] = [];
          }
          imprintsData[index].push({ date: item.date, value: imprint });
        });
      });

      const latestExam = await examService.getLatestExam(usagerId);
      const examDetails = await examService.getExamById(latestExam._id);
      const imprintValue = await this.getValueToEachImprint(latestExam._id);
      const variableTree = await this.buildVariableTree(
        latestExam._id,
        isoCode
      );

      return {
        examDetails,
        evolution: { indexValues, imprintsData },
        imprintValue,
        variableTree,
      };
    } catch (error) {
      logger.error(error);
      throw new VariablesFetchError();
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
  async getLatestExamByUsagerId(usagerId) {
    return Exam.findOne({ usagerId }).sort({ createdAt: -1 }).lean();
  }

  // Fetch exam details by exam ID
  async getExamById(examId) {
    return await Exam.findById(examId);
  }

  // Fetch all imprints
  async getAllImprints() {
    return Imprint.find().sort({ number: 1 }).lean();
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

      // 4. Function to get translated questions for a variable
      const getTranslatedQuestionForVariable = async (variableId) => {
        const questions = await Question.find({ variableId, profilId }).lean();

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

              // Check if this variable is a leaf (has no children)
              const hasChildren = await Variable.exists({ parent: child._id });

              // If it's a leaf, check if it has been evaluated
              let finished = false;
              if (!hasChildren) {
                finished = await isVariableEvaluated(child._id);
              }

              // Get questions for this variable
              const childQuestions = await getTranslatedQuestionForVariable(
                child._id
              );

              // Process any leaf nodes of this variable
              const updatedLeaves = await Promise.all(
                (child.leaves || []).map(async (leaf) => {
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

              // Merge questions (child + leaves)
              const allQuestions = [
                ...childQuestions,
                ...updatedLeaves.flatMap((leafObj) => leafObj.questions),
              ];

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
   * Generate a certificate for a specific imprint using the new template
   * @param {String} examId - ID of the exam
   * @param {String} imprintId - ID of the specific imprint
   * @param {String} isoCode - Language ISO code
   * @returns {Promise<String>} Path to the generated PDF file
   */
  async generateImprintCertificate(examId, imprintId, isoCode) {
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
      const usagerId = exam.usagerId;
      const usagers = await usager.findById(usagerId);
      if (!usagers) {
        throw new Error(`Usager not found for exam: ${examId}`);
      }

      // Calculate the imprint score
      const score = await this.calculateImprintValue(imprintId, examId);

      // Determine category based on score
      const category = this.determineCategory(score);

      // Get institution info for the template context
      const institution = await ExamRepository.aggregateInstitution(examId);
      const institutionId = institution?._id || null;
      const programId = exam.programId || null;

      // Get certificate template based on context
      const certificateTemplateService = require("../services/CertificateTemplateService");
      const templateData =
        await certificateTemplateService.getTemplateDataForCertificate(
          programId ? { programId } : { institutionId },
          isoCode
        );

      // Utilitaire pour charger une image depuis un fichier
      const loadImageFromFile = (path) => {
        try {
          if (fs.existsSync(path)) {
            return fs.readFileSync(path, "base64");
          }
        } catch (error) {
          logger.error(
            `Erreur lors du chargement de l'image ${path}: ${error.message}`
          );
        }
        return null;
      };

      // Récupération des chemins originaux depuis les logs
      const originalTemplate =
        await require("../models/CertificateTemplate").findOne(
          programId
            ? { programId }
            : { institutionId: institutionId, isDefault: true }
        );

      // Fonction pour normaliser et charger une image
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

        // Si toujours échec, essayer avec le chemin de secours
        if (fallbackPath) {
          const fallbackContent = loadImageFromFile(fallbackPath);
          if (fallbackContent) {
            return fallbackContent;
          }
        }

        return "";
      };

      // Chargement des images avec tentatives multiples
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
            "./public/logos/signaturemondo.PNG"
          ),
          loadImageWithFallbacks(
            originalTemplate.coordinator?.signature,
            "signature coordinateur",
            "./public/logos/signatureCoordonateur.png"
          ),
        ]);
      } else {
        // Charger les images de secours si aucun template n'est trouvé
        xkorinLogo = loadImageFromFile("./public/logos/xkorin.png");
        partnerLogo = loadImageFromFile("./public/logos/main_humanbet.png");
        bandImage = loadImageFromFile("./public/templates/bande.png");
        technicalReferentSignature = loadImageFromFile(
          "./public/logos/signaturemondo.PNG"
        );
        coordinatorSignature = loadImageFromFile(
          "./public/logos/signatureCoordonateur.png"
        );
      }

      // Charger les images supplémentaires nécessaires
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
        usagerId: usagers._id,
        verified: true,
        date: new Date().toISOString(),
        verificationCode,
      };

      // Convert date objects to formatted strings
      const currentDate = new Date();
      const expirationDate = Helper.addYearsToDate(
        currentDate,
        templateData.certificationPeriod || 12
      );
      const usargerName = await UsagerRepository.getUsagerById(usagers._id);

      // Prepare data for the template by combining template data with specific certificate data
      // Enrichir templateData avec les images correctement chargées
      const certificateData = {
        ...templateData,
        xkorinLogo: xkorinLogo || templateData.xkorinLogo,
        mainLogo: templateData.mainLogo || "",
        partnerLogo: partnerLogo || templateData.partnerLogo,
        bandImage: bandImage || templateData.bandImage,
        technicalReferentSignature:
          technicalReferentSignature || templateData.technicalReferentSignature,
        coordinatorSignature:
          coordinatorSignature || templateData.coordinatorSignature,
        bandeImage: bandImage || "",
        patternHumanBet: patternHumanBetBase64,
        recipientName: usargerName.user_id[0].name,
        imprintName: imprint.name || "Training Imprint",
        imprintType: imprint.type || "",
        category: category.toUpperCase(), // EXPLORER, BRONZE, SILVER, etc.
        score: score.toFixed(0),
        evaluationDate: Helper.formatDate(currentDate),
        decisionDate: Helper.formatDate(
          new Date(currentDate.getTime() + 2 * 24 * 60 * 60 * 1000)
        ), // 2 days after evaluation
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

      // Remplacer les références d'images dans le HTML
      let modifiedTemplate = templateNewCertificate;

      // Fonction pour insérer des images base64 dans le HTML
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

      // Remplacer toutes les images dynamiquement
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
}

module.exports = new ImprintRepository();
