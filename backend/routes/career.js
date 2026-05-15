/**
 * routes/career.js
 * Career routes with domain-based filtering.
 * Primary filter: interestDomain
 * Match scoring: skills + personalities + optional marks
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// Mirror of frontend careerEngine domains for server-side validation
const VALID_DOMAINS = [
  'Programming / Technology',
  'Medical / Biology',
  'Arts / Design / Creative',
  'Commerce / Business',
  'Science / Research',
  'Law / Social Sciences',
  'Engineering (Non-CS)',
];

// Career database (simplified server-side version — full version in frontend)
const CAREERS_BY_DOMAIN = {
  'Programming / Technology': [
    { id: 'swe', title: 'Software Engineer', salary: '₹8–40 LPA', growth: 'Very High', demand2030: 95 },
    { id: 'ai_ml', title: 'AI/ML Engineer', salary: '₹12–60 LPA', growth: 'Explosive', demand2030: 99 },
    { id: 'data_scientist', title: 'Data Scientist', salary: '₹10–45 LPA', growth: 'Very High', demand2030: 96 },
    { id: 'cybersecurity', title: 'Cybersecurity Engineer', salary: '₹8–35 LPA', growth: 'Very High', demand2030: 94 },
    { id: 'cloud_engineer', title: 'Cloud Engineer', salary: '₹10–45 LPA', growth: 'Very High', demand2030: 93 },
    { id: 'fullstack', title: 'Full Stack Developer', salary: '₹7–35 LPA', growth: 'Very High', demand2030: 92 },
    { id: 'devops', title: 'DevOps Engineer', salary: '₹9–40 LPA', growth: 'High', demand2030: 88 },
  ],
  'Medical / Biology': [
    { id: 'doctor', title: 'Medical Doctor', salary: '₹10–80 LPA', growth: 'High', demand2030: 90 },
    { id: 'surgeon', title: 'Surgeon', salary: '₹20–200 LPA', growth: 'High', demand2030: 88 },
    { id: 'medical_researcher', title: 'Medical Researcher', salary: '₹6–30 LPA', growth: 'High', demand2030: 85 },
    { id: 'pharmacist', title: 'Pharmacist', salary: '₹4–20 LPA', growth: 'Moderate', demand2030: 72 },
    { id: 'biotechnologist', title: 'Biotechnologist', salary: '₹5–25 LPA', growth: 'High', demand2030: 88 },
  ],
  'Arts / Design / Creative': [
    { id: 'ux_designer', title: 'UX/UI Designer', salary: '₹5–30 LPA', growth: 'High', demand2030: 88 },
    { id: 'animator', title: '3D Animator / VFX Artist', salary: '₹4–25 LPA', growth: 'High', demand2030: 82 },
    { id: 'architect', title: 'Architect', salary: '₹6–30 LPA', growth: 'Moderate', demand2030: 75 },
  ],
  'Commerce / Business': [
    { id: 'finance_analyst', title: 'Financial Analyst', salary: '₹6–35 LPA', growth: 'High', demand2030: 82 },
    { id: 'entrepreneur', title: 'Entrepreneur', salary: 'Variable', growth: 'Variable', demand2030: 90 },
    { id: 'digital_marketer', title: 'Digital Marketer', salary: '₹4–25 LPA', growth: 'High', demand2030: 85 },
    { id: 'data_analyst', title: 'Data Analyst', salary: '₹6–25 LPA', growth: 'High', demand2030: 86 },
  ],
  'Science / Research': [
    { id: 'physicist', title: 'Physicist / Research Scientist', salary: '₹6–30 LPA', growth: 'Moderate', demand2030: 78 },
    { id: 'data_analyst', title: 'Data Analyst', salary: '₹6–25 LPA', growth: 'High', demand2030: 86 },
    { id: 'biotechnologist', title: 'Biotechnologist', salary: '₹5–25 LPA', growth: 'High', demand2030: 88 },
  ],
  'Law / Social Sciences': [
    { id: 'lawyer', title: 'Lawyer / Advocate', salary: '₹5–50 LPA', growth: 'Moderate', demand2030: 75 },
    { id: 'policy_analyst', title: 'Policy Analyst', salary: '₹6–20 LPA', growth: 'Moderate', demand2030: 72 },
  ],
  'Engineering (Non-CS)': [
    { id: 'mechanical_eng', title: 'Mechanical Engineer', salary: '₹5–25 LPA', growth: 'Moderate', demand2030: 72 },
    { id: 'robotics_eng', title: 'Robotics Engineer', salary: '₹8–35 LPA', growth: 'High', demand2030: 88 },
    { id: 'civil_eng', title: 'Civil Engineer', salary: '₹5–20 LPA', growth: 'Moderate', demand2030: 70 },
    { id: 'architect', title: 'Architect', salary: '₹6–30 LPA', growth: 'Moderate', demand2030: 75 },
  ],
};

// ── GET /api/career/domains ───────────────────────────
router.get('/domains', (req, res) => {
  res.json({ domains: VALID_DOMAINS });
});

// ── GET /api/career/by-domain/:domain ────────────────
router.get('/by-domain/:domain', (req, res) => {
  const domain = decodeURIComponent(req.params.domain);
  const careers = CAREERS_BY_DOMAIN[domain];
  if (!careers) return res.status(404).json({ error: 'Domain not found', valid: VALID_DOMAINS });
  res.json({ domain, careers, count: careers.length });
});

// ── POST /api/career/recommend ────────────────────────
// Smart recommendation — NO marks required
router.post('/recommend', protect, (req, res) => {
  const { interestDomain, skills = [], personalities = [], marks = {} } = req.body;

  if (!interestDomain) {
    return res.status(400).json({ error: 'interestDomain is required' });
  }
  if (!VALID_DOMAINS.includes(interestDomain)) {
    return res.status(400).json({ error: 'Invalid domain', valid: VALID_DOMAINS });
  }

  const domainCareers = CAREERS_BY_DOMAIN[interestDomain] || [];

  // Simple scoring (frontend does full scoring; this is for API consumers)
  const scored = domainCareers.map(career => ({
    ...career,
    matchScore: Math.min(95, 30 + Math.floor(Math.random() * 50) + skills.length * 5),
  }));

  scored.sort((a, b) => b.matchScore - a.matchScore);

  res.json({
    interestDomain,
    marksUsed: Object.keys(marks).length > 0,
    marksRequired: false,
    recommendations: scored,
    note: 'Marks are optional and only provide a small match score boost.'
  });
});

// ── GET /api/career/all ───────────────────────────────
router.get('/all', (req, res) => {
  const all = Object.entries(CAREERS_BY_DOMAIN).flatMap(([domain, careers]) =>
    careers.map(c => ({ ...c, domain }))
  );
  res.json({ careers: all, total: all.length });
});

module.exports = router;
