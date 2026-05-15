/**
 * pages/RoadmapPage.js
 * 6-month personalized career roadmap with:
 * - Checkable milestones
 * - Progress tracking
 * - Skill tags per month
 * - Links to resources
 */

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const buildRoadmap = (career = 'Software Engineer') => [
  {
    month: 1, theme:'Foundation Building', color:'#00d4ff',
    milestone:'Complete programming fundamentals',
    tasks:[
      'Pick Python or JavaScript as your first language',
      'Complete freeCodeCamp or CS50 first module',
      'Solve 20 Easy LeetCode problems (Arrays & Strings)',
      'Build a simple CLI calculator or to-do app',
      'Create your GitHub profile and push your first repo',
    ],
    skills:['Programming','Problem Solving','Git'],
    resources:['freeCodeCamp.org','LeetCode.com','CS50 on edX'],
  },
  {
    month: 2, theme:'Data Structures & Algorithms', color:'#7b3fe4',
    milestone:'Master core DSA concepts',
    tasks:[
      'Learn: Arrays, Linked Lists, Stacks, Queues',
      'Solve 30 Easy LeetCode problems (progress to Medium)',
      'Study Big O notation and time complexity',
      'Build a project using data structures (e.g. task manager)',
      'Join an online coding community (Discord/Reddit)',
    ],
    skills:['Algorithms','Data Structures','Math'],
    resources:['Abdul Bari (YouTube)','Kunal Kushwaha (YouTube)','Grokking Algorithms (book)'],
  },
  {
    month: 3, theme:'Specialization & Projects', color:'#26de81',
    milestone:'Build your first full portfolio project',
    tasks:[
      'Choose a specialization: Web Dev, AI/ML, or Mobile',
      'Complete a specialization course (Coursera/Udemy)',
      'Build and deploy a full-stack project',
      'Start solving Medium LeetCode problems (Trees, DP)',
      'Write a technical blog post about your learning',
    ],
    skills:['System Design','Frameworks','Deployment'],
    resources:['Vercel (deploy)','Render.com','Coursera Specializations'],
  },
  {
    month: 4, theme:'Certification & Networking', color:'#ff9f43',
    milestone:'Earn 1 professional certification',
    tasks:[
      'Complete and earn a recognized certificate',
      'Connect with 20 professionals on LinkedIn',
      'Attend 1 online tech meetup or webinar',
      'Solve 15 Medium LeetCode problems (Graphs, Recursion)',
      'Start contributing to open source (1 PR)',
    ],
    skills:['Certification','Networking','Communication'],
    resources:['Coursera Certificates','LinkedIn Learning','GitHub'],
  },
  {
    month: 5, theme:'Real-World Experience', color:'#ff6b9d',
    milestone:'Portfolio live + internship applications',
    tasks:[
      'Build and publish your portfolio website',
      'Apply to 10+ internships or entry-level positions',
      'Practice mock interviews (Pramp, Interviewing.io)',
      'Solve 20 Medium LeetCode problems (DP, Sliding Window)',
      'Get feedback on resume from 3 professionals',
    ],
    skills:['Portfolio','Interview Skills','Problem Solving'],
    resources:['Pramp.com','LinkedIn Jobs','Naukri.com'],
  },
  {
    month: 6, theme:'Career Launch 🚀', color:'#00d4ff',
    milestone:'First interview + job offer',
    tasks:[
      'Apply to 30+ positions (cast a wide net)',
      'Complete 5+ technical interviews',
      'Begin Hard LeetCode problems (Dynamic Programming)',
      'Negotiate salary using market data',
      'Celebrate your progress — you\'ve come far! 🎉',
    ],
    skills:['Interview Skills','Negotiation','Leadership'],
    resources:['Levels.fyi (salary)','Glassdoor','AngelList'],
  },
];

