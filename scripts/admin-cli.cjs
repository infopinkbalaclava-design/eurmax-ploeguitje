#!/usr/bin/env node

/**
 * Firebase Admin CLI Tool
 * Command-line interface for Firebase administrative tasks
 * 
 * Usage:
 *   node scripts/admin-cli.js [command] [options]
 * 
 * Commands:
 *   users          - List all users
 *   user <name>    - Get specific user
 *   create-user <name> [email] [team] - Create new user
 *   set-admin <name> <true|false> - Set admin status
 *   stats          - Show database statistics
 *   backup         - Create data backup
 *   cleanup [days] - Clean up expired data
 *   logs [limit]   - Show admin logs
 *   verify         - Verify Firebase Admin connection
 */

const { initializeFirebaseAdmin, verifyAdminConnection } = require('../src/firebase/admin.cjs');
const { AdminUserManager, AdminDataManager, AdminSecurityManager } = require('../src/firebase/adminUtils.cjs');
const fs = require('fs');
const path = require('path');

// Initialize Firebase Admin
let initialized = false;

async function ensureInitialized() {
  if (!initialized) {
    try {
      initializeFirebaseAdmin();
      const connected = await verifyAdminConnection();
      if (!connected) {
        throw new Error('Firebase Admin connection failed');
      }
      initialized = true;
    } catch (error) {
      console.error('❌ Failed to initialize Firebase Admin:', error.message);
      console.log('\n💡 Make sure you have configured service account credentials.');
      console.log('   See docs/firebase-admin-setup.md for setup instructions.');
      process.exit(1);
    }
  }
}

