# Firebase Admin SDK Setup Guide

## 🔐 Service Account Configuration

To use Firebase Admin SDK, you need to configure service account credentials. This guide shows you how to do it securely.

## 📋 Step 1: Generate Service Account Key

1. **Go to Firebase Console**: https://console.firebase.google.com/
2. **Select your project**: `euramax-ploeguitje-app`
3. **Go to Project Settings** → **Service Accounts** tab
4. **Click "Generate new private key"**
5. **Download the JSON file** (keep it secure!)
3. Click ⚙️ **Project Settings**
4. Go to **Service accounts** tab
5. Click **Generate new private key**
6. Download the JSON file

### Step 2: Secure Storage Options

#### Option A: Local Development (Service Account File)
1. Save the downloaded JSON file as `firebase-service-account.json` in your project root
2. Add to `.gitignore`:
   ```
   firebase-service-account.json
   ```

#### Option B: Environment Variables (Production/CI)
Add these to your environment variables:
```env
FIREBASE_PROJECT_ID="euramax-ploeguitje-app"
FIREBASE_PRIVATE_KEY_ID="your-private-key-id"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nyour-private-key\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@euramax-ploeguitje-app.iam.gserviceaccount.com"
FIREBASE_CLIENT_ID="your-client-id"
FIREBASE_CLIENT_CERT_URL="https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-xxxxx%40euramax-ploeguitje-app.iam.gserviceaccount.com"
FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
```

## 🚀 **Usage Examples**

### Basic Database Operations
```typescript
import { getAdminDatabase, initializeFirebaseAdmin } from './src/firebase/admin';

// Initialize admin (call once)
initializeFirebaseAdmin();

// Get database reference
const db = getAdminDatabase();

// Read data
const snapshot = await db.ref('users').once('value');
const users = snapshot.val();

// Write data
await db.ref('users/newUser').set({
  name: 'John Doe',
  email: 'john@example.com'
});
```

### User Management
```typescript
import { getAdminAuth } from './src/firebase/admin';

const auth = getAdminAuth();

// Create user
const userRecord = await auth.createUser({
  email: 'user@example.com',
  password: 'secretPassword'
});

// Get user
const user = await auth.getUser(userRecord.uid);
```

## 🛠️ **Available Methods**

- `initializeFirebaseAdmin()` - Initialize Firebase Admin
- `getAdminDatabase()` - Get Realtime Database instance
- `getAdminAuth()` - Get Auth instance
- `getAdminFirestore()` - Get Firestore instance
- `admin` - Direct access to Firebase Admin SDK

## 🔒 **Security Best Practices**

1. **Never commit service account keys** to version control
2. **Use environment variables** in production
3. **Restrict service account permissions** in Firebase Console
4. **Regularly rotate keys** for enhanced security
5. **Use different service accounts** for different environments

## 📝 **Environment Variables Template**

Create a `.env.admin` file (don't commit this):
```env
# Firebase Admin SDK Configuration
FIREBASE_PROJECT_ID="euramax-ploeguitje-app"
FIREBASE_PRIVATE_KEY_ID="your-key-id-here"
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR-PRIVATE-KEY-HERE\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL="firebase-adminsdk-xxxxx@euramax-ploeguitje-app.iam.gserviceaccount.com"
FIREBASE_CLIENT_ID="your-client-id-here"
FIREBASE_CLIENT_CERT_URL="your-cert-url-here"
FIREBASE_SERVICE_ACCOUNT_PATH="./firebase-service-account.json"
```