require('dotenv').config();
const mongoose = require('mongoose');
const Imprint = require('../models/Imprint');
const Variable = require('../models/Variable');
const Question = require('../models/Question');
const Option = require('../models/Option');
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
const {ObjectId} = require("mongodb");
const Helper = require("../common/Helper");
const fs = require("fs");
const { setCache, getCache, clearCache } = require('../common/cache');
const Examen = require("../models/Exam");
const Institution = require("../models/Institution");
const Company = require("../models/Company");
const ExamState = require('../models/ExamState');
const imprintInstitutionRepository = require('../repositories/ImprintInstitutionRepository');
const InvalidIsoCodeError = require('../exceptions/imprints/InvalidIsoCodeError');
const NoDataAvailableError = require('../exceptions/imprints/NoDataAvailableError');
const VariableTreeBuildError = require('../exceptions/imprints/VariableTreeBuildError');
const logger = require('../logger');
const GeneralInternalServerError = require('../exceptions/GeneralInternalServerError');
const ListFetchError = require('../exceptions/imprints/ListFetchError');
const VariablesFetchError = require('../exceptions/imprints/VariablesFetchError');
const ExamIncomplete = require('../exceptions/imprints/ExamIncompleteError');
const ImprintNotFoundError = require('../exceptions/imprints/ImprintNotFoundError');
const ImprintCalculationFailedError = require('../exceptions/imprints/ImprintCalculationFailedError');
const CiiCalculation = require('../exceptions/imprints/CiiCalculationError');
const CiiCalculationError = require('../exceptions/imprints/CiiCalculationError');
const StatisticsCalculationError = require('../exceptions/imprints/StatisticsCalculationError');
const FileGenerationError = require('../exceptions/imprints/FileGenerationError');
const ExamRepository = require('./ExamRepository');
const personRepository = require('./PersonRepository');
const CustomError = require('../exceptions/CustomError');
const precomputedImprint = require('../models/PrecomputedImprint');
const PrecomputedImprintRepository = require('./PrecomputedImprintRepository');
const { Marginal_Category } = require('../utils/enum');



class ImprintRepository {
    async createImprint(datas) {
        try {
            const imprint = await Imprint.create(datas);
            if(datas.isAddedForAnInstitution) {
                const imprintInstitution = {
                    imprintId: imprint._id,
                    institutionId: datas.institutionId,
                    status: 'Able',
                    isAddedForAnInstitution: true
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
      logger.info("le select")
        if (!obj) return obj;
    
        const { fr, en, ...rest } = obj; // Exclure fr et en
        const label = isoCode === 'fr' ? fr : en;
        return {
            ...rest,
            label: label || obj.name || '', // Fallback sur `name` si `fr`/`en` est absent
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
          parent: null
      }).lean();

      if (!variables || variables.length === 0) {
          throw new NoDataAvailableError(isoCode); // No variables found
      }

      // 3. Build the list of variables with their children (up to leaf nodes)
      const variablesWithFirstChild = await Promise.all(
          variables.map(async (variable) => {
              // Fetch direct children
              const firstsChild = await Variable.find({ parent: variable._id }).lean();

              // Fetch leaf children
              const orphanVariables = await this.getLastChildrenForOrphans(firstsChild, isoCode);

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
                  const questions = await getTranslatedQuestionForVariable(leaf._id);
                  return { ...translatedLeaf, questions };
                })
              );
      
              // Also retrieve possible questions on `child` itself
              const childQuestions = await getTranslatedQuestionForVariable(child._id);
      
              // Merge questions (child + leaves)
              const allQuestions = [
                ...childQuestions,
                ...updatedLeaves.flatMap((leafObj) => leafObj.questions)
              ];
      
              // Do not return `leaves` or `lastChildren` ⇒ remove them
              return {
                ...translatedChild,
                questions: allQuestions
              };
            })
          );
      
          // Replace `children` with `updatedChildren`
          return {
            ...variableObj,
            children: updatedChildren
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
        return [ this.selectLabel(variable, isoCode) ];
      }

