/**
 * middleware/memoryStore.js — Updated to support new profile fields
 */
const bcrypt = require('bcryptjs');
const users = new Map();
let idCounter = 1;

const memStore = {
  async createUser({ name, email, password }) {
    if (users.has(email.toLowerCase())) throw new Error('Email already registered');
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      _id: `mem_${idCounter++}`, name, email: email.toLowerCase(), password: hashedPassword,
      profile: { grade: '', interestDomain: '', domain: '', skills: [], personalities: [], interests: '', targetCareer: '', marks: {} },
      completedMilestones: [], createdAt: new Date(),
    };
    users.set(user.email, user);
    const { password: _, ...safe } = user;
    return safe;
  },
  async findByEmail(email) { return users.get(email.toLowerCase()) || null; },
  async findById(id) {
    for (const u of users.values()) { if (u._id === id) { const { password: _, ...safe } = u; return safe; } }
    return null;
  },
  async comparePassword(plain, hashed) { return bcrypt.compare(plain, hashed); },
  async updateProfile(id, profileData) {
    for (const [email, u] of users.entries()) {
      if (u._id === id) {
        u.profile = { ...u.profile, ...profileData };
        users.set(email, u);
        const { password: _, ...safe } = u;
        return safe;
      }
    }
    return null;
  }
};
module.exports = memStore;
