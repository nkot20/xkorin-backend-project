const mongoose = require('mongoose');
const user = require('./User'); // Import the User model

// Define the Employee schema extending the User schema
const EmployeeSchema = new mongoose.Schema({
  post: {
    type: String,
    required: true, // Post is mandatory for employees
  },
  // Add other employee-specific fields if needed
}, { discriminatorKey: 'kind' });

// Create the Employee model using the discriminator
const Employee = user.discriminator('employees', EmployeeSchema);

module.exports = Employee;
