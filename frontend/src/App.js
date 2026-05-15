/**
 * App.js
 * Main application with React Router v6.
 * Sets up:
 * - AuthProvider (global auth state)
 * - BrowserRouter (browser history support)
 * - All routes with proper protection
 * - Navbar on all pages
 * - Background decoration
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import DashboardPage from './pages/DashboardPage';
import MentorPage from './pages/MentorPage';
import RoadmapPage from './pages/RoadmapPage';

// Global styles
import './styles/global.css';

// ── Redirect authenticated users away from auth pages ──
function AuthGuard({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : children;
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <div className="app-wrapper">
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthGuard><LoginPage /></AuthGuard>} />
          <Route path="/register" element={<AuthGuard><RegisterPage /></AuthGuard>} />

          {/* Protected routes — require login */}
          <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/mentor" element={<ProtectedRoute><MentorPage /></ProtectedRoute>} />
          <Route path="/roadmap" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />

          {/* Catch-all: redirect to home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Background decoration */}
        <div className="app-bg" />
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
