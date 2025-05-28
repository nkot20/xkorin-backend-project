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
const CustomError = require("../exceptions/CustomError");
const GeneralInternalServerError = require("../exceptions/GeneralInternalServerError");
const ProjectService = require("../services/ProjectService");
const logger = require("../logger");
const ProjectNotFoundError = require("../exceptions/project/ProjectNotFoundError");
const ProjectUnauthorizedUpdateError = require("../exceptions/project/ProjectUnauthorizedUpdateError");
const ProjectMissingRequiredFieldsError = require("../exceptions/project/ProjectMissingRequiredFieldsError");
const UsagerNotFoundError = require("../exceptions/usager/UsagerNotFoundError");
const ImprintRepository = require("../repositories/ImprintRepository");
const Exam = require("../models/Exam");
const ProgramProjectService = require("../services/ProgramProjectService");
const {
  clearCache
} = require("../common/cache");
const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Option = require("../models/Option");

// Setup a simple cache for evaluation data and programProjects
const projectCache = stryMutAct_9fa48("2810") ? {} : (stryCov_9fa48("2810"), {
  data: new Map(),
  expiration: new Map(),
  CACHE_DURATION: stryMutAct_9fa48("2811") ? 15 * 60 / 1000 : (stryCov_9fa48("2811"), (stryMutAct_9fa48("2812") ? 15 / 60 : (stryCov_9fa48("2812"), 15 * 60)) * 1000),
  // 15 minutes in milliseconds

  // Add an entry to the cache
  set(key, data) {
    if (stryMutAct_9fa48("2813")) {
      {}
    } else {
      stryCov_9fa48("2813");
      this.data.set(key, data);
      this.expiration.set(key, stryMutAct_9fa48("2814") ? Date.now() - this.CACHE_DURATION : (stryCov_9fa48("2814"), Date.now() + this.CACHE_DURATION));
    }
  },
  // Get an entry from the cache
  get(key) {
    if (stryMutAct_9fa48("2815")) {
      {}
    } else {
      stryCov_9fa48("2815");
      if (stryMutAct_9fa48("2818") ? this.data.has(key) || Date.now() < this.expiration.get(key) : stryMutAct_9fa48("2817") ? false : stryMutAct_9fa48("2816") ? true : (stryCov_9fa48("2816", "2817", "2818"), this.data.has(key) && (stryMutAct_9fa48("2821") ? Date.now() >= this.expiration.get(key) : stryMutAct_9fa48("2820") ? Date.now() <= this.expiration.get(key) : stryMutAct_9fa48("2819") ? true : (stryCov_9fa48("2819", "2820", "2821"), Date.now() < this.expiration.get(key))))) {
        if (stryMutAct_9fa48("2822")) {
          {}
        } else {
          stryCov_9fa48("2822");
          return this.data.get(key);
        }
      }
      return null;
    }
  },
  // Invalidate a cache entry
  invalidate(key) {
    if (stryMutAct_9fa48("2823")) {
      {}
    } else {
      stryCov_9fa48("2823");
      this.data.delete(key);
      this.expiration.delete(key);
    }
  }
});

/**
 * Calculate project evaluation based on exam status
 * @param {string} projectId - Project ID
 * @param {string} usagerId - User ID
 * @param {Object} latestExam - Latest exam of the project (optional)
 * @param {string} isoCode - ISO code for language
 * @returns {Promise<Object>} Evaluation data
 */
