import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PublicLayout from './components/layout/PublicLayout';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';
import Spinner from './components/common/Spinner';

import LandingPage from './pages/public/LandingPage';
import DiscoverSkillsPage from './pages/public/DiscoverSkillsPage';
import PublicProfilePage from './pages/public/PublicProfilePage';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OnboardingPage from './pages/auth/OnboardingPage';

import DashboardPage from './pages/dashboard/DashboardPage';
import DiscoverPartnersPage from './pages/dashboard/DiscoverPartnersPage';
import MySkillsPage from './pages/dashboard/MySkillsPage';
import ExchangeRequestsPage from './pages/dashboard/ExchangeRequestsPage';
import SessionsPage from './pages/dashboard/SessionsPage';
import SettingsPage from './pages/dashboard/SettingsPage';

function AdaptiveLayout() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <Spinner fullScreen label="Loading SkillSwap..." />;
  }
  return isAuthenticated ? <AppLayout /> : <PublicLayout />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth Shell */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/discover-skills" element={<DiscoverSkillsPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Public Profile adapts to authenticated sidebar or public header */}
      <Route element={<AdaptiveLayout />}>
        <Route path="/users/:id" element={<PublicProfilePage />} />
      </Route>

      {/* Authenticated App Shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/discover" element={<DiscoverPartnersPage />} />
          <Route path="/skills" element={<MySkillsPage />} />
          <Route path="/requests" element={<ExchangeRequestsPage />} />
          <Route path="/sessions" element={<SessionsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
