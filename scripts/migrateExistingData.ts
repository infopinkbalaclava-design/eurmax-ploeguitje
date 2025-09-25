import { createUserWithEmailAndPassword } from 'firebase/auth';
import { collection, doc, setDoc, writeBatch } from 'firebase/firestore';
import { auth, db } from '../src/firebase/init.node';
import { UserDoc, Team, Shift, UserRoles } from '../src/types/firestore';
import * as fs from 'fs';
import * as path from 'path';

interface MigrationData {
  teams: Array<Omit<Team, 'id' | 'createdAt' | 'createdBy'>>;
  users: Array<Omit<UserDoc, 'uid'>>;
  shifts: Array<Omit<Shift, 'id'>>;
}

const migrateData = async (filePath: string) => {
  const rawData = fs.readFileSync(path.resolve(filePath), 'utf-8');
  const data: MigrationData = JSON.parse(rawData);
  const batch = writeBatch(db);

  // Create users in Firebase Auth and Firestore
  for (const userData of data.users) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, userData.email, 'TempPass#123');
      const { uid } = userCredential.user;
      const userDocRef = doc(db, 'users', uid);
      const roles: UserRoles = {
        headAdmin: userData.roles?.headAdmin ?? false,
        teamAdmins: userData.roles?.teamAdmins ?? [],
      };

      const userDoc: UserDoc = {
        uid,
        displayName: userData.displayName,
        email: userData.email,
        phone: userData.phone,
        avatarUrl: userData.avatarUrl,
        roles,
        profile: userData.profile,
      };

      batch.set(userDocRef, userDoc);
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
    const teamPayload: Team = {
      id: teamDocRef.id,
      name: teamData.name,
      description: teamData.description,
      avatarUrl: teamData.avatarUrl,
      createdAt: Date.now(),
  createdBy: 'migration-script',
      settings: teamData.settings,
    };

    batch.set(teamDocRef, teamPayload);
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