export default function RoadmapPage() {
  const { user } = useAuth();
  const career = user?.profile?.targetCareer || 'Software Engineer';
  const roadmap = buildRoadmap(career);

  const [checked, setChecked] = useState(() => {
    // Pre-check some tasks to show progress
    return { '0-0':true, '0-1':true, '0-2':true, '0-4':true, '1-0':true };
  });
  const [expandedMonth, setExpandedMonth] = useState(0);

  const toggle = (mi, ti) => setChecked(p => ({ ...p, [`${mi}-${ti}`]: !p[`${mi}-${ti}`] }));

  const totalTasks = roadmap.reduce((a, m) => a + m.tasks.length, 0);
  const doneTasks = Object.values(checked).filter(Boolean).length;
  const pct = Math.round((doneTasks / totalTasks) * 100);

  const isMonthDone = (mi) => roadmap[mi].tasks.every((_, ti) => checked[`${mi}-${ti}`]);

  return (
    <div className="page-container page-enter">
      <div className="page-title">Career <span className="accent">Roadmap</span></div>
      <p className="page-subtitle">// Your 6-month journey to {career}</p>

      {/* Progress Header */}
      <div className="card-glow" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:16, marginBottom:24 }}>
        <div>
          <div style={{ fontSize:13, color:'rgba(0,212,255,0.7)', fontFamily:"'Space Mono',monospace", marginBottom:4 }}>TARGET</div>
          <div style={{ fontSize:20, fontWeight:800 }}>{career}</div>
          <div style={{ fontSize:13, color:'rgba(224,232,255,0.45)', marginTop:3 }}>
            {doneTasks} of {totalTasks} tasks completed
          </div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div className="stat-value">{pct}%</div>
          <div className="stat-label">Overall Progress</div>
          <div style={{ width:140, marginTop:8 }}>
            <div className="progress-bar" style={{ height:8 }}>
              <div className="progress-fill" style={{ width:`${pct}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Month Cards */}
      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
        {roadmap.map((month, mi) => {
          const monthDone = isMonthDone(mi);
          const monthPct = Math.round((month.tasks.filter((_,ti)=>checked[`${mi}-${ti}`]).length / month.tasks.length) * 100);
          const isExpanded = expandedMonth === mi;

          return (
            <div key={mi} style={{
              background:'rgba(255,255,255,0.03)',
              border:`1px solid ${monthDone ? 'rgba(38,222,129,0.3)' : isExpanded ? `${month.color}33` : 'rgba(255,255,255,0.08)'}`,
              borderRadius:14, overflow:'hidden', transition:'border-color 0.3s',
            }}>
              {/* Month Header (always visible) */}
              <div
                style={{ padding:'18px 22px', cursor:'pointer', display:'flex', alignItems:'center', gap:16 }}
                onClick={() => setExpandedMonth(isExpanded ? -1 : mi)}
              >
                {/* Number */}
                <div style={{
                  width:40, height:40, borderRadius:'50%', flexShrink:0,
                  background: monthDone ? 'rgba(38,222,129,0.15)' : `${month.color}1a`,
                  border:`2px solid ${monthDone ? '#26de81' : month.color}`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:12, fontWeight:800, fontFamily:"'Space Mono',monospace",
                  color: monthDone ? '#26de81' : month.color,
                }}>
                  {monthDone ? '✓' : `M${month.month}`}
                </div>

                {/* Info */}
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
                    <span style={{ fontWeight:700, fontSize:15 }}>Month {month.month}: {month.theme}</span>
                    {monthDone && <span className="chip chip-green">Complete ✓</span>}
                  </div>
                  <div style={{ fontSize:12, color:'rgba(224,232,255,0.45)', marginTop:3 }}>
                    🏆 {month.milestone}
                  </div>
                </div>

                {/* Progress */}
                <div style={{ textAlign:'right', flexShrink:0 }}>
                  <div style={{ fontSize:14, fontWeight:700, fontFamily:"'Space Mono',monospace", color:month.color }}>
                    {monthPct}%
                  </div>
                  <div style={{ width:80, marginTop:4 }}>
                    <div className="progress-bar">
                      <div style={{ height:'100%', borderRadius:3, background:month.color, width:`${monthPct}%`, transition:'width 0.5s ease' }} />
                    </div>
                  </div>
                </div>

                <div style={{ fontSize:16, color:'rgba(224,232,255,0.3)', flexShrink:0 }}>
                  {isExpanded ? '▲' : '▼'}
                </div>
              </div>

              {/* Expanded Content */}
              {isExpanded && (
                <div style={{ padding:'0 22px 20px', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                  {/* Tasks */}
                  <div style={{ marginTop:16, marginBottom:14 }}>
                    {month.tasks.map((task, ti) => (
                      <div key={ti}
                        style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:9, cursor:'pointer', marginBottom:6, transition:'background 0.2s', background: checked[`${mi}-${ti}`] ? 'rgba(38,222,129,0.05)' : 'transparent' }}
                        onClick={() => toggle(mi, ti)}
                        onMouseEnter={e => !checked[`${mi}-${ti}`] && (e.currentTarget.style.background='rgba(255,255,255,0.03)')}
                        onMouseLeave={e => !checked[`${mi}-${ti}`] && (e.currentTarget.style.background='transparent')}
                      >
                        <div style={{
                          width:20, height:20, borderRadius:5, flexShrink:0,
                          border:`2px solid ${checked[`${mi}-${ti}`] ? '#26de81' : 'rgba(255,255,255,0.2)'}`,
                          background: checked[`${mi}-${ti}`] ? 'rgba(38,222,129,0.2)' : 'transparent',
                          display:'flex', alignItems:'center', justifyContent:'center',
                          fontSize:11, color:'#26de81', transition:'all 0.2s',
                        }}>
                          {checked[`${mi}-${ti}`] && '✓'}
                        </div>
                        <span style={{
                          fontSize:13, lineHeight:1.5,
                          color: checked[`${mi}-${ti}`] ? 'rgba(224,232,255,0.3)' : 'rgba(224,232,255,0.8)',
                          textDecoration: checked[`${mi}-${ti}`] ? 'line-through' : 'none',
                          transition:'all 0.2s',
                        }}>
                          {task}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display:'flex', gap:20, flexWrap:'wrap' }}>
                    {/* Skills */}
                    <div style={{ flex:1, minWidth:180 }}>
                      <div style={{ fontSize:11, color:'rgba(0,212,255,0.6)', fontFamily:"'Space Mono',monospace", marginBottom:8 }}>SKILLS YOU'LL GAIN</div>
                      <div className="skill-tags">
                        {month.skills.map(s => <span key={s} className="skill-tag selected" style={{ fontSize:11 }}>{s}</span>)}
                      </div>
                    </div>

                    {/* Resources */}
                    <div style={{ flex:1, minWidth:180 }}>
                      <div style={{ fontSize:11, color:'rgba(123,63,228,0.7)', fontFamily:"'Space Mono',monospace", marginBottom:8 }}>RESOURCES</div>
                      <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                        {month.resources.map(r => (
                          <div key={r} style={{ fontSize:12, color:'rgba(224,232,255,0.6)' }}>→ {r}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom CTA */}
      <div className="card" style={{ marginTop:24, textAlign:'center', padding:28 }}>
        <div style={{ fontSize:24, marginBottom:8 }}>🤖</div>
        <div style={{ fontWeight:700, marginBottom:6 }}>Need help with your roadmap?</div>
        <div style={{ fontSize:13, color:'rgba(224,232,255,0.45)', marginBottom:16 }}>
          Ask your AI Mentor for personalized guidance on any milestone.
        </div>
        <a href="/mentor" className="btn btn-primary" style={{ display:'inline-flex' }}>
          Chat with AI Mentor →
        </a>
      </div>
    </div>
  );
}
