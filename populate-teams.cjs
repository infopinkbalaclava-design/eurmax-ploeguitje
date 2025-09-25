var admin = require("firebase-admin");

// Load service account from environment variable or default path
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || 
  "C:/Users/olado/Desktop/euramax-ploeguitje-app-firebase-adminsdk-fbsvc-ec46505e1e.json";

var serviceAccount = require(serviceAccountPath);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: process.env.FIREBASE_DATABASE_URL || 
    "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
});

const db = admin.database();

async function populateTeams() {
  console.log('🔄 Populating teams data...');
  
  try {
    const teamsData = {
      "ploeg1": {
        name: "Ploeg 1",
        id: "ploeg1",
        members: [],
        createdAt: Date.now()
      },
      "ploeg2": {
        name: "Ploeg 2", 
        id: "ploeg2",
        members: [],
        createdAt: Date.now()
      },
      "ploeg3": {
        name: "Ploeg 3",
        id: "ploeg3", 
        members: [],
        createdAt: Date.now()
      }
    };

    // Write teams data to Firebase
    await db.ref('/teams').set(teamsData);
    
    console.log('✅ Teams data populated successfully!');
    console.log('📋 Created teams:');
    console.log('  - Ploeg 1');
    console.log('  - Ploeg 2');
    console.log('  - Ploeg 3');
    
    // Verify the data was written
    const snapshot = await db.ref('/teams').once('value');
    const teams = snapshot.val();
    
    if (teams) {
      console.log('🎉 Verification successful! Teams data in database:');
      Object.keys(teams).forEach(teamKey => {
        console.log(`  - ${teams[teamKey].name} (ID: ${teams[teamKey].id})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error populating teams:', error.message);
  } finally {
    process.exit(0);
  }
}

populateTeams();