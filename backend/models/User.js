/**
 * models/User.js — Updated to support new profile fields:
 * interestDomain, personalities, marks
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true,'Name is required'], trim: true, minlength: 2, maxlength: 50 },
  email: { type: String, required: [true,'Email is required'], unique: true, lowercase: true, trim: true, validate: [validator.isEmail,'Invalid email'] },
  password: { type: String, required: [true,'Password is required'], minlength: 6, select: false },
  profile: {
    grade: { type: String, default: '' },
    interestDomain: { type: String, default: '' },  // PRIMARY filter
    domain: { type: String, default: '' },           // legacy
    skills: [String],
    personalities: [String],                          // NEW
    interests: { type: String, default: '' },
    targetCareer: { type: String, default: '' },
    marks: { type: Map, of: Number, default: {} },   // optional marks
  },
  completedMilestones: [String],
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
