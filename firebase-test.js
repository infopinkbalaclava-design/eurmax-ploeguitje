/**
 * Firebase Connection Test Script
 * Run with: node firebase-test.js
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get } from 'firebase/database';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import process from 'process';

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

async function testFirebaseConnection() {
  console.log('🔥 Testing Firebase Realtime Database Connection...\n');
  
  // Check environment variables
  console.log('📋 Environment Variables Check:');
  const requiredKeys = Object.keys(firebaseConfig);
  const missingKeys = requiredKeys.filter(key => !firebaseConfig[key]);
  
  if (missingKeys.length > 0) {
    console.log('❌ Missing environment variables:', missingKeys);
    return false;
  } else {
    console.log('✅ All environment variables present');
  }
  
  try {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);
    console.log('✅ Firebase initialized successfully');
    
    // Test write operation
    const testRef = ref(database, 'connection-test-node');
    const testData = {
      message: 'Node.js connection test',
      timestamp: Date.now(),
      source: 'node-script'
    };
    
    await set(testRef, testData);
    console.log('✅ Write operation successful');
    
    // Test read operation
    const snapshot = await get(testRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      console.log('✅ Read operation successful:', data);
    } else {
      console.log('❌ Read operation failed: No data found');
      return false;
    }
    
    // Test read existing data paths
    console.log('\n📊 Checking existing data paths:');
    
    const paths = ['users', 'teams', 'submissions', 'activities'];
    for (const path of paths) {
      try {
        const pathRef = ref(database, path);
        const pathSnapshot = await get(pathRef);
        if (pathSnapshot.exists()) {
          const pathData = pathSnapshot.val();
          const count = typeof pathData === 'object' ? Object.keys(pathData).length : 1;
          console.log(`  ${path}: ✅ (${count} records)`);
        } else {
          console.log(`  ${path}: 📭 (no data)`);
        }
      } catch (error) {
        console.log(`  ${path}: ❌ (error: ${error.message})`);
      }
    }
    
    // Clean up test data
    await set(testRef, null);
    console.log('\n🧹 Cleaned up test data');
    
    console.log('\n🎉 Firebase connection test completed successfully!');
    return true;
    
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    return false;
  }
}

// Run the test
testFirebaseConnection()
  .then(success => {
    console.log(`\n🏁 Test ${success ? 'PASSED' : 'FAILED'}`);
    if (typeof process !== 'undefined') {
      process.exit(success ? 0 : 1);
    }
  })
  .catch(error => {
    console.error('Fatal error:', error);
    if (typeof process !== 'undefined') {
      process.exit(1);
    }
  });