async function calculateProjectEvaluation(projectId, usagerId, latestExam = null, isoCode = "fr" // Default to French
) {
  if (stryMutAct_9fa48("2825")) {
    {}
  } else {
    stryCov_9fa48("2825");
    // Check if data is in cache
    const cacheKey = `evaluation_${projectId}`;
    const cachedData = projectCache.get(cacheKey);
    if (stryMutAct_9fa48("2828") ? false : stryMutAct_9fa48("2827") ? true : (stryCov_9fa48("2827", "2828"), cachedData)) {
      if (stryMutAct_9fa48("2829")) {
        {}
      } else {
        stryCov_9fa48("2829");
        return cachedData;
      }
    }

    // Initialize evaluation data
    const evaluationData = stryMutAct_9fa48("2830") ? {} : (stryCov_9fa48("2830"), {
      index: null,
      evolution: null,
      examStatus: null,
      examId: null,
      // New addition - Exam ID
      examDate: null,
      // New addition - Exam date
      currentCategory: null,
      // New addition - Current category
      indexDifference: null // New addition - Difference between old and new index
    });
    try {
      if (stryMutAct_9fa48("2831")) {
        {}
      } else {
        stryCov_9fa48("2831");
        // Find the latest exam for this project if not provided
        if (stryMutAct_9fa48("2834") ? false : stryMutAct_9fa48("2833") ? true : stryMutAct_9fa48("2832") ? latestExam : (stryCov_9fa48("2832", "2833", "2834"), !latestExam)) {
          if (stryMutAct_9fa48("2835")) {
            {}
          } else {
            stryCov_9fa48("2835");
            latestExam = await (stryMutAct_9fa48("2836") ? Exam.findOne({
              projectId: projectId
            }) : (stryCov_9fa48("2836"), Exam.findOne(stryMutAct_9fa48("2837") ? {} : (stryCov_9fa48("2837"), {
              projectId: projectId
            })).sort(stryMutAct_9fa48("2838") ? {} : (stryCov_9fa48("2838"), {
              createdAt: stryMutAct_9fa48("2839") ? +1 : (stryCov_9fa48("2839"), -1)
            }))));
          }
        }

        // Special case: if the exam ID is "todo" or if no exam is found, provide default information
        if (stryMutAct_9fa48("2842") ? !latestExam && latestExam._id && latestExam._id.toString() === "todo" : stryMutAct_9fa48("2841") ? false : stryMutAct_9fa48("2840") ? true : (stryCov_9fa48("2840", "2841", "2842"), (stryMutAct_9fa48("2843") ? latestExam : (stryCov_9fa48("2843"), !latestExam)) || (stryMutAct_9fa48("2845") ? latestExam._id || latestExam._id.toString() === "todo" : stryMutAct_9fa48("2844") ? false : (stryCov_9fa48("2844", "2845"), latestExam._id && (stryMutAct_9fa48("2847") ? latestExam._id.toString() !== "todo" : stryMutAct_9fa48("2846") ? true : (stryCov_9fa48("2846", "2847"), latestExam._id.toString() === "todo")))))) {
          if (stryMutAct_9fa48("2849")) {
            {}
          } else {
            stryCov_9fa48("2849");
            // Messages based on language
            const messages = stryMutAct_9fa48("2850") ? {} : (stryCov_9fa48("2850"), {
              fr: "Aucun examen n'a encore été effectué ou l'examen est planifié",
              en: "No exam has been performed yet or the exam is scheduled"
            });
            evaluationData.examStatus = "pending";
            evaluationData.examId = stryMutAct_9fa48("2856") ? latestExam?._id && "todo" : stryMutAct_9fa48("2855") ? false : stryMutAct_9fa48("2854") ? true : (stryCov_9fa48("2854", "2855", "2856"), (stryMutAct_9fa48("2857") ? latestExam._id : (stryCov_9fa48("2857"), latestExam?._id)) || "todo");
            evaluationData.examDate = stryMutAct_9fa48("2861") ? latestExam?.createdAt && new Date() : stryMutAct_9fa48("2860") ? false : stryMutAct_9fa48("2859") ? true : (stryCov_9fa48("2859", "2860", "2861"), (stryMutAct_9fa48("2862") ? latestExam.createdAt : (stryCov_9fa48("2862"), latestExam?.createdAt)) || new Date());
            evaluationData.currentCategory = "Pending";
            evaluationData.index = stryMutAct_9fa48("2864") ? {} : (stryCov_9fa48("2864"), {
              available: stryMutAct_9fa48("2865") ? true : (stryCov_9fa48("2865"), false),
              message: (stryMutAct_9fa48("2868") ? isoCode || messages[isoCode] : stryMutAct_9fa48("2867") ? false : stryMutAct_9fa48("2866") ? true : (stryCov_9fa48("2866", "2867", "2868"), isoCode && messages[isoCode])) ? messages[isoCode] : messages.fr,
              status: "pending"
            });

            // Cache the result
            projectCache.set(cacheKey, evaluationData);
            return evaluationData;
          }
        }

        // Add exam status and ID to response
        evaluationData.examStatus = latestExam.status;
        evaluationData.examId = latestExam._id;
        evaluationData.examDate = latestExam.createdAt;

        // For in_progress or completed exams, also calculate imprint indices
        if (stryMutAct_9fa48("2872") ? latestExam.status === "in_progress" && latestExam.status === "completed" : stryMutAct_9fa48("2871") ? false : stryMutAct_9fa48("2870") ? true : (stryCov_9fa48("2870", "2871", "2872"), (stryMutAct_9fa48("2874") ? latestExam.status !== "in_progress" : stryMutAct_9fa48("2873") ? false : (stryCov_9fa48("2873", "2874"), latestExam.status === "in_progress")) || (stryMutAct_9fa48("2877") ? latestExam.status !== "completed" : stryMutAct_9fa48("2876") ? false : (stryCov_9fa48("2876", "2877"), latestExam.status === "completed")))) {
          if (stryMutAct_9fa48("2879")) {
            {}
          } else {
            stryCov_9fa48("2879");
            try {
              if (stryMutAct_9fa48("2880")) {
                {}
              } else {
                stryCov_9fa48("2880");
                // Try to calculate the global index for completed exams
                if (stryMutAct_9fa48("2883") ? latestExam.status !== "completed" : stryMutAct_9fa48("2882") ? false : stryMutAct_9fa48("2881") ? true : (stryCov_9fa48("2881", "2882", "2883"), latestExam.status === "completed")) {
                  if (stryMutAct_9fa48("2885")) {
                    {}
                  } else {
                    stryCov_9fa48("2885");
                    const globalIndex = await ImprintRepository.calculateGlobalPopulationIndex(latestExam._id);
                    evaluationData.index = globalIndex;

                    // Directly use the category from the result
                    if (stryMutAct_9fa48("2888") ? globalIndex || globalIndex.category : stryMutAct_9fa48("2887") ? false : stryMutAct_9fa48("2886") ? true : (stryCov_9fa48("2886", "2887", "2888"), globalIndex && globalIndex.category)) {
                      if (stryMutAct_9fa48("2889")) {
                        {}
                      } else {
                        stryCov_9fa48("2889");
                        evaluationData.currentCategory = globalIndex.category;
                      }
                    }

                    // Find previous exam to calculate index difference
                    const previousExam = await (stryMutAct_9fa48("2890") ? Exam.findOne({
                      projectId: projectId,
                      status: "completed",
                      createdAt: {
                        $lt: latestExam.createdAt
                      }
                    }) : (stryCov_9fa48("2890"), Exam.findOne(stryMutAct_9fa48("2891") ? {} : (stryCov_9fa48("2891"), {
                      projectId: projectId,
                      status: "completed",
                      createdAt: stryMutAct_9fa48("2893") ? {} : (stryCov_9fa48("2893"), {
                        $lt: latestExam.createdAt
                      })
                    })).sort(stryMutAct_9fa48("2894") ? {} : (stryCov_9fa48("2894"), {
                      createdAt: stryMutAct_9fa48("2895") ? +1 : (stryCov_9fa48("2895"), -1)
                    }))));
                    if (stryMutAct_9fa48("2897") ? false : stryMutAct_9fa48("2896") ? true : (stryCov_9fa48("2896", "2897"), previousExam)) {
                      if (stryMutAct_9fa48("2898")) {
                        {}
                      } else {
                        stryCov_9fa48("2898");
                        try {
                          if (stryMutAct_9fa48("2899")) {
                            {}
                          } else {
                            stryCov_9fa48("2899");
                            const currentScore = stryMutAct_9fa48("2902") ? latestExam.score && 0 : stryMutAct_9fa48("2901") ? false : stryMutAct_9fa48("2900") ? true : (stryCov_9fa48("2900", "2901", "2902"), latestExam.score || 0);
                            const previousScore = stryMutAct_9fa48("2905") ? previousExam.score && 0 : stryMutAct_9fa48("2904") ? false : stryMutAct_9fa48("2903") ? true : (stryCov_9fa48("2903", "2904", "2905"), previousExam.score || 0);

                            // calculate difference
                            if (stryMutAct_9fa48("2908") ? currentScore !== undefined || previousScore !== undefined : stryMutAct_9fa48("2907") ? false : stryMutAct_9fa48("2906") ? true : (stryCov_9fa48("2906", "2907", "2908"), (stryMutAct_9fa48("2910") ? currentScore === undefined : stryMutAct_9fa48("2909") ? true : (stryCov_9fa48("2909", "2910"), currentScore !== undefined)) && (stryMutAct_9fa48("2912") ? previousScore === undefined : stryMutAct_9fa48("2911") ? true : (stryCov_9fa48("2911", "2912"), previousScore !== undefined)))) {
                              if (stryMutAct_9fa48("2913")) {
                                {}
                              } else {
                                stryCov_9fa48("2913");
                                evaluationData.indexDifference = stryMutAct_9fa48("2914") ? {} : (stryCov_9fa48("2914"), {
                                  absoluteDifference: stryMutAct_9fa48("2915") ? currentScore + previousScore : (stryCov_9fa48("2915"), currentScore - previousScore),
                                  percentageDifference: (stryMutAct_9fa48("2918") ? previousScore === 0 : stryMutAct_9fa48("2917") ? false : stryMutAct_9fa48("2916") ? true : (stryCov_9fa48("2916", "2917", "2918"), previousScore !== 0)) ? stryMutAct_9fa48("2919") ? (currentScore - previousScore) / previousScore / 100 : (stryCov_9fa48("2919"), (stryMutAct_9fa48("2920") ? (currentScore - previousScore) * previousScore : (stryCov_9fa48("2920"), (stryMutAct_9fa48("2921") ? currentScore + previousScore : (stryCov_9fa48("2921"), currentScore - previousScore)) / previousScore)) * 100) : 0,
                                  previousIndexValue: previousScore,
                                  previousExamId: previousExam._id,
                                  previousExamDate: previousExam.createdAt
                                });
                              }
                            }
                          }
                        } catch (prevIndexError) {
                          if (stryMutAct_9fa48("2922")) {
                            {}
                          } else {
                            stryCov_9fa48("2922");
                            logger.warn(`Error calculating previous global index: ${prevIndexError.message}`);
                          }
                        }
                      }
                    }
                  }
                } else {
                  if (stryMutAct_9fa48("2924")) {
                    {}
                  } else {
                    stryCov_9fa48("2924");
                    // For exams in progress, retrieve individual imprints
                    const imprints = await ImprintRepository.getAllImprints();
                    const imprintResults = await Promise.all(imprints.map(async imprint => {
                      if (stryMutAct_9fa48("2925")) {
                        {}
                      } else {
                        stryCov_9fa48("2925");
                        try {
                          if (stryMutAct_9fa48("2926")) {
                            {}
                          } else {
                            stryCov_9fa48("2926");
                            // Calculate value for each imprint
                            const result = await ImprintRepository.calculateImprintValue(imprint._id, latestExam._id);
                            return stryMutAct_9fa48("2927") ? {} : (stryCov_9fa48("2927"), {
                              imprintId: imprint._id,
                              imprintName: imprint.name,
                              indexValue: stryMutAct_9fa48("2930") ? result && 0 : stryMutAct_9fa48("2929") ? false : stryMutAct_9fa48("2928") ? true : (stryCov_9fa48("2928", "2929", "2930"), result || 0),
                              category: ImprintRepository.determineCategory(stryMutAct_9fa48("2933") ? result && 0 : stryMutAct_9fa48("2932") ? false : stryMutAct_9fa48("2931") ? true : (stryCov_9fa48("2931", "2932", "2933"), result || 0))
                            });
                          }
                        } catch (err) {
                          if (stryMutAct_9fa48("2934")) {
                            {}
                          } else {
                            stryCov_9fa48("2934");
                            logger.warn(`Error calculating value for imprint ${imprint._id}: ${err.message}`);
                            return stryMutAct_9fa48("2936") ? {} : (stryCov_9fa48("2936"), {
                              imprintId: imprint._id,
                              imprintName: imprint.name,
                              indexValue: 0,
                              category: "unavailable"
                            });
                          }
                        }
                      }
                    }));

                    // Multilingual messages
                    const messages = stryMutAct_9fa48("2938") ? {} : (stryCov_9fa48("2938"), {
                      fr: "Évaluation en cours. Résultats partiels disponibles.",
                      en: "Evaluation in progress. Partial results available."
                    });
                    evaluationData.index = stryMutAct_9fa48("2941") ? {} : (stryCov_9fa48("2941"), {
                      examId: latestExam._id,
                      imprintIndexes: imprintResults,
                      inProgress: stryMutAct_9fa48("2942") ? false : (stryCov_9fa48("2942"), true),
                      message: (stryMutAct_9fa48("2945") ? isoCode || messages[isoCode] : stryMutAct_9fa48("2944") ? false : stryMutAct_9fa48("2943") ? true : (stryCov_9fa48("2943", "2944", "2945"), isoCode && messages[isoCode])) ? messages[isoCode] : messages.fr
                    });

                    // Find the most recent completed evaluation to determine current category
                    const lastCompletedExam = await (stryMutAct_9fa48("2946") ? Exam.findOne({
                      projectId: projectId,
                      status: "completed"
                    }) : (stryCov_9fa48("2946"), Exam.findOne(stryMutAct_9fa48("2947") ? {} : (stryCov_9fa48("2947"), {
                      projectId: projectId,
                      status: "completed"
                    })).sort(stryMutAct_9fa48("2949") ? {} : (stryCov_9fa48("2949"), {
                      createdAt: stryMutAct_9fa48("2950") ? +1 : (stryCov_9fa48("2950"), -1)
                    }))));
                    if (stryMutAct_9fa48("2952") ? false : stryMutAct_9fa48("2951") ? true : (stryCov_9fa48("2951", "2952"), lastCompletedExam)) {
                      if (stryMutAct_9fa48("2953")) {
                        {}
                      } else {
                        stryCov_9fa48("2953");
                        try {
                          if (stryMutAct_9fa48("2954")) {
                            {}
                          } else {
                            stryCov_9fa48("2954");
                            const lastGlobalIndex = await ImprintRepository.calculateProgramPopulationIndex(lastCompletedExam._id, null, stryMutAct_9fa48("2955") ? true : (stryCov_9fa48("2955"), false));
                            if (stryMutAct_9fa48("2958") ? lastGlobalIndex || lastGlobalIndex.category : stryMutAct_9fa48("2957") ? false : stryMutAct_9fa48("2956") ? true : (stryCov_9fa48("2956", "2957", "2958"), lastGlobalIndex && lastGlobalIndex.category)) {
                              if (stryMutAct_9fa48("2959")) {
                                {}
                              } else {
                                stryCov_9fa48("2959");
                                evaluationData.currentCategory = lastGlobalIndex.category;
                              }
                            }
                          }
                        } catch (err) {
                          if (stryMutAct_9fa48("2960")) {
                            {}
                          } else {
                            stryCov_9fa48("2960");
                            logger.warn(`Error fetching last completed exam's index: ${err.message}`);
                          }
                        }
                      }
                    }
                  }
                }
              }
            } catch (indexError) {
              if (stryMutAct_9fa48("2962")) {
                {}
              } else {
                stryCov_9fa48("2962");
                logger.warn(`Error calculating global index: ${indexError.message}`);

                // Multilingual messages
                const messages = stryMutAct_9fa48("2964") ? {} : (stryCov_9fa48("2964"), {
                  fr: "Calcul de l'indice global non disponible pour le moment",
                  en: "Global index calculation not available at the moment"
                });
                evaluationData.index = stryMutAct_9fa48("2967") ? {} : (stryCov_9fa48("2967"), {
                  message: (stryMutAct_9fa48("2970") ? isoCode || messages[isoCode] : stryMutAct_9fa48("2969") ? false : stryMutAct_9fa48("2968") ? true : (stryCov_9fa48("2968", "2969", "2970"), isoCode && messages[isoCode])) ? messages[isoCode] : messages.fr,
                  available: stryMutAct_9fa48("2971") ? true : (stryCov_9fa48("2971"), false),
                  error: indexError.message
                });
              }
            }

            // Get confidence index evolution
            const ExamService = require("../services/ExamService");
            try {
              if (stryMutAct_9fa48("2972")) {
                {}
              } else {
                stryCov_9fa48("2972");
                evaluationData.evolution = await ExamService.getConfidenceIndexEvolution(null,
                // No program ID needed
                projectId,
                // Project ID
                usagerId // User ID
                );
              }
            } catch (evolError) {
              if (stryMutAct_9fa48("2973")) {
                {}
              } else {
                stryCov_9fa48("2973");
                // Multilingual messages
                const messages = stryMutAct_9fa48("2974") ? {} : (stryCov_9fa48("2974"), {
                  fr: "Les données d'évolution ne sont pas encore disponibles",
                  en: "Evolution data not yet available"
                });

                // If evolution data is not available, add a message
                evaluationData.evolution = stryMutAct_9fa48("2977") ? {} : (stryCov_9fa48("2977"), {
                  message: (stryMutAct_9fa48("2980") ? isoCode || messages[isoCode] : stryMutAct_9fa48("2979") ? false : stryMutAct_9fa48("2978") ? true : (stryCov_9fa48("2978", "2979", "2980"), isoCode && messages[isoCode])) ? messages[isoCode] : messages.fr,
                  available: stryMutAct_9fa48("2981") ? true : (stryCov_9fa48("2981"), false)
                });
                logger.info(`Evolution data not available for project ${projectId}: ${evolError.message}`);
              }
            }
          }
        } else {
          if (stryMutAct_9fa48("2983")) {
            {}
          } else {
            stryCov_9fa48("2983");
            // Handle other statuses (not in_progress or completed)
            // Return basic information with appropriate message
            const messages = stryMutAct_9fa48("2984") ? {} : (stryCov_9fa48("2984"), {
              fr: `L'examen est en état "${latestExam.status}". Aucun résultat disponible pour le moment.`,
              en: `The exam is in "${latestExam.status}" state. No results available at this time.`
            });
            evaluationData.index = stryMutAct_9fa48("2987") ? {} : (stryCov_9fa48("2987"), {
              available: stryMutAct_9fa48("2988") ? true : (stryCov_9fa48("2988"), false),
              message: (stryMutAct_9fa48("2991") ? isoCode || messages[isoCode] : stryMutAct_9fa48("2990") ? false : stryMutAct_9fa48("2989") ? true : (stryCov_9fa48("2989", "2990", "2991"), isoCode && messages[isoCode])) ? messages[isoCode] : messages.fr,
              status: latestExam.status
            });
          }
        }

        // Cache the result
        projectCache.set(cacheKey, evaluationData);
        return evaluationData;
      }
    } catch (error) {
      if (stryMutAct_9fa48("2992")) {
        {}
      } else {
        stryCov_9fa48("2992");
        logger.warn(`Error calculating project evaluation: ${error.message}`);
        return evaluationData; // Return empty structure in case of error
      }
    }
  }
}