// CLI Commands
const commands = {
  async users() {
    await ensureInitialized();
    const userManager = new AdminUserManager();
    const users = await userManager.getAllUsers();
    
    console.log('\n👥 All Users:');
    console.log('─'.repeat(60));
    
    if (Object.keys(users).length === 0) {
      console.log('No users found.');
      return;
    }
    
    Object.entries(users).forEach(([name, user]) => {
      const adminBadge = user.isAdmin ? '👑' : '👤';
      const team = user.team ? `(${user.team})` : '';
      console.log(`${adminBadge} ${name} ${team}`);
    });
  },

  async user(name) {
    if (!name) {
      console.error('❌ Please provide a username');
      return;
    }
    
    await ensureInitialized();
    const userManager = new AdminUserManager();
    const users = await userManager.getAllUsers();
    const user = users[name];
    
    if (!user) {
      console.error(`❌ User '${name}' not found`);
      return;
    }
    
    console.log(`\n👤 User: ${name}`);
    console.log('─'.repeat(30));
    console.log(`Admin: ${user.isAdmin ? 'Yes' : 'No'}`);
    console.log(`Team: ${user.team || 'None'}`);
    console.log(`PIN: ${user.pin ? 'Set' : 'Not set'}`);
    console.log(`Password: ${user.password ? 'Set' : 'Not set'}`);
    if (user.createdAt) console.log(`Created: ${user.createdAt}`);
    if (user.updatedAt) console.log(`Updated: ${user.updatedAt}`);
  },

  async 'create-user'(name, email, team) {
    if (!name) {
      console.error('❌ Please provide a username');
      return;
    }
    
    await ensureInitialized();
    const userManager = new AdminUserManager();
    
    const userData = {};
    if (email) userData.email = email;
    if (team) userData.team = team;
    userData.isAdmin = false;
    
    await userManager.createUser(name, userData);
    console.log(`✅ User '${name}' created successfully`);
  },

  async 'set-admin'(name, status) {
    if (!name || !status) {
      console.error('❌ Please provide username and status (true/false)');
      return;
    }
    
    const isAdmin = status.toLowerCase() === 'true';
    
    await ensureInitialized();
    const userManager = new AdminUserManager();
    await userManager.setAdminStatus(name, isAdmin);
    console.log(`✅ Admin status for '${name}' set to: ${isAdmin}`);
  },

  async stats() {
    await ensureInitialized();
    const dataManager = new AdminDataManager();
    const stats = await dataManager.getDatabaseStats();
    
    console.log('\n📊 Database Statistics:');
    console.log('─'.repeat(40));
    console.log(`Total Users: ${stats.totalUsers}`);
    console.log(`Admin Users: ${stats.adminUsers}`);
    console.log(`Total Teams: ${stats.totalTeams}`);
    console.log(`Total Submissions: ${stats.totalSubmissions}`);
    console.log(`Total Activities: ${stats.totalActivities}`);
    console.log(`Last Updated: ${stats.lastUpdated}`);
  },

  async backup() {
    await ensureInitialized();
    const dataManager = new AdminDataManager();
    const backup = await dataManager.backupData();
    
    const backupDir = './backups';
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFile = path.join(backupDir, `firebase-backup-${timestamp}.json`);
    
    fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2));
    console.log(`✅ Backup created: ${backupFile}`);
  },

  async cleanup(days = '30') {
    const daysOld = parseInt(days);
    if (isNaN(daysOld) || daysOld < 1) {
      console.error('❌ Please provide a valid number of days');
      return;
    }
    
    await ensureInitialized();
    const dataManager = new AdminDataManager();
    const result = await dataManager.cleanupExpiredData(daysOld);
    
    console.log(`✅ Cleanup completed:`);
    console.log(`   Records removed: ${result.cleanedCount}`);
    console.log(`   Cutoff date: ${result.cutoffDate}`);
  },

  async logs(limit = '100') {
    const logLimit = parseInt(limit);
    if (isNaN(logLimit) || logLimit < 1) {
      console.error('❌ Please provide a valid limit number');
      return;
    }
    
    await ensureInitialized();
    const securityManager = new AdminSecurityManager();
    const logs = await securityManager.getAdminLogs(logLimit);
    
    console.log(`\n📝 Admin Logs (Last ${Math.min(logs.length, logLimit)}):`);
    console.log('─'.repeat(80));
    
    if (logs.length === 0) {
      console.log('No admin logs found.');
      return;
    }
    
    logs.forEach(log => {
      const date = new Date(log.timestamp).toLocaleString();
      console.log(`[${date}] ${log.adminUser}: ${log.action}`);
      if (log.details && Object.keys(log.details).length > 0) {
        console.log(`  Details: ${JSON.stringify(log.details)}`);
      }
    });
  },

  async verify() {
    console.log('🔍 Verifying Firebase Admin connection...');
    try {
      initializeFirebaseAdmin();
      const connected = await verifyAdminConnection();
      if (connected) {
        console.log('✅ Firebase Admin SDK is properly configured and connected');
      } else {
        console.log('❌ Firebase Admin SDK connection failed');
      }
    } catch (error) {
      console.error('❌ Verification failed:', error.message);
    }
  },

  help() {
    console.log(`
🔧 Firebase Admin CLI Tool

Usage: node scripts/admin-cli.js [command] [options]

Commands:
  users                          List all users
  user <name>                    Get specific user details
  create-user <name> [email] [team]  Create new user
  set-admin <name> <true|false>  Set admin status for user
  stats                          Show database statistics
  backup                         Create complete data backup
  cleanup [days]                 Clean up expired data (default: 30 days)
  logs [limit]                   Show admin activity logs (default: 100)
  verify                         Verify Firebase Admin connection
  help                           Show this help message

Examples:
  node scripts/admin-cli.js users
  node scripts/admin-cli.js user john
  node scripts/admin-cli.js create-user jane jane@example.com TeamA
  node scripts/admin-cli.js set-admin jane true
  node scripts/admin-cli.js backup
  node scripts/admin-cli.js cleanup 7
    `);
  }
};

// Main CLI handler
async function main() {
  const args = process.argv.slice(2);
  const command = args[0];
  const params = args.slice(1);

  if (!command || command === 'help') {
    commands.help();
    return;
  }

  if (commands[command]) {
    try {
      await commands[command](...params);
    } catch (error) {
      console.error(`❌ Command failed:`, error.message);
      process.exit(1);
    }
  } else {
    console.error(`❌ Unknown command: ${command}`);
    console.log('Run "node scripts/admin-cli.js help" for available commands.');
    process.exit(1);
  }
}

// Run CLI
if (require.main === module) {
  main().catch(error => {
    console.error('❌ CLI error:', error.message);
    process.exit(1);
  });
}

module.exports = { commands };