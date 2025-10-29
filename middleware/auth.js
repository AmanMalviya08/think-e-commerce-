// src/middleware/auth.js
// Robust protect middleware: accepts Authorization header, x-access-token, query token (dev), logs useful debug info.
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const protect = asyncHandler(async (req, res, next) => {
  try {
    // DEV DEBUG: log incoming auth sources (remove/disable in prod)
    console.log('--- Incoming Auth Info ---');
    console.log('Authorization header:', req.headers.authorization);
    console.log('x-access-token header:', req.headers['x-access-token']);
    console.log('Query token:', req.query && req.query.token);

    let token = null;

    // 1) Standard Authorization: "Bearer <token>" (case-insensitive)
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (authHeader) {
      // allow formats: "Bearer <token>" or just "<token>"
      if (typeof authHeader === 'string') {
        const parts = authHeader.split(' ');
        if (parts.length === 2 && /^Bearer$/i.test(parts[0])) {
          token = parts[1].trim();
        } else if (parts.length === 1) {
          token = parts[0].trim();
        }
      }
    }

    // 2) Alternate header: x-access-token (some clients use this)
    if (!token && req.headers['x-access-token']) {
      token = String(req.headers['x-access-token']).trim();
    }

    // 3) Query param token (dev use only)
    if (!token && req.query && req.query.token) {
      token = String(req.query.token).trim();
    }

    if (!token) {
      return res.status(401).json({ message: 'Not authorized: token missing' });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.error('JWT verify error:', err.message);
      return res.status(401).json({ message: 'Not authorized: token invalid or expired' });
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Not authorized: user not found' });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error('Protect middleware unexpected error:', err);
    return res.status(500).json({ message: 'Server error in auth' });
  }
});

module.exports = { protect };
