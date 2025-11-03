/**
 * Diagnostic script for imprint calculation returning 0
 * Run with: node diagnostic-imprint.js <examId> <imprintId>
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Models
const Exam = require('./models/Exam');
const Question = require('./models/Question');
const Answer = require('./models/Answer');
const Option = require('./models/Option');
const Variable = require('./models/Variable');
const logger = require('./logger');

async function diagnoseImprintCalculation(examId, imprintId) {
  try {
    logger.info('='.repeat(80));
    logger.info('DIAGNOSTIC: Imprint Calculation');
    logger.info('='.repeat(80));
    logger.info(`Exam ID: ${examId}`);
    logger.info(`Imprint ID: ${imprintId}\n`);

    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('✓ Connected to database\n');

    // 1. Check the exam
    logger.info('1. Checking exam...');
    const exam = await Exam.findById(examId);
    if (!exam) {
      logger.info('  ✗ Exam not found!');
      return;
    }
    logger.info(`  ✓ Exam found - Status: ${exam.status}`);
    logger.info(`  ✓ Exam score: ${exam.score || 'Not calculated yet'}\n`);

    // 2. Check completed exams for population calculation
    logger.info('2. Checking completed exams (for population importance)...');
    const completedExams = await Exam.find({ status: 'completed' });
    logger.info(`  ${completedExams.length > 0 ? '✓' : '✗'} Found ${completedExams.length} completed exams`);
    if (completedExams.length === 0) {
      logger.info('  ⚠️  WARNING: No completed exams found! Population importance cannot be calculated.');
      logger.info('  ⚠️  This is why your imprint value is 0.\n');
      return;
    }
    logger.info('');

    // 3. Check weighting questions
    logger.info('3. Checking weighting questions...');
    const weightingQuestions = await Question.find({ weighting: true });
    logger.info(`  ${weightingQuestions.length > 0 ? '✓' : '✗'} Found ${weightingQuestions.length} weighting questions`);
    if (weightingQuestions.length === 0) {
      logger.info('  ✗ ERROR: No weighting questions found!');
      logger.info('  ⚠️  You need questions with weighting=true for population calculation.\n');
      return;
    }
    logger.info('');

    // 4. Check important options
    logger.info('4. Checking important options...');
    const questionIds = weightingQuestions.map(q => q._id);
    const allExamIds = completedExams.map(e => e._id);

    const weightingAnswers = await Answer.find({
      examId: { $in: allExamIds },
      questionId: { $in: questionIds }
    });

    const optionIds = weightingAnswers.map(a => a.optionId);
    const importantOptions = await Option.find({
      _id: { $in: optionIds },
      isItImportant: true
    });

    logger.info(`  ${importantOptions.length > 0 ? '✓' : '✗'} Found ${importantOptions.length} important options`);
    if (importantOptions.length === 0) {
      logger.info('  ✗ ERROR: No important options found!');
      logger.info('  ⚠️  You need options with isItImportant=true for population calculation.\n');
      return; 
    }
    logger.info('');

    // 5. Check population importance dictionary
    logger.info('5. Building population importance dictionary...');
    const importantOptionIds = new Set(importantOptions.map(o => o._id.toString()));
    const importantAnswers = weightingAnswers.filter(a =>
      a.optionId && importantOptionIds.has(a.optionId.toString())
    );

    logger.info(`  ✓ Found ${importantAnswers.length} answers with important options`);

    const questionVariableMap = new Map();
    for (const question of weightingQuestions) {
      questionVariableMap.set(
        question._id.toString(),
        question.variableId.toString()
      );
    }

    const optionMap = new Map();
    for (const option of importantOptions) {
      optionMap.set(option._id.toString(), option);
    }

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
          count: 1
        };
      }
    }

    const numVariablesWithImportance = Object.keys(populationImportances).length;
    logger.info(`  ${numVariablesWithImportance > 0 ? '✓' : '✗'} Built importance dictionary with ${numVariablesWithImportance} variables\n`);

    if (numVariablesWithImportance === 0) {
      logger.info('  ✗ ERROR: Population importance dictionary is EMPTY!');
      logger.info('  ⚠️  This means no completed exam has answered weighting questions with important options.');
      logger.info('  ⚠️  This is why your imprint value is 0.\n');
      return;
    }

    // Display importance values
    logger.info('  Population importance values:');
    for (const [varId, data] of Object.entries(populationImportances)) {
      const avgImportance = data.sum / data.count;
      logger.info(`    Variable ${varId}: avg=${avgImportance.toFixed(2)} (sum=${data.sum}, count=${data.count})`);
    }
    logger.info('');

    // 6. Check imprint variables and questions
    logger.info('6. Checking imprint variables and questions...');
    const imprintVariables = await Variable.find({ imprintId });
    logger.info(`  ✓ Found ${imprintVariables.length} variables for this imprint`);

    // Find leaf variables
    const variableMap = new Map();
    imprintVariables.forEach(v => variableMap.set(v._id.toString(), v));

    const leafVariableIds = [];
    for (const variable of imprintVariables) {
      const variableId = variable._id.toString();
      let hasChildren = false;

      for (const potentialChild of imprintVariables) {
        if (potentialChild.parent && potentialChild.parent.toString() === variableId) {
          hasChildren = true;
          break;
        }
      }

      if (!hasChildren) {
        leafVariableIds.push(variable._id);
      }
    }

    logger.info(`  ✓ Found ${leafVariableIds.length} leaf variables`);

    const imprintQuestions = await Question.find({
      variableId: { $in: leafVariableIds },
      weighting: false
    });

    logger.info(`  ${imprintQuestions.length > 0 ? '✓' : '✗'} Found ${imprintQuestions.length} non-weighting questions for imprint\n`);

    if (imprintQuestions.length === 0) {
      logger.info('  ✗ ERROR: No questions found for this imprint!');
      return;
    }

    // 7. Check answers for this exam
    logger.info('7. Checking answers for this exam...');
    const imprintQuestionIds = imprintQuestions.map(q => q._id);
    const examAnswers = await Answer.find({
      examId,
      questionId: { $in: imprintQuestionIds }
    });

    logger.info(`  ✓ Found ${examAnswers.length} answers for this exam\n`);

    // 8. Simulate calculation
    logger.info('8. Simulating calculation...');
    const variableQuestionMap = {};
    for (const question of imprintQuestions) {
      variableQuestionMap[question._id.toString()] = question.variableId.toString();
    }

    const answerOptionIds = examAnswers.map(a => a.optionId);
    const answerOptions = await Option.find({ _id: { $in: answerOptionIds } });
    const answerOptionMap = new Map();
    answerOptions.forEach(o => answerOptionMap.set(o._id.toString(), o));

    let sumProd = 0;
    let totalPound = 0;
    let answersProcessed = 0;
    let answersSkipped = 0;

    for (const answer of examAnswers) {
      const questionId = answer.questionId.toString();
      const variableId = variableQuestionMap[questionId];

      const optionId = answer.optionId.toString();
      const option = answerOptionMap.get(optionId);

      if (!option) {
        logger.info(`  ⚠️  Skipped answer: option ${optionId} not found`);
        answersSkipped++;
        continue;
      }

      const value = option.value;

      if (!populationImportances[variableId]) {
        logger.info(`  ⚠️  Skipped answer for variable ${variableId}: no importance weight found`);
        answersSkipped++;
        continue;
      }

      const pound = populationImportances[variableId].sum / populationImportances[variableId].count;
      sumProd += value * pound;
      totalPound += pound;
      answersProcessed++;
    }

    logger.info(`  ✓ Processed ${answersProcessed} answers`);
    logger.info(`  ${answersSkipped > 0 ? '⚠️ ' : '✓'} Skipped ${answersSkipped} answers (no importance weight)\n`);

    logger.info('9. Final calculation:');
    logger.info(`  sumProd = ${sumProd}`);
    logger.info(`  totalPound = ${totalPound}`);

    let imprintValue = 0;
    if (totalPound > 0) {
      imprintValue = sumProd / totalPound;
      imprintValue = (imprintValue / 7) * 1216;
    }

    logger.info(`  Final imprint value = ${imprintValue.toFixed(2)}\n`);

    if (imprintValue === 0) {
      logger.info('='.repeat(80));
      logger.info('DIAGNOSIS: Imprint value is 0 because:');
      if (answersSkipped === examAnswers.length) {
        logger.info('  ✗ ALL answers were skipped due to missing importance weights');
        logger.info('  ✗ The variables used by this imprint do not have importance weights');
        logger.info('  ✗ This happens when:');
        logger.info('     - No completed exam has answered weighting questions for these variables');
        logger.info('     - OR the answered options were not marked as important');
      }
      logger.info('='.repeat(80));
    } else {
      logger.info('='.repeat(80));
      logger.info(`SUCCESS: Imprint value calculated: ${imprintValue.toFixed(2)}`);
      logger.info('='.repeat(80));
    }

  } catch (error) {
    console.error('Error during diagnostic:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Get command line arguments
const args = process.argv.slice(2);
if (args.length < 2) {
  logger.info('Usage: node diagnostic-imprint.js <examId> <imprintId>');
  process.exit(1);
}

const [examId, imprintId] = args;
diagnoseImprintCalculation(examId, imprintId);
