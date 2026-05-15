/**
 * pages/LoginPage.js
 * Login form with:
 * - Email & password fields
 * - Form validation
 * - Error display
 * - Redirect to dashboard after login
 * - Link to register
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  // Where to go after login (support redirect-back)
  const from = location.state?.from?.pathname || '/dashboard';

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email';
    if (!form.password) e.password = 'Password is required';
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email: form.email, password: form.password });
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: '100%', padding: '13px 16px',
    background: 'rgba(255,255,255,0.04)',
    border: `1px solid ${errors[field] ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: 10, color: '#e0e8ff',
    fontFamily: "'Syne', sans-serif", fontSize: 14,
    outline: 'none', transition: 'all 0.3s',
    boxSizing: 'border-box',
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 440 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{
              fontSize: 22, fontWeight: 800,
              background: 'linear-gradient(135deg, #00d4ff, #7b3fe4)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              marginBottom: 8,
            }}>⚡ CareerPath AI</div>
          </Link>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 6 }}>Welcome back</h1>
          <p style={{ color: 'rgba(224,232,255,0.45)', fontSize: 14, fontFamily: "'Space Mono',monospace" }}>
            // Sign in to your account
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(0,212,255,0.2)',
          borderRadius: 20, padding: 32,
          boxShadow: '0 0 60px rgba(0,212,255,0.06)',
        }}>

          {/* API Error */}
          {apiError && (
            <div style={{
              padding: '12px 16px', borderRadius: 10, marginBottom: 20,
              background: 'rgba(255,107,157,0.08)', border: '1px solid rgba(255,107,157,0.25)',
              color: '#ff6b9d', fontSize: 13,
            }}>
              ⚠️ {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Email */}
            <div style={{ marginBottom: 18 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(0,212,255,0.7)', marginBottom: 7, fontFamily: "'Space Mono',monospace" }}>
                Email Address
              </label>
              <input
                type="email" value={form.email} placeholder="you@example.com"
                onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })); }}
                style={inputStyle('email')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.email ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.email && <div style={{ fontSize: 12, color: '#ff6b9d', marginTop: 5, fontFamily: "'Space Mono',monospace" }}>{errors.email}</div>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: 'block', fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', color: 'rgba(0,212,255,0.7)', marginBottom: 7, fontFamily: "'Space Mono',monospace" }}>
                Password
              </label>
              <input
                type="password" value={form.password} placeholder="••••••••"
                onChange={e => { setForm(p => ({ ...p, password: e.target.value })); setErrors(p => ({ ...p, password: '' })); }}
                style={inputStyle('password')}
                onFocus={e => { e.target.style.borderColor = 'rgba(0,212,255,0.5)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.1)'; }}
                onBlur={e => { e.target.style.borderColor = errors.password ? 'rgba(255,107,157,0.5)' : 'rgba(255,255,255,0.1)'; e.target.style.boxShadow = 'none'; }}
              />
              {errors.password && <div style={{ fontSize: 12, color: '#ff6b9d', marginTop: 5, fontFamily: "'Space Mono',monospace" }}>{errors.password}</div>}
            </div>

            {/* Submit */}
            <button
              type="submit" disabled={loading}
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
              {loading ? (
                <><div className="spinner" /><span>Signing in...</span></>
              ) : 'Sign In →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: 'rgba(224,232,255,0.45)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#00d4ff', fontWeight: 700, textDecoration: 'none' }}>
              Create one free →
            </Link>
          </div>
        </div>

        {/* Demo hint */}
        <div style={{ textAlign: 'center', marginTop: 20, padding: '12px 16px', borderRadius: 10, background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ fontSize: 11, color: 'rgba(224,232,255,0.3)', fontFamily: "'Space Mono',monospace" }}>
            Demo: register an account first, then login
          </div>
        </div>
      </div>
    </div>
  );
}