      // Otherwise, go deeper
      const lastChildrenArrays = await Promise.all(
        children.map((child) => findLastChildrenWithoutChildren(child._id))
      );
      return lastChildrenArrays.flat();
    };

    // Iterate through each orphan variable
    const responsePromises = orphanVariables.map(async (variable) => {
      const leaves = await findLastChildrenWithoutChildren(variable._id);
      const transformedVariable = this.selectLabel(variable, isoCode);

      // **Here**, we DO NOT return `lastChildren`,
      // we return `leaves` or another suitable structure
      return {
        ...transformedVariable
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
    if (!variable) return '';
    if (isoCode === 'fr' && variable.fr) {
        return variable.fr;
    } else if (isoCode === 'en' && variable.en) {
        return variable.en;
    }
    // Possible fallback to a default "name"
    return variable.name || '';
}

async buildVariableTreeForImprint(imprintId, examId) {
  try {
      const imprint = await Imprint.findById(imprintId);
      
      // Step 1: Retrieve all variables associated with the imprint
      const variables = await Variable.find({ imprintId }).lean();
      const variableMap = new Map();

      // Create a map for quick access by ID
      variables.forEach(variable => {
          variableMap.set(variable._id.toString(), {
              ...variable,
              children: [],
              value: 0
          });
      });

      // Step 2: Build the tree structure
      const rootVariables = [];
      variables.forEach(variable => {
          if (variable.parent) {
              const parentVariable = variableMap.get(variable.parent.toString());
              if (parentVariable) {
                  parentVariable.children.push(variableMap.get(variable._id.toString()));
              }
          } else {
              rootVariables.push(variableMap.get(variable._id.toString()));
          }
      });

      const profilId = await examService.getUsagerProfileByExamId(examId);

      // Step 3: Retrieve all questions and answers in a single query
      const questions = await Question.find({ variableId: { $in: variables.map(v => v._id) }, weighting: false, profilId }).lean();
      const answers = await Answer.find({ questionId: { $in: questions.map(q => q._id) }, examId }).lean();

      // Create a map for options by ID
      const options = await Option.find({ _id: { $in: answers.map(a => a.optionId) } }).lean();
      const optionMap = new Map(options.map(option => [option._id.toString(), option]));

      // Step 4: Compute values for leaf variables
      let countAnswer = 0;
      const leafVariables = variables.filter(variable => !variable.children.length);

      leafVariables.forEach(variable => {
          const variableQuestions = questions.filter(q => q.variableId.toString() === variable._id.toString());
          const variableAnswers = variableQuestions.map(q => answers.find(a => a.questionId.toString() === q._id.toString()));
          const values = variableAnswers.map(answer => {
              if (answer) {
                  countAnswer++;
                  const option = optionMap.get(answer.optionId.toString());
                  return option ? option.value : 0;
              }
              return 0;
          });

          // Compute the value of the leaf variable
          variableMap.get(variable._id.toString()).value = Math.ceil(values.reduce((sum, val) => sum + val, 0) / values.length);
      });

      if (countAnswer === leafVariables.length) {
          logger.info("Completed");
      }

      // Step 5: Compute values for parent variables
      function calculateParentValues(variable) {
          if (variable.children.length > 0) {
              variable.children.forEach(calculateParentValues);

              const totalValue = variable.children.reduce((sum, child) => sum + child.value, 0);
              variable.value = Math.ceil(totalValue / variable.children.length);
          }
      }
      rootVariables.forEach(calculateParentValues);

      // Step 6: Build the subtree with root variables and their direct children
      function getRootWithFirstChildren(variable) {
          return {
              ...variable,
              children: variable.children
          };
      }
      const variablesResponse = rootVariables.map(getRootWithFirstChildren);

      // Return the root variables with only their direct children
      if (variablesResponse.length > 0) {
          Helper.exportDashboardExamAsPdf({
              date: Helper.formatDate(new Date()),
              dateExpiration: Helper.formatDate(Helper.addYearsToDate(new Date(), 1)),
              imprintName: imprint.name + ' imprint',
              variables: variablesResponse,
              // diamantlogo: this.imageFileToBase64('./public/logos/diamant_logo.jpg'),
              imprintIsAvailable: ((countAnswer === leafVariables.length) && leafVariables.length > 0)
          }, examId, imprint.name).then(() => {});
      }

      return {
          isAvailable: ((countAnswer === leafVariables.length) && leafVariables.length > 0),
          variables: variablesResponse
      };
  } catch (error) {
      logger.error('error build',error);
      throw new VariableTreeBuildError();
  }
}




    /**
     *
     * @param subcategoryId
     * @param isoCode (language)
     * @param profilId
     * @param examId
     * @returns {Promise<*[]>}
     */
    async getRemainingVariablesForImprints(subcategoryId, isoCode, profilId, examId) {
        try {
          // Retrieve the list of imprint IDs associated with the subcategory
          const imprintIds = await subcategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
    
          // Fetch and sort the imprints by their "number" field
          const imprints = await Imprint.find({ _id: { $in: imprintIds } }).sort({ number: 1 });
    
          // Array to store imprints with remaining variables
          const remainingVariablesWithImprints = [];
    
          // Utility function to check if a variable has already been evaluated
          const isVariableEvaluated = async (variableId) => {
            return ExamState.exists({ variableId, examId });
          };
    
          // Function to get translated questions for a variable
          const getTranslatedQuestionForVariable = async (variableId) => {
            const questions = await Question.find({ variableId, profilId }).lean();
            // Apply `selectLabel` to each question so the 'label' depends on isoCode
            return questions.map((question) => this.selectLabel(question, isoCode));
          };
    
          // Process each imprint to find remaining variables
          const variablesPromises = imprints.map(async (imprint) => {
            // Fetch variables with no parent (root variables)
            const variables = await Variable.find({
              imprintId: imprint._id,
              parent: null,
            });
    
            // For each root variable, fetch its children
            const variablesWithChildren = await Promise.all(
              variables.map(async (variable) => {
                const children = await Variable.find({ parent: variable._id });
    
                // Pass `isoCode` to get the orphan variables and their children
                const orphanVariables = await this.getLastChildrenForOrphans(children, isoCode);
    
                return { variable, children: orphanVariables };
              })
            );
    
            // Filter variables to keep only those with non-evaluated children
            const updatedVariablesPromises = variablesWithChildren.map(async (variable) => {
              const updatedChildrenPromises = variable.children.map(async (child) => {
                // Check if the child has been evaluated
                if (!(await isVariableEvaluated(child._id))) {
                  // Process the last children (leaf nodes) of the child
                  const lastChildrenPromises = child.lastChildren.map(async (leaf) => {
                    if (!(await isVariableEvaluated(leaf._id))) {
                      // Fetch translated questions for the leaf node
                      leaf.questions = await getTranslatedQuestionForVariable(leaf._id);
                      return leaf;
                    }
                    return null; // Skip evaluated leaf nodes
                  });
    
                  const remainingLastChildren = (await Promise.all(lastChildrenPromises))
                    .filter((leaf) => leaf !== null);
    
                  // Keep the child if it has remaining last children
                  if (remainingLastChildren.length > 0) {
                    child.lastChildren = remainingLastChildren;
                    return child;
                  }
                }
                return null; // Skip evaluated children
              });
    
              const remainingChildren = (await Promise.all(updatedChildrenPromises))
                .filter((child) => child !== null);
    
              // Keep the variable if it has remaining children
              if (remainingChildren.length > 0) {
                variable.children = remainingChildren;
                return variable;
              }
              return null; // Skip variables without remaining children
            });
    
            const nonEmptyVariables = (await Promise.all(updatedVariablesPromises))
              .filter((variable) => variable !== null);
    
            // Keep the imprint if it has non-empty variables
            if (nonEmptyVariables.length > 0) {
              return {
                imprint,
                variables: nonEmptyVariables.map((v) => ({
                  variable: v.variable,
                  children: v.children,
                })),
              };
            }
    
            return null; // Skip imprints without remaining variables
          });
    
          // Resolve all promises and filter out empty imprints
          const results = (await Promise.all(variablesPromises)).filter((result) => result !== null);
    
          return results;
        } catch (error) {
          logger.error('Error fetching remaining variables:', error);
          // Throw a custom error from the error catalog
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
          const imprintIds = await subcategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
    
          // 2. Retrieve the corresponding imprints, sorted by their "number" field
          const imprints = await Imprint.find({ _id: { $in: imprintIds } }).sort({ number: 1 }).lean();
    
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
                  const orphanVariables = await this.getLastChildrenForOrphans(firstLevelChildren, isoCode);
    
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
          const answeredVariableIds = await ExamState.find({ examId }).distinct('variableId');
    
          // 7. Check if every required variable ID is in the list of answered variable IDs
          const isComplete = allVariableIds.every((variableId) =>
            answeredVariableIds.includes(variableId)
          );
    
          return isComplete;
        } catch (error) {
          logger.error('Error in isExamComplete:', error);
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
          logger.log('info', "variable " + variableId);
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
          logger.log('info', newData);
    
          // Save changes
          return await Imprint.updateOne({ _id: footprint._id }, newData, { new: true });
        } catch (error) {
          logger.error("Erreur lors de l'ajout de la variable à l'empreinte:", error);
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
              const rootVariables = await Variable.find({ imprintId: fp._id, parent: null });
    
              // Recursive function to build the variable tree
              let heightTree = 0;
              const buildVariableTree = async (parentId, imprintId) => {
                const children = await Variable.find({ imprintId: fp._id, parent: parentId });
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
                        value: child._id + '-' + fp._id + '-leaf',
                        children: subtree,
                      });
                    } else {
                      tree.push({
                        text: child.name,
                        value: child._id + '-' + fp._id,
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
                value: fp._id + '-' + 'imprint',
                children: tree,
              };
            })
          );
        } catch (error) {
          logger.error("Erreur lors de la récupération de l'arbre de variables:", error);
          throw new VariablesFetchError();
        }
      }
    
      /**
       * @description Build the variable tree for each imprint associated with an exam
       * @param {String} examId
       * @returns {Promise<Array>}
       */
      async buildVariableTree(examId,isoCode) {
        try {
          // Fetch all imprints at once
          const imprints = await Imprint.find().lean();
          logger.info("id imprint",imprints)
          // Map imprints to variable trees
          return await Promise.all(
            imprints.map((imprint) =>
              this.buildVariableTreeForImprint(imprint._id, examId,isoCode).then(({ isAvailable, variables }) => ({
                imprint,
                isAvailable,
                variables,
              }))
            )
          );
        } catch (error) {
          logger.error("error duiring fetch",error)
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
      
          // 2. Check if a precomputed result already exists in the database
          let precomputed = await PrecomputedImprintRepository.findByExamAndImprint(examId, imprintId);
          if (precomputed) {
            // Update the cache with the precomputed score
            await setCache(cacheKey, precomputed.score);
            return precomputed.score;
          }
      
          // 3. Perform a single MongoDB aggregation
      
          // Convert examId and imprintId to ObjectId if needed
          const examObjectId =
            typeof examId === "string" ? mongoose.Types.ObjectId(examId) : examId;
          const imprintObjectId =
            typeof imprintId === "string" ? mongoose.Types.ObjectId(imprintId) : imprintId;
      
          // Aggregate from the "Variable" collection (or the corresponding Mongoose model),
          // targeting only "leaf" variables (where children is absent or empty).
          const result = await Variable.aggregate([
            // Match variables for the given imprint
            {
              $match: { imprintId: imprintObjectId }
            },
            // Keep only leaf variables
            {
              $match: {
                $or: [
                  { children: { $exists: false } },
                  { children: { $size: 0 } }
                ]
              }
            },
            // Lookup questions for each variable
            {
              $lookup: {
                from: "questions",
                localField: "_id",
                foreignField: "variableId",
                as: "questions"
              }
            },
            // Unwind the questions array
            {
              $unwind: {
                path: "$questions",
                preserveNullAndEmptyArrays: true
              }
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
                          { $eq: ["$examId", examObjectId] }
                        ]
                      }
                    }
                  },
                  {
                    $lookup: {
                      from: "options",
                      localField: "optionId",
                      foreignField: "_id",
                      as: "option"
                    }
                  },
                  {
                    $unwind: {
                      path: "$option",
                      preserveNullAndEmptyArrays: true
                    }
                  }
                ],
                as: "answers"
              }
            },
            // Unwind the answers array to compute values at the variable level
            {
              $unwind: {
                path: "$answers",
                preserveNullAndEmptyArrays: true
              }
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
                    $cond: ["$questions.weighting", "$answers.option.value", 0]
                  }
                },
                // Same logic for the "non-weighted" value
                value: {
                  $max: {
                    $cond: [
                      { $not: "$questions.weighting" },
                      "$answers.option.value",
                      0
                    ]
                  }
                }
              }
            },
            // Second grouping to get the total sum of weights and collect all variables
            {
              $group: {
                _id: null,
                totalWeight: { $sum: "$weight" },
                variables: {
                  $push: {
                    weight: "$weight",
                    value: "$value"
                  }
                }
              }
            },
            // Project only the required fields
            {
              $project: {
                _id: 0,
                totalWeight: 1,
                variables: 1
              }
            }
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
      
          // 4. Save the precomputed result to the database and update the cache
          precomputed = await PrecomputedImprintRepository.save(examId, imprintId, score);
          await setCache(cacheKey, score);
      
          return score;
        } catch (error) {
          logger.error(error);
          throw new ImprintCalculationFailedError();
        }
      }
      
      
      
      
    
      /**
       * @description Calculate imprint for each exam
       * @param {String} imprintId
       * @param {String} examId
       * @returns {Promise<Number>}
       */
      // async calculateImprintValue(imprintId, examId) {
      //   const cacheKey = `${examId}_${imprintId}`;
      //   try {
      //     // Check cache
      //     const cachedData = await getCache(cacheKey);
      //     if (cachedData) {
      //       return cachedData;
      //     }
    
      //     // Step 1: Retrieve all variables
      //     const variables = await Variable.find({ imprintId }).lean();
      //     const variableMap = new Map();
      //     variables.forEach((variable) => {
      //       variableMap.set(variable._id.toString(), {
      //         ...variable,
      //         children: [],
      //         weight: variable.defaultWeight || 0,
      //         value: 0,
      //       });
      //     });
    
      //     // Step 3: Retrieve leaf variables and their questions/answers
      //     const leafVariables = variables.filter((variable) => variable.children.length === 0);
      //     const questionIds = leafVariables.map((v) => v._id);
      //     const questions = await Question.find({ variableId: { $in: questionIds } }).lean();
      //     const answerIds = questions.map((q) => q._id);
      //     const answers = await Answer.find({ questionId: { $in: answerIds }, examId }).lean();
      //     const optionIds = answers.map((a) => a.optionId);
      //     const options = await Option.find({ _id: { $in: optionIds } }).lean();
      //     const optionMap = new Map(options.map((option) => [option._id.toString(), option]));
    
      //     // Calculate weight/value for each leaf variable
      //     leafVariables.forEach((variable) => {
      //       const variableQuestions = questions.filter(
      //         (q) => q.variableId.toString() === variable._id.toString()
      //       );
      //       const variableAnswers = variableQuestions.map((q) =>
      //         answers.find((a) => a.questionId.toString() === q._id.toString())
      //       );
    
      //       variableAnswers.forEach((answer) => {
      //         if (answer) {
      //           const option = optionMap.get(answer.optionId.toString());
      //           if (option) {
      //             const originalQ = questions.find((q) => q._id.toString() === answer.questionId.toString());
      //             if (originalQ && originalQ.weighting) {
      //               variable.weight = option.value;
      //             } else {
      //               variable.value = option.value;
      //             }
      //           }
      //         }
      //       });
      //     });
    
      //     const totalWeight = leafVariables.reduce((sum, variable) => sum + variable.weight, 0);
    
      //     let score = Math.ceil(
      //       (leafVariables.reduce((sum, variable) => {
      //         return sum + (variable.weight / totalWeight) * variable.value;
      //       }, 0) /
      //         7) *
      //         1216
      //     );
    
      //     if (isNaN(score)) score = 0;
    
      //     await setCache(cacheKey, score);
      //     return score;
      //   } catch (error) {
      //     logger.error(error);
      //     throw new ImprintCalculationFailedError();
      //   }
      // }
    
      /**
       * @description Get confidence index to the exam
       * @param {String} examId
       * @returns {Promise<Number>}
       */
      async getConfidenceIndex(examId) {
        try {
          const cacheKey = `${examId}_cci`;
          const cachedData = await getCache(cacheKey);
          if (cachedData) {
            return cachedData;
          }
      
          // Get all imprints
          const imprints = await Imprint.find();
      
          // Calculate each imprint's score concurrently
          const scores = await Promise.all(
            imprints.map(imprint => this.calculateImprintValue(imprint.id, examId))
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
              category
            };
            return acc;
          }, {});
      
          const result = {
            imprintScores,   // Each imprint + category
            confidenceIndex: cci // Sum of all imprint scores
          };
      
          await setCache(cacheKey, result);
          return result;
        } catch (error) {
          logger.error(error);
          throw new CiiCalculationError();
        }
      }
      

      determineCategory(score) {
        // `score` is already a final rating (0 to 1216),
        // so we don't do the formula again.
        const rating = score;
      
        // Check if rating is less than or equal to each threshold in ascending order.
        for (const catObj of Marginal_Category) {
          if (rating <= catObj.threshold) {
            return catObj.name;
          }
        }
      
        // If for some reason rating goes above 1216, default to highest:
        return "Ultimate";
      }
    
      
    
      /**
       * @description Calculate imprint statistics for all exams
       * @returns {Promise<Array>}
       */
      async calculateImprintStatisticsForAllExams() {
        try {
          // Step 1: Retrieve all exams and imprints in parallel
          const [exams, imprints] = await Promise.all([Exam.find().lean(), Imprint.find().lean()]);
    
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
                  const value = await this.calculateImprintValue(imprint._id, examId);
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
          const imprintStatistics = Array.from(imprintValuesMap.entries()).map(([imprint, values]) => {
            const validValues = values.filter((value) => !isNaN(value));
            const minValue = Math.min(...validValues);
            const maxValue = Math.max(...validValues);
            const averageValue = validValues.reduce((sum, val) => sum + val, 0) / validValues.length;
    
            return {
              imprint,
              minValue,
              maxValue,
              averageValue,
            };
          });
    
          return imprintStatistics;
        } catch (error) {
          logger.error('Erreur lors du calcul des statistiques des empreintes pour tous les examens:', error);
          throw new StatisticsCalculationError();
        }
      }
    
      /**
       * @description Get value for each imprint in the exam
       * @param {String} examId
       * @returns {Promise<Array>}
       */
      async getValueToEachImprint(examId){
        try {
            let imprints = await Imprint.find();
            imprints = imprints.sort((a, b) => {
                if (a.number > b.number)
                    return 1;
                else
                    return -1;
            })
            logger.info("Imprint sorted" ,imprints)
            let response = [];

            await Promise.all(imprints.map(async (imprint) => {
                const exam = await Exam.findById(examId);
                logger.info('Exam find out/////////////////////////////////////////////////////', exam,)
                const person = await Person.findById(exam.personId);
                await this.calculateImprintValue(imprint.id, examId).then(value => {
                    response.push({imprint, value});
                });

            })).then(async value => {
                //await Helper.combinePdfs("./public/certificats/imprints/"+examId, "./public/certificats/imprints-fusion/"+examId+".pdf")
            });
            response = response.sort((a, b) => {
                if (a.imprint.number > b.imprint.number)
                    return 1;
                else
                    return -1;
            })
            let imprintsValues = [];
            response.forEach(item => {
                imprintsValues.push(item.value)
            });
             return imprintsValues;
        } catch (error) {
            logger.info(error)
            throw new VariablesFetchError();
        }
    }
    
      /**
       * @description Print certificates for exam
       * @param {String} examId
       * @returns {Promise<Array>}
       */
      async printCertificate(examId,isoCode) {
        try {
          let imprints = await Imprint.find();
          imprints = imprints.sort((a, b) => {
              if (a.number > b.number)
                  return 1;
              else
                  return -1;
          })
          logger.info("Imprint sorted" ,imprints)
          let response = [];

          await Promise.all(imprints.map(async (imprint) => {
              const exam = await Exam.findById(examId);
              const person = await Person.findById(exam.personId);
              await this.calculateImprintValue(imprint.id, examId).then(async (value) => {
                  const institution = await examService.getInstitutionByExamId(examId);

                  const basePathGrades = './public/grades'
                  let gradeLogo = basePathGrades + '/1.PNG';
                  if(value > 0 && value < 174)
                    gradeLogo = basePathGrades + '/1.PNG';
                  if(value > 175 && value < 195)
                    gradeLogo = basePathGrades + '/2.PNG';
                  if(value > 196 && value < 386)
                      gradeLogo = basePathGrades + '/3.PNG';
                  if(value > 387 && value < 577)
                      gradeLogo = basePathGrades + '/4.PNG';
                  if(value > 578 && value < 896)
                      gradeLogo = basePathGrades + '/5.PNG';
                  if(value > 897 && value < 1215)
                      gradeLogo = basePathGrades + '/6.PNG';
                  if(value >= 1215 && value < 1217)
                      gradeLogo = basePathGrades + '/7.PNG';
                  logger.info(gradeLogo, value)
                  Helper.exportCertificatExamAsPdf({
                   date: Helper.formatDate(new Date()),
                   dateExpiration: Helper.formatDate(Helper.addYearsToDate(new Date(),1)),
                   lastname: person.name,
                   firstname: '',
                   formation: imprint.name + ' imprint',
                   points: value,
                   qrcode: Helper.imageFileToBase64('./public/qrcode/'+ imprint.name + '_' +examId+'_'+person._id+'.png'),
                   logoentetegauche: institution.customization.logo,
                   logoentetedroit: Helper.imageFileToBase64('./public/logos/wellbin.PNG'),
                   diamantlogo: Helper.imageFileToBase64(gradeLogo),
                   humanbetlogo: Helper.imageFileToBase64('./public/logos/humanbet_logo.jpg'),
                   mmlogo: Helper.imageFileToBase64('./public/logos/mm_logo.jpg'),
                   signature1: Helper.imageFileToBase64('./public/logos/signaturebossou.PNG'),
                   signature2: Helper.imageFileToBase64('./public/logos/signaturemondo.PNG'),
                  }, examId, imprint.name, person._id)

                  response.push({imprint, value});
              });

          }));
          response = response.sort((a, b) => {
              if (a.imprint.number > b.imprint.number)
                  return 1;
              else
                  return -1;
          })
          let imprintsValues = [];
          response.forEach(item => {
              imprintsValues.push(item.value)
          });
          return imprintsValues;
      } catch (error) {
          logger.error(error)
          throw new FileGenerationError();
      }
      }
    
      async buildVariableTreeForImprint(imprintId, examId) {
        try {
            const imprint = await Imprint.findById(imprintId);
            // Étape 1 : Récupérer toutes les variables associées à l'empreinte
            const variables = await Variable.find({ imprintId }).lean();
            const variableMap = new Map();

            // Créer une map pour un accès rapide par ID
            variables.forEach(variable => {
                variableMap.set(variable._id.toString(), {
                    ...variable,
                    children: [],
                    value: 0
                });
            });

            // Étape 2 : Construire la structure de l'arbre
            const rootVariables = [];
            variables.forEach(variable => {
                if (variable.parent) {
                    const parentVariable = variableMap.get(variable.parent.toString());
                    if (parentVariable) {
                        parentVariable.children.push(variableMap.get(variable._id.toString()));
                    }
                } else {
                    rootVariables.push(variableMap.get(variable._id.toString()));
                }
            });

            const profilId = await examService.getUsagerProfileByExamId(examId)
            // Étape 3 : Récupérer toutes les questions et réponses en une seule requête
            const questions = await Question.find({ variableId: { $in: variables.map(v => v._id) }, weighting: false, profilId }).lean();
            const answers = await Answer.find({ questionId: { $in: questions.map(q => q._id) }, examId }).lean();

            // Créer une map pour les options par ID
            const options = await Option.find({ _id: { $in: answers.map(a => a.optionId) } }).lean();
            const optionMap = new Map(options.map(option => [option._id.toString(), option]));

            // Étape 4 : Calculer les valeurs des variables feuilles
            let countAnswer = 0;
            const leafVariables = variables.filter(variable => !variable.children.length);

            leafVariables.forEach(variable => {
                const variableQuestions = questions.filter(q => q.variableId.toString() === variable._id.toString());
                const variableAnswers = variableQuestions.map(q => answers.find(a => a.questionId.toString() === q._id.toString()));
                const values = variableAnswers.map(answer => {
                    if (answer) {
                        countAnswer++;
                        const option = optionMap.get(answer.optionId.toString());
                        return option ? option.value : 0;
                    }
                    return 0;
                });

                // Calcul de la valeur de la variable feuille
                variableMap.get(variable._id.toString()).value = Math.ceil(values.reduce((sum, val) => sum + val, 0) / values.length);
            });

            if (countAnswer === leafVariables.length) {
                console.log("Completed");
            }

            // Étape 5 : Calculer les valeurs des variables parentales
            function calculateParentValues(variable) {
                if (variable.children.length > 0) {
                    variable.children.forEach(calculateParentValues);

                    const totalValue = variable.children.reduce((sum, child) => sum + child.value, 0);
                    variable.value = Math.ceil(totalValue / variable.children.length);
                }
            }
            rootVariables.forEach(calculateParentValues);


// Étape 6 : Construire le sous-arbre avec les variables racines et leurs feuilles
            function getRootWithFirstChildren(variable) {
                return {
                    ...variable,
                    children: variable.children
                };
            }
            const variablesResponse = rootVariables.map(getRootWithFirstChildren)
            // Retourner les variables racines avec uniquement leurs feuilles
            if (variablesResponse.length > 0) {
                Helper.exportDashboardExamAsPdf({
                    date: Helper.formatDate(new Date()),
                    dateExpiration: Helper.formatDate(Helper.addYearsToDate(new Date(), 1)),
                    imprintName: imprint.name + ' imprint',
                    variables: variablesResponse,
                    //diamantlogo: this.imageFileToBase64('./public/logos/diamant_logo.jpg'),
                    imprintIsAvailable: ((countAnswer === leafVariables.length) && leafVariables.length > 0)
                }, examId, imprint.name).then(() => {
                })
            }


            return {
                isAvailable: ((countAnswer === leafVariables.length) && leafVariables.length > 0),
                variables: variablesResponse
            };
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

      /**
       * @description Get available exam
       * @param {String} examId
       * @returns {Promise<Boolean>}
       */
      async getAvailableExam(examId,isoCode) {
        try {
          const imprints = await Imprint.find();
          let response = [];
    
          await Promise.all(
            imprints.map(async (imprint) => {
              const { isAvailable } = await this.buildVariableTreeForImprint(imprint.id, examId,isoCode);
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
       * @param {String} personId
       * @returns {Promise<Object>}
       */
      async getDatasForEachExamOfInstitution(institutionId, personId) {
        try {
            const exams = await examService.getExamsByPersonAndInstitution(personId, institutionId);
            const companyInfos = await companyService.getCompanyByPersonId(personId)
            logger.info("exam",exams)
            const evolution = [];
            const indexValues = [];
            let imprintsData = [];
            await Promise.all(exams.map(async (value) => {
                let imprints = await this.getValueToEachImprint(value._id);
                const cii = imprints.reduce((sum, value) => sum + value, 0);
                indexValues.push({date: Helper.formatDate(value.createdAt), value: cii})
                evolution.push({imprints, date: Helper.formatDate(value.createdAt)})
            }));
            let i = 0;
            evolution.forEach(item => {
                item.imprints.forEach((imprint, index) => {
                    if (!imprintsData[index]) {
                        imprintsData[index] = [];
                    }
                    imprintsData[index].push({date: item.date, value: imprint});
                });


            })
           logger.info(personId, institutionId)
            const latestExam = await examService.getLatestExamByPersonAndInstitution(personId, institutionId);
            logger.info("last exam", latestExam)
            const examDetails = await examService.getExamById(latestExam._id);
            examDetails.company = companyInfos.name;
            const imprintValue = await this.getValueToEachImprint(latestExam._id);
            const variableTree = await this.buildVariableTree(latestExam._id);
            return {examDetails, evolution: {indexValues, imprintsData}, imprintValue, variableTree, company: companyInfos};
        } catch (error) {
            logger.error("Error During Fetch",error)
            throw new NoDataAvailableError();
        }
    }

    
      /**
       * @description Get data for each exam of a person
       * @param {String} personId
       * @returns {Promise<Object>}
       */
      async getDatasForEachExamOfPerson(personId) {
        try {
          const exams = await examService.getExamByPersonId(personId);
          logger.log('info', '////////////////////////////////////////////////////////////// ' + JSON.stringify(exams));
          const evolution = [];
          const indexValues = [];
          let imprintsData = [];
    
          await Promise.all(
            exams.map(async (value) => {
              let imprints = await this.getValueToEachImprint(value.exam._id);
              const cii = imprints.reduce((sum, val) => sum + val, 0);
              indexValues.push({ date: Helper.formatDate(value.exam.createdAt), value: cii });
              evolution.push({ imprints, date: Helper.formatDate(value.exam.createdAt) });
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
    
          const latestExam = await examService.getLatestExam(personId);
          const examDetails = await examService.getExamById(latestExam._id);
          const imprintValue = await this.getValueToEachImprint(latestExam._id);
          const variableTree = await this.buildVariableTree(latestExam._id);
    
          return { examDetails, evolution: { indexValues, imprintsData }, imprintValue, variableTree };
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
      async getFiles(examId,isoCode) {
        try {
          await this.printCertificate(examId,isoCode).then(async (value) => {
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
            return subcategoryImprintRepository.findImprintIdsBySubcategoryId(subcategoryId);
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
            return QuestionTranslation.find({ questionId: { $in: questionIds }, languageId });
        }
    
        async isVariableEvaluated(variableId, examId) {
            return ExamState.exists({ variableId, examId });
        }

        // Retrieve imprint IDs associated with a subcategory
    async getImprintIdsBySubcategoryId(subcategoryId) {
        return subcategoryImprintRepository.getImprintIdBySubcategoryId(subcategoryId);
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
            languageId
        });
        return translation ? translation.label : null;
    }

    
    // Fetch IDs of variables already answered in the exam
    async findAnsweredVariableIds(examId) {
        return ExamState.find({ examId }).distinct('variableId');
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
    async getLatestExamByPersonId(personId) {
        return Exam.findOne({ personId }).sort({ createdAt: -1 }).lean();
    }

    // Fetch exam details by exam ID
    async getExamById(examId) {
        return Exam.findById(examId).lean();
    }

    // Fetch all imprints
    async getAllImprints() {
        return Imprint.find().sort({ number: 1 }).lean();
    }

   
    // Fetch person by ID
    async getPersonById(personId) {
        return Person.findById(personId).lean();
    }
  
}



const imprintRepository = new ImprintRepository();
module.exports = imprintRepository;


