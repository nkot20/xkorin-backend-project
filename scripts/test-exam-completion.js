#!/usr/bin/env node

const axios = require("axios");
const mongoose = require("mongoose");
require("dotenv").config();

// Configuration
const BASE_URL = process.env.BASE_URL || "http://localhost:4005";
const API_BASE = `${BASE_URL}/xkorin/api/v1/front-office`;

class ExamCompletionTester {
  constructor() {
    this.examId = null;
    this.imprintQuestions = new Map();
    this.totalQuestions = 0;
    this.answeredQuestions = 0;
  }

  async connectToDatabase() {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("✅ Connected to MongoDB");
    } catch (error) {
      console.error("❌ Error connecting to MongoDB:", error);
      throw error;
    }
  }

  async disconnectFromDatabase() {
    try {
      await mongoose.disconnect();
      console.log("✅ Disconnected from MongoDB");
    } catch (error) {
      console.error("❌ Error disconnecting from MongoDB:", error);
    }
  }

  /**
   * Create a test exam for testing
   */
  async createTestExam() {
    try {
      // Get an existing project and usager for testing
      const Project = require("../models/Project");
      const Usager = require("../models/Usager");

      const project = await Project.findOne().lean();
      const usager = await Usager.findOne().lean();

      if (!project || !usager) {
        throw new Error(
          "No project or usager found. Please create test data first."
        );
      }

      // Create exam directly in database
      const Exam = require("../models/Exam");
      const { ExamStatus } = require("../models/Exam");

      const exam = new Exam({
        projectId: project._id,
        usagerId: usager._id,
        status: ExamStatus.TODO,
        createdAt: new Date(),
      });

      await exam.save();
      this.examId = exam._id.toString();

      console.log(`✅ Created test exam: ${this.examId}`);
      return this.examId;
    } catch (error) {
      console.error("❌ Error creating test exam:", error);
      throw error;
    }
  }

  /**
   * Get all imprints and their variables/questions
   */
  async getImprintsAndQuestions() {
    try {
      console.log("\n🔍 Getting all imprints and their questions...");

      // Get all imprints
      const Imprint = require("../models/Imprint");
      const imprints = await Imprint.find().sort({ number: 1 }).lean();

      console.log(`Found ${imprints.length} imprints`);

      for (const imprint of imprints) {
        console.log(
          `\n📋 Processing imprint: ${imprint.name} (${imprint._id})`
        );

        try {
          // Get variables and questions for this imprint via API
          const response = await axios.get(
            `${API_BASE}/imprint/variable-question/${imprint._id}/fr/1`,
            { timeout: 10000 }
          );

          if (response.data && response.data.length > 0) {
            const variables = response.data;
            const questions = [];

            // Extract all questions from all variables
            variables.forEach((variable) => {
              if (variable.questions && variable.questions.length > 0) {
                questions.push(...variable.questions);
              }
            });

            this.imprintQuestions.set(imprint._id.toString(), {
              imprintName: imprint.name,
              variables: variables,
              questions: questions,
            });

            this.totalQuestions += questions.length;
            console.log(
              `  📝 Found ${variables.length} variables and ${questions.length} questions`
            );
          } else {
            console.log(
              `  ⚠️  No variables/questions found for imprint ${imprint.name}`
            );
          }
        } catch (error) {
          console.error(
            `  ❌ Error getting questions for imprint ${imprint.name}:`,
            error.message
          );
        }
      }

      console.log(
        `\n📊 Total questions across all imprints: ${this.totalQuestions}`
      );
      return this.totalQuestions;
    } catch (error) {
      console.error("❌ Error getting imprints and questions:", error);
      throw error;
    }
  }

  /**
   * Submit answer for a question
   */
  async submitAnswer(questionId, optionId, lastImprintQuestion = false) {
    try {
      const response = await axios.post(
        `${API_BASE}/answer/create-single-answer`,
        {
          questionId: questionId,
          optionId: optionId,
          examId: this.examId,
          lastImprintQuestion: lastImprintQuestion,
        },
        { timeout: 5000 }
      );

      return response.data;
    } catch (error) {
      if (error.response?.data?.message?.includes("already exists")) {
        console.log(`    ⚠️  Answer already exists for question ${questionId}`);
        return { alreadyExists: true };
      }
      throw error;
    }
  }

  /**
   * Get exam status
   */
  async getExamStatus() {
    try {
      const Exam = require("../models/Exam");
      const exam = await Exam.findById(this.examId).lean();
      return exam ? exam.status : null;
    } catch (error) {
      console.error("❌ Error getting exam status:", error);
      return null;
    }
  }

  /**
   * Answer all questions for all imprints
   */
  async answerAllQuestions() {
    try {
      console.log("\n🎯 Starting to answer all questions...");

      for (const [imprintId, data] of this.imprintQuestions) {
        console.log(`\n📋 Processing imprint: ${data.imprintName}`);
        console.log(`   Questions to answer: ${data.questions.length}`);

        for (let i = 0; i < data.questions.length; i++) {
          const question = data.questions[i];
          const isLastQuestion = i === data.questions.length - 1;

          // Get the first available option (for testing purposes)
          if (question.options && question.options.length > 0) {
            const option = question.options[0]; // Take first option

            console.log(
              `   📝 Answering question ${i + 1}/${
                data.questions.length
              }: ${question.question?.substring(0, 50)}...`
            );

            try {
              await this.submitAnswer(question._id, option._id, isLastQuestion);
              this.answeredQuestions++;

              console.log(
                `   ✅ Answer submitted (${this.answeredQuestions}/${this.totalQuestions})`
              );

              // Check exam status after each answer
              const status = await this.getExamStatus();
              console.log(`   📊 Current exam status: ${status}`);

              // If exam is completed, stop
              if (status === "completed") {
                console.log("\n🎉 EXAM COMPLETED! Stopping...");
                return true;
              }
            } catch (error) {
              if (!error.message?.includes("already exists")) {
                console.error(`   ❌ Error submitting answer:`, error.message);
              }
            }
          } else {
            console.log(
              `   ⚠️  No options available for question: ${question.question?.substring(
                0,
                50
              )}...`
            );
          }
        }

        console.log(`✅ Completed imprint: ${data.imprintName}`);

        // Check exam completion after each imprint
        const status = await this.getExamStatus();
        console.log(`📊 After imprint completion - Status: ${status}`);
      }

      // Final check
      const finalStatus = await this.getExamStatus();

      console.log(`\n🏁 FINAL RESULTS:`);
      console.log(
        `   Answered questions: ${this.answeredQuestions}/${this.totalQuestions}`
      );
      console.log(`   Final exam status: ${finalStatus}`);

      return finalStatus === "completed";
    } catch (error) {
      console.error("❌ Error answering questions:", error);
      throw error;
    }
  }

  /**
   * Run the complete test
   */
  async runTest() {
    try {
      console.log("🚀 Starting Exam Completion Test\n");

      await this.connectToDatabase();

      // Step 1: Create test exam
      await this.createTestExam();

      // Step 2: Get all imprints and questions
      await this.getImprintsAndQuestions();

      if (this.totalQuestions === 0) {
        console.log("❌ No questions found. Test cannot proceed.");
        return false;
      }

      // Step 3: Answer all questions
      const completed = await this.answerAllQuestions();

      // Step 4: Results
      console.log("\n📋 TEST SUMMARY:");
      console.log(`   Exam ID: ${this.examId}`);
      console.log(`   Total questions: ${this.totalQuestions}`);
      console.log(`   Answered questions: ${this.answeredQuestions}`);
      console.log(`   Test result: ${completed ? "PASSED ✅" : "FAILED ❌"}`);

      return completed;
    } catch (error) {
      console.error("❌ Test failed with error:", error);
      return false;
    } finally {
      await this.disconnectFromDatabase();
    }
  }

  /**
   * Clean up test data
   */
  async cleanup() {
    try {
      if (this.examId) {
        console.log(`\n🧹 Cleaning up test exam: ${this.examId}`);

        // Delete answers
        const Answer = require("../models/Answer");
        await Answer.deleteMany({ examId: this.examId });

        // Delete exam states
        const ExamState = require("../models/ExamState");
        await ExamState.deleteMany({ examId: this.examId });

        // Delete exam
        const Exam = require("../models/Exam");
        await Exam.findByIdAndDelete(this.examId);

        console.log("✅ Cleanup completed");
      }
    } catch (error) {
      console.error("❌ Error during cleanup:", error);
    }
  }
}

// Run the test if called directly
if (require.main === module) {
  const tester = new ExamCompletionTester();

  tester
    .runTest()
    .then(async (success) => {
      if (success) {
        console.log("\n🎉 Test completed successfully!");
      } else {
        console.log("\n❌ Test failed!");
      }

      // Ask if user wants to cleanup
      const readline = require("readline");
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      rl.question(
        "\nDo you want to cleanup test data? (y/N): ",
        async (answer) => {
          if (answer.toLowerCase() === "y" || answer.toLowerCase() === "yes") {
            await tester.connectToDatabase();
            await tester.cleanup();
            await tester.disconnectFromDatabase();
          }
          rl.close();
          process.exit(success ? 0 : 1);
        }
      );
    })
    .catch((error) => {
      console.error("❌ Test execution failed:", error);
      process.exit(1);
    });
}

module.exports = ExamCompletionTester;