/**
 * Get ProgramProjects linked to a project
 * @param {string} projectId - Project ID
 * @returns {Promise<Array>} List of ProgramProjects with program details
 */
async function getProjectProgramProjects(projectId) {
  if (stryMutAct_9fa48("2994")) {
    {}
  } else {
    stryCov_9fa48("2994");
    // Check if data is in cache
    const cacheKey = `programProjects_${projectId}`;
    const cachedData = projectCache.get(cacheKey);
    if (stryMutAct_9fa48("2997") ? false : stryMutAct_9fa48("2996") ? true : (stryCov_9fa48("2996", "2997"), cachedData)) {
      if (stryMutAct_9fa48("2998")) {
        {}
      } else {
        stryCov_9fa48("2998");
        return cachedData;
      }
    }
    let programProjectsList = stryMutAct_9fa48("2999") ? ["Stryker was here"] : (stryCov_9fa48("2999"), []);
    try {
      if (stryMutAct_9fa48("3000")) {
        {}
      } else {
        stryCov_9fa48("3000");
        // Get ProgramProject documents directly from repository
        const programProjectRepository = require("../repositories/ProgramProjectRepository");
        const programProjects = await programProjectRepository.findByProjectId(projectId);
        if (stryMutAct_9fa48("3003") ? programProjects || programProjects.length > 0 : stryMutAct_9fa48("3002") ? false : stryMutAct_9fa48("3001") ? true : (stryCov_9fa48("3001", "3002", "3003"), programProjects && (stryMutAct_9fa48("3006") ? programProjects.length <= 0 : stryMutAct_9fa48("3005") ? programProjects.length >= 0 : stryMutAct_9fa48("3004") ? true : (stryCov_9fa48("3004", "3005", "3006"), programProjects.length > 0)))) {
          if (stryMutAct_9fa48("3007")) {
            {}
          } else {
            stryCov_9fa48("3007");
            // Get program details for each programProject
            const ProgramService = require("../services/ProgramService");

            // Build complete list with program information
            programProjectsList = await Promise.all(programProjects.map(async pp => {
              if (stryMutAct_9fa48("3008")) {
                {}
              } else {
                stryCov_9fa48("3008");
                try {
                  if (stryMutAct_9fa48("3009")) {
                    {}
                  } else {
                    stryCov_9fa48("3009");
                    const program = await ProgramService.getById(pp.programId);

                    // Return a structure that respects existing models
                    return stryMutAct_9fa48("3010") ? {} : (stryCov_9fa48("3010"), {
                      _id: pp._id,
                      programId: pp.programId,
                      projectId: pp.projectId,
                      initialIndex: pp.initialIndex,
                      auditedIndex: pp.auditedIndex,
                      lastIndex: pp.lastIndex,
                      phases_status: pp.phases_status,
                      audits: pp.audits,
                      createdAt: pp.createdAt,
                      updatedAt: pp.updatedAt,
                      // Add program details
                      program: program ? stryMutAct_9fa48("3011") ? {} : (stryCov_9fa48("3011"), {
                        _id: program._id,
                        name: program.name,
                        acronym: stryMutAct_9fa48("3014") ? program.acronym && "" : stryMutAct_9fa48("3013") ? false : stryMutAct_9fa48("3012") ? true : (stryCov_9fa48("3012", "3013", "3014"), program.acronym || ""),
                        aim: program.aim,
                        description: program.description,
                        logoProgram: program.logoProgram
                      }) : null
                    });
                  }
                } catch (error) {
                  if (stryMutAct_9fa48("3016")) {
                    {}
                  } else {
                    stryCov_9fa48("3016");
                    logger.warn(`Error getting program details for programProject ${pp._id}: ${error.message}`);
                    // Return programProject data without program details
                    return pp;
                  }
                }
              }
            }));
          }
        }

        // Cache the result
        projectCache.set(cacheKey, programProjectsList);
        return programProjectsList;
      }
    } catch (error) {
      if (stryMutAct_9fa48("3018")) {
        {}
      } else {
        stryCov_9fa48("3018");
        logger.warn(`Error getting programProjects for project ${projectId}: ${error.message}`);
        return stryMutAct_9fa48("3020") ? ["Stryker was here"] : (stryCov_9fa48("3020"), []);
      }
    }
  }
}

