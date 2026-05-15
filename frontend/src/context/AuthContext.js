/**
 * context/AuthContext.js — Updated to persist interestDomain, personalities, marks
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('career_token'));
  const [loading, setLoading] = useState(true);

  const apiCall = useCallback(async (endpoint, options = {}) => {
    const t = localStorage.getItem('career_token');
    const headers = { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}), ...options.headers };
    const res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem('career_token');
    const savedUser = localStorage.getItem('career_user');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      fetch(`${API_URL}/auth/me`, { headers: { Authorization: `Bearer ${savedToken}` } })
        .then(r => r.json()).then(d => { if (d.user) { setUser(d.user); localStorage.setItem('career_user', JSON.stringify(d.user)); } })
        .catch(() => {});
    }
    setLoading(false);
  }, []);

  const register = async ({ name, email, password }) => {
    const data = await apiCall('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    localStorage.setItem('career_token', data.token);
    localStorage.setItem('career_user', JSON.stringify(data.user));
    setToken(data.token); setUser(data.user);
    return data;
  };

  const login = async ({ email, password }) => {
    const data = await apiCall('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    localStorage.setItem('career_token', data.token);
    localStorage.setItem('career_user', JSON.stringify(data.user));
    setToken(data.token); setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('career_token');
    localStorage.removeItem('career_user');
    setToken(null); setUser(null);
  };

  const updateProfile = async (profileData) => {
    const data = await apiCall('/user/profile', { method: 'PUT', body: JSON.stringify(profileData) });
    const updated = { ...user, profile: { ...user?.profile, ...profileData, ...(data.user?.profile || {}) } };
    setUser(updated);
    localStorage.setItem('career_user', JSON.stringify(updated));
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated: !!token && !!user, register, login, logout, updateProfile, apiCall }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
