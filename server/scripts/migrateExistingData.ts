import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, writeBatch, collection } from 'firebase/firestore';
import { db } from '../../src/firebase/init.node.js'; // Use Node-specific init
import { UserDoc, Team, Shift } from '../../shared/types/firestore.js';
import * as fs from 'fs';
import * as path from 'path';

interface MigrationData {
  teams: Omit<Team, 'id'>[];
  users: Omit<UserDoc, 'uid'>[];
  shifts: Omit<Shift, 'id'>[];
}

const migrateData = async (filePath: string) => {
  const rawData = fs.readFileSync(path.resolve(filePath), 'utf-8');
  const data: MigrationData = JSON.parse(rawData);

  const auth = getAuth();
  const batch = writeBatch(db);

  // Create users in Firebase Auth and Firestore
  for (const userData of data.users) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, 'password123'); // Use a secure temp password
      const { uid } = userCredential.user;
      const userDocRef = doc(db, 'users', uid);
      batch.set(userDocRef, { ...userData, uid });
      console.log(`User ${userData.email} created with UID ${uid}`);
    } catch (error: unknown) {
      const firebaseError = error as { code?: string; message?: string };
      if (firebaseError.code === 'auth/email-already-in-use') {
        console.log(`User ${userData.email} already exists.`);
      } else {
        console.error(`Error creating user ${userData.email}:`, firebaseError);
      }
    }
  }

  // Create teams
  for (const teamData of data.teams) {
    const teamDocRef = doc(collection(db, 'teams'));
    batch.set(teamDocRef, teamData);
    console.log(`Team ${teamData.name} prepared for batch.`);
  }

  // Create shifts
  for (const shiftData of data.shifts) {
    const shiftDocRef = doc(collection(db, `teams/${shiftData.teamId}/shifts`));
    batch.set(shiftDocRef, shiftData);
    console.log(`Shift at ${new Date(shiftData.startAt).toLocaleString()} prepared for batch.`);
  }

  try {
    await batch.commit();
    console.log('Data migration successful!');
  } catch (error) {
    console.error('Error committing batch:', error);
  }
};

const filePath = process.argv[2];
if (!filePath) {
  console.error('Please provide a path to the JSON migration file.');
  process.exit(1);
}

migrateData(filePath);
