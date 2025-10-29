// src/utils/ensureAdmin.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');

async function ensureAdmin(adminEmail, adminPass) {
  if (!adminEmail || !adminPass) {
    console.warn('ensureAdmin: ADMIN_EMAIL or ADMIN_PASS not set — skipping admin check.');
    return;
  }

  try {
    const existing = await User.findOne({ email: adminEmail.toLowerCase().trim() });

    if (!existing) {
      const hashed = await bcrypt.hash(adminPass, 10);
      const created = await User.create({
        name: 'Seed Admin',
        email: adminEmail.toLowerCase().trim(),
        password: hashed,
        role: 'admin'
      });
      console.log(`ensureAdmin: Admin created -> ${created.email}`);
      return;
    }

    // If exists, ensure password matches env. If not, reset it so you can always login with env password.
    const match = await bcrypt.compare(adminPass, existing.password);
    if (!match) {
      existing.password = await bcrypt.hash(adminPass, 10);
      await existing.save();
      console.log(`ensureAdmin: Admin existed but password didn't match. Password reset for ${existing.email}`);
    } else {
      console.log(`ensureAdmin: Admin exists and password matches -> ${existing.email}`);
    }
  } catch (err) {
    console.error('ensureAdmin error:', err);
    throw err;
  }
}

module.exports = ensureAdmin;
