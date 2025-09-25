/**
 * Integration Test Suite for Eurmax Ploeguitje
 * Tests the complete flow from Firebase connection to UI components
 */

import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get } from 'firebase/database';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBOb5fnx_6XKMLUTNy2GdKF8Je5LwJro6k",
  authDomain: "euramax-ploeguitje-app.firebaseapp.com",
  databaseURL: "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "euramax-ploeguitje-app",
  storageBucket: "euramax-ploeguitje-app.firebasestorage.app",
  messagingSenderId: "932006429237",
  appId: "1:932006429237:web:c1bbeb9dfda40cd2c0a77c"
};

// Test suite
class IntegrationTester {
  constructor() {
    this.app = null;
    this.database = null;
    this.results = {
      passed: 0,
      failed: 0,
      tests: []
    };
  }

  async initialize() {
    console.log('🔧 Initializing Firebase...');
    try {
      this.app = initializeApp(firebaseConfig);
      this.database = getDatabase(this.app);
      this.log('✅ Firebase initialized successfully', 'success');
      return true;
    } catch (error) {
      this.log(`❌ Firebase initialization failed: ${error.message}`, 'error');
      return false;
    }
  }

  async testDatabaseConnection() {
    console.log('\n📡 Testing database connection...');
    try {
      const testRef = ref(this.database, '/');
      const snapshot = await get(testRef);
      
      if (snapshot.exists()) {
        this.log('✅ Database connection successful', 'success');
        return true;
      } else {
        this.log('⚠️ Database is empty but connection works', 'warning');
        return true;
      }
    } catch (error) {
      this.log(`❌ Database connection failed: ${error.message}`, 'error');
      return false;
    }
  }

  async testTeamsData() {
    console.log('\n👥 Testing teams data...');
    try {
      const teamsRef = ref(this.database, '/teams');
      const snapshot = await get(teamsRef);
      
      if (snapshot.exists()) {
        const teams = snapshot.val();
        const teamCount = Object.keys(teams).length;
        
        if (teamCount >= 3) {
          this.log(`✅ Found ${teamCount} teams (expected: 3+)`, 'success');
          
          // Verify team structure
          const teamKeys = Object.keys(teams);
          let structureValid = true;
          
          for (const key of teamKeys) {
            const team = teams[key];
            if (!team.name || !team.id || !Array.isArray(team.members)) {
              structureValid = false;
              break;
            }
          }
          
          if (structureValid) {
            this.log('✅ Team data structure is valid', 'success');
            return true;
          } else {
            this.log('❌ Team data structure is invalid', 'error');
            return false;
          }
        } else {
          this.log(`❌ Expected at least 3 teams, found ${teamCount}`, 'error');
          return false;
        }
      } else {
        this.log('❌ No teams data found', 'error');
        return false;
      }
    } catch (error) {
      this.log(`❌ Teams data test failed: ${error.message}`, 'error');
      return false;
    }
  }

  async testUsersData() {
    console.log('\n👤 Testing users data...');
    try {
      const usersRef = ref(this.database, '/users');
      const snapshot = await get(usersRef);
      
      if (snapshot.exists()) {
        const users = snapshot.val();
        const userCount = Object.keys(users).length;
        
        if (userCount > 0) {
          this.log(`✅ Found ${userCount} users`, 'success');
          
          // Test user structure
          const firstUser = Object.values(users)[0];
          if (firstUser.name && firstUser.team !== undefined) {
            this.log('✅ User data structure is valid', 'success');
            return true;
          } else {
            this.log('❌ User data structure is invalid', 'error');
            return false;
          }
        } else {
          this.log('❌ No users found', 'error');
          return false;
        }
      } else {
        this.log('⚠️ No users data found', 'warning');
        return true; // This might be expected in a fresh setup
      }
    } catch (error) {
      this.log(`❌ Users data test failed: ${error.message}`, 'error');
      return false;
    }
  }

