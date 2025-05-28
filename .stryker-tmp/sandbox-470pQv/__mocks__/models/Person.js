// @ts-nocheck
const mongoose = require("mongoose");

module.exports = {
  find: jest.fn().mockReturnValue({
    sort: jest.fn().mockReturnThis(),
    populate: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  findOne: jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnThis(),
    lean: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  findById: jest.fn().mockReturnValue({
    populate: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
  populate: jest.fn().mockReturnThis(),
  select: jest.fn().mockReturnThis(),
  exec: jest.fn(),
  create: jest.fn(),
  updateOne: jest.fn(),
  deleteOne: jest.fn(),
  toObject: jest.fn().mockReturnValue({}),
  lean: jest.fn().mockReturnThis(),
  aggregate: jest.fn().mockReturnValue({
    lookup: jest.fn().mockReturnThis(),
    unwind: jest.fn().mockReturnThis(),
    match: jest.fn().mockReturnThis(),
    group: jest.fn().mockReturnThis(),
    sort: jest.fn().mockReturnThis(),
    project: jest.fn().mockReturnThis(),
    exec: jest.fn(),
  }),
};
