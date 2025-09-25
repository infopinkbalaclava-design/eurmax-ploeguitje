// Simple script to test environment variable loading
import * as dotenv from 'dotenv';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { existsSync, readFileSync } from 'fs';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Build the path to .env.local
const envPath = join(__dirname, '..', '..', '.env.local');
console.log(`Looking for .env.local at: ${envPath}`);
console.log(`File exists: ${existsSync(envPath)}`);

if (existsSync(envPath)) {
  // Show the raw contents of the file
  console.log('File contents:');
  const contents = readFileSync(envPath, 'utf8');
  console.log(contents);
  
  // Try to load with dotenv
  const result = dotenv.config({ path: envPath });
  console.log('Dotenv result:', result);
  
  // Check if the variables were loaded using the global process object
  if (typeof process !== 'undefined') {
    console.log('VITE_ADMIN_EMAIL:', process.env.VITE_ADMIN_EMAIL);
    console.log('VITE_ADMIN_PASSWORD:', process.env.VITE_ADMIN_PASSWORD);
  } else {
    console.log('Process object not available');
  }
}
