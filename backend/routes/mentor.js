/**
 * routes/mentor.js
 * AI Mentor route using Anthropic Claude API.
 * Gives personalized career advice, skill suggestions,
 * LeetCode recommendations, and study plans.
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');

// System prompt that makes the AI a great career mentor
const MENTOR_SYSTEM_PROMPT = `You are CareerPath AI Mentor — an expert career guidance counselor specializing in helping students (10th grade to post-graduation) in India.

Your expertise includes:
- Career path guidance (Engineering, Medical, Arts, Commerce, Law, etc.)
- Programming and technical skill development
- LeetCode problem recommendations (Easy → Medium → Hard progression)
- Course and resource recommendations
- Logical thinking and problem-solving improvement
- Study plans and learning roadmaps

Response Guidelines:
1. Be SPECIFIC and ACTIONABLE — always give concrete steps, not vague advice
2. Format responses clearly using bullet points and numbered lists
3. When suggesting LeetCode, always specify:
   - Topic (arrays, strings, trees, etc.)
   - Difficulty progression (Easy first, then Medium, then Hard)
   - 2-3 specific problem names/types
4. When recommending courses, name specific platforms (Coursera, Udemy, freeCodeCamp, etc.)
5. Keep responses focused and under 300 words
6. Be encouraging and motivating
7. If the student mentions a specific career goal, tailor ALL advice to that goal
8. Always end with one actionable "Start TODAY" tip

For programming/logical thinking questions:
- Suggest specific topics in order of difficulty
- Recommend LeetCode problems by category
- Suggest time allocation (e.g., "spend 30 min daily")

For career questions:
- Outline a clear roadmap with phases
- Mention salary ranges and job market outlook
- Suggest relevant certifications

NEVER give generic responses like "Good luck!" or "Keep trying!" — always provide specific, personalized guidance.`;

// ─── POST /api/mentor/chat ────────────────────────────
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, conversationHistory = [], studentContext = {} } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message cannot be empty' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      // Fallback: intelligent rule-based responses when no API key
      return res.json({ reply: getFallbackResponse(message, studentContext) });
    }

    // Build context about the student
    const contextStr = studentContext.name
      ? `\n\nStudent Context: Name: ${studentContext.name}, Grade: ${studentContext.grade || 'Unknown'}, Domain: ${studentContext.domain || 'Unknown'}, Skills: ${(studentContext.skills || []).join(', ') || 'Not specified'}, Target Career: ${studentContext.targetCareer || 'Not specified'}`
      : '';

    // Build messages array with conversation history (last 6 messages for context)
    const recentHistory = conversationHistory.slice(-6);
    const messages = [
      ...recentHistory.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message + contextStr }
    ];

    // Call Anthropic API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 600,
        system: MENTOR_SYSTEM_PROMPT,
        messages,
      }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'AI API error');
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || 'I could not generate a response. Please try again.';

    res.json({ reply });
  } catch (err) {
    console.error('Mentor error:', err.message);
    // Return fallback on any error
    res.json({ reply: getFallbackResponse(req.body.message, req.body.studentContext || {}) });
  }
});

// ─── Intelligent Fallback Responses ──────────────────
function getFallbackResponse(message, context) {
  const msg = message.toLowerCase();
  const career = context.targetCareer || 'Software Engineering';

  if (msg.includes('logical thinking') || msg.includes('problem solving') || msg.includes('algorithms')) {
    return `**Logical Thinking Improvement Plan** 🧠

**Step 1 — Foundations (Week 1-2)**
• Learn basic programming concepts: variables, loops, conditions, functions
• Practice: HackerRank "30 Days of Code" challenge
• Resource: CS50 (free on edX) or freeCodeCamp

**Step 2 — Easy LeetCode Problems (Week 3-4)**
• Arrays: Two Sum, Best Time to Buy/Sell Stock
• Strings: Reverse String, Valid Anagram
• Goal: Solve 2 problems daily, 30 min each

**Step 3 — Medium Problems (Month 2)**
• Sliding Window: Longest Substring Without Repeating Characters
• Recursion: Fibonacci, Tower of Hanoi
• Two Pointers: 3Sum, Container With Most Water

**Step 4 — Hard Problems (Month 3+)**
• Dynamic Programming: Climbing Stairs → Coin Change → Knapsack
• Graphs: BFS/DFS → Dijkstra's Algorithm

**Start TODAY:** Create a free LeetCode account and solve "Two Sum" (Problem #1).`;
  }

  if (msg.includes('leetcode') || msg.includes('dsa') || msg.includes('data structure')) {
    return `**LeetCode Learning Path** 📊

**Easy (Start Here — 2-3 weeks)**
• Arrays: Two Sum, Contains Duplicate, Maximum Subarray
• Strings: Valid Palindrome, Valid Anagram
• Linked Lists: Reverse Linked List, Merge Two Sorted Lists

**Medium (Month 2)**
• Sliding Window: Longest Substring, Minimum Window Substring
• Trees: Level Order Traversal, Validate BST
• Dynamic Programming: Coin Change, House Robber

**Hard (Month 3+)**
• DP: Edit Distance, Regular Expression Matching
• Graphs: Word Ladder, Alien Dictionary

**Daily Plan:**
• 45 min: Solve 1 new problem
• 15 min: Review yesterday's solution
• Weekend: 2 problems + read editorial

**Start TODAY:** LeetCode → Explore → LeetCode 75 Study Plan (free).`;
  }

  if (msg.includes('beginner') || msg.includes('start') || msg.includes('how to learn programming')) {
    return `**Complete Beginner Roadmap** 🚀

**Phase 1 — Pick a Language (Month 1)**
• Python is recommended for beginners (clean syntax)
• Resource: Python.org tutorial OR "Automate the Boring Stuff" (free online)
• Practice: Write 1 small program daily (calculator, to-do list, etc.)

**Phase 2 — Problem Solving (Month 2)**
• Join HackerRank → complete "Python" track
• Start LeetCode Easy problems (arrays and strings first)
• Study: Time complexity basics (Big O notation)

**Phase 3 — Build Projects (Month 3)**
• Project 1: Number guessing game
• Project 2: Weather app using API
• Project 3: Simple web scraper

**Phase 4 — Specialize**
• Web Dev → HTML, CSS, JavaScript, React
• Data Science → NumPy, Pandas, Matplotlib
• AI/ML → scikit-learn, TensorFlow

**Start TODAY:** Install Python 3 (python.org) and print "Hello, World!" — that's your first step!`;
  }

  if (msg.includes('career') || msg.includes('job') || msg.includes('salary')) {
    return `**Career Guidance for ${career}** 💼

**Market Outlook:**
• High demand across all tech sectors
• Entry level: ₹4-12 LPA | Senior: ₹20-60 LPA
• Remote opportunities available globally

**6-Month Roadmap:**
1. **Month 1-2:** Core skills (DSA + fundamentals)
2. **Month 3-4:** Build 2-3 portfolio projects
3. **Month 5:** Earn 1 relevant certification
4. **Month 6:** Apply + interview preparation

**Top Certifications:**
• Google IT Support (Coursera — free with financial aid)
• AWS Cloud Practitioner (₹8,000 exam)
• Meta Frontend Developer (Coursera)

**Portfolio Projects to Build:**
• Full-stack web app with database
• API integration project
• One open-source contribution

**Start TODAY:** Update your LinkedIn profile and connect with 5 people in your target field.`;
  }

  if (msg.includes('course') || msg.includes('resource') || msg.includes('learn')) {
    return `**Best Learning Resources** 📚

**Free Resources:**
• freeCodeCamp.org — Full web development curriculum
• CS50 (Harvard, edX) — Best intro CS course ever
• The Odin Project — Project-based web dev learning
• MIT OpenCourseWare — University-level content

**Affordable Paid (₹500-2000):**
• Udemy: "Complete Python Bootcamp" by Angela Yu
• Coursera: Google/Meta Professional Certificates
• Scaler/GeeksforGeeks: DSA courses

**YouTube Channels:**
• Kunal Kushwaha (DSA in Java/theory)
• CodeWithHarry (Hindi, beginner friendly)
• Traversy Media (Web development)
• Abdul Bari (Algorithms, excellent for DSA)

**Practice Platforms:**
• LeetCode — DSA problems
• HackerRank — Beginner friendly
• Codeforces — Competitive programming

**Start TODAY:** Open freeCodeCamp.org and complete the first "Responsive Web Design" module (free certificate included).`;
  }

  // Default response
  return `**Career Guidance Response** 🎯

Thanks for your question! Here's targeted advice for your situation:

**Immediate Actions (This Week):**
• Identify your top 3 skills and 3 skill gaps
• Set a daily 1-hour learning schedule
• Join a community (Discord, Reddit r/learnprogramming)

**Resources to Explore:**
• freeCodeCamp.org (free, comprehensive)
• LeetCode (problem solving)
• LinkedIn Learning (professional skills)

**For ${career}:**
• Focus on building 2-3 strong portfolio projects
• Practice communicating your problem-solving process
• Network with professionals in the field on LinkedIn

Could you share more details about your specific challenge? The more context you give me, the more personalized guidance I can provide! 🚀`;
}

module.exports = router;
