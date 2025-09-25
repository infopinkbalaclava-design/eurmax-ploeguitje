var admin = require("firebase-admin");

var serviceAccount = require("./path/to/serviceAccountKey.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
});

console.log("Firebase Admin SDK initialized successfully.");