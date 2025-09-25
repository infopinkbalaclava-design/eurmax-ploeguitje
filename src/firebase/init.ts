import { initializeApp, getApp, getApps } from 'firebase/app';
import {
	browserLocalPersistence,
	getAuth,
	indexedDBLocalPersistence,
	initializeAuth,
	type Auth,
} from 'firebase/auth';
import { getFirestore, enableIndexedDbPersistence, type Firestore } from 'firebase/firestore';
import { getDatabase, type Database } from 'firebase/database';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { initializeFirebaseAppCheck, suppressAppCheckWarnings } from './appcheck';

const REQUIRED_KEYS = [
	'VITE_FIREBASE_API_KEY',
	'VITE_FIREBASE_AUTH_DOMAIN',
	'VITE_FIREBASE_DATABASE_URL',
	'VITE_FIREBASE_PROJECT_ID',
	'VITE_FIREBASE_STORAGE_BUCKET',
	'VITE_FIREBASE_MESSAGING_SENDER_ID',
	'VITE_FIREBASE_APP_ID',
];

const envRecord = import.meta.env as Record<string, string | undefined>;
const missingKeys = REQUIRED_KEYS.filter((key) => !envRecord[key]);

if (missingKeys.length) {
	console.warn('[firebase] Missing environment variables:', missingKeys.join(', '));
}

const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
	databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
	appId: import.meta.env.VITE_FIREBASE_APP_ID,
} as const;

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let auth: Auth;
if (typeof window !== 'undefined') {
	auth = initializeAuth(app, {
		persistence: [indexedDBLocalPersistence, browserLocalPersistence],
	});
} else {
	auth = getAuth(app);
}

const db: Firestore = getFirestore(app);
const rtdb: Database = getDatabase(app);
const storage: FirebaseStorage = getStorage(app);

// Initialize AppCheck and suppress warnings in development
if (typeof window !== 'undefined') {
	// Suppress AppCheck warnings in development first
	suppressAppCheckWarnings();
	
	// Initialize AppCheck if configured for production
	initializeFirebaseAppCheck(app);
	
	enableIndexedDbPersistence(db).catch((error) => {
		if (error.code !== 'failed-precondition' && error.code !== 'unimplemented') {
			console.warn('Firestore persistence error', error);
		}
	});
}

export { app, auth, db, rtdb, storage };
