import { ref, set, get, push } from 'firebase/database';
import { db } from '../firebase.js';

/**
 * Test Firebase Realtime Database connectivity
 * @returns {Promise<Object>} Test results
 */
export async function testFirebaseConnection() {
  const results = {
    connected: false,
    canWrite: false,
    canRead: false,
    errors: [],
    timestamp: new Date().toISOString()
  };

  try {
    // Test 1: Simple connectivity test
    console.log('🔍 Testing Firebase Realtime Database connection...');
    
    // Test 2: Write operation
    const testRef = ref(db, 'connection-test');
    const testData = {
      message: 'Firebase connection test',
      timestamp: Date.now(),
      source: 'connection-test'
    };
    
    await set(testRef, testData);
    results.canWrite = true;
    console.log('✅ Write test passed');
    
    // Test 3: Read operation
    const snapshot = await get(testRef);
    if (snapshot.exists()) {
      const data = snapshot.val();
      results.canRead = true;
      console.log('✅ Read test passed', data);
    } else {
      results.errors.push('Read test failed: No data found');
    }
    
    // Test 4: Clean up test data
    await set(testRef, null);
    console.log('🧹 Cleaned up test data');
    
    results.connected = results.canWrite && results.canRead;
    
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    results.errors.push(error.message || error.toString());
  }
  
  return results;
}

/**
 * Test specific data paths that the app uses
 * @returns {Promise<Object>} Test results for app-specific paths
 */
export async function testAppDataPaths() {
  const results = {
    users: { exists: false, count: 0 },
    teams: { exists: false, count: 0 },
    submissions: { exists: false, count: 0 },
    activities: { exists: false, count: 0 },
    errors: []
  };

  try {
    // Test users path
    const usersRef = ref(db, 'users');
    const usersSnapshot = await get(usersRef);
    if (usersSnapshot.exists()) {
      const usersData = usersSnapshot.val();
      results.users.exists = true;
      results.users.count = Object.keys(usersData).length;
      console.log(`📊 Users found: ${results.users.count}`);
    }

    // Test teams path
    const teamsRef = ref(db, 'teams');
    const teamsSnapshot = await get(teamsRef);
    if (teamsSnapshot.exists()) {
      const teamsData = teamsSnapshot.val();
      results.teams.exists = true;
      results.teams.count = Object.keys(teamsData).length;
      console.log(`📊 Teams found: ${results.teams.count}`);
    }

    // Test submissions path
    const submissionsRef = ref(db, 'submissions');
    const submissionsSnapshot = await get(submissionsRef);
    if (submissionsSnapshot.exists()) {
      const submissionsData = submissionsSnapshot.val();
      results.submissions.exists = true;
      results.submissions.count = Object.keys(submissionsData).length;
      console.log(`📊 Submissions found: ${results.submissions.count}`);
    }

    // Test activities path
    const activitiesRef = ref(db, 'activities');
    const activitiesSnapshot = await get(activitiesRef);
    if (activitiesSnapshot.exists()) {
      const activitiesData = activitiesSnapshot.val();
      results.activities.exists = true;
      results.activities.count = Object.keys(activitiesData).length;
      console.log(`📊 Activities found: ${results.activities.count}`);
    }

  } catch (error) {
    console.error('❌ App data paths test failed:', error);
    results.errors.push(error.message || error.toString());
  }

  return results;
}

/**
 * Run all Firebase connection tests
 * @returns {Promise<Object>} Complete test results
 */
export async function runAllTests() {
  console.log('🚀 Starting Firebase Database Connection Tests\n');
  
  const connectionResults = await testFirebaseConnection();
  const dataPathResults = await testAppDataPaths();
  
  const summary = {
    connection: connectionResults,
    dataPaths: dataPathResults,
    overall: {
      success: connectionResults.connected && connectionResults.errors.length === 0,
      timestamp: new Date().toISOString()
    }
  };
  
  console.log('\n📋 Test Summary:');
  console.log(`Connection: ${summary.connection.connected ? '✅' : '❌'}`);
  console.log(`Read/Write: ${summary.connection.canRead && summary.connection.canWrite ? '✅' : '❌'}`);
  console.log(`Data Paths: Users(${dataPathResults.users.count}), Teams(${dataPathResults.teams.count}), Submissions(${dataPathResults.submissions.count}), Activities(${dataPathResults.activities.count})`);
  
  if (summary.connection.errors.length > 0) {
    console.log('\n❌ Errors:');
    summary.connection.errors.forEach(error => console.log(`  - ${error}`));
  }
  
  return summary;
}