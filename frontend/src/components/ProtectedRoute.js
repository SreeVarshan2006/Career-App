/**
 * components/ProtectedRoute.js
 * Wraps routes that require authentication.
 * Redirects unauthenticated users to /login.
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{
        minHeight: '60vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', flexDirection: 'column', gap: 16,
      }}>
        <div className="spinner" style={{ width: 32, height: 32 }} />
        <div style={{ color: 'rgba(224,232,255,0.4)', fontSize: 13, fontFamily: "'Space Mono',monospace" }}>
          Authenticating...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Save where user was going so we can redirect after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
