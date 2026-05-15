# ⚡ Smart Career Guidance & Skill Gap Analyzer
### AI-Powered Full-Stack Career Platform

---

## 🆕 What's New (v2.0)

| Feature | Status |
|---|---|
| ✅ Back button + Browser history | Fixed |
| ✅ Breadcrumb navigation | Added |
| ✅ Home button in Navbar | Added |
| ✅ User Registration with validation | Added |
| ✅ Secure Login (JWT + bcrypt) | Added |
| ✅ Logout functionality | Added |
| ✅ Password hashing (bcryptjs) | Added |
| ✅ Student Dashboard with tabs | Added |
| ✅ AI Mentor — contextual responses | Fixed |
| ✅ LeetCode topic recommendations | Added |
| ✅ Course + video recommendations | Added |
| ✅ 6-Month interactive roadmap | Added |
| ✅ Mobile responsive UI | Improved |
| ✅ Protected routes | Added |
| ✅ MongoDB + in-memory fallback | Added |

---

## 📁 Project Structure

```
smart-career-guidance/
├── backend/                    # Node.js + Express API
│   ├── server.js              # Entry point
│   ├── routes/
│   │   ├── auth.js            # Register, login, /me
│   │   ├── mentor.js          # AI Mentor (Claude API)
│   │   ├── career.js          # Career data + matching
│   │   └── user.js            # Profile updates
│   ├── models/
│   │   └── User.js            # Mongoose user model
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   └── memoryStore.js     # In-memory DB fallback
│   ├── .env.example
│   └── package.json
│
├── frontend/                   # React.js SPA
│   ├── src/
│   │   ├── App.js             # Router + providers
│   │   ├── context/
│   │   │   └── AuthContext.js # Global auth state
│   │   ├── components/
│   │   │   ├── Navbar.js      # Navigation + breadcrumbs
│   │   │   ├── ProtectedRoute.js
│   │   │   └── Toast.js
│   │   ├── pages/
│   │   │   ├── HomePage.js    # Landing page
│   │   │   ├── LoginPage.js   # Login with validation
│   │   │   ├── RegisterPage.js# Register + password strength
│   │   │   ├── ProfilePage.js # Student profile setup
│   │   │   ├── DashboardPage.js # Main dashboard (5 tabs)
│   │   │   ├── MentorPage.js  # AI Mentor chat
│   │   │   └── RoadmapPage.js # 6-month roadmap
│   │   └── styles/
│   │       └── global.css     # Design system
│   ├── public/index.html
│   └── package.json
│
├── package.json               # Root scripts
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm v8+
- MongoDB (optional — app works without it using in-memory storage)

---

### Step 1: Clone & Install

```bash
# Install all dependencies at once
npm run install:all

# Or manually:
cd backend && npm install
cd ../frontend && npm install
```

---

### Step 2: Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/career_guidance
JWT_SECRET=your_long_random_secret_here_change_this
ANTHROPIC_API_KEY=sk-ant-your-key-here
FRONTEND_URL=http://localhost:3000
```

> 💡 **No MongoDB?** The app automatically uses in-memory storage — no setup needed.  
> ⚠️ In-memory data resets on server restart.

---

### Step 3: Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

---

### Step 4: Run the Application

**Option A — Run both together (from root):**
```bash
npm run dev
```

**Option B — Run separately:**
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm start
```

Then open: **http://localhost:3000**

---

## 🔑 Getting the Anthropic API Key

1. Go to https://console.anthropic.com/
2. Create an account
3. Go to API Keys → Create Key
4. Copy the key to `backend/.env` as `ANTHROPIC_API_KEY`

> 💡 **No API key?** The AI Mentor falls back to intelligent rule-based responses automatically. The app still works!

---

## 🗺️ User Flow

```
1. Visit / (Home)
   ↓
2. Register (/register) — name, email, password
   ↓
3. Profile Setup (/profile) — grade, domain, skills, target career
   ↓
4. Dashboard (/dashboard)
   ├── Overview tab — skill radar, career matches, progress charts
   ├── Career Matches — all careers with match scores
   ├── Courses — recommended learning resources
   ├── Videos — recommended YouTube channels
   └── LeetCode Plan — Easy → Medium → Hard progression
   ↓
5. AI Mentor (/mentor)
   └── Chat for personalized advice, study plans, LeetCode guidance
   ↓
6. Roadmap (/roadmap)
   └── 6-month interactive checklist with milestones
```

---

## 🌐 Deploy to Vercel + Render

### Backend (Render.com — free tier)
1. Push to GitHub
2. Create account at render.com
3. New Web Service → connect repo → set root to `backend`
4. Build: `npm install` | Start: `node server.js`
5. Add environment variables from `.env`

### Frontend (Vercel — free)
1. vercel.com → New Project → Import repo
2. Set root to `frontend`
3. Add env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`
4. Deploy!

---

## 🔐 Authentication Details

- **Registration**: Name + Email + Password (min 6 chars)
- **Password Hashing**: bcryptjs with salt rounds of 12
- **Token**: JWT with 7-day expiry
- **Storage**: localStorage (auto-cleared on logout)
- **Protected Routes**: All `/dashboard`, `/profile`, `/mentor`, `/roadmap` require login
- **Redirect**: Unauthenticated users → `/login`, remembers intended destination

---

## 🤖 AI Mentor Fix Details

**Problem**: Always returned the same "Good Morning" generic response.

**Solution**:
- Added a detailed system prompt with expert career counselor persona
- Passes full student context (name, grade, skills, target career)
- Maintains conversation history for contextual follow-ups
- Returns structured, specific responses with:
  - LeetCode topic recommendations with problem names
  - Study plans with time estimates
  - Specific course + platform names
  - Phase-based progression (Easy → Medium → Hard)
- Intelligent fallback responses when API is unavailable

**Example interaction:**
```
Student: I am a beginner in programming. How do I improve logical thinking?

AI Mentor Response:
Logical Thinking Improvement Plan 🧠

Step 1 — Foundations (Week 1-2)
→ Learn basic programming: variables, loops, conditions
→ Practice: HackerRank "30 Days of Code"

Step 2 — Easy LeetCode (Week 3-4)
→ Arrays: Two Sum, Best Time to Buy Stock
→ Strings: Reverse String, Valid Anagram
→ Goal: 2 problems daily

Step 3 — Medium Problems (Month 2)
→ Sliding Window, Recursion, Two Pointers
...
```

---

## 🏆 Demo User Profiles

**Profile 1 — Engineering (12th Grade)**
- Name: Arjun Sharma
- Email: arjun@demo.com / Password: demo123
- Skills: Programming, Math, Problem Solving
- Target: Software Engineer

**Profile 2 — Exploring Student**
- Name: Priya Nair
- Email: priya@demo.com / Password: demo123
- Skills: Creativity, Art, Design Thinking
- Target: UX/UI Designer

---

## 📄 License
MIT — Free to use, modify, deploy.

Built with React + Node.js + Claude AI
