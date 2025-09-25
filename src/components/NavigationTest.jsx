/**
 * Navigation & Visual Enhancement Integration Test
 * Tests responsive design, navigation tracking, and visual aesthetics
 */

import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MantineProvider, createTheme } from '@mantine/core';
import { TrackedPageWrapper, SmartNavigationBar } from './components/SmartNavigation';
import { useNavigationTracker } from './utils/navigationTracker';
import EnhancedLogin from './components/EnhancedLogin';
import ResponsiveHomepage from './components/ResponsiveHomepage';
import EnhancedTeamOverview from './components/EnhancedTeamOverview';
import ResponsiveUserDashboard from './components/ResponsiveUserDashboard';
import './styles/responsive-global.css';

// Enhanced Mantine Theme
const theme = createTheme({
  colorScheme: 'light',
  primaryColor: 'teal',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  headings: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontWeight: 700
  },
  colors: {
    brand: [
      '#f0fdfa', // 50
      '#ccfbf1', // 100
      '#99f6e4', // 200
      '#5eead4', // 300
      '#2dd4bf', // 400
      '#14b8a6', // 500
      '#0d9488', // 600
      '#0f766e', // 700
      '#115e59', // 800
      '#134e4a'  // 900
    ]
  },
  shadows: {
    sm: '0 1px 3px rgba(0,130,110,0.08)',
    md: '0 4px 16px rgba(0,130,110,0.12)',
    lg: '0 8px 32px rgba(0,130,110,0.16)',
    xl: '0 16px 64px rgba(0,130,110,0.20)'
  },
  radius: {
    xs: '0.25rem',
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem'
  },
  breakpoints: {
    xs: '36em',
    sm: '48em',
    md: '62em',
    lg: '75em',
    xl: '88em'
  }
});

// Test Component for Navigation Tracking
const NavigationTest = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { updateUserState, getAnalytics, exportData } = useNavigationTracker();

  const handleLogin = (credentials) => {
    const mockUser = {
      id: 'test-user-123',
      name: credentials.name || 'Test User',
      email: credentials.email || 'test@euramax.com',
      team: 'Ploeg 1',
      teamId: 'team1'
    };

    setCurrentUser(mockUser);
    setIsAuthenticated(true);
    
    updateUserState({
      isAuthenticated: true,
      userId: mockUser.id,
      teamId: mockUser.teamId
    });

    console.log('✅ User logged in:', mockUser);
    console.log('📊 Navigation Analytics:', getAnalytics());
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    
    updateUserState({
      isAuthenticated: false,
      userId: null,
      teamId: null
    });

    console.log('🔒 User logged out');
    console.log('📊 Final Analytics:', getAnalytics());
    console.log('💾 Export Data:', exportData());
  };

  const mockTeamData = {
    submissions: {
      'user1': {
        date: '2025-09-25',
        activities: [
          { name: 'Bowling', likes: true },
          { name: 'Dinner', likes: true }
        ]
      },
      'user2': {
        date: '2025-09-26',
        activities: [
          { name: 'Minigolf', likes: true },
          { name: 'BBQ', likes: false }
        ]
      }
    },
    teamInfo: {
      id: 'team1',
      name: 'Ploeg 1',
      description: 'Test team voor demonstratie'
    }
  };

  const mockUsers = [
    { id: 'user1', name: 'Jan Jansen', team: 'Ploeg 1' },
    { id: 'user2', name: 'Marie Klaassen', team: 'Ploeg 1' },
    { id: 'user3', name: 'Piet Visser', team: 'Ploeg 1' }
  ];

  return (
    <MantineProvider theme={theme} withGlobalStyles withNormalizeCSS>
      <Router>
        <div className="navigation-test-app">
          <Routes>
            <Route 
              path="/" 
              element={
                <ResponsiveHomepage
                  onEmailLogin={handleLogin}
                  onPloeguitje={() => console.log('Ploeguitje clicked')}
                  onTeamPage={() => window.location.href = '/team-overview'}
                  user={currentUser}
                />
              } 
            />
            
            <Route 
              path="/login" 
              element={
                isAuthenticated ? (
                  <Navigate to="/dashboard" replace />
                ) : (
                  <EnhancedLogin
                    onLogin={handleLogin}
                    showNavigation={true}
                  />
                )
              } 
            />
            
            <Route 
              path="/dashboard" 
              element={
                isAuthenticated ? (
                  <ResponsiveUserDashboard
                    user={currentUser}
                    users={mockUsers}
                    onLogout={handleLogout}
                    onGoToTeam={() => window.location.href = '/team-overview'}
                    onGoToTeamPage={() => window.location.href = '/team-overview'}
                    recentActivities={[
                      { title: 'Bowling activiteit aangemaakt', time: '2 uur geleden' },
                      { title: 'Team vergadering gepland', time: '1 dag geleden' }
                    ]}
                    stats={{
                      totalActivities: 15,
                      completedEvents: 12,
                      teamRank: 1,
                      engagementScore: 92
                    }}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              } 
            />
            
            <Route 
              path="/team-overview" 
              element={
                <EnhancedTeamOverview
                  submissions={mockTeamData.submissions}
                  teamInfo={mockTeamData.teamInfo}
                />
              } 
            />
            
            <Route 
              path="/test-navigation" 
              element={
                <TrackedPageWrapper
                  pageName="Navigation Test"
                  showNavigation={true}
                  navigationProps={{
                    showBack: true,
                    showHome: true,
                    customBackText: 'Terug',
                    customHomeText: 'Home'
                  }}
                >
                  <div className="responsive-container">
                    <div className="card-enhanced animate-fade-in" style={{ padding: '2rem', margin: '2rem auto', maxWidth: '800px' }}>
                      <h1 className="gradient-text-large">Navigation Test 🧪</h1>
                      
                      <div className="responsive-grid cols-2" style={{ marginTop: '2rem' }}>
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                          <h3 className="gradient-text">Responsive Design ✨</h3>
                          <p>Test verschillende schermgroottes om de responsive functionaliteit te valideren.</p>
                          <button 
                            className="btn-modern"
                            onClick={() => window.location.href = '/'}
                          >
                            Ga naar Home
                          </button>
                        </div>
                        
                        <div className="glass-card" style={{ padding: '1.5rem' }}>
                          <h3 className="gradient-text">Navigation Tracking 📊</h3>
                          <p>Alle navigatie acties worden bijgehouden in cookies voor analytics.</p>
                          <button 
                            className="btn-modern btn-modern-ghost"
                            onClick={() => console.log('Analytics:', getAnalytics())}
                          >
                            Toon Analytics
                          </button>
                        </div>
                      </div>
                      
                      <div className="glass-card-intense animate-pulse" style={{ padding: '1.5rem', marginTop: '2rem', textAlign: 'center' }}>
                        <h4 className="gradient-text">🎨 Visual Enhancements Active</h4>
                        <p>Glassmorphism, gradients, animations, en responsive utilities zijn geladen!</p>
                      </div>
                    </div>
                  </div>
                </TrackedPageWrapper>
              } 
            />
          </Routes>
        </div>
      </Router>
    </MantineProvider>
  );
};

export default NavigationTest;