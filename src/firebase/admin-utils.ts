/**
 * Firebase Admin Utility Functions
 * Common administrative operations for the Euramax Ploeguitje app
 */

import { getAdminDatabase, getAdminAuth, initializeFirebaseAdmin } from './admin';
import type { UserRecord } from 'firebase-admin/auth';

// Initialize admin on module load
initializeFirebaseAdmin();

/**
 * User Management Utilities
 */
export class AdminUserManager {
  private static db = getAdminDatabase();
  private static auth = getAdminAuth();

  /**
   * Create a new user with email and password
   */
  static async createUser(userData: {
    email: string;
    password: string;
    name: string;
    team?: string;
    isAdmin?: boolean;
  }): Promise<{ uid: string; user: UserRecord }> {
    try {
      // Create Firebase Auth user
      const userRecord = await this.auth.createUser({
        email: userData.email,
        password: userData.password,
        displayName: userData.name,
      });

      // Store additional user data in Realtime Database
      await this.db.ref(`users/${userData.name}`).set({
        name: userData.name,
        email: userData.email,
        team: userData.team || 'Unassigned',
        isAdmin: userData.isAdmin || false,
        uid: userRecord.uid,
        createdAt: new Date().toISOString(),
      });

      console.log(`✅ User created: ${userData.name} (${userData.email})`);
      return { uid: userRecord.uid, user: userRecord };
    } catch (error) {
      console.error('❌ Failed to create user:', error);
      throw error;
    }
  }

  /**
   * Delete a user by name
   */
  static async deleteUser(username: string): Promise<void> {
    try {
      // Get user data first
      const userSnapshot = await this.db.ref(`users/${username}`).once('value');
      const userData = userSnapshot.val();

      if (userData && userData.uid) {
        // Delete from Firebase Auth
        await this.auth.deleteUser(userData.uid);
      }

      // Delete from Realtime Database
      await this.db.ref(`users/${username}`).remove();

      console.log(`✅ User deleted: ${username}`);
    } catch (error) {
      console.error('❌ Failed to delete user:', error);
      throw error;
    }
  }

  /**
   * Update user admin status
   */
  static async setAdminStatus(username: string, isAdmin: boolean): Promise<void> {
    try {
      await this.db.ref(`users/${username}/isAdmin`).set(isAdmin);
      console.log(`✅ Admin status updated: ${username} -> ${isAdmin}`);
    } catch (error) {
      console.error('❌ Failed to update admin status:', error);
      throw error;
    }
  }

  /**
   * Get all users from the database
   */
  static async getAllUsers(): Promise<Record<string, any>> {
    try {
      const snapshot = await this.db.ref('users').once('value');
      return snapshot.val() || {};
    } catch (error) {
      console.error('❌ Failed to get users:', error);
      throw error;
    }
  }
}

/**
 * Data Management Utilities
 */
export class AdminDataManager {
  private static db = getAdminDatabase();

  /**
   * Backup all data to a JSON file
   */
  static async backupDatabase(): Promise<any> {
    try {
      const snapshot = await this.db.ref('/').once('value');
      const data = snapshot.val();
      
      console.log('✅ Database backup completed');
      return data;
    } catch (error) {
      console.error('❌ Failed to backup database:', error);
      throw error;
    }
  }

  /**
   * Clear all submissions (useful for testing)
   */
  static async clearSubmissions(): Promise<void> {
    try {
      await this.db.ref('submissions').remove();
      console.log('✅ All submissions cleared');
    } catch (error) {
      console.error('❌ Failed to clear submissions:', error);
      throw error;
    }
  }

  /**
   * Set custom data at any path
   */
  static async setData(path: string, data: any): Promise<void> {
    try {
      await this.db.ref(path).set(data);
      console.log(`✅ Data set at path: ${path}`);
    } catch (error) {
      console.error(`❌ Failed to set data at ${path}:`, error);
      throw error;
    }
  }

  /**
   * Get data from any path
   */
  static async getData(path: string): Promise<any> {
    try {
      const snapshot = await this.db.ref(path).once('value');
      return snapshot.val();
    } catch (error) {
      console.error(`❌ Failed to get data from ${path}:`, error);
      throw error;
    }
  }

  /**
   * Initialize default team structure
   */
  static async initializeTeams(): Promise<void> {
    const defaultTeams = {
      Pascal: {
        name: 'Pascal',
        lead: 'Pascal',
        members: ['Pascal', 'Olaf', 'Michal', 'Jac', 'Mariusz', 'Taner', 'Boogi'],
        createdAt: new Date().toISOString(),
      },
      Har: {
        name: 'Har',
        lead: 'Har',
        members: ['Har'],
        createdAt: new Date().toISOString(),
      },
      Martin: {
        name: 'Martin',
        lead: 'Martin',
        members: ['Martin'],
        createdAt: new Date().toISOString(),
      },
    };

    try {
      await this.db.ref('teams').set(defaultTeams);
      console.log('✅ Default teams initialized');
    } catch (error) {
      console.error('❌ Failed to initialize teams:', error);
      throw error;
    }
  }
}

/**
 * Analytics and Reporting Utilities
 */
export class AdminAnalytics {
  private static db = getAdminDatabase();

  /**
   * Get user statistics
   */
  static async getUserStats(): Promise<{
    totalUsers: number;
    adminUsers: number;
    teamCounts: Record<string, number>;
  }> {
    try {
      const users = await AdminUserManager.getAllUsers();
      const userArray = Object.values(users);

      const stats = {
        totalUsers: userArray.length,
        adminUsers: userArray.filter((user: any) => user.isAdmin).length,
        teamCounts: {} as Record<string, number>,
      };

      // Count users per team
      userArray.forEach((user: any) => {
        const team = user.team || 'Unassigned';
        stats.teamCounts[team] = (stats.teamCounts[team] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('❌ Failed to get user stats:', error);
      throw error;
    }
  }

  /**
   * Get submission statistics
   */
  static async getSubmissionStats(): Promise<{
    totalSubmissions: number;
    submissionsByTeam: Record<string, number>;
    submissionsByDate: Record<string, number>;
  }> {
    try {
      const submissionsSnapshot = await this.db.ref('submissions').once('value');
      const submissions = submissionsSnapshot.val() || {};
      const submissionArray = Object.values(submissions);

      const stats = {
        totalSubmissions: submissionArray.length,
        submissionsByTeam: {} as Record<string, number>,
        submissionsByDate: {} as Record<string, number>,
      };

      submissionArray.forEach((submission: any) => {
        // Count by team
        const team = submission.team || 'Unknown';
        stats.submissionsByTeam[team] = (stats.submissionsByTeam[team] || 0) + 1;

        // Count by date
        const date = submission.submittedAt ? new Date(submission.submittedAt).toDateString() : 'Unknown';
        stats.submissionsByDate[date] = (stats.submissionsByDate[date] || 0) + 1;
      });

      return stats;
    } catch (error) {
      console.error('❌ Failed to get submission stats:', error);
      throw error;
    }
  }
}