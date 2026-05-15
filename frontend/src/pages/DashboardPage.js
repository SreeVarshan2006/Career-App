/**
 * pages/DashboardPage.js
 * Smart Career Dashboard with:
 *  - Domain-filtered career cards (Programming shows only tech, Medical shows only medical, etc.)
 *  - Match score % based on skills + personality + marks
 *  - Visual match progress bars
 *  - Skill gap indicators
 *  - No marks required — recommendations work on interests + skills alone
 *  - Tab system: Overview, Careers, Courses, Videos, LeetCode
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getCareerRecommendations,
  getMatchTier,
  INTEREST_DOMAINS,
} from '../utils/careerEngine';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';

// ── LeetCode plan data ─────────────────────────────────
const LEETCODE_PLAN = [
  { phase: '🟢 Easy', color: '#26de81', weeks: 'Week 1–3', topics: [
    { name: 'Arrays & Hashing', problems: 'Two Sum, Contains Duplicate, Valid Anagram', count: 15 },
    { name: 'Two Pointers', problems: 'Valid Palindrome, 3Sum, Reverse String', count: 10 },
    { name: 'Strings', problems: 'Longest Common Prefix, Valid Parentheses', count: 12 },
    { name: 'Linked Lists', problems: 'Reverse Linked List, Merge Two Sorted Lists', count: 8 },
  ]},
  { phase: '🟡 Medium', color: '#ff9f43', weeks: 'Week 4–8', topics: [
    { name: 'Sliding Window', problems: 'Longest Substring Without Repeating, Minimum Window Substring', count: 12 },
    { name: 'Trees & BFS/DFS', problems: 'Level Order Traversal, Validate BST, Max Depth', count: 15 },
    { name: 'Dynamic Programming', problems: 'Climbing Stairs, House Robber, Coin Change', count: 18 },
    { name: 'Recursion & Backtracking', problems: 'Subsets, Permutations, Letter Combinations', count: 10 },
  ]},
  { phase: '🔴 Hard', color: '#ff6b9d', weeks: 'Week 9+', topics: [
    { name: 'Advanced DP', problems: 'Edit Distance, Knapsack Problem, Regex Matching', count: 15 },
    { name: 'Graphs', problems: 'Word Ladder, Alien Dictionary, Critical Connections', count: 12 },
    { name: 'Segment Trees', problems: 'Range Sum Query, Range Minimum Query', count: 8 },
  ]},
];

// ── Course list ─────────────────────────────────────────
const ALL_COURSES = [
  { title: 'CS50 by Harvard', platform: 'edX', free: true, rating: 4.9, url: 'https://cs50.harvard.edu', domains: ['Programming / Technology'], icon: '🎓' },
  { title: 'The Odin Project', platform: 'Free', free: true, rating: 4.7, url: 'https://theodinproject.com', domains: ['Programming / Technology'], icon: '💻' },
  { title: 'Machine Learning Spec.', platform: 'Coursera (Andrew Ng)', free: false, rating: 4.9, url: 'https://coursera.org', domains: ['Programming / Technology'], icon: '🤖' },
  { title: 'freeCodeCamp Full Stack', platform: 'freeCodeCamp', free: true, rating: 4.6, url: 'https://freecodecamp.org', domains: ['Programming / Technology'], icon: '🌐' },
  { title: 'Khan Academy Biology', platform: 'Khan Academy', free: true, rating: 4.7, url: 'https://khanacademy.org', domains: ['Medical / Biology', 'Science / Research'], icon: '🔬' },
  { title: 'NEET Preparation', platform: 'Unacademy', free: false, rating: 4.5, url: 'https://unacademy.com', domains: ['Medical / Biology'], icon: '🏥' },
  { title: 'Google UX Design Cert.', platform: 'Coursera', free: false, rating: 4.8, url: 'https://coursera.org', domains: ['Arts / Design / Creative'], icon: '🎨' },
  { title: 'Figma UI Design', platform: 'YouTube', free: true, rating: 4.6, url: 'https://youtube.com', domains: ['Arts / Design / Creative'], icon: '✏️' },
  { title: 'Financial Markets (Yale)', platform: 'Coursera', free: false, rating: 4.7, url: 'https://coursera.org', domains: ['Commerce / Business'], icon: '💹' },
  { title: 'Entrepreneurship (Wharton)', platform: 'Coursera', free: false, rating: 4.6, url: 'https://coursera.org', domains: ['Commerce / Business'], icon: '🚀' },
  { title: 'Physics for Engineers (MIT)', platform: 'edX', free: true, rating: 4.8, url: 'https://edx.org', domains: ['Science / Research', 'Engineering (Non-CS)'], icon: '⚛️' },
  { title: 'Robotics Specialization', platform: 'Coursera', free: false, rating: 4.5, url: 'https://coursera.org', domains: ['Engineering (Non-CS)', 'Programming / Technology'], icon: '🦾' },
];

// ── Video list ──────────────────────────────────────────
const ALL_VIDEOS = [
  { title: 'DSA Full Course', channel: 'Kunal Kushwaha', views: '4.2M', url: 'https://youtube.com/@KunalKushwaha', domains: ['Programming / Technology'] },
  { title: 'System Design for Beginners', channel: 'Gaurav Sen', views: '2.1M', url: 'https://youtube.com', domains: ['Programming / Technology'] },
  { title: 'Python in 100 Seconds', channel: 'Fireship', views: '3.8M', url: 'https://youtube.com/@Fireship', domains: ['Programming / Technology'] },
  { title: 'Neural Networks Explained', channel: '3Blue1Brown', views: '7.6M', url: 'https://youtube.com/@3blue1brown', domains: ['Programming / Technology'] },
  { title: 'Human Anatomy & Physiology', channel: 'Osmosis', views: '5.0M', url: 'https://youtube.com/@osmosis', domains: ['Medical / Biology'] },
  { title: 'NEET Biology Full Course', channel: 'BYJU\'s', views: '3.2M', url: 'https://youtube.com', domains: ['Medical / Biology'] },
  { title: 'UX Design Full Course', channel: 'Flux Academy', views: '1.8M', url: 'https://youtube.com/@FluxAcademy', domains: ['Arts / Design / Creative'] },
  { title: 'Figma Tutorial for Beginners', channel: 'DesignCourse', views: '2.5M', url: 'https://youtube.com/@DesignCourse', domains: ['Arts / Design / Creative'] },
  { title: 'Finance Explained Simply', channel: 'Andrei Jikh', views: '2.9M', url: 'https://youtube.com', domains: ['Commerce / Business'] },
  { title: 'How to Start a Startup', channel: 'Y Combinator', views: '1.5M', url: 'https://youtube.com', domains: ['Commerce / Business'] },
  { title: 'Physics Girl Experiments', channel: 'Physics Girl', views: '4.0M', url: 'https://youtube.com', domains: ['Science / Research'] },
  { title: 'Robotics for Beginners', channel: 'The Robotics Institute', views: '900K', url: 'https://youtube.com', domains: ['Engineering (Non-CS)'] },
];

// ── Match Score Circle ──────────────────────────────────
function MatchCircle({ score, color }) {
  const r = 28, c = 2 * Math.PI * r;
  const fill = (score / 100) * c;
  return (
    <svg width={70} height={70} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={35} cy={35} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={5} />
      <circle cx={35} cy={35} r={r} fill="none" stroke={color} strokeWidth={5}
        strokeDasharray={`${fill} ${c}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s ease' }} />
      <text x={35} y={38} textAnchor="middle" dominantBaseline="middle"
        style={{ fill: color, fontSize: 13, fontWeight: 800, fontFamily: "'Space Mono',monospace", transform: 'rotate(90deg)', transformOrigin: '35px 35px' }}>
        {score}%
      </text>
    </svg>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [filterTier, setFilterTier] = useState('all'); // all | excellent | good | possible

  const profile = user?.profile || {};
  const interestDomain = profile.interestDomain || '';
  const skills = profile.skills || [];
  const personalities = profile.personalities || [];
  const marks = profile.marks || {};
  const domainInfo = interestDomain ? INTEREST_DOMAINS[interestDomain] : null;

  // ── Compute recommendations ──────────────────────────
  const recommendations = useMemo(() => {
    if (!interestDomain) return [];
    return getCareerRecommendations({ interestDomain, skills, personalities, marks });
  }, [interestDomain, skills, personalities, marks]);

  // ── Filter by tier ───────────────────────────────────
  const filteredRecs = useMemo(() => {
    if (filterTier === 'all') return recommendations;
    if (filterTier === 'excellent') return recommendations.filter(c => c.matchScore >= 80);
    if (filterTier === 'good') return recommendations.filter(c => c.matchScore >= 60 && c.matchScore < 80);
    if (filterTier === 'possible') return recommendations.filter(c => c.matchScore < 60);
    return recommendations;
  }, [recommendations, filterTier]);

  // ── Filtered courses & videos ────────────────────────
  const domainCourses = ALL_COURSES.filter(c => !interestDomain || c.domains.includes(interestDomain));
  const domainVideos = ALL_VIDEOS.filter(v => !interestDomain || v.domains.includes(interestDomain));

  // ── Radar chart data ─────────────────────────────────
  const radarData = skills.slice(0, 6).map((s, i) => ({
    skill: s.length > 9 ? s.slice(0, 9) + '…' : s,
    current: [45, 60, 35, 55, 70, 40][i] || 50,
    required: [80, 85, 70, 80, 90, 75][i] || 75,
  }));

  const tabStyle = t => ({
    padding: '8px 16px', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
    background: activeTab === t ? 'rgba(0,212,255,0.1)' : 'transparent',
    border: `1px solid ${activeTab === t ? 'rgba(0,212,255,0.35)' : 'transparent'}`,
    color: activeTab === t ? '#00d4ff' : 'rgba(224,232,255,0.5)', transition: 'all 0.2s',
  });

  const hasProfile = interestDomain && skills.length > 0;

  return (
    <div className="page-container page-enter">
      {/* Welcome */}
      <div style={{ marginBottom: 24 }}>
        <div className="page-title">
          Welcome, <span className="accent">{user?.name?.split(' ')[0] || 'Student'}</span> 👋
        </div>
        <p className="page-subtitle">// Your AI-powered career intelligence dashboard</p>
      </div>

      {/* Profile Setup Prompt */}
      {!hasProfile && (
        <div className="card-glow" style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>🎯 Complete your profile to see career recommendations</div>
            <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.5)' }}>
              Select your interest domain and skills — <strong style={{ color: '#26de81' }}>no marks required!</strong> Recommendations are based entirely on your interests and skills.
            </div>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/profile')}>Setup Profile →</button>
        </div>
      )}

      {/* Domain Banner */}
      {hasProfile && domainInfo && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', borderRadius: 14, background: `${domainInfo.color}0d`, border: `1px solid ${domainInfo.color}30`, marginBottom: 22 }}>
          <span style={{ fontSize: 28 }}>{domainInfo.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, color: domainInfo.color }}>{domainInfo.label} Track</div>
            <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.5)', marginTop: 2 }}>
              Showing <strong style={{ color: domainInfo.color }}>{recommendations.length} careers</strong> matched to your domain.
              Unrelated careers are automatically hidden.
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/profile')} style={{ flexShrink: 0 }}>Change Domain</button>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 22 }}>
        {[
          { value: recommendations[0]?.matchScore ? `${recommendations[0].matchScore}%` : '—', label: 'Top Match' },
          { value: recommendations.filter(c => c.matchScore >= 80).length || 0, label: 'Excellent Matches' },
          { value: skills.length, label: 'Skills Added' },
          { value: personalities.length, label: 'Traits Selected' },
        ].map((s, i) => (
          <div key={i} className="card" style={{ textAlign: 'center', padding: '18px 10px' }}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 22, flexWrap: 'wrap' }}>
        {[
          { id: 'overview', label: '📊 Overview' },
          { id: 'careers', label: `💼 Career Matches ${hasProfile ? `(${recommendations.length})` : ''}` },
          { id: 'courses', label: '📚 Courses' },
          { id: 'videos', label: '🎥 Videos' },
          { id: 'leetcode', label: '🧩 LeetCode Plan' },
        ].map(t => (
          <button key={t.id} style={tabStyle(t.id)} onClick={() => setActiveTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* ══ OVERVIEW TAB ══ */}
      {activeTab === 'overview' && (
        <div>
          <div className="grid-2" style={{ marginBottom: 20 }}>
            {/* Skill Radar */}
            <div className="card">
              <div className="section-title">Skill Gap Radar</div>
              {radarData.length > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="rgba(255,255,255,0.08)" />
                      <PolarAngleAxis dataKey="skill" tick={{ fill: 'rgba(224,232,255,0.45)', fontSize: 10 }} />
                      <Radar name="Current" dataKey="current" stroke="#7b3fe4" fill="#7b3fe4" fillOpacity={0.2} />
                      <Radar name="Required" dataKey="required" stroke="#00d4ff" fill="#00d4ff" fillOpacity={0.1} />
                      <Tooltip contentStyle={{ background: '#0a1628', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 8, fontSize: 11 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 4 }}>
                    {[['#7b3fe4', 'Current Level'], ['#00d4ff', 'Required Level']].map(([c, l]) => (
                      <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: c }} />
                        <span style={{ color: 'rgba(224,232,255,0.4)' }}>{l}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'rgba(224,232,255,0.3)' }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>🎯</div>
                  <div style={{ fontSize: 13, marginBottom: 12 }}>Add skills to see your gap analysis</div>
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate('/profile')}>Add Skills</button>
                </div>
              )}
            </div>

            {/* Top Matches */}
            <div className="card">
              <div className="section-title">Top Career Matches {domainInfo && <span style={{ fontSize: 12, color: domainInfo.color, fontWeight: 400 }}>(filtered: {domainInfo.label})</span>}</div>
              {recommendations.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 0', color: 'rgba(224,232,255,0.3)', fontSize: 13 }}>
                  Complete your profile to see matches
                </div>
              ) : (
                recommendations.slice(0, 5).map((c, i) => {
                  const tier = getMatchTier(c.matchScore);
                  return (
                    <div key={i} style={{ marginBottom: 14 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{c.icon}</span>
                          <span style={{ fontSize: 13, fontWeight: 700 }}>{c.title}</span>
                        </div>
                        <span className={`chip ${tier.chipClass}`}>{c.matchScore}%</span>
                      </div>
                      <div className="match-bar">
                        <div className="match-fill" style={{ width: `${c.matchScore}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
              {recommendations.length > 0 && (
                <button className="btn btn-secondary btn-sm btn-full" style={{ marginTop: 8 }} onClick={() => setActiveTab('careers')}>
                  View All {recommendations.length} Matches →
                </button>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid-3">
            {[
              { icon: '🤖', title: 'Ask AI Mentor', desc: 'Personalized career advice, study plans, LeetCode guidance', path: '/mentor', color: '#00d4ff' },
              { icon: '🗺️', title: 'View Roadmap', desc: 'Your 6-month step-by-step learning journey', path: '/roadmap', color: '#7b3fe4' },
              { icon: '👤', title: 'Update Profile', desc: 'Change domain, add skills, update preferences', path: '/profile', color: '#26de81' },
            ].map((a, i) => (
              <div key={i} className="card" style={{ cursor: 'pointer', textAlign: 'center', padding: '24px 16px' }}
                onClick={() => navigate(a.path)}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>{a.icon}</div>
                <div style={{ fontWeight: 700, marginBottom: 6 }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.4)', lineHeight: 1.5 }}>{a.desc}</div>
                <div style={{ marginTop: 12, fontSize: 12, color: a.color, fontWeight: 600 }}>Open →</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══ CAREER MATCHES TAB ══ */}
      {activeTab === 'careers' && (
        <div>
          {/* Domain info banner */}
          {interestDomain && (
            <div style={{ padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', marginBottom: 18, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.5)' }}>
                {domainInfo?.icon} Domain: <strong style={{ color: domainInfo?.color }}>{interestDomain}</strong> ·
                Skills: <strong style={{ color: '#00d4ff' }}>{skills.join(', ') || 'None added'}</strong>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: `All (${recommendations.length})` },
                  { id: 'excellent', label: `🟢 Excellent (${recommendations.filter(c => c.matchScore >= 80).length})` },
                  { id: 'good', label: `🔵 Good (${recommendations.filter(c => c.matchScore >= 60 && c.matchScore < 80).length})` },
                  { id: 'possible', label: `🟡 Explore (${recommendations.filter(c => c.matchScore < 60).length})` },
                ].map(f => (
                  <button key={f.id} onClick={() => setFilterTier(f.id)}
                    style={{ padding: '5px 12px', borderRadius: 16, fontSize: 11, cursor: 'pointer', fontFamily: "'Space Mono',monospace", border: `1px solid ${filterTier === f.id ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.1)'}`, background: filterTier === f.id ? 'rgba(0,212,255,0.08)' : 'transparent', color: filterTier === f.id ? '#00d4ff' : 'rgba(224,232,255,0.45)' }}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Career Cards */}
          {filteredRecs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(224,232,255,0.3)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🎯</div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>
                {!interestDomain ? 'Select your interest domain first' : 'No matches in this filter'}
              </div>
              <div style={{ fontSize: 13, marginBottom: 20 }}>
                {!interestDomain ? 'Your domain selection determines which careers appear here.' : 'Try the "All" filter to see all careers in your domain.'}
              </div>
              <button className="btn btn-primary" onClick={() => navigate('/profile')}>
                {!interestDomain ? 'Setup Profile →' : 'Update Skills →'}
              </button>
            </div>
          ) : (
            <div className="grid-2">
              {filteredRecs.map((career, i) => {
                const tier = getMatchTier(career.matchScore);
                return (
                  <div key={career.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                    {/* Top accent bar */}
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: tier.color, opacity: 0.8 }} />

                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                      {/* Match Circle */}
                      <MatchCircle score={career.matchScore} color={tier.color} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                          <span style={{ fontSize: 18 }}>{career.icon}</span>
                          <span style={{ fontWeight: 800, fontSize: 15 }}>{career.title}</span>
                          <span className={`chip ${tier.chipClass}`}>{tier.label}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.5)', lineHeight: 1.5 }}>{career.description}</div>
                      </div>
                    </div>

                    {/* Stats row */}
                    <div style={{ display: 'flex', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
                      <span style={{ fontSize: 12, color: '#26de81' }}>💰 {career.salary}</span>
                      <span style={{ fontSize: 12, color: '#00d4ff' }}>📈 {career.growth} Growth</span>
                      <span style={{ fontSize: 12, color: '#ff9f43' }}>🔮 {career.demand2030}% demand 2030</span>
                      <span style={{ fontSize: 11, color: career.automationRisk === 'Very Low' || career.automationRisk === 'Low' ? '#26de81' : '#ff9f43', fontFamily: "'Space Mono',monospace" }}>
                        🤖 {career.automationRisk} automation risk
                      </span>
                    </div>

                    {/* Matched skills */}
                    {career.matchedSkills?.length > 0 && (
                      <div style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 10, color: '#26de81', fontFamily: "'Space Mono',monospace", marginBottom: 5 }}>✅ YOU HAVE ({career.matchedSkills.length})</div>
                        <div className="skill-tags">
                          {career.matchedSkills.slice(0, 4).map(s => (
                            <span key={s} className="skill-tag selected" style={{ fontSize: 11, borderColor: 'rgba(38,222,129,0.4)', color: '#26de81', background: 'rgba(38,222,129,0.08)' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Missing skills */}
                    {career.missingSkills?.length > 0 && (
                      <div style={{ marginBottom: 14 }}>
                        <div style={{ fontSize: 10, color: '#ff6b9d', fontFamily: "'Space Mono',monospace", marginBottom: 5 }}>🎯 SKILLS TO LEARN ({career.missingSkills.length})</div>
                        <div className="skill-tags">
                          {career.missingSkills.slice(0, 4).map(s => (
                            <span key={s} className="skill-tag" style={{ fontSize: 11, borderColor: 'rgba(255,107,157,0.3)', color: '#ff6b9d' }}>{s}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-secondary btn-sm" style={{ flex: 1 }} onClick={() => navigate('/mentor')}>
                        🤖 Get Guidance
                      </button>
                      <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => navigate('/roadmap')}>
                        🗺️ Roadmap
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ══ COURSES TAB ══ */}
      {activeTab === 'courses' && (
        <div>
          {interestDomain && (
            <div style={{ marginBottom: 14, fontSize: 13, color: 'rgba(224,232,255,0.4)', fontFamily: "'Space Mono',monospace" }}>
              {domainInfo?.icon} Showing courses for: {interestDomain} — {domainCourses.length} results
            </div>
          )}
          <div className="grid-3">
            {(interestDomain ? domainCourses : ALL_COURSES).map((c, i) => (
              <a key={i} href={c.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div className="card" style={{ height: '100%', cursor: 'pointer' }}>
                  <div style={{ fontSize: 32, marginBottom: 10 }}>{c.icon}</div>
                  <div style={{ fontWeight: 700, marginBottom: 4, color: '#e0e8ff' }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.45)', marginBottom: 14 }}>{c.platform}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={`chip ${c.free ? 'chip-green' : 'chip-orange'}`}>{c.free ? '🆓 FREE' : '💳 Paid'}</span>
                    <span style={{ fontSize: 12, color: '#ff9f43', fontFamily: "'Space Mono',monospace" }}>⭐ {c.rating}</span>
                  </div>
                  <div style={{ marginTop: 12, fontSize: 12, color: '#00d4ff', fontWeight: 600 }}>Open Course →</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ══ VIDEOS TAB ══ */}
      {activeTab === 'videos' && (
        <div>
          {interestDomain && (
            <div style={{ marginBottom: 14, fontSize: 13, color: 'rgba(224,232,255,0.4)', fontFamily: "'Space Mono',monospace" }}>
              {domainInfo?.icon} Videos curated for: {interestDomain}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {(interestDomain ? domainVideos : ALL_VIDEOS).map((v, i) => (
              <a key={i} href={v.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: 'pointer' }}>
                  <div style={{ width: 50, height: 50, borderRadius: 10, flexShrink: 0, background: 'rgba(255,0,0,0.12)', border: '1px solid rgba(255,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>▶</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, marginBottom: 3, color: '#e0e8ff' }}>{v.title}</div>
                    <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.4)' }}>{v.channel} · {v.views} views</div>
                  </div>
                  <div style={{ fontSize: 12, color: '#00d4ff', fontWeight: 600, flexShrink: 0 }}>Watch →</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* ══ LEETCODE TAB ══ */}
      {activeTab === 'leetcode' && (
        <div>
          {/* Show LeetCode plan only for tech domains */}
          {interestDomain && !['Programming / Technology', 'Engineering (Non-CS)', 'Science / Research'].includes(interestDomain) && (
            <div style={{ padding: '18px', borderRadius: 12, background: 'rgba(255,159,67,0.06)', border: '1px solid rgba(255,159,67,0.2)', marginBottom: 20 }}>
              <div style={{ fontWeight: 700, color: '#ff9f43', marginBottom: 6 }}>💡 LeetCode is most useful for tech/engineering careers</div>
              <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.55)' }}>
                Your domain ({interestDomain}) may not require competitive programming. However, logical thinking practice is valuable for everyone!
              </div>
            </div>
          )}

          <div className="card-glow" style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>🧩 LeetCode Progression Plan</div>
            <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.5)', lineHeight: 1.6 }}>
              Follow this structured path: <strong style={{ color: '#26de81' }}>Easy → Medium → Hard</strong>.
              Spend 45 min daily. Always review the editorial after each problem.
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {LEETCODE_PLAN.map((phase, pi) => (
              <div key={pi} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{phase.phase}</div>
                  <span className="chip chip-blue">{phase.weeks}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
                  {phase.topics.map((t, ti) => (
                    <div key={ti} style={{ padding: '14px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: `1px solid ${phase.color}22` }}>
                      <div style={{ fontWeight: 700, marginBottom: 5, color: phase.color }}>{t.name}</div>
                      <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.5)', marginBottom: 8, lineHeight: 1.5 }}>{t.problems}</div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 11, fontFamily: "'Space Mono',monospace", color: 'rgba(224,232,255,0.35)' }}>{t.count} problems</span>
                        <a href={`https://leetcode.com/tag/${t.name.toLowerCase().replace(/[^a-z]/g, '-')}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 11, color: '#ff9f43', fontWeight: 600 }}>Practice →</a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
