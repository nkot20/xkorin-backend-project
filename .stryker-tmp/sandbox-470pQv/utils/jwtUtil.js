// @ts-nocheck
const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/config');

function generateAccessToken(user) {
  const payload = { sub: user._id };
  return jwt.sign(payload, jwtSecret, { expiresIn: '1h' });
}

function verifyToken(token) {
  return jwt.verify(token, jwtSecret);
}

module.exports = { generateAccessToken, verifyToken };
