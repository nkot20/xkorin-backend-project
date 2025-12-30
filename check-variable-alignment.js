/**
 * Script to check if weighting questions and non-weighting questions are on the same variables
 * This helps diagnose why imprint calculations return 0
 * 
 * Run with: node check-variable-alignment.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

const Question = require('./models/Question');
const Variable = require('./models/Variable');

async function checkVariableAlignment() {
  try {
    console.log('='.repeat(80));
    console.log('CHECKING VARIABLE ALIGNMENT: Weighting vs Non-Weighting Questions');
    console.log('='.repeat(80));
    console.log('');

    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✓ Connected to database\n');

    // 1. Get all weighting questions
    const weightingQuestions = await Question.find({ weighting: true }).lean();
    console.log(`Found ${weightingQuestions.length} weighting questions (weighting=true)`);

    const weightingVariableIds = new Set(
      weightingQuestions.map(q => q.variableId?.toString()).filter(Boolean)
    );
    console.log(`  -> These are linked to ${weightingVariableIds.size} unique variables\n`);

    // 2. Get all non-weighting questions
    const nonWeightingQuestions = await Question.find({ weighting: false }).lean();
    console.log(`Found ${nonWeightingQuestions.length} non-weighting questions (weighting=false)`);

    const nonWeightingVariableIds = new Set(
      nonWeightingQuestions.map(q => q.variableId?.toString()).filter(Boolean)
    );
    console.log(`  -> These are linked to ${nonWeightingVariableIds.size} unique variables\n`);

    // 3. Check overlap
    console.log('Checking overlap between weighting and non-weighting variable sets...\n');

    const commonVariables = [...weightingVariableIds].filter(id => nonWeightingVariableIds.has(id));
    const onlyInWeighting = [...weightingVariableIds].filter(id => !nonWeightingVariableIds.has(id));
    const onlyInNonWeighting = [...nonWeightingVariableIds].filter(id => !weightingVariableIds.has(id));

    console.log(`  ✓ Variables with BOTH weighting AND non-weighting questions: ${commonVariables.length}`);
    console.log(`  ⚠️  Variables with ONLY weighting questions: ${onlyInWeighting.length}`);
    console.log(`  ⚠️  Variables with ONLY non-weighting questions: ${onlyInNonWeighting.length}\n`);

    if (commonVariables.length === 0) {
      console.log('='.repeat(80));
      console.log('❌ PROBLEM DETECTED!');
      console.log('='.repeat(80));
      console.log('There is NO overlap between weighting and non-weighting questions.');
      console.log('This means the population importance dictionary cannot be used');
      console.log('to calculate scores for the exam answers.');
      console.log('');
      console.log('SOLUTION:');
      console.log('  1. Ensure that weighting questions (weighting=true) are linked to');
      console.log('     the SAME variables as non-weighting questions (weighting=false).');
      console.log('  2. OR modify the calculation logic to map parent variables.');
      console.log('='.repeat(80));
    } else if (onlyInNonWeighting.length > 0) {
      console.log('='.repeat(80));
      console.log('⚠️  PARTIAL PROBLEM DETECTED!');
      console.log('='.repeat(80));
      console.log(`${onlyInNonWeighting.length} variables have non-weighting questions`);
      console.log('but NO weighting questions to determine their importance.');
      console.log('');
      console.log(`Affected variable IDs: ${onlyInNonWeighting.slice(0, 10).join(', ')}${onlyInNonWeighting.length > 10 ? '...' : ''}`);
      console.log('');
      console.log('These variables will have their answers SKIPPED in calculations,');
      console.log('potentially leading to a score of 0 or incorrect values.');
      console.log('='.repeat(80));
    } else {
      console.log('='.repeat(80));
      console.log('✓ ALIGNMENT OK');
      console.log('='.repeat(80));
      console.log('All non-weighting questions have corresponding weighting questions.');
      console.log('The population importance should work correctly.');
      console.log('');
      console.log('If you still get 0, check:');
      console.log('  1. Are there any completed exams (status: "completed")?');
      console.log('  2. Do the completed exams have answers to weighting questions?');
      console.log('  3. Are the selected options marked as isItImportant: true?');
      console.log('='.repeat(80));
    }

    // 4. Detailed breakdown by imprint
    console.log('\n\nDETAILED BREAKDOWN BY IMPRINT:');
    console.log('-'.repeat(80));

    // Get all unique imprint IDs from variables
    const imprintIds = [...new Set(
      (await Variable.find({}).lean()).map(v => v.imprintId?.toString()).filter(Boolean)
    )];

    for (const imprintId of imprintIds.slice(0, 5)) { // Limit to first 5 imprints
      const imprintVariables = await Variable.find({ imprintId }).lean();
      const imprintVarIds = new Set(imprintVariables.map(v => v._id.toString()));

      const imprintWeightingVars = [...weightingVariableIds].filter(id => imprintVarIds.has(id));
      const imprintNonWeightingVars = [...nonWeightingVariableIds].filter(id => imprintVarIds.has(id));
      const overlap = imprintWeightingVars.filter(id => imprintNonWeightingVars.includes(id));

      console.log(`\nImprint: ${imprintId}`);
      console.log(`  Variables: ${imprintVarIds.size}`);
      console.log(`  With weighting questions: ${imprintWeightingVars.length}`);
      console.log(`  With non-weighting questions: ${imprintNonWeightingVars.length}`);
      console.log(`  Overlap: ${overlap.length} ${overlap.length > 0 ? '✓' : '❌'}`);
    }

  } catch (error) {
    console.error('Error during check:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n\nDisconnected from database.');
  }
}

checkVariableAlignment();
