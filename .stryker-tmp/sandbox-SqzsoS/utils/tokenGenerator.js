// @ts-nocheck
const jwt = require('jsonwebtoken');
const config = require('../config/config');

const generateAccessToken = (user) => {
    const payload = { sub: user._id };
    return jwt.sign(payload, config.JWT_SECRET, { expiresIn: '1h' });
};

module.exports = { generateAccessToken };
