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
const QuestionRepository = require("../repositories/QuestionRepository");
const variableRepository = require("../repositories/VariableRepository");
const profilService = require("../services/ProfilService");
class QuestionService {
  async createQuestionWithTranslations(variableId, questions, datas) {
    if (stryMutAct_9fa48("10146")) {
      {}
    } else {
      stryCov_9fa48("10146");
      try {
        if (stryMutAct_9fa48("10147")) {
          {}
        } else {
          stryCov_9fa48("10147");
          const englishQuestion = questions.find(stryMutAct_9fa48("10148") ? () => undefined : (stryCov_9fa48("10148"), question => stryMutAct_9fa48("10151") ? question.isoCode !== "en" : stryMutAct_9fa48("10150") ? false : stryMutAct_9fa48("10149") ? true : (stryCov_9fa48("10149", "10150", "10151"), question.isoCode === "en")));
          if (stryMutAct_9fa48("10155") ? false : stryMutAct_9fa48("10154") ? true : stryMutAct_9fa48("10153") ? englishQuestion : (stryCov_9fa48("10153", "10154", "10155"), !englishQuestion)) {
            if (stryMutAct_9fa48("10156")) {
              {}
            } else {
              stryCov_9fa48("10156");
              throw new Error("English translation is required");
            }
          }
          const createdQuestions = await Promise.all(datas.profils.map(async profil => {
            if (stryMutAct_9fa48("10158")) {
              {}
            } else {
              stryCov_9fa48("10158");
              const createdQuestion = await QuestionRepository.createQuestion(stryMutAct_9fa48("10159") ? {} : (stryCov_9fa48("10159"), {
                label: englishQuestion.label,
                type: "radio",
                variableId,
                weighting: datas.weighting,
                profilId: profil
              }));
              await Promise.all(questions.map(async question => {
                if (stryMutAct_9fa48("10161")) {
                  {}
                } else {
                  stryCov_9fa48("10161");
                  const language = await QuestionRepository.findLanguageByIsoCode(question.isoCode);
                  if (stryMutAct_9fa48("10163") ? false : stryMutAct_9fa48("10162") ? true : (stryCov_9fa48("10162", "10163"), language)) {
                    if (stryMutAct_9fa48("10164")) {
                      {}
                    } else {
                      stryCov_9fa48("10164");
                      await QuestionRepository.createQuestionTranslation(stryMutAct_9fa48("10165") ? {} : (stryCov_9fa48("10165"), {
                        label: question.label,
                        languageId: language._id,
                        questionId: createdQuestion._id
                      }));
                    }
                  }
                }
              }));
              return createdQuestion;
            }
          }));
          return createdQuestions;
        }
      } catch (error) {
        if (stryMutAct_9fa48("10166")) {
          {}
        } else {
          stryCov_9fa48("10166");
          console.error("Error creating question with translations:", error);
          throw error;
        }
      }
    }
  }
  async retrieveQuestionFromAVariable(variableId) {
    if (stryMutAct_9fa48("10168")) {
      {}
    } else {
      stryCov_9fa48("10168");
      try {
        if (stryMutAct_9fa48("10169")) {
          {}
        } else {
          stryCov_9fa48("10169");
          const variable = await variableRepository.findById(variableId);
          const questions = await QuestionRepository.findQuestionsByVariableId(variableId);
          const response = stryMutAct_9fa48("10170") ? ["Stryker was here"] : (stryCov_9fa48("10170"), []);
          await Promise.all(questions.map(async question => {
            if (stryMutAct_9fa48("10171")) {
              {}
            } else {
              stryCov_9fa48("10171");
              const profil = await profilService.getProfilById(question.profilId);
              const questionTranslations = await QuestionRepository.findQuestionTranslations(question._id);
              const labelQuestionWithOthersLanguages = questionTranslations.map(stryMutAct_9fa48("10172") ? () => undefined : (stryCov_9fa48("10172"), q => q.label)).join(" / ");
              if (stryMutAct_9fa48("10176") ? false : stryMutAct_9fa48("10175") ? true : stryMutAct_9fa48("10174") ? question.weighting : (stryCov_9fa48("10174", "10175", "10176"), !question.weighting)) {
                if (stryMutAct_9fa48("10177")) {
                  {}
                } else {
                  stryCov_9fa48("10177");
                  const propositions = await QuestionRepository.findPropositionsByQuestionId(question._id);
                  const propositionsTranslation = await Promise.all(propositions.map(async proposition => {
                    if (stryMutAct_9fa48("10178")) {
                      {}
                    } else {
                      stryCov_9fa48("10178");
                      const propositionTranslations = await QuestionRepository.findPropositionTranslations(proposition._id);
                      return stryMutAct_9fa48("10179") ? {} : (stryCov_9fa48("10179"), {
                        _id: proposition._id,
                        labels: propositionTranslations
                      });
                    }
                  }));
                  response.push(stryMutAct_9fa48("10180") ? {} : (stryCov_9fa48("10180"), {
                    _id: question._id,
                    weighting: question.weighting,
                    question: labelQuestionWithOthersLanguages,
                    propositionsTranslation,
                    profil
                  }));
                }
              } else {
                if (stryMutAct_9fa48("10181")) {
                  {}
                } else {
                  stryCov_9fa48("10181");
                  response.push(stryMutAct_9fa48("10182") ? {} : (stryCov_9fa48("10182"), {
                    _id: question._id,
                    weighting: question.weighting,
                    question: labelQuestionWithOthersLanguages,
                    profil
                  }));
                }
              }
            }
          }));
          return stryMutAct_9fa48("10183") ? {} : (stryCov_9fa48("10183"), {
            variable,
            questions: response
          });
        }
      } catch (error) {
        if (stryMutAct_9fa48("10184")) {
          {}
        } else {
          stryCov_9fa48("10184");
          console.error("Error retrieving question from a variable:", error);
          throw error;
        }
      }
    }
  }
}
module.exports = new QuestionService();