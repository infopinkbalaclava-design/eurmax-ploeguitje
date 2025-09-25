/**
 * Firebase Admin SDK Configuration
 * This file sets up Firebase Admin for server-side operations
 */

import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { join } from 'path';

// Define the service account interface
interface ServiceAccountKey {
  type: string;
  project_id: string;
  private_key_id: string;
  private_key: string;
  client_email: string;
  client_id: string;
  auth_uri: string;
  token_uri: string;
  auth_provider_x509_cert_url: string;
  client_x509_cert_url: string;
}

/**
 * Initialize Firebase Admin SDK
 * @returns {admin.app.App} Firebase Admin app instance
 */
export function initializeFirebaseAdmin(): admin.app.App {
  // Check if admin is already initialized
  if (admin.apps.length > 0) {
    console.log('🔄 Firebase Admin already initialized');
    return admin.app();
  }

  try {
    // Method 1: Use service account key file (development)
    const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './firebase-service-account.json';
    
    if (process.env.NODE_ENV === 'production') {
      // Method 2: Use environment variables (production - more secure)
      const serviceAccount = {
        type: 'service_account',
        project_id: process.env.FIREBASE_PROJECT_ID,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL,
      };

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
        databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || 'https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app'
      });

      console.log('✅ Firebase Admin initialized with environment variables');
    } else {
      // Development: use service account file
      try {
        const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));
        
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
          databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || 'https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app'
        });

        console.log('✅ Firebase Admin initialized with service account file');
      } catch (fileError) {
        console.warn('⚠️ Service account file not found. Using Application Default Credentials...');
        
        // Method 3: Use Application Default Credentials (if available)
        admin.initializeApp({
          databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || 'https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app'
        });

        console.log('✅ Firebase Admin initialized with default credentials');
      }
    }

    return admin.app();
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Firebase Admin initialization failed: ${errorMessage}`);
  }
}

/**
 * Get Firebase Admin Database reference
 * @returns {admin.database.Database} Firebase Admin database instance
 */
export function getAdminDatabase(): admin.database.Database {
  const app = admin.apps.length > 0 ? admin.app() : initializeFirebaseAdmin();
  return app.database();
}

/**
 * Get Firebase Admin Auth reference
 * @returns {admin.auth.Auth} Firebase Admin auth instance
 */
export function getAdminAuth(): admin.auth.Auth {
  const app = admin.apps.length > 0 ? admin.app() : initializeFirebaseAdmin();
  return app.auth();
}

/**
 * Get Firebase Admin Firestore reference
 * @returns {admin.firestore.Firestore} Firebase Admin firestore instance
 */
export function getAdminFirestore(): admin.firestore.Firestore {
  const app = admin.apps.length > 0 ? admin.app() : initializeFirebaseAdmin();
  return app.firestore();
}

// Export admin for direct access if needed
export { admin };