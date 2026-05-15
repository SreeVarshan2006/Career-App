/**
 * utils/careerEngine.js
 * ─────────────────────────────────────────────────────
 * Smart Career Recommendation Engine
 *
 * Logic:
 *  1. Filter careers by selected interest domain (PRIMARY filter)
 *  2. Score each career by matched skills (0–100%)
 *  3. Boost score by personality traits
 *  4. Marks are OPTIONAL – only affect bonus score
 *  5. Return sorted list with match %, gaps, and resources
 * ─────────────────────────────────────────────────────
 */

// ══════════════════════════════════════════════════════
// INTEREST DOMAINS — map user selection → career domain
// ══════════════════════════════════════════════════════
export const INTEREST_DOMAINS = {
  'Programming / Technology': {
    label: 'Programming / Technology',
    icon: '💻',
    color: '#00d4ff',
    description: 'Software, AI, Data, Cybersecurity, Cloud',
    skillSuggestions: ['Python', 'JavaScript', 'Problem Solving', 'Math', 'Logic', 'Algorithms', 'SQL', 'Data Analysis'],
  },
  'Medical / Biology': {
    label: 'Medical / Biology',
    icon: '🏥',
    color: '#ff6b9d',
    description: 'Medicine, Research, Pharmacy, Biotech',
    skillSuggestions: ['Biology', 'Chemistry', 'Research', 'Problem Solving', 'Communication', 'Physics', 'Math'],
  },
  'Arts / Design / Creative': {
    label: 'Arts / Design / Creative',
    icon: '🎨',
    color: '#ff9f43',
    description: 'UX, Animation, Architecture, Media',
    skillSuggestions: ['Creativity', 'Art', 'Design Thinking', 'Communication', 'Research', 'Writing'],
  },
  'Commerce / Business': {
    label: 'Commerce / Business',
    icon: '📊',
    color: '#26de81',
    description: 'Finance, Marketing, Entrepreneurship, Management',
    skillSuggestions: ['Economics', 'Math', 'Communication', 'Leadership', 'Statistics', 'Research', 'Writing'],
  },
  'Science / Research': {
    label: 'Science / Research',
    icon: '🔬',
    color: '#a78bfa',
    description: 'Physics, Chemistry, Mathematics, Research',
    skillSuggestions: ['Math', 'Physics', 'Chemistry', 'Research', 'Statistics', 'Problem Solving', 'Writing'],
  },
  'Law / Social Sciences': {
    label: 'Law / Social Sciences',
    icon: '⚖️',
    color: '#ffd700',
    description: 'Law, Psychology, Social Work, Policy',
    skillSuggestions: ['Writing', 'Communication', 'Research', 'Leadership', 'Economics', 'Problem Solving'],
  },
  'Engineering (Non-CS)': {
    label: 'Engineering (Non-CS)',
    icon: '⚙️',
    color: '#00d4ff',
    description: 'Mechanical, Civil, Electrical, Robotics',
    skillSuggestions: ['Math', 'Physics', 'Problem Solving', 'CAD', 'Electronics', 'Creativity'],
  },
};

