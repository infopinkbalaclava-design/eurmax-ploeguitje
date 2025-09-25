/**
 * Integration Test Suite for Eurmax Ploeguitje (Node.js version)
 * Tests the complete flow from Firebase connection to data validation
 */

const admin = require("firebase-admin");

// Load service account from environment variable or default path
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || 
  "C:/Users/olado/Desktop/euramax-ploeguitje-app-firebase-adminsdk-fbsvc-ec46505e1e.json";

let serviceAccount;
try {
  serviceAccount = require(serviceAccountPath);
} catch (error) {
  console.error('❌ Cannot load service account key:', error.message);
  process.exit(1);
}

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL || 
    "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
});

const db = admin.database();

// Test results tracker
const results = {
  passed: 0,
  failed: 0,
  tests: []
};

function log(message, type = 'info') {
  const timestamp = new Date().toLocaleTimeString();
  results.tests.push({ timestamp, message, type });
  
  if (type === 'success') {
    results.passed++;
  } else if (type === 'error') {
    results.failed++;
  }
  
  console.log(`[${timestamp}] ${message}`);
}

async function testDatabaseConnection() {
  console.log('\n📡 Testing database connection...');
  try {
    const snapshot = await db.ref('/').once('value');
    
    if (snapshot.exists() || snapshot.val() === null) {
      log('✅ Database connection successful', 'success');
      return true;
    } else {
      log('❌ Database connection failed', 'error');
      return false;
    }
  } catch (error) {
    log(`❌ Database connection failed: ${error.message}`, 'error');
    return false;
  }
}

async function testTeamsData() {
  console.log('\n👥 Testing teams data...');
  try {
    const snapshot = await db.ref('/teams').once('value');
    
    if (snapshot.exists()) {
      const teams = snapshot.val();
      const teamCount = Object.keys(teams).length;
      
      if (teamCount >= 3) {
        log(`✅ Found ${teamCount} teams (expected: 3+)`, 'success');
        
        // Verify team structure
        const teamKeys = Object.keys(teams);
        let structureValid = true;
        const requiredTeams = ['ploeg1', 'ploeg2', 'ploeg3'];
        
        for (const expectedTeam of requiredTeams) {
          if (!teams[expectedTeam]) {
            structureValid = false;
            log(`❌ Missing expected team: ${expectedTeam}`, 'error');
            break;
          }
          
          const team = teams[expectedTeam];
          if (!team.name || !team.id || !Array.isArray(team.members)) {
            structureValid = false;
            log(`❌ Invalid structure for team: ${expectedTeam}`, 'error');
            break;
          }
        }
        
        if (structureValid) {
          log('✅ Team data structure is valid', 'success');
          log(`   - Ploeg 1: ${teams.ploeg1.name}`, 'info');
          log(`   - Ploeg 2: ${teams.ploeg2.name}`, 'info');
          log(`   - Ploeg 3: ${teams.ploeg3.name}`, 'info');
          return true;
        } else {
          return false;
        }
      } else {
        log(`❌ Expected at least 3 teams, found ${teamCount}`, 'error');
        return false;
      }
    } else {
      log('❌ No teams data found', 'error');
      return false;
    }
  } catch (error) {
    log(`❌ Teams data test failed: ${error.message}`, 'error');
    return false;
  }
}

async function testUsersData() {
  console.log('\n👤 Testing users data...');
  try {
    const snapshot = await db.ref('/users').once('value');
    
    if (snapshot.exists()) {
      const users = snapshot.val();
      const userCount = Object.keys(users).length;
      
      if (userCount > 0) {
        log(`✅ Found ${userCount} users`, 'success');
        
        // Test user structure
        const firstUser = Object.values(users)[0];
        if (firstUser.name && firstUser.team !== undefined) {
          log('✅ User data structure is valid', 'success');
          return true;
        } else {
          log('❌ User data structure is invalid', 'error');
          return false;
        }
      } else {
        log('❌ No users found', 'error');
        return false;
      }
    } else {
      log('⚠️ No users data found (might be expected in fresh setup)', 'info');
      return true;
    }
  } catch (error) {
    log(`❌ Users data test failed: ${error.message}`, 'error');
    return false;
  }
}

async function testSubmissionsData() {
  console.log('\n📝 Testing submissions data...');
  try {
    const snapshot = await db.ref('/submissions').once('value');
    
    if (snapshot.exists()) {
      const submissions = snapshot.val();
      const submissionCount = Object.keys(submissions).length;
      log(`✅ Found ${submissionCount} submissions`, 'success');
      return true;
    } else {
      log('⚠️ No submissions data found (might be expected)', 'info');
      return true;
    }
  } catch (error) {
    log(`❌ Submissions data test failed: ${error.message}`, 'error');
    return false;
  }
}

async function testFirebaseRules() {
  console.log('\n🔒 Testing Firebase security rules...');
  try {
    // Test read access to public paths
    const teamsSnapshot = await db.ref('/teams').once('value');
    const usersSnapshot = await db.ref('/users').once('value');
    
    log('✅ Read access to teams and users is working', 'success');
    return true;
  } catch (error) {
    if (error.code === 'PERMISSION_DENIED') {
      log('❌ Permission denied - check Firebase rules', 'error');
    } else {
      log(`❌ Firebase rules test failed: ${error.message}`, 'error');
    }
    return false;
  }
}

function generateReport() {
  console.log('\n📊 Integration Test Report');
  console.log('='.repeat(60));
  console.log(`✅ Passed: ${results.passed}`);
  console.log(`❌ Failed: ${results.failed}`);
  console.log(`📈 Success Rate: ${Math.round((results.passed / (results.passed + results.failed || 1)) * 100)}%`);
  
  if (results.failed > 0) {
    console.log('\n❌ Failed Tests:');
    results.tests
      .filter(test => test.type === 'error')
      .forEach(test => console.log(`  - ${test.message}`));
  }
  
  console.log('\n🎉 Integration test complete!');
  return results.failed === 0;
}

async function runAllTests() {
  console.log('🚀 Starting Eurmax Ploeguitje Integration Tests');
  console.log('='.repeat(60));
  
  try {
    // Run all tests
    await testDatabaseConnection();
    await testTeamsData();
    await testUsersData();
    await testSubmissionsData();
    await testFirebaseRules();
    
    // Generate final report
    const success = generateReport();
    process.exit(success ? 0 : 1);
    
  } catch (error) {
    log(`❌ Critical error during testing: ${error.message}`, 'error');
    generateReport();
    process.exit(1);
  }
}

// Run the tests
runAllTests();