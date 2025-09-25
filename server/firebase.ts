/**
 * Firebase Admin SDK initialization module
 * 
 * This module provides a singleton instance of the Firebase Admin SDK
 * for server-side operations like authentication verification,
 * privileged database access, and other admin functions.
 * 
 * Use this module for server-side operations that require admin privileges.
 */
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables with path resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env.local') });

// Initialize the admin SDK only once
let adminApp: admin.app.App | null = null;

/**
 * Get the initialized Firebase Admin SDK instance
 * @returns Firebase Admin app instance
 */
export function getAdminApp(): admin.app.App {
  if (adminApp) {
    return adminApp;
  }

  try {
    // Get the directory name of the current module
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    
    // Read and parse the service account file
    const serviceAccountPath = join(__dirname, '..', '..', 'public/euramax-ploeguitje-app-firebase-adminsdk-fbsvc-42f162e6c3.json');
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf-8'));

    // Initialize Firebase Admin with proper error handling
    adminApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
    });
    
    console.log('Firebase Admin SDK initialized successfully');
    return adminApp;
  } catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error instanceof Error ? error.message : error);
    throw error;
  }
}

// Initialize and export the admin SDK
const adminSDK = getAdminApp();

export const auth = admin.auth();
export const firestore = admin.firestore();
export const database = admin.database();
export const storage = admin.storage();

export default adminSDK;
