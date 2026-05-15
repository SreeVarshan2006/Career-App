/**
 * routes/user.js — Updated to store interestDomain, personalities, marks
 */
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { protect } = require('../middleware/auth');
const memStore = require('../middleware/memoryStore');

const useDB = () => mongoose.connection.readyState === 1;

router.put('/profile', protect, async (req, res) => {
  try {
    const { grade, interestDomain, domain, skills, personalities, interests, targetCareer, marks } = req.body;
    const profileData = { grade, interestDomain: interestDomain || domain, domain: domain || interestDomain, skills, personalities, interests, targetCareer, marks };
    let user;
    if (useDB()) {
      const User = require('../models/User');
      user = await User.findByIdAndUpdate(req.user.id, { profile: profileData }, { new: true, runValidators: true });
    } else {
      user = await memStore.updateProfile(req.user.id, profileData);
    }
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    res.status(500).json({ error: 'Profile update failed: ' + err.message });
  }
});

router.get('/progress', protect, async (req, res) => {
  res.json({ completedMilestones: 4, totalMilestones: 18, streak: 7, skillsLearned: 3, nextMilestone: 'Complete Python Basics' });
});

module.exports = router;
