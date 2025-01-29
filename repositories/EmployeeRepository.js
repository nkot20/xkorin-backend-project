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
}

module.exports = new EmployeeRepository();
