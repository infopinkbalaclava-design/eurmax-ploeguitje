/**
 * Smart Navigation Components with Storage-backed History
 * Responsive GoBack and GoHome buttons with user context awareness
 */

import React from 'react';
import { Button, Group, ActionIcon, Tooltip } from '@mantine/core';
import { IconArrowLeft, IconHome, IconChevronLeft } from '@tabler/icons-react';
import { useNavigationTracker } from '../utils/navigationTracker';
import { glassmorphism, responsiveText, shadows } from '../utils/responsive';

const getSafePath = () => {
  if (typeof window === 'undefined') return '/';
  try {
    return window.location.pathname || '/';
  } catch (error) {
    console.warn('Failed to read window pathname:', error);
    return '/';
  }
};

/**
 * Smart Go Back Button Component
 * Goes to previous page in history, with fallback to home
 */
export const SmartGoBackButton = ({ 
  variant = 'light', 
  size = 'md', 
  fullWidth = false,
  compact = false,
  customText = '',
  onNavigate = null,
  currentPath,
  overrideNavigateBack = null
}) => {
  const { trackNavigationAction, getPreviousPage } = useNavigationTracker();
  const resolvedCurrentPath = currentPath || getSafePath();

  const handleGoBack = () => {
    const previousPage = getPreviousPage();
    const currentPage = resolvedCurrentPath;

    // Track the navigation action
    trackNavigationAction(
      'go_back',
      currentPage,
      previousPage.pageUrl || previousPage.path || '/',
      'button'
    );

    // Call custom callback if provided
    if (onNavigate) {
      onNavigate(previousPage);
    }

    // If parent provided an override navigation, defer to it
    if (overrideNavigateBack) {
      overrideNavigateBack(previousPage);
      return;
    }

    // Navigate to previous page
    if (previousPage.pageUrl && !previousPage.isDefault) {
      if (typeof window !== 'undefined') {
        window.location.assign(previousPage.pageUrl);
      }
    } else {
      // Fallback to browser back or home
      if (typeof window !== 'undefined') {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          window.location.assign(previousPage.pageUrl || '/');
        }
      }
    }
  };

  if (compact) {
    return (
      <Tooltip label="Ga terug" position="bottom">
        <ActionIcon
          onClick={handleGoBack}
          variant={variant}
          size={size}
          sx={(theme) => ({
            ...glassmorphism(0.1, 10),
            boxShadow: shadows.sm,
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: shadows.md,
              background: `rgba(${theme.colors.brand?.[6] || theme.colors.teal[6]}, 0.1)`
            },
            '&:active': {
              transform: 'translateY(0px)'
            }
          })}
        >
          <IconArrowLeft size={16} />
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <Button
      onClick={handleGoBack}
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      leftIcon={<IconChevronLeft size={18} />}
      sx={(theme) => ({
        ...glassmorphism(0.05, 8),
        boxShadow: shadows.sm,
        border: `1px solid rgba(${theme.colors.brand?.[4] || theme.colors.teal[4]}, 0.3)`,
        transition: 'all 0.2s ease',
        ...responsiveText('sm'),
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: shadows.md,
          background: `rgba(${theme.colors.brand?.[6] || theme.colors.teal[6]}, 0.1)`
        },
        '&:active': {
          transform: 'translateY(0px)'
        },
        // Responsive sizing
        [theme.fn.smallerThan('sm')]: {
          padding: theme.spacing.xs,
          fontSize: theme.fontSizes.sm
        }
      })}
    >
      {customText || 'Terug'}
    </Button>
  );
};

/**
 * Smart Go Home Button Component
 * Goes to appropriate home based on user authentication state
 */
export const SmartGoHomeButton = ({ 
  variant = 'filled', 
  size = 'md', 
  fullWidth = false,
  compact = false,
  customText = '',
  onNavigate = null,
  currentPath,
  overrideNavigateHome = null,
  homeOverride = null
}) => {
  const { trackNavigationAction, getHomePage } = useNavigationTracker();
  const resolvedCurrentPath = currentPath || getSafePath();

  const handleGoHome = () => {
    const homePage = homeOverride || getHomePage();
    const currentPage = resolvedCurrentPath;

    // Update user state to ensure we have latest auth info
    // This would typically be called from your auth context
    // updateUserState({ isAuthenticated: !!user, userId: user?.uid, teamId: user?.teamId });

    // Track the navigation action
    trackNavigationAction(
      'go_home',
      currentPage,
      homePage.pageUrl,
      'button'
    );

    // Call custom callback if provided
    if (onNavigate) {
      onNavigate(homePage);
    }

    if (overrideNavigateHome) {
      overrideNavigateHome(homePage);
      return;
    }

    // Navigate to appropriate home
    if (typeof window !== 'undefined') {
      window.location.assign(homePage.pageUrl);
    }
  };

  if (compact) {
    return (
      <Tooltip label="Naar home" position="bottom">
        <ActionIcon
          onClick={handleGoHome}
          variant={variant}
          size={size}
          sx={(theme) => ({
            ...glassmorphism(0.1, 10),
            background: `linear-gradient(135deg, ${theme.colors.brand?.[5] || theme.colors.teal[5]}, ${theme.colors.brand?.[7] || theme.colors.teal[7]})`,
            boxShadow: shadows.md,
            transition: 'all 0.2s ease',
            '&:hover': {
              transform: 'translateY(-2px) scale(1.05)',
              boxShadow: shadows.lg
            },
            '&:active': {
              transform: 'translateY(0px) scale(1.02)'
            }
          })}
        >
          <IconHome size={16} />
        </ActionIcon>
      </Tooltip>
    );
  }

  return (
    <Button
      onClick={handleGoHome}
      variant={variant}
      size={size}
      fullWidth={fullWidth}
      leftIcon={<IconHome size={18} />}
      sx={(theme) => ({
        background: `linear-gradient(135deg, ${theme.colors.brand?.[5] || theme.colors.teal[5]}, ${theme.colors.brand?.[7] || theme.colors.teal[7]})`,
        boxShadow: shadows.md,
        border: 'none',
        transition: 'all 0.2s ease',
        ...responsiveText('sm'),
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: shadows.lg,
          background: `linear-gradient(135deg, ${theme.colors.brand?.[6] || theme.colors.teal[6]}, ${theme.colors.brand?.[8] || theme.colors.teal[8]})`
        },
        '&:active': {
          transform: 'translateY(0px)'
        },
        // Responsive sizing
        [theme.fn.smallerThan('sm')]: {
          padding: theme.spacing.xs,
          fontSize: theme.fontSizes.sm
        }
      })}
    >
      {customText || 'Home'}
    </Button>
  );
};

