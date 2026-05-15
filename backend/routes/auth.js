/**
 * routes/auth.js
 * Authentication routes: register, login, getMe
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const memStore = require('../middleware/memoryStore');

// Helper: check if MongoDB is connected
const useDB = () => mongoose.connection.readyState === 1;

// Helper: sign JWT
const signToken = (user) => jwt.sign(
  { id: user._id, email: user.email, name: user.name },
  process.env.JWT_SECRET || 'fallback_secret_dev_only',
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
);

// Helper: validate fields
const validateRegister = ({ name, email, password }) => {
  const errors = [];
  if (!name || name.trim().length < 2) errors.push('Name must be at least 2 characters');
  if (!email || !/\S+@\S+\.\S+/.test(email)) errors.push('Valid email is required');
  if (!password || password.length < 6) errors.push('Password must be at least 6 characters');
  return errors;
};

// ─── POST /api/auth/register ──────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate input
    const errors = validateRegister({ name, email, password });
    if (errors.length > 0) {
      return res.status(400).json({ error: errors[0], errors });
    }

    let user;

    if (useDB()) {
      // MongoDB path
      const User = require('../models/User');
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) return res.status(400).json({ error: 'Email already registered' });
      user = await User.create({ name, email, password });
    } else {
      // In-memory fallback
      user = await memStore.createUser({ name, email, password });
    }

    const token = signToken(user);
    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: { id: user._id, name: user.name, email: user.email, profile: user.profile }
    });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Email already registered' });
    res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// ─── POST /api/auth/login ─────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    let user, passwordMatch;

    if (useDB()) {
      const User = require('../models/User');
      user = await User.findOne({ email: email.toLowerCase() }).select('+password');
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      passwordMatch = await user.comparePassword(password);
    } else {
      user = await memStore.findByEmail(email);
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      passwordMatch = await memStore.comparePassword(password, user.password);
    }

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = signToken(user);
    const { password: _, ...safeUser } = user.toJSON ? user.toJSON() : user;

    res.json({
      message: 'Login successful',
      token,
      user: { id: safeUser._id, name: safeUser.name, email: safeUser.email, profile: safeUser.profile }
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Login failed' });
  }
});

// ─── GET /api/auth/me ─────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    let user;
    if (useDB()) {
      const User = require('../models/User');
      user = await User.findById(req.user.id);
    } else {
      user = await memStore.findById(req.user.id);
    }
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

module.exports = router;
