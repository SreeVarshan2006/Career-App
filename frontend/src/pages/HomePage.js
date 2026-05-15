/**
 * pages/HomePage.js
 * Public landing page for unauthenticated users.
 * Shows features and CTA to register/login.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  { icon:'🔍', title:'AI Skill Gap Analysis', desc:'Identify missing skills vs your target career with radar charts and personalized gap reports.' },
  { icon:'🗺️', title:'Personalized Roadmaps', desc:'Get a 6-month month-by-month plan with tasks, milestones, and resources tailored to you.' },
  { icon:'🤖', title:'AI Career Mentor', desc:'Chat with your AI mentor for career advice, LeetCode plans, course recs, and study strategies.' },
  { icon:'🧪', title:'Virtual Career Lab', desc:'Experience different careers through interactive simulations before committing to a path.' },
  { icon:'🧩', title:'LeetCode Study Plan', desc:'Structured Easy → Medium → Hard progression with topic-by-topic problem recommendations.' },
  { icon:'📊', title:'Futuristic Dashboard', desc:'Track progress, career matches, skill levels, badges, and streaks in one beautiful dashboard.' },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <div>
      {/* Hero */}
      <div style={{ textAlign:'center', padding:'80px 20px 60px', maxWidth:800, margin:'0 auto' }}>
        <div style={{ display:'inline-block', padding:'6px 16px', borderRadius:20, background:'rgba(0,212,255,0.08)', border:'1px solid rgba(0,212,255,0.2)', fontSize:12, color:'#00d4ff', fontFamily:"'Space Mono',monospace", marginBottom:24 }}>
          ⚡ AI-POWERED CAREER GUIDANCE PLATFORM
        </div>

        <h1 style={{
          fontSize:52, fontWeight:800, lineHeight:1.1, marginBottom:20,
          background:'linear-gradient(135deg, #ffffff 0%, rgba(224,232,255,0.55) 100%)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
        }}>
          Find Your Perfect<br />
          <span style={{ background:'linear-gradient(135deg,#00d4ff,#7b3fe4)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            Career Path
          </span>
        </h1>

        <p style={{ fontSize:17, color:'rgba(224,232,255,0.55)', lineHeight:1.7, marginBottom:36, maxWidth:560, margin:'0 auto 36px' }}>
          AI-powered skill gap analysis, personalized roadmaps, virtual career labs, and an intelligent mentor — for students from 10th grade to post-graduation.
        </p>

        <div style={{ display:'flex', gap:14, justifyContent:'center', flexWrap:'wrap' }}>
          {isAuthenticated ? (
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/dashboard')}>
              Go to Dashboard →
            </button>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-lg">
                Get Started Free →
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg">
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Social proof */}
        <div style={{ marginTop:40, display:'flex', justifyContent:'center', gap:32, flexWrap:'wrap' }}>
          {[['50+','Career Paths'],['6-Month','Roadmaps'],['AI','Mentor 24/7'],['Free','To Start']].map(([v,l])=>(
            <div key={l} style={{ textAlign:'center' }}>
              <div style={{ fontSize:22, fontWeight:800, background:'linear-gradient(135deg,#00d4ff,#7b3fe4)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>{v}</div>
              <div style={{ fontSize:12, color:'rgba(224,232,255,0.4)', fontFamily:"'Space Mono',monospace", marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div style={{ maxWidth:1100, margin:'0 auto', padding:'0 20px 80px' }}>
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <h2 style={{ fontSize:32, fontWeight:800 }}>Everything you need to <span style={{ color:'#00d4ff' }}>succeed</span></h2>
          <p style={{ fontSize:15, color:'rgba(224,232,255,0.45)', marginTop:8 }}>One platform for your entire career journey</p>
        </div>

        <div className="grid-3" style={{ gap:16 }}>
          {FEATURES.map((f, i) => (
            <div key={i} className="card" style={{ padding:24 }}>
              <div style={{ fontSize:36, marginBottom:12 }}>{f.icon}</div>
              <div style={{ fontWeight:700, fontSize:16, marginBottom:8 }}>{f.title}</div>
              <div style={{ fontSize:13, color:'rgba(224,232,255,0.5)', lineHeight:1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div style={{ marginTop:48, textAlign:'center', padding:40, background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.2)', borderRadius:20 }}>
          <h2 style={{ fontSize:28, fontWeight:800, marginBottom:10 }}>Ready to find your career path?</h2>
          <p style={{ fontSize:15, color:'rgba(224,232,255,0.5)', marginBottom:24 }}>Join students who are already building their future with AI-powered guidance.</p>
          {!isAuthenticated && (
            <Link to="/register" className="btn btn-primary btn-lg">
              Start for Free →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
