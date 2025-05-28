// @ts-nocheck
const logger = require('../logger');
const Employee = require('../models/employee');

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
      isAdmin
    });
  }

  async getEmployeeByUserId(userId) {
    try {
        return await Employee.findOne({ userId }).populate('institutionId');
    } catch (error) {
        logger.error('Error in EmployeeRepository.getEmployeeByUserId:', error);
        throw error;
    }
}

}

module.exports = new EmployeeRepository();
