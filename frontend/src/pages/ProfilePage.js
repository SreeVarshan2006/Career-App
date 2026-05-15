/**
 * pages/ProfilePage.js
 * Redesigned student onboarding with:
 *  - Interest domain selection (PRIMARY — drives all recommendations)
 *  - Domain-filtered skill suggestions
 *  - Personality traits picker
 *  - Optional marks (shows note that marks are NOT required)
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import { INTEREST_DOMAINS, DOMAIN_SKILLS, PERSONALITY_TRAITS } from '../utils/careerEngine';

const GRADES = [
  '10th Grade', '11th Grade', '12th Grade',
  '1st Year UG', '2nd Year UG', '3rd Year UG', '4th Year UG',
  'Post Graduation',
];
const MARK_SUBJECTS = ['Mathematics', 'Science / Physics', 'Chemistry', 'Biology', 'English', 'Computer Science'];

function StepDot({ n, current }) {
  const done = n < current;
  const active = n === current;
  return (
    <div style={{
      width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 800, fontFamily: "'Space Mono',monospace",
      background: done ? 'rgba(38,222,129,0.2)' : active ? 'linear-gradient(135deg,#00d4ff,#7b3fe4)' : 'rgba(255,255,255,0.05)',
      border: `2px solid ${done ? '#26de81' : active ? 'transparent' : 'rgba(255,255,255,0.12)'}`,
      color: done ? '#26de81' : active ? 'white' : 'rgba(224,232,255,0.3)',
      boxShadow: active ? '0 0 20px rgba(0,212,255,0.35)' : 'none',
      transition: 'all 0.3s',
    }}>
      {done ? '✓' : n}
    </div>
  );
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    grade: user?.profile?.grade || '',
    interestDomain: user?.profile?.interestDomain || '',
    interests: user?.profile?.interests || '',
  });
  const [selectedSkills, setSelectedSkills] = useState(user?.profile?.skills || []);
  const [personalities, setPersonalities] = useState(user?.profile?.personalities || []);
  const [marks, setMarks] = useState(user?.profile?.marks || {});
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const toggleSkill = s => setSelectedSkills(p => p.includes(s) ? p.filter(x => x !== s) : [...p, s]);
  const togglePersonality = p => setPersonalities(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);

  const domainInfo = form.interestDomain ? INTEREST_DOMAINS[form.interestDomain] : null;
  const suggestedSkills = form.interestDomain ? DOMAIN_SKILLS[form.interestDomain] || [] : [];

  const canAdvance = () => {
    if (step === 1) return form.grade !== '';
    if (step === 2) return form.interestDomain !== '' && selectedSkills.length >= 1;
    if (step === 3) return personalities.length >= 1;
    return true;
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProfile({ grade: form.grade, interestDomain: form.interestDomain, interests: form.interests, skills: selectedSkills, personalities, marks });
      setToast({ msg: 'Profile saved! Generating your career recommendations...', type: 'success' });
      setTimeout(() => navigate('/dashboard'), 1200);
    } catch (err) {
      setToast({ msg: err.message || 'Failed to save', type: 'error' });
    } finally { setLoading(false); }
  };

  const stepLabels = ['Basic Info', 'Domain & Skills', 'Personality', 'Marks (Optional)'];
  const sel = { width: '100%', padding: '12px 14px', boxSizing: 'border-box', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, color: '#e0e8ff', fontFamily: "'Syne',sans-serif", fontSize: 14, outline: 'none' };
  const inp = { ...sel };

  return (
    <div className="page-container page-enter">
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <div className="page-title">Setup Your <span className="accent">Profile</span></div>
        <p className="page-subtitle">// Complete your profile to unlock AI-powered career guidance</p>

        {/* Steps */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
          {stepLabels.map((label, i) => (
            <React.Fragment key={i}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <StepDot n={i + 1} current={step} />
                <div style={{ fontSize: 10, color: step === i + 1 ? '#00d4ff' : 'rgba(224,232,255,0.3)', fontFamily: "'Space Mono',monospace", whiteSpace: 'nowrap', textAlign: 'center' }}>{label}</div>
              </div>
              {i < stepLabels.length - 1 && <div style={{ flex: 1, height: 2, background: i + 1 < step ? '#26de81' : 'rgba(255,255,255,0.08)', margin: '0 6px', marginBottom: 20, transition: 'background 0.3s' }} />}
            </React.Fragment>
          ))}
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <div style={{ animation: 'pageEnter 0.35s ease' }}>
            <div className="card-glow" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>👋 Tell us about yourself</div>
              <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.45)' }}>Just your grade — marks are completely optional and not required!</div>
            </div>
            <div className="card">
              <div style={{ marginBottom: 20 }}>
                <label className="form-label">Your Grade / Level *</label>
                <select style={sel} value={form.grade} onChange={e => setForm(p => ({ ...p, grade: e.target.value }))}>
                  <option value="">Select your current grade...</option>
                  {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Any specific interests? (optional)</label>
                <input style={inp} placeholder="e.g. building apps, solving puzzles, helping people..." value={form.interests}
                  onChange={e => setForm(p => ({ ...p, interests: e.target.value }))}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div style={{ animation: 'pageEnter 0.35s ease' }}>
            <div className="card-glow" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🎯 What excites you most?</div>
              <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.45)' }}>
                Your interest domain is the <strong style={{ color: '#00d4ff' }}>primary filter</strong> — it determines which career cards appear.
                Selecting <strong style={{ color: '#ff6b9d' }}>Medical</strong> will hide tech careers, and vice versa.
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12, marginBottom: 24 }}>
              {Object.values(INTEREST_DOMAINS).map(domain => (
                <div key={domain.label} onClick={() => { setForm(p => ({ ...p, interestDomain: domain.label })); setSelectedSkills([]); }}
                  style={{ padding: '16px', borderRadius: 14, cursor: 'pointer', border: `2px solid ${form.interestDomain === domain.label ? domain.color : 'rgba(255,255,255,0.08)'}`, background: form.interestDomain === domain.label ? `${domain.color}12` : 'rgba(255,255,255,0.03)', transition: 'all 0.25s', boxShadow: form.interestDomain === domain.label ? `0 0 24px ${domain.color}30` : 'none' }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{domain.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 3, color: form.interestDomain === domain.label ? domain.color : '#e0e8ff' }}>{domain.label}</div>
                  <div style={{ fontSize: 11, color: 'rgba(224,232,255,0.35)', lineHeight: 1.4 }}>{domain.description}</div>
                </div>
              ))}
            </div>
            {form.interestDomain && (
              <div className="card" style={{ animation: 'pageEnter 0.3s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>{domainInfo?.icon} Skills in {form.interestDomain}</label>
                  <span style={{ fontSize: 11, color: 'rgba(224,232,255,0.35)', fontFamily: "'Space Mono',monospace" }}>{selectedSkills.length} selected (min 1)</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(224,232,255,0.4)', marginBottom: 12 }}>Beginner? Select what little you know — even "Problem Solving" counts!</div>
                <div className="skill-tags">
                  {suggestedSkills.map(s => (
                    <span key={s} className={`skill-tag ${selectedSkills.includes(s) ? 'selected' : ''}`} onClick={() => toggleSkill(s)}>{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div style={{ animation: 'pageEnter 0.35s ease' }}>
            <div className="card-glow" style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>🧠 What describes you best?</div>
              <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.45)' }}>Personality traits fine-tune your career match score. Select all that feel true.</div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {PERSONALITY_TRAITS.map(trait => (
                  <div key={trait} onClick={() => togglePersonality(trait)}
                    style={{ padding: '10px 18px', borderRadius: 24, cursor: 'pointer', border: `1px solid ${personalities.includes(trait) ? 'rgba(123,63,228,0.6)' : 'rgba(255,255,255,0.1)'}`, background: personalities.includes(trait) ? 'rgba(123,63,228,0.15)' : 'rgba(255,255,255,0.03)', color: personalities.includes(trait) ? '#a78bfa' : 'rgba(224,232,255,0.6)', fontSize: 13, fontWeight: 600, transition: 'all 0.2s' }}>
                    {personalities.includes(trait) ? '✓ ' : ''}{trait}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div style={{ animation: 'pageEnter 0.35s ease' }}>
            <div style={{ padding: '14px 18px', borderRadius: 12, background: 'rgba(38,222,129,0.06)', border: '1px solid rgba(38,222,129,0.2)', marginBottom: 20, display: 'flex', gap: 12 }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <div>
                <div style={{ fontWeight: 700, color: '#26de81', marginBottom: 3 }}>Marks are completely optional</div>
                <div style={{ fontSize: 13, color: 'rgba(224,232,255,0.55)', lineHeight: 1.5 }}>Career recommendations are already generated from your interests & skills. Marks only add a small bonus to relevant careers.</div>
              </div>
            </div>
            <div className="card">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {MARK_SUBJECTS.map(subject => (
                  <div key={subject}>
                    <label className="form-label" style={{ fontSize: 10 }}>{subject} /100</label>
                    <input type="number" min="0" max="100" placeholder="Leave blank to skip"
                      value={marks[subject] || ''}
                      onChange={e => setMarks(p => ({ ...p, [subject]: e.target.value }))}
                      style={{ ...inp, padding: '10px 14px' }}
                      onFocus={e => e.target.style.borderColor = 'rgba(0,212,255,0.5)'}
                      onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 28 }}>
          <div>{step > 1 && <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>← Back</button>}</div>
          <div style={{ display: 'flex', gap: 10 }}>
            {step === 4 && <button className="btn btn-ghost" onClick={handleSave} disabled={loading}>Skip marks →</button>}
            {step < 4
              ? <button className="btn btn-primary" disabled={!canAdvance()} onClick={() => setStep(s => s + 1)}>Continue →</button>
              : <button className="btn btn-primary btn-lg" onClick={handleSave} disabled={loading}>
                  {loading ? <><div className="spinner" /> Saving...</> : 'Save & See My Careers →'}
                </button>
            }
          </div>
        </div>
        <div style={{ marginTop: 14, textAlign: 'center', fontSize: 11, color: 'rgba(224,232,255,0.2)', fontFamily: "'Space Mono',monospace" }}>
          Step {step} of 4 — {step === 4 ? 'Almost done!' : `${4 - step} step${4 - step > 1 ? 's' : ''} remaining`}
        </div>
      </div>
    </div>
  );
}
