import { useState } from 'react';
import { LandingPage } from './components/pages/LandingPage';
import { AuthPage } from './components/pages/AuthPage';
import { TrainerDashboard } from './components/pages/TrainerDashboard';
import { UserDashboard } from './components/pages/UserDashboard';

export type UserRole = 'trainer' | 'user' | null;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  trainerId?: string; // For trainers, store their trainer profile ID
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<'landing' | 'auth' | 'dashboard'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const handleGetStarted = (role: UserRole) => {
    setUserRole(role);
    setAuthMode('register');
    setCurrentPage('auth');
  };

  const handleLogin = () => {
    setAuthMode('login');
    setCurrentPage('auth');
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setUserRole(user.role);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUserRole(null);
    setCurrentPage('landing');
  };

  const handleBackToLanding = () => {
    setCurrentPage('landing');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0b2e] via-[#2d1b4e] to-[#1a0b2e]">
      {currentPage === 'landing' && (
        <LandingPage onGetStarted={handleGetStarted} onLogin={handleLogin} />
      )}
      
      {currentPage === 'auth' && (
        <AuthPage
          mode={authMode}
          role={userRole}
          onAuthSuccess={handleAuthSuccess}
          onBack={handleBackToLanding}
          onToggleMode={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
        />
      )}
      
      {currentPage === 'dashboard' && currentUser && (
        <>
          {currentUser.role === 'trainer' ? (
            <TrainerDashboard user={currentUser} onLogout={handleLogout} />
          ) : (
            <UserDashboard user={currentUser} onLogout={handleLogout} />
          )}
        </>
      )}
    </div>
  );
}