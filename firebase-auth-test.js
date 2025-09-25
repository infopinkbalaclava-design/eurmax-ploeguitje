/**
 * Authenticated Firebase Read Test
 * This will authenticate first, then read data from Firebase
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { readFileSync } from 'fs';

// Load environment variables from .env.local
const envFile = readFileSync('.env.local', 'utf8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').replace(/"/g, '').trim();
  }
});

const firebaseConfig = {
  apiKey: envVars.VITE_FIREBASE_API_KEY,
  authDomain: envVars.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: envVars.VITE_FIREBASE_DATABASE_URL,
  projectId: envVars.VITE_FIREBASE_PROJECT_ID,
  storageBucket: envVars.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: envVars.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: envVars.VITE_FIREBASE_APP_ID,
};

async function checkFirebaseDataWithAuth() {
  console.log('🔍 Checking Firebase data with authentication...\n');
  
  try {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);
    const auth = getAuth(app);
    
    // Authenticate anonymously
    console.log('🔐 Authenticating...');
    await signInAnonymously(auth);
    console.log('✅ Authentication successful');
    
    // Test reading users data
    const usersRef = ref(database, 'users');
    const usersSnapshot = await get(usersRef);
    
    if (usersSnapshot.exists()) {
      const usersData = usersSnapshot.val();
      const userCount = Object.keys(usersData).length;
      console.log(`✅ Users data found: ${userCount} users`);
      console.log('📋 User list:');
      Object.keys(usersData).forEach(username => {
        const user = usersData[username];
        console.log(`  - ${username}: ${user.isAdmin ? 'Admin' : 'User'} in team "${user.team}"`);
      });
      
      // Test reading other data paths
      const paths = ['teams', 'submissions', 'activities'];
      for (const path of paths) {
        const pathRef = ref(database, path);
        const pathSnapshot = await get(pathRef);
        if (pathSnapshot.exists()) {
          const pathData = pathSnapshot.val();
          const count = typeof pathData === 'object' ? Object.keys(pathData).length : 1;
          console.log(`✅ ${path}: ${count} records`);
        } else {
          console.log(`📭 ${path}: No data`);
        }
      }
      
      console.log('\n🎉 Firebase authenticated data access working correctly!');
      return true;
    } else {
      console.log('📭 No users data found - database might be empty');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Firebase authenticated data check failed:', error.message);
    
    if (error.code === 'auth/operation-not-allowed') {
      console.log('💡 Anonymous authentication is not enabled.');
      console.log('   Enable it in Firebase Console > Authentication > Sign-in method');
    }
    
    return false;
  }
}

checkFirebaseDataWithAuth();