  async testActivitiesValidation() {
    console.log('\n🎯 Testing activities validation...');
    try {
      // Test the activities validation logic
      const { validateActivityInput } = await import('../src/activities.js');
      
      // Test valid input
      const validInput = {
        date: new Date(),
        eat: 'Pizza restaurant',
        drink: 'Local cafe',
        fun: 'Bowling alley'
      };
      
      const validResult = validateActivityInput(validInput);
      if (validResult.error === null) {
        this.log('✅ Valid input passes validation', 'success');
      } else {
        this.log(`❌ Valid input failed validation: ${validResult.error}`, 'error');
        return false;
      }
      
      // Test invalid input (forbidden content)
      const invalidInput = {
        date: new Date(),
        eat: 'Strip club', // Should be forbidden
        drink: 'Bar',
        fun: 'Movies'
      };
      
      const invalidResult = validateActivityInput(invalidInput);
      if (invalidResult.error !== null) {
        this.log('✅ Forbidden content is properly rejected', 'success');
        return true;
      } else {
        this.log('❌ Forbidden content was not rejected', 'error');
        return false;
      }
    } catch (error) {
      this.log(`❌ Activities validation test failed: ${error.message}`, 'error');
      return false;
    }
  }

  async testResponsiveUtilities() {
    console.log('\n📱 Testing responsive utilities...');
    try {
      const { clamp, responsiveText, colors } = await import('../src/utils/responsive.js');
      
      // Test clamp function
      const clampResult = clamp(1, 2, 3);
      if (clampResult === 'clamp(1rem, 2vw, 3rem)') {
        this.log('✅ Clamp utility works correctly', 'success');
      } else {
        this.log('❌ Clamp utility failed', 'error');
        return false;
      }
      
      // Test responsive text
      const textStyles = responsiveText('lg');
      if (textStyles.fontSize && textStyles.lineHeight) {
        this.log('✅ Responsive text utility works correctly', 'success');
      } else {
        this.log('❌ Responsive text utility failed', 'error');
        return false;
      }
      
      // Test color utilities
      if (colors.brand && colors.text && colors.background) {
        this.log('✅ Color utilities are properly structured', 'success');
        return true;
      } else {
        this.log('❌ Color utilities are missing', 'error');
        return false;
      }
    } catch (error) {
      this.log(`❌ Responsive utilities test failed: ${error.message}`, 'error');
      return false;
    }
  }

  log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = { timestamp, message, type };
    this.results.tests.push(logEntry);
    
    if (type === 'success') {
      this.results.passed++;
    } else if (type === 'error') {
      this.results.failed++;
    }
    
    console.log(`[${timestamp}] ${message}`);
  }

  generateReport() {
    console.log('\n📊 Test Report');
    console.log('='.repeat(50));
    console.log(`✅ Passed: ${this.results.passed}`);
    console.log(`❌ Failed: ${this.results.failed}`);
    console.log(`📈 Success Rate: ${Math.round((this.results.passed / (this.results.passed + this.results.failed)) * 100)}%`);
    
    if (this.results.failed > 0) {
      console.log('\n❌ Failed Tests:');
      this.results.tests
        .filter(test => test.type === 'error')
        .forEach(test => console.log(`  - ${test.message}`));
    }
    
    console.log('\n🎉 Integration test complete!');
    return this.results.failed === 0;
  }

  async runAll() {
    console.log('🚀 Starting Eurmax Ploeguitje Integration Tests');
    console.log('='.repeat(50));
    
    // Initialize Firebase
    const initialized = await this.initialize();
    if (!initialized) {
      this.generateReport();
      return false;
    }
    
    // Run all tests
    await this.testDatabaseConnection();
    await this.testTeamsData();
    await this.testUsersData();
    await this.testActivitiesValidation();
    await this.testResponsiveUtilities();
    
    // Generate final report
    return this.generateReport();
  }
}

// Run tests if called directly
if (typeof window === 'undefined' && typeof process !== 'undefined') {
  const tester = new IntegrationTester();
  tester.runAll().then(success => {
    if (typeof process !== 'undefined' && process.exit) {
      process.exit(success ? 0 : 1);
    }
  });
}

export default IntegrationTester;