import { app, auth, db as firestore, rtdb as database, storage } from './firebase/init.ts';

export { app, auth, firestore, storage };
export const db = database;
export { database };