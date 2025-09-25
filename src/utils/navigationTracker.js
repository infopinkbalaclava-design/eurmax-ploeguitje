/**
 * Navigation Tracking System with Optimized Storage
 * Uses localStorage for history, cookies only for essential user state
 */

import Cookies from 'js-cookie';

const NAVIGATION_STORAGE_KEY = 'eurmax_navigation_history';
const USER_STATE_COOKIE = 'eurmax_user_session';
const MAX_HISTORY_LENGTH = 30; // Reduced to prevent storage bloat

class NavigationTracker {
  constructor() {
    this.history = this.loadHistory();
    this.userState = this.loadUserState();
    this.setupNavigationListeners();
  }

  /**
   * Load navigation history from localStorage (larger storage, not sent with requests)
   */
  loadHistory() {
    try {
      const stored = localStorage.getItem(NAVIGATION_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.warn('Failed to load navigation history:', error);
      return [];
    }
  }

  /**
   * Load essential user state from small cookie
   */
  loadUserState() {
    try {
      const stored = Cookies.get(USER_STATE_COOKIE);
      return stored ? JSON.parse(stored) : {
        isAuthenticated: false,
        userId: null,
        teamId: null,
        sessionId: this.generateSessionId()
      };
    } catch (error) {
      console.warn('Failed to load user state:', error);
      return {
        isAuthenticated: false,
        userId: null,
        teamId: null,
        sessionId: this.generateSessionId()
      };
    }
  }

  /**
   * Generate unique session ID
   */
  generateSessionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Save navigation history to localStorage (not sent with HTTP requests)
   */
  saveHistory() {
    try {
      localStorage.setItem(NAVIGATION_STORAGE_KEY, JSON.stringify(this.history));
    } catch (error) {
      console.warn('Failed to save navigation history:', error);
      // Fallback: clear old history if storage is full
      if (error.name === 'QuotaExceededError') {
        this.history = this.history.slice(-10); // Keep only last 10 entries
        localStorage.setItem(NAVIGATION_STORAGE_KEY, JSON.stringify(this.history));
      }
    }
  }

  /**
   * Save only essential user state to small cookie
   */
  saveUserState() {
    try {
      // Only store essential data in cookie (< 1KB)
      const essentialState = {
        isAuthenticated: this.userState.isAuthenticated,
        userId: this.userState.userId ? this.userState.userId.substring(0, 50) : null, // Truncate if needed
        teamId: this.userState.teamId ? this.userState.teamId.substring(0, 20) : null,
        sessionId: this.userState.sessionId
      };
      
      Cookies.set(USER_STATE_COOKIE, JSON.stringify(essentialState), {
        expires: 1, // 1 day only - shorter expiry for security
        sameSite: 'strict',
        secure: window.location.protocol === 'https:'
      });
    } catch (error) {
      console.warn('Failed to save user state:', error);
    }
  }

  /**
   * Track a page visit
   */
  trackPageVisit(pageName, pageUrl, additionalData = {}) {
    const visitData = {
      pageName,
      pageUrl,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      screenSize: `${window.screen.width}x${window.screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      referrer: document.referrer || 'direct',
      isAuthenticated: this.userState.isAuthenticated,
      userId: this.userState.userId,
      teamId: this.userState.teamId,
      ...additionalData
    };

    // Add to history
    this.history.push(visitData);

    // Keep history within limits
    if (this.history.length > MAX_HISTORY_LENGTH) {
      this.history = this.history.slice(-MAX_HISTORY_LENGTH);
    }

    this.saveHistory();

    // Log for analytics
    console.log('Page visit tracked:', visitData);
  }

  /**
   * Track navigation action (go back, go home, etc.)
   */
  trackNavigationAction(action, fromPage, toPage, method = 'button') {
    const actionData = {
      action, // 'go_back', 'go_home', 'navigate'
      fromPage,
      toPage,
      method, // 'button', 'browser_back', 'programmatic'
      timestamp: new Date().toISOString(),
      isAuthenticated: this.userState.isAuthenticated,
      userId: this.userState.userId,
      teamId: this.userState.teamId
    };

    // Add to history
    this.history.push({
      ...actionData,
      type: 'navigation_action'
    });

    this.saveHistory();

    console.log('Navigation action tracked:', actionData);
  }

  /**
   * Update user authentication state
   */
  updateUserState(userInfo) {
    this.userState = {
      ...this.userState,
      ...userInfo,
      lastUpdated: new Date().toISOString()
    };
    
    this.saveUserState();
    console.log('User state updated:', this.userState);
  }

  /**
   * Get the previous page from history
   */
  getPreviousPage() {
    // Filter out navigation actions to get actual page visits
    const pageVisits = this.history.filter(item => !item.type || item.type !== 'navigation_action');
    
    if (pageVisits.length < 2) {
      return this.getHomePage();
    }

    return pageVisits[pageVisits.length - 2];
  }

  /**
   * Get appropriate home page based on user state
   */
  getHomePage() {
    // Updated: authenticated users should land on their dashboard, not team overview.
    if (this.userState.isAuthenticated) {
      return {
        pageName: 'Dashboard',
        pageUrl: '/dashboard',
        isDefault: true
      };
    }
    return {
      pageName: 'Homepage',
      pageUrl: '/',
      isDefault: true
    };
  }

  /**
   * Get navigation analytics
   */
  getAnalytics() {
    const pageVisits = this.history.filter(item => !item.type || item.type !== 'navigation_action');
    const navigationActions = this.history.filter(item => item.type === 'navigation_action');

    const pageStats = {};
    pageVisits.forEach(visit => {
      if (!pageStats[visit.pageName]) {
        pageStats[visit.pageName] = 0;
      }
      pageStats[visit.pageName]++;
    });

    const actionStats = {};
    navigationActions.forEach(action => {
      if (!actionStats[action.action]) {
        actionStats[action.action] = 0;
      }
      actionStats[action.action]++;
    });

    return {
      totalPageVisits: pageVisits.length,
      totalNavigationActions: navigationActions.length,
      mostVisitedPages: Object.entries(pageStats)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 10),
      navigationActionStats: actionStats,
      userState: this.userState,
      sessionDuration: this.getSessionDuration()
    };
  }

  /**
   * Calculate session duration
   */
  getSessionDuration() {
    if (this.history.length === 0) return 0;
    
    const firstVisit = new Date(this.history[0].timestamp);
    const lastVisit = new Date(this.history[this.history.length - 1].timestamp);
    
    return lastVisit - firstVisit;
  }

  /**
   * Setup browser navigation listeners
   */
  setupNavigationListeners() {
    // Track browser back/forward buttons
    window.addEventListener('popstate', (event) => {
      this.trackNavigationAction(
        'browser_navigation',
        window.location.pathname,
        event.state?.path || window.location.pathname,
        'browser_back_forward'
      );
    });

    // Track page unload
    window.addEventListener('beforeunload', () => {
      this.saveHistory();
      this.saveUserState();
    });
  }

  /**
   * Clear navigation history (for logout, etc.)
   */
  clearHistory() {
    this.history = [];
    localStorage.removeItem(NAVIGATION_STORAGE_KEY);
    console.log('Navigation history cleared');
  }

  /**
   * Clear user state (for logout)
   */
  clearUserState() {
    this.userState = {
      isAuthenticated: false,
      userId: null,
      teamId: null,
      sessionId: this.generateSessionId()
    };
    Cookies.remove(USER_STATE_COOKIE);
    console.log('User state cleared');
  }

  /**
   * Export navigation data for analytics
   */
  exportData() {
    return {
      history: this.history,
      userState: this.userState,
      analytics: this.getAnalytics(),
      exportTimestamp: new Date().toISOString()
    };
  }
}

// Create singleton instance
const navigationTracker = new NavigationTracker();

// Hook for React components
export const useNavigationTracker = () => {
  return {
    trackPageVisit: (pageName, pageUrl, additionalData) => 
      navigationTracker.trackPageVisit(pageName, pageUrl, additionalData),
    
    trackNavigationAction: (action, fromPage, toPage, method) =>
      navigationTracker.trackNavigationAction(action, fromPage, toPage, method),
    
    updateUserState: (userInfo) => 
      navigationTracker.updateUserState(userInfo),
    
    getPreviousPage: () => 
      navigationTracker.getPreviousPage(),
    
    getHomePage: () => 
      navigationTracker.getHomePage(),
    
    getAnalytics: () => 
      navigationTracker.getAnalytics(),
    
    clearHistory: () => 
      navigationTracker.clearHistory(),
    
    clearUserState: () => 
      navigationTracker.clearUserState(),
    
    exportData: () => 
      navigationTracker.exportData()
  };
};

export default navigationTracker;