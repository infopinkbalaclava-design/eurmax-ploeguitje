/**
 * Create Initial Admin User Script
 * 
 * This script creates an initial admin user in the Firebase Auth system
 * and sets up their document in Firestore with admin privileges.
 */
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { join, dirname } from 'path';
import admin from '../firebase.js';
import { UserDoc } from '../../shared/types/firestore.js';

// Get the directory name of the current module for path resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import { existsSync } from 'fs';

// Build the path to .env.local using correct project root
const envPath = join(process.cwd(), '.env.local');
console.log(`Loading environment from: ${envPath}`);

// Load environment variables from .env.local in the project root
const dotenvResult = dotenv.config({ path: envPath });
if (dotenvResult.error) {
  console.error('Error loading environment variables:', dotenvResult.error);
} else {
  console.log('Environment variables loaded successfully');
}

const seedAdmin = async () => {
  // Admin user details from environment variables
  const email = process.env.VITE_ADMIN_EMAIL;
  const password = process.env.VITE_ADMIN_PASSWORD;
  
  console.log('Environment variables:');
  console.log(`VITE_ADMIN_EMAIL from env: ${email || 'Not found'}`);
  console.log(`VITE_ADMIN_PASSWORD from env: ${password ? 'Found' : 'Not found'}`);
  
  if (!email || !password) {
    console.error('Missing VITE_ADMIN_EMAIL or VITE_ADMIN_PASSWORD in .env.local');
    return;
  }

  try {
    // Check Firestore connectivity first
    try {
      console.log('Checking Firestore connection...');
      const testDoc = await admin.firestore().collection('_test_').doc('test').get();
      console.log('Firestore connection successful');
    } catch (error) {
      console.error('Error connecting to Firestore:', error instanceof Error ? error.message : error);
      console.log('Continuing with user creation anyway...');
    }

    console.log(`Creating admin user: ${email}`);
    
    // Check if the user already exists
    let uid: string;
    
    try {
      const userRecord = await admin.auth().getUserByEmail(email);
      console.log(`User ${email} already exists with ID: ${userRecord.uid}`);
      
      // Update the user's custom claims to ensure they have admin privileges
      await admin.auth().setCustomUserClaims(userRecord.uid, { admin: true });
      console.log(`Updated admin privileges for user ${userRecord.uid}`);
      
      uid = userRecord.uid;
    } catch (error) {
      // If the user doesn't exist, create a new one
      const firebaseError = error as { code?: string; message?: string };
      if (firebaseError.code === 'auth/user-not-found') {
        const userRecord = await admin.auth().createUser({
          email: email,
          password: password,
          displayName: 'Head Admin',
          emailVerified: true,
        });
        
        console.log(`Created new user with ID: ${userRecord.uid}`);
        
        // Set custom claims for admin privileges
        await admin.auth().setCustomUserClaims(userRecord.uid, { admin: true });
        console.log(`Set admin privileges for user ${userRecord.uid}`);
        
        uid = userRecord.uid;
      } else {
        throw error; // Rethrow any other errors
      }
    }

    // Create the admin user document in Firestore
    const userDoc: UserDoc = {
      uid,
      email,
      displayName: 'Head Admin',
      headAdmin: true,
    };

    try {
      // Try to get the document first to check if it exists
      const docRef = admin.firestore().collection('users').doc(uid);
      const docSnapshot = await docRef.get();
      
      if (docSnapshot.exists) {
        console.log(`User document already exists for ${email}, updating...`);
        await docRef.update({
          email: userDoc.email,
          displayName: userDoc.displayName,
          headAdmin: userDoc.headAdmin
        });
      } else {
        console.log(`Creating new user document for ${email}...`);
        await docRef.set(userDoc);
      }
      console.log(`Successfully created/updated head admin: ${email}`);
    } catch (firestoreError) {
      console.error('Firestore error:', firestoreError instanceof Error ? firestoreError.message : firestoreError);
      console.log('Authentication was successful, but could not update the Firestore database.');
      console.log('The user has been created with admin privileges but may need manual setup in Firestore.');
    }
    console.log(`Successfully created head admin: ${email}`);
  } catch (error) {
    console.error('Error seeding admin user:', error instanceof Error ? error.message : error);
  }
};

// Run the seedAdmin function
seedAdmin();
