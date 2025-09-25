/**
 * Firebase Admin SDK Configuration
 * Secure server-side Firebase setup with service account authentication
 */

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

/**
 * Firebase Admin configuration
 */
const adminConfig = {
  databaseURL: process.env.VITE_FIREBASE_DATABASE_URL || "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "euramax-ploeguitje-app"
};

/**
 * Initialize Firebase Admin SDK
 * Supports multiple authentication methods for different environments
 */
function initializeFirebaseAdmin() {
  // Check if Admin SDK is already initialized
  if (admin.apps.length > 0) {
    console.log('✅ Firebase Admin SDK already initialized');
    return admin.app();
  }

  let credential;

  // Method 1: Service Account Key File (Development)
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './config/serviceAccountKey.json';
  
  if (fs.existsSync(serviceAccountPath)) {
    console.log('🔑 Using service account key file');
    const serviceAccount = require(path.resolve(serviceAccountPath));
    credential = admin.credential.cert(serviceAccount);
  }
  // Method 2: Environment Variables (Recommended for Production)
  else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    console.log('🔑 Using service account from environment variable');
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      credential = admin.credential.cert(serviceAccount);
    } catch (error) {
      console.error('❌ Failed to parse service account from environment variable:', error.message);
      throw new Error('Invalid service account configuration');
    }
  }
  // Method 3: Application Default Credentials (Google Cloud Platform)
  else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    console.log('🔑 Using Application Default Credentials');
    credential = admin.credential.applicationDefault();
  }
  // Method 4: Individual Environment Variables
  else if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    console.log('🔑 Using individual environment variables');
    credential = admin.credential.cert({
      projectId: adminConfig.projectId,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    });
  }
  else {
    console.error('❌ No Firebase Admin credentials found');
    console.log('💡 Please configure one of the following:');
    console.log('   1. Service account key file at ./config/serviceAccountKey.json');
    console.log('   2. FIREBASE_SERVICE_ACCOUNT_KEY environment variable');
    console.log('   3. GOOGLE_APPLICATION_CREDENTIALS environment variable');
    console.log('   4. FIREBASE_PRIVATE_KEY and FIREBASE_CLIENT_EMAIL environment variables');
    throw new Error('Firebase Admin credentials not configured');
  }

  try {
    const app = admin.initializeApp({
      credential: credential,
      databaseURL: adminConfig.databaseURL,
      projectId: adminConfig.projectId
    });

    console.log('✅ Firebase Admin SDK initialized successfully');
    console.log(`📊 Project ID: ${adminConfig.projectId}`);
    console.log(`🔗 Database URL: ${adminConfig.databaseURL}`);
    
    return app;
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
    throw error;
  }
}

/**
 * Get Firebase Admin Database instance
 * @returns {admin.database.Database} Firebase Realtime Database instance
 */
function getAdminDatabase() {
  const app = initializeFirebaseAdmin();
  return admin.database(app);
}

/**
 * Get Firebase Admin Auth instance
 * @returns {admin.auth.Auth} Firebase Auth instance
 */
function getAdminAuth() {
  const app = initializeFirebaseAdmin();
  return admin.auth(app);
}

/**
 * Get Firebase Admin Firestore instance
 * @returns {admin.firestore.Firestore} Firestore instance
 */
function getAdminFirestore() {
  const app = initializeFirebaseAdmin();
  return admin.firestore(app);
}

/**
 * Verify Firebase Admin connection
 * @returns {Promise<boolean>} Connection status
 */
async function verifyAdminConnection() {
  try {
    const database = getAdminDatabase();
    const ref = database.ref('.info/connected');
    
    return new Promise((resolve) => {
      ref.once('value', (snapshot) => {
        const connected = snapshot.val();
        if (connected) {
          console.log('✅ Firebase Admin connection verified');
          resolve(true);
        } else {
          console.log('❌ Firebase Admin connection failed');
          resolve(false);
        }
      });
    });
  } catch (error) {
    console.error('❌ Firebase Admin connection verification failed:', error.message);
    return false;
  }
}

/**
 * Cleanup Firebase Admin resources
 */
async function cleanupAdmin() {
  try {
    await admin.app().delete();
    console.log('✅ Firebase Admin SDK cleaned up');
  } catch (error) {
    console.error('❌ Failed to cleanup Firebase Admin SDK:', error.message);
  }
}

module.exports = {
  initializeFirebaseAdmin,
  getAdminDatabase,
  getAdminAuth,
  getAdminFirestore,
  verifyAdminConnection,
  cleanupAdmin,
  admin,
  adminConfig
};