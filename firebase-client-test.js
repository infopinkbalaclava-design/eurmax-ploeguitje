/**
 * Firebase Client Connection Test
 * This script tests the Firebase client SDK connection to the Realtime Database.
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyBOb5fnx_6XKMLUTNy2GdKF8Je5LwJro6k",
  authDomain: "euramax-ploeguitje-app.firebaseapp.com",
  databaseURL: "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "euramax-ploeguitje-app",
  storageBucket: "euramax-ploeguitje-app.firebasestorage.app",
  messagingSenderId: "932006429237",
  appId: "1:932006429237:web:c1bbeb9dfda40cd2c0a77c"
};

(async function testFirebaseClientConnection() {
  console.log('🔄 Testing Firebase client connection...');

  try {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);

    // Test reading data from the root
    const rootRef = ref(database, '/');
    const snapshot = await get(rootRef);

    if (snapshot.exists()) {
      console.log('✅ Firebase client connection successful!');
      console.log('📊 Data:', snapshot.val());
    } else {
      console.log('📭 No data found in the database.');
    }
  } catch (error) {
    console.error('❌ Firebase client connection failed:', error.message);
  }
})();