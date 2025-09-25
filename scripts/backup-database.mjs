/**
 * Database Backup Script
 * This script creates a backup of the database and saves it to the backups/ directory.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAdminDatabase } from '../src/firebase/admin.cjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

(async function backupDatabase() {
  console.log('🔄 Starting database backup...');

  try {
    // Initialize Firebase Admin Database
    const database = getAdminDatabase();

    // Define paths for backup
    const backupDir = path.resolve(__dirname, '../backups');
  const backupFile = path.join(backupDir, `backup-${new Date().toISOString().replace(/[:]/g, '-')}.json`);

    // Ensure backups directory exists
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir);
    }

    // Fetch all data from the database
    const rootRef = database.ref('/');
    const snapshot = await rootRef.once('value');

    if (snapshot.exists()) {
      const data = snapshot.val();

      // Write data to backup file
      fs.writeFileSync(backupFile, JSON.stringify(data, null, 2));
      console.log(`✅ Database backup successful: ${backupFile}`);
    } else {
      console.log('📭 No data found in the database to back up.');
    }
  } catch (error) {
    console.error('❌ Database backup failed:', error.message);
  }
})();