/**
 * components/Navbar.js
 * Top navigation with:
 * - Logo / Home link
 * - Breadcrumb navigation
 * - Back button
 * - User menu & logout
 */

import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Route label map for breadcrumbs
const ROUTE_LABELS = {
  '/': 'Home',
  '/dashboard': 'Dashboard',
  '/profile': 'Profile Setup',
  '/skill-gap': 'Skill Gap Analysis',
  '/roadmap': 'Career Roadmap',
  '/virtual-lab': 'Virtual Lab',
  '/mentor': 'AI Mentor',
  '/login': 'Login',
  '/register': 'Register',
};

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Build breadcrumbs from current path
  const buildBreadcrumbs = () => {
    const parts = location.pathname.split('/').filter(Boolean);
    const crumbs = [{ label: 'Home', path: '/' }];
    let current = '';
    parts.forEach(p => {
      current += `/${p}`;
      const label = ROUTE_LABELS[current] || p.charAt(0).toUpperCase() + p.slice(1);
      crumbs.push({ label, path: current });
    });
    return crumbs;
  };

  const crumbs = buildBreadcrumbs();
  const canGoBack = location.pathname !== '/';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const handleBack = () => {
    navigate(-1); // Browser history back
  };

  const navStyle = {
    position: 'sticky', top: 0, zIndex: 100,
    background: 'rgba(5, 10, 20, 0.95)',
    borderBottom: '1px solid rgba(0, 212, 255, 0.12)',
    backdropFilter: 'blur(20px)',
  };

  const innerStyle = {
    maxWidth: 1100, margin: '0 auto', padding: '0 20px',
    display: 'flex', alignItems: 'center', height: 62, gap: 16,
  };

  return (
    <nav style={navStyle}>
      <div style={innerStyle}>

        {/* Back Button */}
        {canGoBack && (
          <button
            onClick={handleBack}
            title="Go back"
            style={{
              background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, padding: '6px 12px', color: 'rgba(224,232,255,0.6)',
              cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', gap: 4,
              transition: 'all 0.2s', flexShrink: 0,
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'rgba(0,212,255,0.4)'; e.target.style.color = '#00d4ff'; }}
            onMouseLeave={e => { e.target.style.borderColor = 'rgba(255,255,255,0.1)'; e.target.style.color = 'rgba(224,232,255,0.6)'; }}
          >
            ← Back
          </button>
        )}

        {/* Logo */}
        <Link to={isAuthenticated ? '/dashboard' : '/'} style={{ textDecoration: 'none', flexShrink: 0 }}>
          <span style={{
            fontSize: 16, fontWeight: 800, letterSpacing: '-0.3px',
            background: 'linear-gradient(135deg, #00d4ff, #7b3fe4)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            ⚡ CareerPath AI
          </span>
        </Link>

        {/* Breadcrumbs */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
          {crumbs.length > 1 && crumbs.map((crumb, i) => (
            <React.Fragment key={crumb.path}>
              {i > 0 && <span style={{ color: 'rgba(224,232,255,0.2)', fontSize: 12 }}>›</span>}
              {i === crumbs.length - 1 ? (
                <span style={{ fontSize: 12, color: '#00d4ff', fontFamily: "'Space Mono', monospace", whiteSpace: 'nowrap' }}>
                  {crumb.label}
                </span>
              ) : (
                <Link to={crumb.path} style={{
                  fontSize: 12, color: 'rgba(224,232,255,0.4)',
                  fontFamily: "'Space Mono', monospace",
                  textDecoration: 'none', whiteSpace: 'nowrap',
                  transition: 'color 0.2s',
                }}
                  onMouseEnter={e => e.target.style.color = '#00d4ff'}
                  onMouseLeave={e => e.target.style.color = 'rgba(224,232,255,0.4)'}
                >
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Nav Links (desktop) */}
        {isAuthenticated && (
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            {[
              { path: '/dashboard', label: 'Dashboard' },
              { path: '/mentor', label: '🤖 Mentor' },
              { path: '/roadmap', label: 'Roadmap' },
            ].map(link => (
              <Link key={link.path} to={link.path} style={{
                padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                textDecoration: 'none',
                color: location.pathname === link.path ? '#00d4ff' : 'rgba(224,232,255,0.5)',
                background: location.pathname === link.path ? 'rgba(0,212,255,0.08)' : 'transparent',
                border: location.pathname === link.path ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
                transition: 'all 0.2s',
              }}>
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* User Menu */}
        {isAuthenticated ? (
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <button
              onClick={() => setMenuOpen(p => !p)}
              style={{
                background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)',
                borderRadius: 10, padding: '7px 14px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8, color: '#e0e8ff',
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: 'linear-gradient(135deg, #00d4ff, #7b3fe4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800, color: 'white',
              }}>
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{user?.name?.split(' ')[0]}</span>
              <span style={{ fontSize: 10 }}>{menuOpen ? '▲' : '▼'}</span>
            </button>

            {menuOpen && (
              <div style={{
                position: 'absolute', top: '110%', right: 0, width: 180,
                background: '#0a1628', border: '1px solid rgba(0,212,255,0.2)',
                borderRadius: 12, padding: 8, zIndex: 200,
                boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              }}>
                <div style={{ padding: '8px 12px 12px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{user?.name}</div>
                  <div style={{ fontSize: 11, color: 'rgba(224,232,255,0.4)', fontFamily: "'Space Mono',monospace", marginTop: 2 }}>{user?.email}</div>
                </div>
                {[
                  { path: '/dashboard', label: '📊 Dashboard' },
                  { path: '/profile', label: '👤 My Profile' },
                  { path: '/mentor', label: '🤖 AI Mentor' },
                ].map(item => (
                  <Link key={item.path} to={item.path}
                    onClick={() => setMenuOpen(false)}
                    style={{
                      display: 'block', padding: '9px 12px', borderRadius: 8,
                      fontSize: 13, color: 'rgba(224,232,255,0.7)', textDecoration: 'none',
                      transition: 'all 0.2s', margin: '2px 0',
                    }}
                    onMouseEnter={e => { e.target.style.background = 'rgba(0,212,255,0.06)'; e.target.style.color = '#00d4ff'; }}
                    onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'rgba(224,232,255,0.7)'; }}
                  >
                    {item.label}
                  </Link>
                ))}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', marginTop: 4, paddingTop: 4 }}>
                  <button onClick={handleLogout} style={{
                    width: '100%', textAlign: 'left', padding: '9px 12px', borderRadius: 8,
                    background: 'transparent', border: 'none', cursor: 'pointer',
                    fontSize: 13, color: 'rgba(255,107,157,0.8)', transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { e.target.style.background = 'rgba(255,107,157,0.08)'; e.target.style.color = '#ff6b9d'; }}
                    onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = 'rgba(255,107,157,0.8)'; }}
                  >
                    🚪 Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