/**
 * Smart Navigation Bar Component
 * Combines both buttons with responsive layout
 */
export const SmartNavigationBar = ({ 
  showBack = true, 
  showHome = true, 
  spacing = 'sm',
  position = 'apart',
  customBackText = '',
  customHomeText = '',
  onNavigate = null,
  sx = {},
  currentPath,
  overrideNavigateBack = null,
  overrideNavigateHome = null,
  homeOverride = null
}) => {
  const [isMobile, setIsMobile] = React.useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  React.useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Dutch label interpretation:
  //  "ga terug" => back button
  //  "ga terug naar homepage" => treat as home navigation primary action
  const backLabel = (customBackText || '').trim().toLowerCase();
  const isDutchGoHome = backLabel === 'ga terug naar homepage';
  const isDutchGoBack = backLabel === 'ga terug' || backLabel === 'terug';

  return (
    <nav aria-label="Hoofdnavigatie" style={{ width: '100%' }}>
      <Group 
        position={position} 
        spacing={spacing}
        sx={(theme) => ({
          width: '100%',
          padding: theme.spacing.sm,
          ...glassmorphism(0.05, 6),
          borderRadius: theme.radius.md,
          marginBottom: theme.spacing.md,
          [theme.fn.smallerThan('sm')]: {
            padding: theme.spacing.xs,
            gap: theme.spacing.xs
          },
          ...sx
        })}
      >
        {showBack && !isDutchGoHome && (
          <SmartGoBackButton
            compact={isMobile}
            customText={customBackText}
            onNavigate={onNavigate}
            currentPath={currentPath}
            overrideNavigateBack={overrideNavigateBack}
          />
        )}
        {showBack && isDutchGoHome && (
          <SmartGoHomeButton
            compact={isMobile}
            customText={customBackText}
            onNavigate={onNavigate}
            currentPath={currentPath}
            overrideNavigateHome={overrideNavigateHome}
            homeOverride={homeOverride}
          />
        )}
        {showHome && !isDutchGoHome && (
          <SmartGoHomeButton
            compact={isMobile}
            customText={customHomeText}
            onNavigate={onNavigate}
            currentPath={currentPath}
            overrideNavigateHome={overrideNavigateHome}
            homeOverride={homeOverride}
          />
        )}
        {/* If label explicitly asked to go home we already rendered the Home variant above */}
        {isDutchGoHome && showHome && customHomeText && (
          <SmartGoHomeButton
            compact={isMobile}
            customText={customHomeText}
            onNavigate={onNavigate}
            currentPath={currentPath}
            overrideNavigateHome={overrideNavigateHome}
            homeOverride={homeOverride}
          />
        )}
      </Group>
    </nav>
  );
};

/**
 * Page Wrapper with Navigation Tracking
 * Automatically tracks page visits and provides navigation
 */
export const TrackedPageWrapper = ({ 
  children, 
  pageName, 
  showNavigation = true,
  navigationProps = {},
  navigationOverrides = {},
  trackingData = {},
  sx = {}
}) => {
  const { trackPageVisit } = useNavigationTracker();
  const currentPath = navigationOverrides.currentPath || navigationProps.currentPath || getSafePath();
  const pageUrl = navigationOverrides.pageUrl || navigationProps.pageUrl || currentPath;

  const mergedNavigationProps = React.useMemo(() => ({
    ...navigationProps,
    ...(navigationOverrides.navigationProps || {})
  }), [navigationProps, navigationOverrides]);

  const mergedOverrides = React.useMemo(() => ({
    ...navigationOverrides,
    pageUrl,
    currentPath
  }), [navigationOverrides, pageUrl, currentPath]);

  React.useEffect(() => {
    // Track page visit when component mounts
    trackPageVisit(pageName, pageUrl, {
      componentName: 'TrackedPageWrapper',
      ...trackingData
    });
  }, [pageName, pageUrl, trackPageVisit, trackingData]);

  return (
    <div style={{ 
      minHeight: '100vh',
      padding: '1rem',
      background: 'linear-gradient(135deg, rgba(0,130,110,0.05) 0%, rgba(0,130,110,0.1) 100%)',
      ...sx 
    }}>
      {showNavigation && (
        <SmartNavigationBar
          {...mergedNavigationProps}
          currentPath={mergedOverrides.currentPath}
          overrideNavigateBack={mergedOverrides.onGoBack || mergedNavigationProps.overrideNavigateBack}
          overrideNavigateHome={mergedOverrides.onGoHome || mergedNavigationProps.overrideNavigateHome}
          homeOverride={mergedOverrides.homeOverride || mergedNavigationProps.homeOverride}
        />
      )}
      {children}
    </div>
  );
};

export default {
  SmartGoBackButton,
  SmartGoHomeButton,
  SmartNavigationBar,
  TrackedPageWrapper
};