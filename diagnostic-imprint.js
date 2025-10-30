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

async function diagnoseImprintCalculation(examId, imprintId) {
  try {
    console.log('='.repeat(80));
    console.log('DIAGNOSTIC: Imprint Calculation');
    console.log('='.repeat(80));
    console.log(`Exam ID: ${examId}`);
    console.log(`Imprint ID: ${imprintId}\n`);

    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to database\n');

    // 1. Check the exam
    console.log('1. Checking exam...');
    const exam = await Exam.findById(examId);
    if (!exam) {
      console.log('  ✗ Exam not found!');
      return;
    }
    console.log(`  ✓ Exam found - Status: ${exam.status}`);
    console.log(`  ✓ Exam score: ${exam.score || 'Not calculated yet'}\n`);

    // 2. Check completed exams for population calculation
    console.log('2. Checking completed exams (for population importance)...');
    const completedExams = await Exam.find({ status: 'completed' });
    console.log(`  ${completedExams.length > 0 ? '✓' : '✗'} Found ${completedExams.length} completed exams`);
    if (completedExams.length === 0) {
      console.log('  ⚠️  WARNING: No completed exams found! Population importance cannot be calculated.');
      console.log('  ⚠️  This is why your imprint value is 0.\n');
      return;
    }
    console.log('');

    // 3. Check weighting questions
    console.log('3. Checking weighting questions...');
    const weightingQuestions = await Question.find({ weighting: true });
    console.log(`  ${weightingQuestions.length > 0 ? '✓' : '✗'} Found ${weightingQuestions.length} weighting questions`);
    if (weightingQuestions.length === 0) {
      console.log('  ✗ ERROR: No weighting questions found!');
      console.log('  ⚠️  You need questions with weighting=true for population calculation.\n');
      return;
    }
    console.log('');

    // 4. Check important options
    console.log('4. Checking important options...');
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

    console.log(`  ${importantOptions.length > 0 ? '✓' : '✗'} Found ${importantOptions.length} important options`);
    if (importantOptions.length === 0) {
      console.log('  ✗ ERROR: No important options found!');
      console.log('  ⚠️  You need options with isItImportant=true for population calculation.\n');
      return;
    }
    console.log('');

    // 5. Check population importance dictionary
    console.log('5. Building population importance dictionary...');
    const importantOptionIds = new Set(importantOptions.map(o => o._id.toString()));
    const importantAnswers = weightingAnswers.filter(a =>
      a.optionId && importantOptionIds.has(a.optionId.toString())
    );

    console.log(`  ✓ Found ${importantAnswers.length} answers with important options`);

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
    console.log(`  ${numVariablesWithImportance > 0 ? '✓' : '✗'} Built importance dictionary with ${numVariablesWithImportance} variables\n`);

    if (numVariablesWithImportance === 0) {
      console.log('  ✗ ERROR: Population importance dictionary is EMPTY!');
      console.log('  ⚠️  This means no completed exam has answered weighting questions with important options.');
      console.log('  ⚠️  This is why your imprint value is 0.\n');
      return;
    }

    // Display importance values
    console.log('  Population importance values:');
    for (const [varId, data] of Object.entries(populationImportances)) {
      const avgImportance = data.sum / data.count;
      console.log(`    Variable ${varId}: avg=${avgImportance.toFixed(2)} (sum=${data.sum}, count=${data.count})`);
    }
    console.log('');

    // 6. Check imprint variables and questions
    console.log('6. Checking imprint variables and questions...');
    const imprintVariables = await Variable.find({ imprintId });
    console.log(`  ✓ Found ${imprintVariables.length} variables for this imprint`);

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

    console.log(`  ✓ Found ${leafVariableIds.length} leaf variables`);

    const imprintQuestions = await Question.find({
      variableId: { $in: leafVariableIds },
      weighting: false
    });

    console.log(`  ${imprintQuestions.length > 0 ? '✓' : '✗'} Found ${imprintQuestions.length} non-weighting questions for imprint\n`);

    if (imprintQuestions.length === 0) {
      console.log('  ✗ ERROR: No questions found for this imprint!');
      return;
    }

    // 7. Check answers for this exam
    console.log('7. Checking answers for this exam...');
    const imprintQuestionIds = imprintQuestions.map(q => q._id);
    const examAnswers = await Answer.find({
      examId,
      questionId: { $in: imprintQuestionIds }
    });

    console.log(`  ✓ Found ${examAnswers.length} answers for this exam\n`);

    // 8. Simulate calculation
    console.log('8. Simulating calculation...');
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
        console.log(`  ⚠️  Skipped answer: option ${optionId} not found`);
        answersSkipped++;
        continue;
      }

      const value = option.value;

      if (!populationImportances[variableId]) {
        console.log(`  ⚠️  Skipped answer for variable ${variableId}: no importance weight found`);
        answersSkipped++;
        continue;
      }

      const pound = populationImportances[variableId].sum / populationImportances[variableId].count;
      sumProd += value * pound;
      totalPound += pound;
      answersProcessed++;
    }

    console.log(`  ✓ Processed ${answersProcessed} answers`);
    console.log(`  ${answersSkipped > 0 ? '⚠️ ' : '✓'} Skipped ${answersSkipped} answers (no importance weight)\n`);

    console.log('9. Final calculation:');
    console.log(`  sumProd = ${sumProd}`);
    console.log(`  totalPound = ${totalPound}`);

    let imprintValue = 0;
    if (totalPound > 0) {
      imprintValue = sumProd / totalPound;
      imprintValue = (imprintValue / 7) * 1216;
    }

    console.log(`  Final imprint value = ${imprintValue.toFixed(2)}\n`);

    if (imprintValue === 0) {
      console.log('='.repeat(80));
      console.log('DIAGNOSIS: Imprint value is 0 because:');
      if (answersSkipped === examAnswers.length) {
        console.log('  ✗ ALL answers were skipped due to missing importance weights');
        console.log('  ✗ The variables used by this imprint do not have importance weights');
        console.log('  ✗ This happens when:');
        console.log('     - No completed exam has answered weighting questions for these variables');
        console.log('     - OR the answered options were not marked as important');
      }
      console.log('='.repeat(80));
    } else {
      console.log('='.repeat(80));
      console.log(`SUCCESS: Imprint value calculated: ${imprintValue.toFixed(2)}`);
      console.log('='.repeat(80));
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
  console.log('Usage: node diagnostic-imprint.js <examId> <imprintId>');
  process.exit(1);
}

const [examId, imprintId] = args;
diagnoseImprintCalculation(examId, imprintId);
