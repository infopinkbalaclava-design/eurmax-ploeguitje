import admin from "firebase-admin";
import { readFile } from "fs/promises";

const serviceAccount = JSON.parse(
  await readFile(new URL("./config/serviceAccountKey.json", import.meta.url))
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://euramax-ploeguitje-app-default-rtdb.europe-west1.firebasedatabase.app"
});

const db = admin.database();
export { db };
