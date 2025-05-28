// @ts-nocheck
module.exports = {
  find: jest.fn().mockReturnThis(),
  findOne: jest.fn().mockReturnThis(),
  findById: jest.fn(),
  populate: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  exec: jest.fn(),
  create: jest.fn(),
  insertMany: jest.fn(),
  updateOne: jest.fn(),
  deleteOne: jest.fn(),
};
