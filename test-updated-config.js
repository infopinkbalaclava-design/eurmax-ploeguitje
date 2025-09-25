/**
 * Firebase Configuration Test
 * Tests the updated Firebase configuration
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';
import { readFileSync } from 'fs';

// Load updated environment variables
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

async function testUpdatedConfig() {
  console.log('🔄 Testing Updated Firebase Configuration...\n');
  
  // Display current configuration
  console.log('📋 Current Configuration:');
  console.log(`  App ID: ${firebaseConfig.appId}`);
  console.log(`  Project ID: ${firebaseConfig.projectId}`);
  console.log(`  Database URL: ${firebaseConfig.databaseURL}\n`);
  
  try {
    // Initialize Firebase with updated config
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);
    console.log('✅ Firebase initialized with new configuration');
    
    // Test database connection
    const usersRef = ref(database, 'users');
    const usersSnapshot = await get(usersRef);
    
    if (usersSnapshot.exists()) {
      const usersData = usersSnapshot.val();
      const usercount = Object.keys(usersData).length;
      console.log(`✅ Database connection successful: ${usercount} users found`);
      
      // Display first few users
      const userNames = Object.keys(usersData).slice(0, 3);
      console.log(`📊 Sample users: ${userNames.join(', ')}${userNames.length < Object.keys(usersData).length ? '...' : ''}`);
    } else {
      console.log('📭 No users data found (database might be empty)');
    }
    
    console.log('\n🎉 Updated Firebase configuration is working correctly!');
    return true;
    
  } catch (error) {
    console.error('❌ Firebase configuration test failed:', error.message);
    console.log('\n🔍 Troubleshooting tips:');
    console.log('  - Verify the App ID matches your Firebase Console');
    console.log('  - Check if this is the correct Firebase project');
    console.log('  - Ensure database rules allow read access');
    return false;
  }
}

testUpdatedConfig();