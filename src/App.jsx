import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import AdminDashboard from './pages/AdminDashboard';
import RequestModal from './components/RequestModal';
import { isUserVerified, isAdminUser, getStoredUser, logoutUser } from './lib/auth';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const ProtectedRoute = ({ user, children, requireAdmin = false }) => {
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // 1. Strict Email Verification Gate
  if (!isUserVerified(user)) {
    return <Navigate to="/auth?unverified=true" replace />;
  }

  // 2. Cryptographic Role-Based Access Control (RBAC) Guard
  if (requireAdmin) {
    if (!isAdminUser(user)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  // Sync Supabase Auth state in real-time (handles confirmation links, token refreshes)
  useEffect(() => {
    if (!isSupabaseConfigured) return;

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        if (isUserVerified(session.user)) {
          const updatedUser = {
            ...session.user,
            token: session.access_token,
            role: isAdminUser(session.user) ? 'admin' : 'client'
          };
          localStorage.setItem('epotech_user', JSON.stringify(updatedUser));
          setUser(updatedUser);
        } else {
          // If user logged in but unconfirmed, prevent storage
          localStorage.removeItem('epotech_user');
          setUser(null);
        }
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('epotech_user');
        setUser(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
  };

  const handleRequestCreated = () => {
    window.dispatchEvent(new CustomEvent('epotech:request_created'));
  };

  return (
    <div className="min-h-screen flex flex-col bg-body text-text font-primary selection:bg-primary selection:text-white">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage onRequestModalOpen={() => setIsRequestModalOpen(true)} />} />
          <Route path="/services" element={<ServicesPage onRequestModalOpen={() => setIsRequestModalOpen(true)} />} />

          <Route
            path="/auth"
            element={
              user && isUserVerified(user) ? (
                <Navigate to={isAdminUser(user) ? '/admin' : '/dashboard'} replace />
              ) : (
                <AuthPage onAuthSuccess={(userData) => setUser(userData)} />
              )
            }
          />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute user={user}>
                <DashboardPage user={user} onRequestModalOpen={() => setIsRequestModalOpen(true)} />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute user={user} requireAdmin={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <RequestModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onRequestCreated={handleRequestCreated}
      />
      <Footer />
    </div>
  );
}
