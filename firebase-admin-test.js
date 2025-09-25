/**
 * Firebase Admin Test
 * This will test the Firebase Admin SDK connection
 * Admin SDK bypasses security rules
 */

// For Node.js CommonJS
const { verifyAdminConnection, getAdminDatabase } = require('./src/firebase/admin');

async function testAdminConnection() {
  console.log('🔧 Testing Firebase Admin SDK...\n');
  
  try {
    // Test basic connection
    const isConnected = await verifyAdminConnection();
    
    if (!isConnected) {
      console.log('❌ Admin connection failed');
      console.log('💡 Please set up service account credentials:');
      console.log('   1. Go to Firebase Console > Project Settings > Service Accounts');
      console.log('   2. Generate new private key');
      console.log('   3. Save as config/serviceAccountKey.json');
      return;
    }
    
    // Test reading data with Admin SDK
    console.log('\n📊 Testing data access with Admin SDK...');
    const database = getAdminDatabase();
    
    // Try to read users
    const usersRef = database.ref('users');
    const usersSnapshot = await usersRef.once('value');
    
    if (usersSnapshot.exists()) {
      const usersData = usersSnapshot.val();
      const userCount = Object.keys(usersData).length;
      console.log(`✅ Admin SDK can read users: ${userCount} users found`);
    } else {
      console.log('📭 No users data found (database might be empty)');
    }
    
    // Test reading other paths
    const paths = ['teams', 'activities', 'submissions'];
    for (const path of paths) {
      const pathRef = database.ref(path);
      const pathSnapshot = await pathRef.once('value');
      if (pathSnapshot.exists()) {
        const pathData = pathSnapshot.val();
        const count = typeof pathData === 'object' ? Object.keys(pathData).length : 1;
        console.log(`✅ Admin SDK can read ${path}: ${count} records`);
      } else {
        console.log(`📭 No ${path} data found`);
      }
    }
    
    console.log('\n🎉 Admin SDK is working correctly!');
    console.log('💡 If client-side access fails, update Firebase security rules.');
    
  } catch (error) {
    console.error('❌ Admin test failed:', error.message);
    
    if (error.message.includes('credentials')) {
      console.log('\n💡 Credential Setup Required:');
      console.log('   1. Visit: https://console.firebase.google.com/project/euramax-ploeguitje-app/settings/serviceaccounts/adminsdk');
      console.log('   2. Click "Generate new private key"');
      console.log('   3. Save as config/serviceAccountKey.json');
    }
  }
}

testAdminConnection();