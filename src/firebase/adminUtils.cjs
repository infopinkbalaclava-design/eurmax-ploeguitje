/**
 * Firebase Admin Utilities
 * Common administrative operations using Firebase Admin SDK
 */

const { getAdminDatabase, getAdminAuth } = require('./admin.cjs');

/**
 * User Management Utilities
 */
class AdminUserManager {
  constructor() {
    this.database = getAdminDatabase();
    this.auth = getAdminAuth();
  }

  /**
   * Get all users from Realtime Database
   * @returns {Promise<Object>} Users data
   */
  async getAllUsers() {
    try {
      const usersRef = this.database.ref('users');
      const snapshot = await usersRef.once('value');
      return snapshot.val() || {};
    } catch (error) {
      console.error('❌ Failed to get users:', error.message);
      throw error;
    }
  }

  /**
   * Create a new user in Realtime Database
   * @param {string} username - User name
   * @param {Object} userData - User data
   * @returns {Promise<void>}
   */
  async createUser(username, userData) {
    try {
      const userRef = this.database.ref(`users/${username}`);
      await userRef.set({
        name: username,
        createdAt: new Date().toISOString(),
        ...userData
      });
      console.log(`✅ User created: ${username}`);
    } catch (error) {
      console.error(`❌ Failed to create user ${username}:`, error.message);
      throw error;
    }
  }

  /**
   * Update user data
   * @param {string} username - User name
   * @param {Object} updateData - Data to update
   * @returns {Promise<void>}
   */
  async updateUser(username, updateData) {
    try {
      const userRef = this.database.ref(`users/${username}`);
      await userRef.update({
        ...updateData,
        updatedAt: new Date().toISOString()
      });
      console.log(`✅ User updated: ${username}`);
    } catch (error) {
      console.error(`❌ Failed to update user ${username}:`, error.message);
      throw error;
    }
  }

  /**
   * Delete a user
   * @param {string} username - User name
   * @returns {Promise<void>}
   */
  async deleteUser(username) {
    try {
      const userRef = this.database.ref(`users/${username}`);
      await userRef.remove();
      console.log(`✅ User deleted: ${username}`);
    } catch (error) {
      console.error(`❌ Failed to delete user ${username}:`, error.message);
      throw error;
    }
  }

  /**
   * Set user admin status
   * @param {string} username - User name
   * @param {boolean} isAdmin - Admin status
   * @returns {Promise<void>}
   */
  async setAdminStatus(username, isAdmin) {
    try {
      await this.updateUser(username, { isAdmin });
      console.log(`✅ Admin status set for ${username}: ${isAdmin}`);
    } catch (error) {
      console.error(`❌ Failed to set admin status for ${username}:`, error.message);
      throw error;
    }
  }
}

/**
 * Data Management Utilities
 */
class AdminDataManager {
  constructor() {
    this.database = getAdminDatabase();
  }

  /**
   * Backup all data
   * @returns {Promise<Object>} Complete database backup
   */
  async backupData() {
    try {
      const rootRef = this.database.ref('/');
      const snapshot = await rootRef.once('value');
      const backup = {
        timestamp: new Date().toISOString(),
        data: snapshot.val()
      };
      console.log('✅ Data backup completed');
      return backup;
    } catch (error) {
      console.error('❌ Failed to backup data:', error.message);
      throw error;
    }
  }

  /**
   * Get database statistics
   * @returns {Promise<Object>} Database statistics
   */
  async getDatabaseStats() {
    try {
      const stats = {};
      
      // Count users
      const usersRef = this.database.ref('users');
      const usersSnapshot = await usersRef.once('value');
      const users = usersSnapshot.val() || {};
      stats.totalUsers = Object.keys(users).length;
      stats.adminUsers = Object.values(users).filter(user => user.isAdmin).length;

      // Count submissions
      const submissionsRef = this.database.ref('submissions');
      const submissionsSnapshot = await submissionsRef.once('value');
      const submissions = submissionsSnapshot.val() || {};
      stats.totalSubmissions = Object.keys(submissions).length;

      // Count teams
      const teamsRef = this.database.ref('teams');
      const teamsSnapshot = await teamsRef.once('value');
      const teams = teamsSnapshot.val() || {};
      stats.totalTeams = Object.keys(teams).length;

      // Count activities
      const activitiesRef = this.database.ref('activities');
      const activitiesSnapshot = await activitiesRef.once('value');
      const activities = activitiesSnapshot.val() || {};
      stats.totalActivities = Object.keys(activities).length;

      stats.lastUpdated = new Date().toISOString();

      console.log('✅ Database statistics generated');
      return stats;
    } catch (error) {
      console.error('❌ Failed to get database statistics:', error.message);
      throw error;
    }
  }

  /**
   * Clean up expired data
   * @param {number} daysOld - Days old to consider expired
   * @returns {Promise<Object>} Cleanup results
   */
  async cleanupExpiredData(daysOld = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      const cutoffTimestamp = cutoffDate.getTime();

      let cleanedCount = 0;

      // Clean up old submissions
      const submissionsRef = this.database.ref('submissions');
      const submissionsSnapshot = await submissionsRef.once('value');
      const submissions = submissionsSnapshot.val() || {};

      for (const [key, submission] of Object.entries(submissions)) {
        if (submission.timestamp && submission.timestamp < cutoffTimestamp) {
          await submissionsRef.child(key).remove();
          cleanedCount++;
        }
      }

      console.log(`✅ Cleanup completed: ${cleanedCount} expired records removed`);
      return {
        cleanedCount,
        cutoffDate: cutoffDate.toISOString(),
        completedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('❌ Failed to cleanup expired data:', error.message);
      throw error;
    }
  }
}

/**
 * Security Utilities
 */
class AdminSecurityManager {
  constructor() {
    this.database = getAdminDatabase();
    this.auth = getAdminAuth();
  }

  /**
   * Log admin action
   * @param {string} adminUser - Admin username
   * @param {string} action - Action performed
   * @param {Object} details - Action details
   * @returns {Promise<void>}
   */
  async logAdminAction(adminUser, action, details = {}) {
    try {
      const logRef = this.database.ref('adminLogs').push();
      await logRef.set({
        adminUser,
        action,
        details,
        timestamp: new Date().toISOString(),
        ip: details.ip || 'unknown'
      });
      console.log(`📝 Admin action logged: ${adminUser} - ${action}`);
    } catch (error) {
      console.error('❌ Failed to log admin action:', error.message);
    }
  }

  /**
   * Get admin activity logs
   * @param {number} limit - Number of logs to retrieve
   * @returns {Promise<Array>} Admin logs
   */
  async getAdminLogs(limit = 100) {
    try {
      const logsRef = this.database.ref('adminLogs').orderByChild('timestamp').limitToLast(limit);
      const snapshot = await logsRef.once('value');
      const logs = snapshot.val() || {};
      return Object.values(logs).reverse(); // Most recent first
    } catch (error) {
      console.error('❌ Failed to get admin logs:', error.message);
      throw error;
    }
  }

  /**
   * Validate admin permissions
   * @param {string} username - Username to check
   * @returns {Promise<boolean>} Is admin
   */
  async validateAdminPermissions(username) {
    try {
      const userRef = this.database.ref(`users/${username}`);
      const snapshot = await userRef.once('value');
      const user = snapshot.val();
      return user && user.isAdmin === true;
    } catch (error) {
      console.error(`❌ Failed to validate admin permissions for ${username}:`, error.message);
      return false;
    }
  }
}

module.exports = {
  AdminUserManager,
  AdminDataManager,
  AdminSecurityManager
};