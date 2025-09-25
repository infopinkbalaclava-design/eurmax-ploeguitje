declare module '@/firebase' {
  export const app: unknown;
  export const auth: unknown;
  export const firestore: import('firebase/firestore').Firestore;
  export const storage: import('firebase/storage').FirebaseStorage;
  export const db: import('firebase/database').Database;
  export const database: import('firebase/database').Database;
}