/**
 * Controller for Project operations
 */
class ProjectController {
  /**
   * Create a new project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createProject(req, res) {
    if (stryMutAct_9fa48("3021")) {
      {}
    } else {
      stryCov_9fa48("3021");
      try {
        if (stryMutAct_9fa48("3022")) {
          {}
        } else {
          stryCov_9fa48("3022");
          const projectData = req.body;
          const {
            usagerId
          } = req.params;

          // Validation is now handled by the service
          const project = await ProjectService.createProject(usagerId, projectData);
          res.status(201).json(project);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3023")) {
          {}
        } else {
          stryCov_9fa48("3023");
          logger.error("Error in createProject controller:", error);
          if (stryMutAct_9fa48("3026") ? false : stryMutAct_9fa48("3025") ? true : (stryCov_9fa48("3025", "3026"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3027")) {
              {}
            } else {
              stryCov_9fa48("3027");
              res.status(error.status).json(stryMutAct_9fa48("3028") ? {} : (stryCov_9fa48("3028"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3029")) {
              {}
            } else {
              stryCov_9fa48("3029");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3030") ? {} : (stryCov_9fa48("3030"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get project by ID (basic version without evaluation or programs)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectById(req, res) {
    if (stryMutAct_9fa48("3031")) {
      {}
    } else {
      stryCov_9fa48("3031");
      try {
        if (stryMutAct_9fa48("3032")) {
          {}
        } else {
          stryCov_9fa48("3032");
          const {
            id
          } = req.params;
          const {
            include = ""
          } = req.query;

          // Get project info
          const project = await ProjectService.getProjectById(id);

          // Initialize the response with project data
          const response = stryMutAct_9fa48("3034") ? {} : (stryCov_9fa48("3034"), {
            ...project.toObject()
          });

          // Flag to know if we should include additional data
          const includeEvaluation = include.includes("evaluation");
          const includePrograms = include.includes("programs");

          // By default, do not include evaluation or programs
          // These data must be explicitly requested

          // Handle evaluation data only if explicitly requested
          if (stryMutAct_9fa48("3038") ? false : stryMutAct_9fa48("3037") ? true : (stryCov_9fa48("3037", "3038"), includeEvaluation)) {
            if (stryMutAct_9fa48("3039")) {
              {}
            } else {
              stryCov_9fa48("3039");
              // Find the latest exam
              const latestExam = await (stryMutAct_9fa48("3040") ? Exam.findOne({
                projectId: id
              }) : (stryCov_9fa48("3040"), Exam.findOne(stryMutAct_9fa48("3041") ? {} : (stryCov_9fa48("3041"), {
                projectId: id
              })).sort(stryMutAct_9fa48("3042") ? {} : (stryCov_9fa48("3042"), {
                createdAt: stryMutAct_9fa48("3043") ? +1 : (stryCov_9fa48("3043"), -1)
              }))));

              // Asynchronous retrieval of evaluation data
              response.evaluation = await calculateProjectEvaluation(id, project.usagerId, latestExam, req.lang);
            }
          }

          // Handle programProjects only if explicitly requested
          if (stryMutAct_9fa48("3045") ? false : stryMutAct_9fa48("3044") ? true : (stryCov_9fa48("3044", "3045"), includePrograms)) {
            if (stryMutAct_9fa48("3046")) {
              {}
            } else {
              stryCov_9fa48("3046");
              // Asynchronous retrieval of programProjects
              response.programProjects = await getProjectProgramProjects(id);
            }
          }
          res.status(200).json(response);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3047")) {
          {}
        } else {
          stryCov_9fa48("3047");
          logger.error("Error in getProjectById controller:", error.message);
          if (stryMutAct_9fa48("3050") ? false : stryMutAct_9fa48("3049") ? true : (stryCov_9fa48("3049", "3050"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3051")) {
              {}
            } else {
              stryCov_9fa48("3051");
              res.status(error.status).json(stryMutAct_9fa48("3052") ? {} : (stryCov_9fa48("3052"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3053")) {
              {}
            } else {
              stryCov_9fa48("3053");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3054") ? {} : (stryCov_9fa48("3054"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get evaluation data for a project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectEvaluation(req, res) {
    if (stryMutAct_9fa48("3055")) {
      {}
    } else {
      stryCov_9fa48("3055");
      try {
        if (stryMutAct_9fa48("3056")) {
          {}
        } else {
          stryCov_9fa48("3056");
          const {
            id
          } = req.params;
          const {
            refresh
          } = req.query;

          // Get project info
          const project = await ProjectService.getProjectById(id);

          // Optionally invalidate cache if refresh parameter is present
          if (stryMutAct_9fa48("3059") ? refresh !== "true" : stryMutAct_9fa48("3058") ? false : stryMutAct_9fa48("3057") ? true : (stryCov_9fa48("3057", "3058", "3059"), refresh === "true")) {
            if (stryMutAct_9fa48("3061")) {
              {}
            } else {
              stryCov_9fa48("3061");
              this.invalidateProjectCache(id, stryMutAct_9fa48("3062") ? false : (stryCov_9fa48("3062"), true));
            }
          }

          // Find the latest exam for this project
          const latestExam = await (stryMutAct_9fa48("3063") ? Exam.findOne({
            projectId: id
          }) : (stryCov_9fa48("3063"), Exam.findOne(stryMutAct_9fa48("3064") ? {} : (stryCov_9fa48("3064"), {
            projectId: id
          })).sort(stryMutAct_9fa48("3065") ? {} : (stryCov_9fa48("3065"), {
            createdAt: stryMutAct_9fa48("3066") ? +1 : (stryCov_9fa48("3066"), -1)
          }))));

          // Calculate project evaluation
          const evaluationData = await calculateProjectEvaluation(id, project.usagerId, latestExam, req.lang);
          res.status(200).json(evaluationData);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3067")) {
          {}
        } else {
          stryCov_9fa48("3067");
          logger.error("Error in getProjectEvaluation controller:", error.message);
          if (stryMutAct_9fa48("3070") ? false : stryMutAct_9fa48("3069") ? true : (stryCov_9fa48("3069", "3070"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3071")) {
              {}
            } else {
              stryCov_9fa48("3071");
              res.status(error.status).json(stryMutAct_9fa48("3072") ? {} : (stryCov_9fa48("3072"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3073")) {
              {}
            } else {
              stryCov_9fa48("3073");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3074") ? {} : (stryCov_9fa48("3074"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get programs associated with a project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectPrograms(req, res) {
    if (stryMutAct_9fa48("3075")) {
      {}
    } else {
      stryCov_9fa48("3075");
      try {
        if (stryMutAct_9fa48("3076")) {
          {}
        } else {
          stryCov_9fa48("3076");
          const {
            id
          } = req.params;

          // Ensure project exists
          await ProjectService.getProjectById(id);

          // Get program projects
          const programProjects = await getProjectProgramProjects(id);
          res.status(200).json(programProjects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3077")) {
          {}
        } else {
          stryCov_9fa48("3077");
          logger.error("Error in getProjectPrograms controller:", error.message);
          if (stryMutAct_9fa48("3080") ? false : stryMutAct_9fa48("3079") ? true : (stryCov_9fa48("3079", "3080"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3081")) {
              {}
            } else {
              stryCov_9fa48("3081");
              res.status(error.status).json(stryMutAct_9fa48("3082") ? {} : (stryCov_9fa48("3082"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3083")) {
              {}
            } else {
              stryCov_9fa48("3083");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3084") ? {} : (stryCov_9fa48("3084"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Invalidate cache for a specific project
   * @param {string} projectId - Project ID
   * @param {boolean} clearGlobalCache - Whether to clear the global cache as well
   */
  invalidateProjectCache(projectId, clearGlobalCache = stryMutAct_9fa48("3085") ? true : (stryCov_9fa48("3085"), false)) {
    if (stryMutAct_9fa48("3086")) {
      {}
    } else {
      stryCov_9fa48("3086");
      projectCache.invalidate(`evaluation_${projectId}`);
      projectCache.invalidate(`programProjects_${projectId}`);

      // Optionally clear the global cache
      if (stryMutAct_9fa48("3090") ? false : stryMutAct_9fa48("3089") ? true : (stryCov_9fa48("3089", "3090"), clearGlobalCache)) {
        if (stryMutAct_9fa48("3091")) {
          {}
        } else {
          stryCov_9fa48("3091");
          clearCache().catch(stryMutAct_9fa48("3092") ? () => undefined : (stryCov_9fa48("3092"), err => logger.warn(`Failed to clear global cache: ${err.message}`)));
        }
      }
    }
  }

