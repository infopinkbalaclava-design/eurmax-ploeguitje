/**
 * Firebase Admin initialization specifically for scripts
 */
import admin from 'firebase-admin';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Initialize the admin SDK if not already initialized
if (admin.apps.length === 0) {
  try {
    // Get the directory name of the current module
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = dirname(__filename);
    
    // Read and parse the service account file (going up two directories from the compiled scripts folder)
    const serviceAccountPath = join(__dirname, '..', '..', 'public', 'euramax-ploeguitje-app-firebase-adminsdk-fbsvc-42f162e6c3.json');
    const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf-8'));

    // Initialize Firebase Admin
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
    });
    
    console.log('Firebase Admin SDK initialized successfully');
  } catch (error) {
    console.error('Error initializing Firebase Admin SDK:', error instanceof Error ? error.message : error);
    throw error;
  }
}

export default admin;
