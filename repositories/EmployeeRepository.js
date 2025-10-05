const logger = require("../logger");
const Employee = require("../models/employee");

class EmployeeRepository {
  async createOrUpdateEmployee({ userId, institutionId, isAdmin }) {
    let existingEmployee = await Employee.findOne({ userId, institutionId });

    if (existingEmployee) {
      existingEmployee.isAdmin = isAdmin;
      return existingEmployee.save();
    }

    return Employee.create({
      userId,
      institutionId,
      isAdmin,
    });
  }

  async getEmployeeByUserId(userId) {
    try {
      return await Employee.findOne({ userId }).populate("institutionId");
    } catch (error) {
      logger.error("Error in EmployeeRepository.getEmployeeByUserId:", error);
      throw error;
    }
  }

  /**
   * Update employee information
   * @param {string} employeeId - Employee ID
   * @param {Object} updates - Employee data to update
   * @returns {Object} Updated employee
   */
  async updateEmployee(employeeId, updates) {
    try {
      const updatedEmployee = await Employee.findByIdAndUpdate(
        employeeId,
        updates,
        { new: true, runValidators: true }
      ).populate("institutionId");

      return updatedEmployee;
    } catch (error) {
      logger.error("Error in EmployeeRepository.updateEmployee:", error);
      throw error;
    }
  }

  /**
   * Update employee by user ID
   * @param {string} userId - User ID
   * @param {Object} updates - Employee data to update
   * @returns {Object} Updated employee
   */
  async updateEmployeeByUserId(userId, updates) {
    try {
      const updatedEmployee = await Employee.findOneAndUpdate(
        { userId },
        updates,
        { new: true, runValidators: true }
      ).populate("institutionId");

      return updatedEmployee;
    } catch (error) {
      logger.error(
        "Error in EmployeeRepository.updateEmployeeByUserId:",
        error
      );
      throw error;
    }
  }
}

module.exports = new EmployeeRepository();
