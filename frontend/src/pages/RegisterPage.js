/**
 * pages/RegisterPage.js
 * Registration form with:
 * - Name, email, password, confirm password
 * - Client-side validation
 * - Password strength indicator
 * - Auto-login after registration
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Password strength checker
  const getPasswordStrength = (pwd) => {
    if (!pwd) return { level: 0, label: '', color: 'transparent' };
    let score = 0;
    if (pwd.length >= 6) score++;
    if (pwd.length >= 10) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    const levels = [
      { label: '', color: 'transparent' },
      { label: 'Weak', color: '#ff6b9d' },
      { label: 'Fair', color: '#ff9f43' },
      { label: 'Good', color: '#00d4ff' },
      { label: 'Strong', color: '#26de81' },
      { label: 'Very Strong', color: '#26de81' },
    ];
    return { level: score, ...levels[score] };
  };

  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const e = {};
    if (!form.name.trim() || form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate('/profile', { replace: true }); // Go to profile setup after registration
    } catch (err) {
      setApiError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: '100%', padding: '13px 16px', boxSizing: 'border-box',
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${errors[field] ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: 10, color: '#e0e8ff',
    fontFamily: "'Syne', sans-serif", fontSize: 14, outline: 'none', transition: 'all 0.3s',
  });

  const labelStyle = {
    display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 2,
    textTransform: 'uppercase', color: 'rgba(0,212,255,0.7)',
    marginBottom: 7, fontFamily: "'Space Mono',monospace",
  };

  const errStyle = { fontSize: 12, color: '#ff6b9d', marginTop: 5, fontFamily: "'Space Mono',monospace" };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 460 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{
              fontSize: 22, fontWeight: 800,
              background: 'linear-gradient(135deg, #00d4ff, #7b3fe4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8,
            }}>⚡ CareerPath AI</div>
          </Link>
          <h1 style={{ fontSize: 26, fontWeight: 800, marginBottom: 6 }}>Create your account</h1>
          <p style={{ color: 'rgba(224,232,255,0.45)', fontSize: 13, fontFamily: "'Space Mono',monospace" }}>
            // Start your AI-powered career journey
          </p>
        </div>

        {/* Form Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 20, padding: 32, boxShadow: '0 0 60px rgba(0,212,255,0.06)',
        }}>

          {apiError && (
            <div style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
              background: 'rgba(255,107,157,0.08)', border: '1px solid rgba(255,107,157,0.25)',
              color: '#ff6b9d', fontSize: 13,
            }}>⚠️ {apiError}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>

            {/* Name */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Full Name</label>
              <input type="text" value={form.name} placeholder="Arjun Sharma"
                onChange={e => { setForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })); }}
                style={inputStyle('name')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.name ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.name && <div style={errStyle}>{errors.name}</div>}
            </div>

            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Email Address</label>
              <input type="email" value={form.email} placeholder="you@example.com"
                onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })); }}
                style={inputStyle('email')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.email ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.email && <div style={errStyle}>{errors.email}</div>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 18 }}>
              <label style={labelStyle}>Password</label>
              <input type="password" value={form.password} placeholder="Min 6 characters"
                onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })); }}
                style={inputStyle('password')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.password ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {/* Password strength bar */}
              {form.password && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1,2,3,4,5].map(i => (
                      <div key={i} style={{
                        flex: 1, height: 3, borderRadius: 2,
                        background: i <= strength.level ? strength.color : 'rgba(255,255,255,0.1)',
                        transition: 'all 0.3s',
                      }}/>
                    ))}
                  </div>
                  <div style={{ fontSize: 11, color: strength.color, marginTop: 4, fontFamily: "'Space Mono',monospace" }}>
                    {strength.label}
                  </div>
                </div>
              )}
              {errors.password && <div style={errStyle}>{errors.password}</div>}
            </div>

            {/* Confirm Password */}
            <div style={{ marginBottom: 26 }}>
              <label style={labelStyle}>Confirm Password</label>
              <input type="password" value={form.confirm} placeholder="Repeat your password"
                onChange={e => { setForm(p => ({ ...p, confirm: e.target.value })); setErrors(p => ({ ...p, confirm: '' })); }}
                style={inputStyle('confirm')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.confirm ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {form.confirm && form.password === form.confirm && (
                <div style={{ fontSize: 11, color: '#26de81', marginTop: 4, fontFamily: "'Space Mono',monospace" }}>✓ Passwords match</div>
              )}
              {errors.confirm && <div style={errStyle}>{errors.confirm}</div>}
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{
                width: '100%', padding: '14px',
                background: loading ? 'rgba(0,212,255,0.3)' : 'linear-gradient(135deg, #00d4ff, #7b3fe4)',
                border: 'none', borderRadius: 11, color: 'white',
                fontFamily: "'Syne',sans-serif", fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                transition: 'all 0.3s', boxShadow: '0 8px 28px rgba(0,212,255,0.2)',
              }}
            >
              {loading ? (<><div className="spinner" /><span>Creating account...</span></>) : 'Create Account →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(224,232,255,0.45)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#00d4ff', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