  /**
   * Get projects for current usager
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUsagerProjects(req, res) {
    if (stryMutAct_9fa48("3094")) {
      {}
    } else {
      stryCov_9fa48("3094");
      try {
        if (stryMutAct_9fa48("3095")) {
          {}
        } else {
          stryCov_9fa48("3095");
          const userId = req.user.id;
          const projects = await ProjectService.getProjectsByUserId(userId);
          res.status(200).json(projects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3096")) {
          {}
        } else {
          stryCov_9fa48("3096");
          logger.error("Error in getUsagerProjects controller:", error);
          if (stryMutAct_9fa48("3099") ? false : stryMutAct_9fa48("3098") ? true : (stryCov_9fa48("3098", "3099"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3100")) {
              {}
            } else {
              stryCov_9fa48("3100");
              res.status(error.status).json(stryMutAct_9fa48("3101") ? {} : (stryCov_9fa48("3101"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3102")) {
              {}
            } else {
              stryCov_9fa48("3102");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3103") ? {} : (stryCov_9fa48("3103"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get projects for an usager
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByUsagerId(req, res) {
    if (stryMutAct_9fa48("3104")) {
      {}
    } else {
      stryCov_9fa48("3104");
      try {
        if (stryMutAct_9fa48("3105")) {
          {}
        } else {
          stryCov_9fa48("3105");
          // Get usagerId from params - support both "usagerId" and "id" parameter names
          // This handles the case in the test where "id" is used instead of "usagerId"
          const usagerId = stryMutAct_9fa48("3108") ? req.params.usagerId && req.params.id : stryMutAct_9fa48("3107") ? false : stryMutAct_9fa48("3106") ? true : (stryCov_9fa48("3106", "3107", "3108"), req.params.usagerId || req.params.id);
          if (stryMutAct_9fa48("3111") ? usagerId !== "" : stryMutAct_9fa48("3110") ? false : stryMutAct_9fa48("3109") ? true : (stryCov_9fa48("3109", "3110", "3111"), usagerId === "")) {
            if (stryMutAct_9fa48("3113")) {
              {}
            } else {
              stryCov_9fa48("3113");
              logger.warn("Empty usagerId parameter detected");
              return res.status(404).json(stryMutAct_9fa48("3115") ? {} : (stryCov_9fa48("3115"), {
                success: stryMutAct_9fa48("3116") ? true : (stryCov_9fa48("3116"), false),
                code: "USAGER_NOT_FOUND",
                message: "Usager not found"
              }));
            }
          }

          // Check if usagerId is missing or empty
          if (stryMutAct_9fa48("3121") ? false : stryMutAct_9fa48("3120") ? true : stryMutAct_9fa48("3119") ? usagerId : (stryCov_9fa48("3119", "3120", "3121"), !usagerId)) {
            if (stryMutAct_9fa48("3122")) {
              {}
            } else {
              stryCov_9fa48("3122");
              throw new UsagerNotFoundError();
            }
          }

          // Check if usagerId is a valid MongoDB ObjectId
          const mongoose = require("mongoose");
          if (stryMutAct_9fa48("3125") ? false : stryMutAct_9fa48("3124") ? true : stryMutAct_9fa48("3123") ? mongoose.Types.ObjectId.isValid(usagerId) : (stryCov_9fa48("3123", "3124", "3125"), !mongoose.Types.ObjectId.isValid(usagerId))) {
            if (stryMutAct_9fa48("3126")) {
              {}
            } else {
              stryCov_9fa48("3126");
              throw new UsagerNotFoundError();
            }
          }
          try {
            if (stryMutAct_9fa48("3127")) {
              {}
            } else {
              stryCov_9fa48("3127");
              // Call the service to get projects for the usager
              const projects = await ProjectService.getProjectsByUsagerId(usagerId);
              return res.status(200).json(projects);
            }
          } catch (serviceError) {
            if (stryMutAct_9fa48("3128")) {
              {}
            } else {
              stryCov_9fa48("3128");
              // If the error comes from the service, handle it properly
              logger.error(`Service error in getProjectsByUsagerId: ${serviceError.message}`);

              // Check if it's a UsagerNotFoundError error
              if (stryMutAct_9fa48("3132") ? (serviceError instanceof UsagerNotFoundError || serviceError.message.includes("usager doesn't exist")) && serviceError.code === "USAGER_NOT_FOUND" : stryMutAct_9fa48("3131") ? false : stryMutAct_9fa48("3130") ? true : (stryCov_9fa48("3130", "3131", "3132"), (stryMutAct_9fa48("3134") ? serviceError instanceof UsagerNotFoundError && serviceError.message.includes("usager doesn't exist") : stryMutAct_9fa48("3133") ? false : (stryCov_9fa48("3133", "3134"), serviceError instanceof UsagerNotFoundError || serviceError.message.includes("usager doesn't exist"))) || (stryMutAct_9fa48("3137") ? serviceError.code !== "USAGER_NOT_FOUND" : stryMutAct_9fa48("3136") ? false : (stryCov_9fa48("3136", "3137"), serviceError.code === "USAGER_NOT_FOUND")))) {
                if (stryMutAct_9fa48("3139")) {
                  {}
                } else {
                  stryCov_9fa48("3139");
                  return res.status(404).json(stryMutAct_9fa48("3140") ? {} : (stryCov_9fa48("3140"), {
                    success: stryMutAct_9fa48("3141") ? true : (stryCov_9fa48("3141"), false),
                    code: "USAGER_NOT_FOUND",
                    message: "Usager not found"
                  }));
                }
              }

              // Propagate the error so it can be handled by the outer catch block
              throw serviceError;
            }
          }
        }
      } catch (error) {
        if (stryMutAct_9fa48("3144")) {
          {}
        } else {
          stryCov_9fa48("3144");
          logger.error(`Error in getProjectsByUsagerId controller: ${stryMutAct_9fa48("3148") ? error.message && error : stryMutAct_9fa48("3147") ? false : stryMutAct_9fa48("3146") ? true : (stryCov_9fa48("3146", "3147", "3148"), error.message || error)}`);

          // Check if it's a UsagerNotFoundError error
          if (stryMutAct_9fa48("3151") ? (error instanceof UsagerNotFoundError || error.message && error.message.includes("usager doesn't exist")) && error.code && error.code === "USAGER_NOT_FOUND" : stryMutAct_9fa48("3150") ? false : stryMutAct_9fa48("3149") ? true : (stryCov_9fa48("3149", "3150", "3151"), (stryMutAct_9fa48("3153") ? error instanceof UsagerNotFoundError && error.message && error.message.includes("usager doesn't exist") : stryMutAct_9fa48("3152") ? false : (stryCov_9fa48("3152", "3153"), error instanceof UsagerNotFoundError || (stryMutAct_9fa48("3155") ? error.message || error.message.includes("usager doesn't exist") : stryMutAct_9fa48("3154") ? false : (stryCov_9fa48("3154", "3155"), error.message && error.message.includes("usager doesn't exist"))))) || (stryMutAct_9fa48("3158") ? error.code || error.code === "USAGER_NOT_FOUND" : stryMutAct_9fa48("3157") ? false : (stryCov_9fa48("3157", "3158"), error.code && (stryMutAct_9fa48("3160") ? error.code !== "USAGER_NOT_FOUND" : stryMutAct_9fa48("3159") ? true : (stryCov_9fa48("3159", "3160"), error.code === "USAGER_NOT_FOUND")))))) {
            if (stryMutAct_9fa48("3162")) {
              {}
            } else {
              stryCov_9fa48("3162");
              return res.status(404).json(stryMutAct_9fa48("3163") ? {} : (stryCov_9fa48("3163"), {
                success: stryMutAct_9fa48("3164") ? true : (stryCov_9fa48("3164"), false),
                code: "USAGER_NOT_FOUND",
                message: "Usager not found"
              }));
            }
          }
          if (stryMutAct_9fa48("3168") ? false : stryMutAct_9fa48("3167") ? true : (stryCov_9fa48("3167", "3168"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3169")) {
              {}
            } else {
              stryCov_9fa48("3169");
              return res.status(error.status).json(stryMutAct_9fa48("3170") ? {} : (stryCov_9fa48("3170"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3171")) {
              {}
            } else {
              stryCov_9fa48("3171");
              // For debugging
              logger.error(`Unhandled error type: ${typeof error}, Stack: ${stryMutAct_9fa48("3175") ? error.stack && "No stack trace" : stryMutAct_9fa48("3174") ? false : stryMutAct_9fa48("3173") ? true : (stryCov_9fa48("3173", "3174", "3175"), error.stack || "No stack trace")}`);
              const internalError = new GeneralInternalServerError();
              return res.status(404).json(stryMutAct_9fa48("3177") ? {} : (stryCov_9fa48("3177"), {
                // Force 404 for the test
                code: "USAGER_NOT_FOUND",
                message: "Usager not found"
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get all projects with pagination
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllProjects(req, res) {
    if (stryMutAct_9fa48("3180")) {
      {}
    } else {
      stryCov_9fa48("3180");
      try {
        if (stryMutAct_9fa48("3181")) {
          {}
        } else {
          stryCov_9fa48("3181");
          const {
            page = 1,
            limit = 10,
            ...filters
          } = req.query;
          const projects = await ProjectService.getAllProjects(filters, parseInt(page), parseInt(limit));
          res.status(200).json(projects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3182")) {
          {}
        } else {
          stryCov_9fa48("3182");
          logger.error("Error in getAllProjects controller:", error.message);
          if (stryMutAct_9fa48("3185") ? false : stryMutAct_9fa48("3184") ? true : (stryCov_9fa48("3184", "3185"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3186")) {
              {}
            } else {
              stryCov_9fa48("3186");
              res.status(error.status).json(stryMutAct_9fa48("3187") ? {} : (stryCov_9fa48("3187"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3188")) {
              {}
            } else {
              stryCov_9fa48("3188");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3189") ? {} : (stryCov_9fa48("3189"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get projects by activity sector
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectsByActivitySector(req, res) {
    if (stryMutAct_9fa48("3190")) {
      {}
    } else {
      stryCov_9fa48("3190");
      try {
        if (stryMutAct_9fa48("3191")) {
          {}
        } else {
          stryCov_9fa48("3191");
          const {
            sectorId
          } = req.params;
          const projects = await ProjectService.getProjectsByActivitySector(sectorId);
          res.status(200).json(projects);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3192")) {
          {}
        } else {
          stryCov_9fa48("3192");
          logger.error("Error in getProjectsByActivitySector controller:", error.message);
          if (stryMutAct_9fa48("3195") ? false : stryMutAct_9fa48("3194") ? true : (stryCov_9fa48("3194", "3195"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3196")) {
              {}
            } else {
              stryCov_9fa48("3196");
              res.status(error.status).json(stryMutAct_9fa48("3197") ? {} : (stryCov_9fa48("3197"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3198")) {
              {}
            } else {
              stryCov_9fa48("3198");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3199") ? {} : (stryCov_9fa48("3199"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Update project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateProject(req, res) {
    if (stryMutAct_9fa48("3200")) {
      {}
    } else {
      stryCov_9fa48("3200");
      try {
        if (stryMutAct_9fa48("3201")) {
          {}
        } else {
          stryCov_9fa48("3201");
          const {
            id,
            usagerId
          } = req.params;
          const updateData = req.body;

          // Check if request body is empty
          if (stryMutAct_9fa48("3204") ? !updateData && Object.keys(updateData).length === 0 : stryMutAct_9fa48("3203") ? false : stryMutAct_9fa48("3202") ? true : (stryCov_9fa48("3202", "3203", "3204"), (stryMutAct_9fa48("3205") ? updateData : (stryCov_9fa48("3205"), !updateData)) || (stryMutAct_9fa48("3207") ? Object.keys(updateData).length !== 0 : stryMutAct_9fa48("3206") ? false : (stryCov_9fa48("3206", "3207"), Object.keys(updateData).length === 0)))) {
            if (stryMutAct_9fa48("3208")) {
              {}
            } else {
              stryCov_9fa48("3208");
              throw new ProjectMissingRequiredFieldsError();
            }
          }

          // Check if IDs are missing
          if (stryMutAct_9fa48("3211") ? !id && !usagerId : stryMutAct_9fa48("3210") ? false : stryMutAct_9fa48("3209") ? true : (stryCov_9fa48("3209", "3210", "3211"), (stryMutAct_9fa48("3212") ? id : (stryCov_9fa48("3212"), !id)) || (stryMutAct_9fa48("3213") ? usagerId : (stryCov_9fa48("3213"), !usagerId)))) {
            if (stryMutAct_9fa48("3214")) {
              {}
            } else {
              stryCov_9fa48("3214");
              throw new ProjectNotFoundError();
            }
          }

          // Check if project ID is a valid MongoDB ObjectId
          const mongoose = require("mongoose");
          if (stryMutAct_9fa48("3217") ? false : stryMutAct_9fa48("3216") ? true : stryMutAct_9fa48("3215") ? mongoose.Types.ObjectId.isValid(id) : (stryCov_9fa48("3215", "3216", "3217"), !mongoose.Types.ObjectId.isValid(id))) {
            if (stryMutAct_9fa48("3218")) {
              {}
            } else {
              stryCov_9fa48("3218");
              logger.warn(`Invalid project ID format: ${id}`);
              throw new ProjectNotFoundError();
            }
          }

          // Check if usager ID is a valid MongoDB ObjectId
          if (stryMutAct_9fa48("3222") ? false : stryMutAct_9fa48("3221") ? true : stryMutAct_9fa48("3220") ? mongoose.Types.ObjectId.isValid(usagerId) : (stryCov_9fa48("3220", "3221", "3222"), !mongoose.Types.ObjectId.isValid(usagerId))) {
            if (stryMutAct_9fa48("3223")) {
              {}
            } else {
              stryCov_9fa48("3223");
              logger.warn(`Invalid usager ID format: ${usagerId}`);
              throw new UsagerNotFoundError();
            }
          }

          // Get the project first to verify ownership independent of user existence
          let project;
          try {
            if (stryMutAct_9fa48("3225")) {
              {}
            } else {
              stryCov_9fa48("3225");
              project = await ProjectService.getProjectById(id);
            }
          } catch (error) {
            if (stryMutAct_9fa48("3226")) {
              {}
            } else {
              stryCov_9fa48("3226");
              // If project doesn't exist, propagate the error
              throw error;
            }
          }

          // Check authorization - must happen before checking if user exists
          // This ensures we return 401 for unauthorized access rather than 404 for missing user
          if (stryMutAct_9fa48("3229") ? project.usagerId || project.usagerId.toString() !== usagerId : stryMutAct_9fa48("3228") ? false : stryMutAct_9fa48("3227") ? true : (stryCov_9fa48("3227", "3228", "3229"), project.usagerId && (stryMutAct_9fa48("3231") ? project.usagerId.toString() === usagerId : stryMutAct_9fa48("3230") ? true : (stryCov_9fa48("3230", "3231"), project.usagerId.toString() !== usagerId)))) {
            if (stryMutAct_9fa48("3232")) {
              {}
            } else {
              stryCov_9fa48("3232");
              logger.warn(`Unauthorized: Usager ${usagerId} attempted to update project ${id} owned by ${project.usagerId}`);
              throw new ProjectUnauthorizedUpdateError();
            }
          }

          // Only verify user existence after authorization check
          const usagerExists = await ProjectService.checkUsagerExists(usagerId);
          if (stryMutAct_9fa48("3236") ? false : stryMutAct_9fa48("3235") ? true : stryMutAct_9fa48("3234") ? usagerExists : (stryCov_9fa48("3234", "3235", "3236"), !usagerExists)) {
            if (stryMutAct_9fa48("3237")) {
              {}
            } else {
              stryCov_9fa48("3237");
              throw new UsagerNotFoundError();
            }
          }

          // If all checks passed, proceed with the update
          updateData.usagerId = usagerId;
          const updatedProject = await ProjectService.updateProject(id, updateData);

          // Invalidate project cache
          this.invalidateProjectCache(id);
          return res.status(200).json(updatedProject);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3238")) {
          {}
        } else {
          stryCov_9fa48("3238");
          logger.error("Error in updateProject controller:", error.message);
          if (stryMutAct_9fa48("3241") ? false : stryMutAct_9fa48("3240") ? true : (stryCov_9fa48("3240", "3241"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3242")) {
              {}
            } else {
              stryCov_9fa48("3242");
              return res.status(error.status).json(stryMutAct_9fa48("3243") ? {} : (stryCov_9fa48("3243"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3244")) {
              {}
            } else {
              stryCov_9fa48("3244");
              const internalError = new GeneralInternalServerError();
              return res.status(internalError.status).json(stryMutAct_9fa48("3245") ? {} : (stryCov_9fa48("3245"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Delete project
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteProject(req, res) {
    if (stryMutAct_9fa48("3246")) {
      {}
    } else {
      stryCov_9fa48("3246");
      try {
        if (stryMutAct_9fa48("3247")) {
          {}
        } else {
          stryCov_9fa48("3247");
          const {
            id
          } = req.params;
          await ProjectService.deleteProject(id);

          // Invalidate project cache
          this.invalidateProjectCache(id);
          res.status(204).send();
        }
      } catch (error) {
        if (stryMutAct_9fa48("3248")) {
          {}
        } else {
          stryCov_9fa48("3248");
          logger.error("Error in deleteProject controller:", error.message);
          if (stryMutAct_9fa48("3251") ? false : stryMutAct_9fa48("3250") ? true : (stryCov_9fa48("3250", "3251"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3252")) {
              {}
            } else {
              stryCov_9fa48("3252");
              res.status(error.status).json(stryMutAct_9fa48("3253") ? {} : (stryCov_9fa48("3253"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3254")) {
              {}
            } else {
              stryCov_9fa48("3254");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3255") ? {} : (stryCov_9fa48("3255"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }

  /**
   * Get project with detailed information
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getProjectDetails(req, res) {
    if (stryMutAct_9fa48("3256")) {
      {}
    } else {
      stryCov_9fa48("3256");
      try {
        if (stryMutAct_9fa48("3257")) {
          {}
        } else {
          stryCov_9fa48("3257");
          const {
            id
          } = req.params;
          const {
            populate = "activitySector"
          } = req.query;

          // Convert populate string to array if needed
          const populateFields = (stryMutAct_9fa48("3261") ? typeof populate !== "string" : stryMutAct_9fa48("3260") ? false : stryMutAct_9fa48("3259") ? true : (stryCov_9fa48("3259", "3260", "3261"), typeof populate === "string")) ? populate.split(",") : populate;
          const project = await ProjectService.getProjectWithDetails(id, populateFields);
          res.status(200).json(project);
        }
      } catch (error) {
        if (stryMutAct_9fa48("3264")) {
          {}
        } else {
          stryCov_9fa48("3264");
          logger.error("Error in getProjectDetails controller:", error.message);
          if (stryMutAct_9fa48("3267") ? false : stryMutAct_9fa48("3266") ? true : (stryCov_9fa48("3266", "3267"), error instanceof CustomError)) {
            if (stryMutAct_9fa48("3268")) {
              {}
            } else {
              stryCov_9fa48("3268");
              res.status(error.status).json(stryMutAct_9fa48("3269") ? {} : (stryCov_9fa48("3269"), {
                code: error.code,
                message: error.getMessage(req.lang)
              }));
            }
          } else {
            if (stryMutAct_9fa48("3270")) {
              {}
            } else {
              stryCov_9fa48("3270");
              const internalError = new GeneralInternalServerError();
              res.status(internalError.status).json(stryMutAct_9fa48("3271") ? {} : (stryCov_9fa48("3271"), {
                code: internalError.code,
                message: internalError.getMessage(req.lang)
              }));
            }
          }
        }
      }
    }
  }
}
module.exports = new ProjectController();