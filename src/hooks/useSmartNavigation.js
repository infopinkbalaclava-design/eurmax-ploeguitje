/**
 * Custom hook for smart navigation with tracking
 */

import { useNavigate, useLocation } from 'react-router-dom';
import { useNavigationTracker } from '../utils/navigationTracker';

/**
 * Hook for manual navigation tracking in components
 */
export const useSmartNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationTracker = useNavigationTracker();

  const smartNavigate = (to, trackingAction = 'navigate', method = 'programmatic') => {
    navigationTracker.trackNavigationAction(
      trackingAction,
      location.pathname,
      to,
      method
    );
    navigate(to);
  };

  const goBack = () => {
    const previousPage = navigationTracker.getPreviousPage();
    navigationTracker.trackNavigationAction(
      'go_back',
      location.pathname,
      previousPage.pageUrl || '/',
      'programmatic'
    );
    
    if (previousPage.pageUrl && !previousPage.isDefault) {
      navigate(previousPage.pageUrl);
    } else {
      window.history.back();
    }
  };

  const goHome = () => {
    const homePage = navigationTracker.getHomePage();
    navigationTracker.trackNavigationAction(
      'go_home',
      location.pathname,
      homePage.pageUrl,
      'programmatic'
    );
    navigate(homePage.pageUrl);
  };

  return {
    navigate: smartNavigate,
    goBack,
    goHome,
    trackPageVisit: navigationTracker.trackPageVisit,
    trackNavigationAction: navigationTracker.trackNavigationAction,
    getPreviousPage: navigationTracker.getPreviousPage,
    getHomePage: navigationTracker.getHomePage,
    getAnalytics: navigationTracker.getAnalytics
  };
};