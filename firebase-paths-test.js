/**
 * Firebase Paths Test
 * This script tests the Firebase client SDK connection to the `teams` and `activities` paths.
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

(async function testFirebasePaths() {
  console.log('🔄 Testing Firebase paths for `teams` and `activities`...');

  try {
    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const database = getDatabase(app);

    // Test reading `teams` data
    const teamsRef = ref(database, '/teams');
    const teamsSnapshot = await get(teamsRef);

    if (teamsSnapshot.exists()) {
      console.log('✅ `teams` data found:', teamsSnapshot.val());
    } else {
      console.log('📭 No data found at `/teams`.');
    }

    // Test reading `activities` data
    const activitiesRef = ref(database, '/activities');
    const activitiesSnapshot = await get(activitiesRef);

    if (activitiesSnapshot.exists()) {
      console.log('✅ `activities` data found:', activitiesSnapshot.val());
    } else {
      console.log('📭 No data found at `/activities`.');
    }
  } catch (error) {
    console.error('❌ Firebase paths test failed:', error.message);
  }
})();