// ══════════════════════════════════════════════════════
// MASTER CAREER DATABASE
// Each career belongs to one or more domains.
// Required skills drive match score calculation.
// ══════════════════════════════════════════════════════
export const CAREER_DATABASE = [

  // ── PROGRAMMING / TECHNOLOGY ──────────────────────
  {
    id: 'swe',
    title: 'Software Engineer',
    domains: ['Programming / Technology'],
    icon: '💻',
    salary: '₹8–40 LPA',
    growth: 'Very High',
    demand2030: 95,
    automationRisk: 'Low',
    description: 'Design, build, and maintain software systems and applications.',
    requiredSkills: ['Programming', 'Problem Solving', 'Math', 'Logic', 'Algorithms'],
    bonusSkills: ['Python', 'JavaScript', 'SQL', 'System Design'],
    personalities: ['Analytical', 'Detail-Oriented', 'Creative'],
    leetcodeRelevant: true,
    courses: [
      { name: 'CS50 by Harvard', platform: 'edX', free: true, url: 'https://cs50.harvard.edu' },
      { name: 'The Odin Project', platform: 'Free', free: true, url: 'https://theodinproject.com' },
    ],
    videos: [{ title: 'Software Engineering Roadmap', channel: 'Traversy Media' }],
  },
  {
    id: 'ai_ml',
    title: 'AI / ML Engineer',
    domains: ['Programming / Technology'],
    icon: '🤖',
    salary: '₹12–60 LPA',
    growth: 'Explosive',
    demand2030: 99,
    automationRisk: 'Very Low',
    description: 'Build intelligent systems — machine learning models, neural networks, LLMs.',
    requiredSkills: ['Python', 'Math', 'Statistics', 'Problem Solving', 'Data Analysis'],
    bonusSkills: ['Machine Learning', 'Algorithms', 'Research', 'Logic'],
    personalities: ['Analytical', 'Curious', 'Mathematical'],
    leetcodeRelevant: true,
    courses: [
      { name: 'Machine Learning Specialization', platform: 'Coursera (Andrew Ng)', free: false, url: 'https://coursera.org' },
      { name: 'fast.ai Practical Deep Learning', platform: 'fast.ai', free: true, url: 'https://fast.ai' },
    ],
    videos: [{ title: 'Neural Networks by 3Blue1Brown', channel: '3Blue1Brown' }],
  },
  {
    id: 'data_scientist',
    title: 'Data Scientist',
    domains: ['Programming / Technology'],
    icon: '📈',
    salary: '₹10–45 LPA',
    growth: 'Very High',
    demand2030: 96,
    automationRisk: 'Low',
    description: 'Extract insights from large datasets using statistics, ML, and visualization.',
    requiredSkills: ['Statistics', 'Python', 'Data Analysis', 'Math', 'Problem Solving'],
    bonusSkills: ['Machine Learning', 'SQL', 'Research', 'Algorithms'],
    personalities: ['Analytical', 'Curious', 'Detail-Oriented'],
    leetcodeRelevant: true,
    courses: [
      { name: 'Google Data Analytics Certificate', platform: 'Coursera', free: false, url: 'https://coursera.org' },
      { name: 'Kaggle Courses', platform: 'Kaggle', free: true, url: 'https://kaggle.com/learn' },
    ],
    videos: [{ title: 'Data Science Full Course', channel: 'Ken Jee' }],
  },
  {
    id: 'cybersecurity',
    title: 'Cybersecurity Engineer',
    domains: ['Programming / Technology'],
    icon: '🔐',
    salary: '₹8–35 LPA',
    growth: 'Very High',
    demand2030: 94,
    automationRisk: 'Low',
    description: 'Protect systems, networks, and data from cyber threats and attacks.',
    requiredSkills: ['Programming', 'Problem Solving', 'Logic', 'Algorithms', 'Math'],
    bonusSkills: ['Networking', 'Research', 'System Design'],
    personalities: ['Detail-Oriented', 'Analytical', 'Persistent'],
    leetcodeRelevant: true,
    courses: [
      { name: 'Google Cybersecurity Certificate', platform: 'Coursera', free: false, url: 'https://coursera.org' },
      { name: 'TryHackMe', platform: 'TryHackMe', free: true, url: 'https://tryhackme.com' },
    ],
    videos: [{ title: 'Cybersecurity Full Course', channel: 'NetworkChuck' }],
  },
  {
    id: 'cloud_engineer',
    title: 'Cloud Engineer',
    domains: ['Programming / Technology'],
    icon: '☁️',
    salary: '₹10–45 LPA',
    growth: 'Very High',
    demand2030: 93,
    automationRisk: 'Low',
    description: 'Design and manage cloud infrastructure on AWS, Azure, or GCP.',
    requiredSkills: ['Programming', 'Problem Solving', 'Logic', 'Math', 'System Design'],
    bonusSkills: ['Python', 'SQL', 'Algorithms'],
    personalities: ['Analytical', 'Systematic', 'Detail-Oriented'],
    leetcodeRelevant: true,
    courses: [
      { name: 'AWS Cloud Practitioner', platform: 'AWS', free: false, url: 'https://aws.amazon.com/training' },
      { name: 'Google Cloud Skills Boost', platform: 'Google', free: true, url: 'https://cloudskillsboost.google' },
    ],
    videos: [{ title: 'AWS for Beginners', channel: 'TechWorld with Nana' }],
  },
  {
    id: 'fullstack',
    title: 'Full Stack Developer',
    domains: ['Programming / Technology'],
    icon: '🌐',
    salary: '₹7–35 LPA',
    growth: 'Very High',
    demand2030: 92,
    automationRisk: 'Low',
    description: 'Build end-to-end web applications — frontend + backend + databases.',
    requiredSkills: ['Programming', 'JavaScript', 'Problem Solving', 'Logic', 'SQL'],
    bonusSkills: ['Creativity', 'Design Thinking', 'Algorithms'],
    personalities: ['Creative', 'Analytical', 'Versatile'],
    leetcodeRelevant: true,
    courses: [
      { name: 'The Odin Project', platform: 'Free', free: true, url: 'https://theodinproject.com' },
      { name: 'freeCodeCamp Full Stack', platform: 'freeCodeCamp', free: true, url: 'https://freecodecamp.org' },
    ],
    videos: [{ title: 'Full Stack Roadmap', channel: 'Traversy Media' }],
  },
  {
    id: 'devops',
    title: 'DevOps Engineer',
    domains: ['Programming / Technology'],
    icon: '🔧',
    salary: '₹9–40 LPA',
    growth: 'High',
    demand2030: 88,
    automationRisk: 'Low',
    description: 'Bridge development and operations — CI/CD, containers, automation.',
    requiredSkills: ['Programming', 'Logic', 'Problem Solving', 'System Design', 'Math'],
    bonusSkills: ['Python', 'SQL', 'Algorithms'],
    personalities: ['Systematic', 'Analytical', 'Detail-Oriented'],
    leetcodeRelevant: false,
    courses: [
      { name: 'DevOps Bootcamp', platform: 'TechWorld with Nana', free: true, url: 'https://youtube.com' },
    ],
    videos: [{ title: 'DevOps Full Course', channel: 'TechWorld with Nana' }],
  },

  // ── MEDICAL / BIOLOGY ─────────────────────────────
  {
    id: 'doctor',
    title: 'Medical Doctor (MBBS)',
    domains: ['Medical / Biology'],
    icon: '👨‍⚕️',
    salary: '₹10–80 LPA',
    growth: 'High',
    demand2030: 90,
    automationRisk: 'Low',
    description: 'Diagnose and treat diseases, provide patient care in hospitals or clinics.',
    requiredSkills: ['Biology', 'Chemistry', 'Problem Solving', 'Communication', 'Research'],
    bonusSkills: ['Physics', 'Math', 'Leadership'],
    personalities: ['Empathetic', 'Analytical', 'Detail-Oriented'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Khan Academy Biology', platform: 'Khan Academy', free: true, url: 'https://khanacademy.org' },
      { name: 'NEET Preparation', platform: 'Unacademy', free: false, url: 'https://unacademy.com' },
    ],
    videos: [{ title: 'Human Anatomy & Physiology', channel: 'Osmosis' }],
  },
  {
    id: 'surgeon',
    title: 'Surgeon',
    domains: ['Medical / Biology'],
    icon: '🏥',
    salary: '₹20–200 LPA',
    growth: 'High',
    demand2030: 88,
    automationRisk: 'Very Low',
    description: 'Perform surgical procedures to treat injuries, diseases, and deformities.',
    requiredSkills: ['Biology', 'Chemistry', 'Problem Solving', 'Physics', 'Research'],
    bonusSkills: ['Communication', 'Leadership', 'Math'],
    personalities: ['Detail-Oriented', 'Calm Under Pressure', 'Persistent'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Surgical Anatomy', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Day in Life of a Surgeon', channel: 'Medical Secrets' }],
  },
  {
    id: 'medical_researcher',
    title: 'Medical Researcher',
    domains: ['Medical / Biology'],
    icon: '🔬',
    salary: '₹6–30 LPA',
    growth: 'High',
    demand2030: 85,
    automationRisk: 'Low',
    description: 'Conduct research to understand diseases and develop new treatments.',
    requiredSkills: ['Biology', 'Chemistry', 'Research', 'Statistics', 'Problem Solving'],
    bonusSkills: ['Writing', 'Math', 'Physics'],
    personalities: ['Curious', 'Analytical', 'Patient'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Research Methods in Medicine', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Biomedical Research Career', channel: 'HHMI BioInteractive' }],
  },
  {
    id: 'pharmacist',
    title: 'Pharmacist',
    domains: ['Medical / Biology'],
    icon: '💊',
    salary: '₹4–20 LPA',
    growth: 'Moderate',
    demand2030: 72,
    automationRisk: 'Medium',
    description: 'Dispense medications and advise on drug interactions and patient care.',
    requiredSkills: ['Chemistry', 'Biology', 'Math', 'Research', 'Communication'],
    bonusSkills: ['Problem Solving', 'Statistics'],
    personalities: ['Detail-Oriented', 'Empathetic', 'Organized'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Pharmacology', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Pharmacology Made Easy', channel: 'Speed Pharmacology' }],
  },
  {
    id: 'biotechnologist',
    title: 'Biotechnologist',
    domains: ['Medical / Biology', 'Science / Research'],
    icon: '🧬',
    salary: '₹5–25 LPA',
    growth: 'High',
    demand2030: 88,
    automationRisk: 'Low',
    description: 'Use biological systems to develop products and technologies.',
    requiredSkills: ['Biology', 'Chemistry', 'Research', 'Math', 'Problem Solving'],
    bonusSkills: ['Statistics', 'Writing', 'Physics'],
    personalities: ['Curious', 'Analytical', 'Detail-Oriented'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Introduction to Biotechnology', platform: 'edX', free: true, url: 'https://edx.org' },
    ],
    videos: [{ title: 'Biotech Explained', channel: 'Kurzgesagt' }],
  },

  // ── ARTS / DESIGN ─────────────────────────────────
  {
    id: 'ux_designer',
    title: 'UX / UI Designer',
    domains: ['Arts / Design / Creative'],
    icon: '🎨',
    salary: '₹5–30 LPA',
    growth: 'High',
    demand2030: 88,
    automationRisk: 'Low',
    description: 'Design intuitive digital experiences and beautiful interfaces.',
    requiredSkills: ['Design Thinking', 'Creativity', 'Art', 'Communication', 'Research'],
    bonusSkills: ['Psychology', 'Problem Solving', 'Writing'],
    personalities: ['Creative', 'Empathetic', 'Detail-Oriented'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Google UX Design Certificate', platform: 'Coursera', free: false, url: 'https://coursera.org' },
      { name: 'Figma for Beginners', platform: 'YouTube', free: true, url: 'https://youtube.com' },
    ],
    videos: [{ title: 'UX Design Full Course', channel: 'Flux Academy' }],
  },
  {
    id: 'animator',
    title: '3D Animator / VFX Artist',
    domains: ['Arts / Design / Creative'],
    icon: '🎬',
    salary: '₹4–25 LPA',
    growth: 'High',
    demand2030: 82,
    automationRisk: 'Medium',
    description: 'Create visual effects, animations for films, games, and media.',
    requiredSkills: ['Art', 'Creativity', 'Design Thinking', 'Problem Solving'],
    bonusSkills: ['Math', 'Communication', 'Research'],
    personalities: ['Creative', 'Patient', 'Visual Thinker'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Blender 3D Full Course', platform: 'YouTube', free: true, url: 'https://youtube.com' },
    ],
    videos: [{ title: 'Blender Beginners Tutorial', channel: 'Blender Guru' }],
  },
  {
    id: 'architect',
    title: 'Architect',
    domains: ['Arts / Design / Creative', 'Engineering (Non-CS)'],
    icon: '🏛️',
    salary: '₹6–30 LPA',
    growth: 'Moderate',
    demand2030: 75,
    automationRisk: 'Low',
    description: 'Design buildings and spaces that are functional, safe, and beautiful.',
    requiredSkills: ['Art', 'Math', 'Design Thinking', 'Creativity', 'Problem Solving'],
    bonusSkills: ['CAD', 'Physics', 'Communication'],
    personalities: ['Creative', 'Detail-Oriented', 'Systematic'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Architecture Design Studio', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Architecture Career Guide', channel: 'The B1M' }],
  },

  // ── COMMERCE / BUSINESS ───────────────────────────
  {
    id: 'finance_analyst',
    title: 'Financial Analyst',
    domains: ['Commerce / Business'],
    icon: '💹',
    salary: '₹6–35 LPA',
    growth: 'High',
    demand2030: 82,
    automationRisk: 'Medium',
    description: 'Analyze financial data and advise on investments and business strategy.',
    requiredSkills: ['Math', 'Statistics', 'Economics', 'Research', 'Problem Solving'],
    bonusSkills: ['Communication', 'Writing', 'Leadership'],
    personalities: ['Analytical', 'Detail-Oriented', 'Systematic'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Financial Markets (Yale)', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Finance Career Roadmap', channel: 'Andrei Jikh' }],
  },
  {
    id: 'entrepreneur',
    title: 'Entrepreneur / Startup Founder',
    domains: ['Commerce / Business'],
    icon: '🚀',
    salary: 'Variable',
    growth: 'Variable',
    demand2030: 90,
    automationRisk: 'Very Low',
    description: 'Build your own business from idea to revenue-generating venture.',
    requiredSkills: ['Leadership', 'Communication', 'Problem Solving', 'Research', 'Economics'],
    bonusSkills: ['Creativity', 'Math', 'Writing', 'Statistics'],
    personalities: ['Risk-Taker', 'Creative', 'Leadership-Oriented'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Entrepreneurship Specialization', platform: 'Coursera (Wharton)', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'How to Start a Startup', channel: 'Y Combinator' }],
  },
  {
    id: 'digital_marketer',
    title: 'Digital Marketer',
    domains: ['Commerce / Business'],
    icon: '📣',
    salary: '₹4–25 LPA',
    growth: 'High',
    demand2030: 85,
    automationRisk: 'Medium',
    description: 'Drive business growth through SEO, social media, ads, and content strategy.',
    requiredSkills: ['Communication', 'Creativity', 'Research', 'Statistics', 'Writing'],
    bonusSkills: ['Economics', 'Problem Solving', 'Leadership'],
    personalities: ['Creative', 'Communicator', 'Analytical'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Google Digital Marketing Certificate', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Digital Marketing Full Course', channel: 'WsCube Tech' }],
  },

  // ── SCIENCE / RESEARCH ────────────────────────────
  {
    id: 'physicist',
    title: 'Physicist / Research Scientist',
    domains: ['Science / Research'],
    icon: '⚛️',
    salary: '₹6–30 LPA',
    growth: 'Moderate',
    demand2030: 78,
    automationRisk: 'Low',
    description: 'Explore fundamental laws of nature through experimentation and theory.',
    requiredSkills: ['Math', 'Physics', 'Research', 'Problem Solving', 'Statistics'],
    bonusSkills: ['Chemistry', 'Writing', 'Programming'],
    personalities: ['Curious', 'Analytical', 'Patient'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Physics for Scientists', platform: 'edX (MIT)', free: true, url: 'https://edx.org' },
    ],
    videos: [{ title: 'Physics Explained', channel: 'Physics Girl' }],
  },
  {
    id: 'data_analyst',
    title: 'Data Analyst',
    domains: ['Programming / Technology', 'Commerce / Business', 'Science / Research'],
    icon: '📊',
    salary: '₹6–25 LPA',
    growth: 'High',
    demand2030: 86,
    automationRisk: 'Medium',
    description: 'Collect, clean, and analyze data to generate actionable business insights.',
    requiredSkills: ['Statistics', 'Math', 'Data Analysis', 'Problem Solving', 'Research'],
    bonusSkills: ['SQL', 'Python', 'Writing', 'Economics'],
    personalities: ['Analytical', 'Detail-Oriented', 'Curious'],
    leetcodeRelevant: true,
    courses: [
      { name: 'Google Data Analytics', platform: 'Coursera', free: false, url: 'https://coursera.org' },
      { name: 'Kaggle SQL + Python', platform: 'Kaggle', free: true, url: 'https://kaggle.com/learn' },
    ],
    videos: [{ title: 'Data Analyst Full Course', channel: 'Alex The Analyst' }],
  },

  // ── ENGINEERING (NON-CS) ──────────────────────────
  {
    id: 'mechanical_eng',
    title: 'Mechanical Engineer',
    domains: ['Engineering (Non-CS)'],
    icon: '⚙️',
    salary: '₹5–25 LPA',
    growth: 'Moderate',
    demand2030: 72,
    automationRisk: 'Medium',
    description: 'Design, build, and maintain mechanical systems and machines.',
    requiredSkills: ['Math', 'Physics', 'Problem Solving', 'CAD', 'Creativity'],
    bonusSkills: ['Electronics', 'Research', 'Design Thinking'],
    personalities: ['Systematic', 'Analytical', 'Hands-On'],
    leetcodeRelevant: false,
    courses: [
      { name: 'Engineering Mechanics', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Mechanical Engg Career Guide', channel: 'Zach Star' }],
  },
  {
    id: 'robotics_eng',
    title: 'Robotics Engineer',
    domains: ['Engineering (Non-CS)', 'Programming / Technology'],
    icon: '🦾',
    salary: '₹8–35 LPA',
    growth: 'High',
    demand2030: 88,
    automationRisk: 'Low',
    description: 'Design and program robots and autonomous systems.',
    requiredSkills: ['Math', 'Physics', 'Programming', 'Electronics', 'Problem Solving'],
    bonusSkills: ['CAD', 'Machine Learning', 'Creativity'],
    personalities: ['Analytical', 'Curious', 'Creative'],
    leetcodeRelevant: true,
    courses: [
      { name: 'Robotics Specialization', platform: 'Coursera', free: false, url: 'https://coursera.org' },
    ],
    videos: [{ title: 'Robotics for Beginners', channel: 'The Robotics Institute' }],
  },
];

// ══════════════════════════════════════════════════════
// PERSONALITY TRAITS
// ══════════════════════════════════════════════════════
export const PERSONALITY_TRAITS = [
  'Analytical', 'Creative', 'Empathetic', 'Leadership-Oriented',
  'Detail-Oriented', 'Curious', 'Communicator', 'Risk-Taker',
  'Systematic', 'Hands-On', 'Patient', 'Persistent',
];

// ══════════════════════════════════════════════════════
// SKILL POOLS PER DOMAIN (for skill suggestions UI)
// ══════════════════════════════════════════════════════
export const DOMAIN_SKILLS = {
  'Programming / Technology': ['Programming', 'Python', 'JavaScript', 'Math', 'Logic', 'Algorithms', 'Problem Solving', 'SQL', 'Data Analysis', 'Machine Learning', 'System Design', 'Statistics'],
  'Medical / Biology': ['Biology', 'Chemistry', 'Physics', 'Math', 'Research', 'Problem Solving', 'Communication', 'Statistics', 'Writing'],
  'Arts / Design / Creative': ['Creativity', 'Art', 'Design Thinking', 'Communication', 'Research', 'Writing', 'Problem Solving', 'Psychology'],
  'Commerce / Business': ['Economics', 'Math', 'Statistics', 'Communication', 'Leadership', 'Research', 'Writing', 'Problem Solving', 'Creativity'],
  'Science / Research': ['Math', 'Physics', 'Chemistry', 'Biology', 'Research', 'Statistics', 'Problem Solving', 'Writing', 'Programming'],
  'Law / Social Sciences': ['Writing', 'Communication', 'Research', 'Leadership', 'Economics', 'Problem Solving', 'Statistics'],
  'Engineering (Non-CS)': ['Math', 'Physics', 'Problem Solving', 'CAD', 'Electronics', 'Creativity', 'Research', 'Design Thinking'],
};

// ══════════════════════════════════════════════════════
// CORE MATCHING FUNCTION
// ══════════════════════════════════════════════════════
/**
 * getCareerRecommendations
 * @param {object} input
 *   - interestDomain: string  (e.g. "Programming / Technology")
 *   - skills: string[]        (e.g. ["Python", "Problem Solving"])
 *   - personalities: string[] (optional)
 *   - marks: object           (optional, e.g. { math: 85, science: 90 })
 * @returns {array} sorted careers with matchScore, matchedSkills, missingSkills
 */
export function getCareerRecommendations({ interestDomain, skills = [], personalities = [], marks = {} }) {
  const userSkillsLower = skills.map(s => s.toLowerCase().trim());

  // Step 1: Filter by interest domain
  const filteredCareers = CAREER_DATABASE.filter(career =>
    career.domains.includes(interestDomain)
  );

  // Step 2: Score each career
  const scored = filteredCareers.map(career => {
    // — Required skills match (weight: 70%)
    const matchedRequired = career.requiredSkills.filter(rs =>
      userSkillsLower.some(us => us.includes(rs.toLowerCase()) || rs.toLowerCase().includes(us))
    );
    const reqScore = career.requiredSkills.length > 0
      ? (matchedRequired.length / career.requiredSkills.length) * 70
      : 35; // If no required skills matched, give baseline

    // — Bonus skills match (weight: 20%)
    const matchedBonus = (career.bonusSkills || []).filter(bs =>
      userSkillsLower.some(us => us.includes(bs.toLowerCase()) || bs.toLowerCase().includes(us))
    );
    const bonusScore = career.bonusSkills?.length > 0
      ? (matchedBonus.length / career.bonusSkills.length) * 20
      : 0;

    // — Personality match (weight: 10%)
    const matchedPersonality = (career.personalities || []).filter(p =>
      personalities.includes(p)
    );
    const personalityScore = career.personalities?.length > 0
      ? (matchedPersonality.length / career.personalities.length) * 10
      : 0;

    // — Optional marks bonus (up to 5 extra points)
    let marksBonus = 0;
    if (Object.keys(marks).length > 0) {
      const avg = Object.values(marks).reduce((a, b) => a + Number(b), 0) / Object.values(marks).length;
      marksBonus = avg > 85 ? 5 : avg > 70 ? 3 : avg > 55 ? 1 : 0;
    }

    // — Baseline: even with no skills, show minimum 15% to indicate possibility
    const rawScore = reqScore + bonusScore + personalityScore + marksBonus;
    const matchScore = Math.min(98, Math.max(15, Math.round(rawScore)));

    // — Missing skills (from required only)
    const missingSkills = career.requiredSkills.filter(rs =>
      !userSkillsLower.some(us => us.includes(rs.toLowerCase()) || rs.toLowerCase().includes(us))
    );

    return {
      ...career,
      matchScore,
      matchedSkills: [...matchedRequired, ...matchedBonus],
      missingSkills,
      matchedPersonalities: matchedPersonality,
    };
  });

  // Step 3: Sort by match score descending
  return scored.sort((a, b) => b.matchScore - a.matchScore);
}

// ══════════════════════════════════════════════════════
// MATCH TIER HELPER
// ══════════════════════════════════════════════════════
export function getMatchTier(score) {
  if (score >= 80) return { label: 'Excellent Match', color: '#26de81', chipClass: 'chip-green' };
  if (score >= 60) return { label: 'Good Match', color: '#00d4ff', chipClass: 'chip-blue' };
  if (score >= 40) return { label: 'Possible Match', color: '#ff9f43', chipClass: 'chip-orange' };
  return { label: 'Explore This', color: '#a78bfa', chipClass: 'chip-purple' };
}
