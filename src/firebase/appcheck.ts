/**
 * Firebase AppCheck Configuration
 * This file sets up Firebase App Check for production security
 */

import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from 'firebase/app-check';
import type { FirebaseApp } from 'firebase/app';

declare global {
  interface Window {
    FIREBASE_APPCHECK_DEBUG_TOKEN?: string;
  }
}

/**
 * Initialize Firebase App Check
 * @param app - Firebase app instance
 */
export function initializeFirebaseAppCheck(app: FirebaseApp): AppCheck | null {
  // Only initialize App Check in production or when explicitly enabled
  const isProduction = import.meta.env.PROD;
  const enableAppCheck = import.meta.env.VITE_ENABLE_APP_CHECK === 'true';
  const appCheckKey = import.meta.env.VITE_FIREBASE_APP_CHECK_KEY;

  if ((isProduction || enableAppCheck) && appCheckKey) {
    try {
      const appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(appCheckKey),
        isTokenAutoRefreshEnabled: true
      });
      console.log('✅ Firebase App Check initialized');
      return appCheck;
    } catch (error) {
      console.warn('⚠️ Failed to initialize Firebase App Check:', error);
    }
  } else {
    // In development, we can suppress the warning by setting debug mode
    if (!isProduction) {
      // Set debug token for development (optional)
      if (typeof window !== 'undefined') {
        window.FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_FIREBASE_APP_CHECK_DEBUG_TOKEN;
      }
      console.log('🔧 Running without App Check (development mode)');
    }
  }

  return null;
}

/**
 * Suppress AppCheck warnings in development
 */
export function suppressAppCheckWarnings(): void {
  if (!import.meta.env.PROD) {
    // Suppress console warnings for missing AppCheck token in development
    const originalWarn = console.warn;
    const originalLog = console.log;
    
    console.warn = function(...args: unknown[]) {
      const message = args.join(' ');
      if (message.includes('Missing appcheck token') || 
          message.includes('FIREBASE WARNING') ||
          message.includes('firebase/database')) {
        // Suppress AppCheck warnings in development
        return;
      }
      originalWarn.apply(console, args);
    };
    
    // Also suppress any Firebase database warnings that might come through console.log
    console.log = function(...args: unknown[]) {
      const message = args.join(' ');
      if (message.includes('FIREBASE WARNING') || 
          message.includes('Missing appcheck token')) {
        return;
      }
      originalLog.apply(console, args);
    };
    
    console.info('🔧 Firebase AppCheck warnings suppressed for development');
  }
}