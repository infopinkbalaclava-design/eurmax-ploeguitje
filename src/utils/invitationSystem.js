/**
 * Invitation System for Ploeguitje App
 * Handles invitation codes, user assignment, and preference management
 */

import { database } from '../firebase';
import { ref, set, get, push, update, query, orderByChild, equalTo } from 'firebase/database';

// Generate unique invitation code
export const generateInvitationCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Create invitation record in database
export const createInvitation = async (adminUserId, inviteeData) => {
  try {
    const invitationCode = generateInvitationCode();
    const invitationRef = ref(database, `invitations/${invitationCode}`);
    
    const invitationData = {
      code: invitationCode,
      adminUserId,
      inviteeName: inviteeData.name,
      inviteeEmail: inviteeData.email || null,
      inviteeRole: inviteeData.role || 'worker',
      status: 'pending', // pending, accepted, expired
      createdAt: Date.now(),
      expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000), // 7 days
      teamId: inviteeData.teamId || null,
      metadata: {
        canCreateAccount: true,
        returnPath: '/ploeguitje'
      }
    };

    await set(invitationRef, invitationData);
    return invitationData;
  } catch (error) {
    console.error('Error creating invitation:', error);
    throw new Error('Failed to create invitation');
  }
};

// Validate invitation code
export const validateInvitationCode = async (code) => {
  try {
    const invitationRef = ref(database, `invitations/${code.toUpperCase()}`);
    const snapshot = await get(invitationRef);
    
    if (!snapshot.exists()) {
      return { valid: false, error: 'Invitation code not found' };
    }

    const invitation = snapshot.val();
    
    // Check if expired
    if (invitation.expiresAt < Date.now()) {
      return { valid: false, error: 'Invitation code has expired' };
    }

    // Check if already used
    if (invitation.status === 'accepted') {
      return { valid: false, error: 'Invitation code has already been used' };
    }

    return { valid: true, invitation };
  } catch (error) {
    console.error('Error validating invitation:', error);
    return { valid: false, error: 'Failed to validate invitation code' };
  }
};

// Accept invitation and create user assignment
export const acceptInvitation = async (code, userData) => {
  try {
    const validation = await validateInvitationCode(code);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const invitation = validation.invitation;
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create user record
    const userRef = ref(database, `users/${userId}`);
    const userRecord = {
      id: userId,
      name: userData.name || invitation.inviteeName,
      email: userData.email || invitation.inviteeEmail,
      role: invitation.inviteeRole,
      teamId: invitation.teamId,
      invitationCode: code,
      isTemporary: !userData.wantsPersonalAccount,
      createdAt: Date.now(),
      lastActive: Date.now(),
      preferences: {
        notifications: true,
        emailUpdates: userData.wantsPersonalAccount || false
      }
    };

    await set(userRef, userRecord);

    // Update invitation status
    const invitationRef = ref(database, `invitations/${code}`);
    await update(invitationRef, {
      status: 'accepted',
      acceptedAt: Date.now(),
      acceptedBy: userId,
      userData: {
        name: userRecord.name,
        email: userRecord.email,
        wantsPersonalAccount: userData.wantsPersonalAccount || false
      }
    });

    return { success: true, user: userRecord, invitation };
  } catch (error) {
    console.error('Error accepting invitation:', error);
    throw error;
  }
};

// Create preference submission
export const submitPreferences = async (userId, preferences) => {
  try {
    const submissionId = `submission_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const submissionRef = ref(database, `submissions/${submissionId}`);
    
    const submissionData = {
      id: submissionId,
      userId,
      preferences: {
        selectedDates: preferences.selectedDates || [],
        drinkPreference: preferences.drinkPreference || '',
        foodPreference: preferences.foodPreference || '',
        dietaryRestrictions: preferences.dietaryRestrictions || [],
        additionalComments: preferences.additionalComments || ''
      },
      submittedAt: Date.now(),
      status: 'submitted'
    };

    await set(submissionRef, submissionData);

    // Update user's last submission
    const userRef = ref(database, `users/${userId}`);
    await update(userRef, {
      lastSubmission: submissionId,
      lastActive: Date.now()
    });

    return { success: true, submission: submissionData };
  } catch (error) {
    console.error('Error submitting preferences:', error);
    throw new Error('Failed to submit preferences');
  }
};

// Get all submissions for analysis
export const getAllSubmissions = async () => {
  try {
    const submissionsRef = ref(database, 'submissions');
    const snapshot = await get(submissionsRef);
    
    if (!snapshot.exists()) {
      return [];
    }

    const submissions = Object.values(snapshot.val());
    return submissions.sort((a, b) => b.submittedAt - a.submittedAt);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return [];
  }
};

// Smart winner selection algorithm
export const selectWinningOptions = async () => {
  try {
    const submissions = await getAllSubmissions();
    
    if (submissions.length === 0) {
      return { error: 'No submissions found' };
    }

    // Analyze date preferences
    const dateVotes = {};
    const drinkVotes = {};
    const foodVotes = {};

    submissions.forEach(submission => {
      // Count date votes
      submission.preferences.selectedDates?.forEach(date => {
        dateVotes[date] = (dateVotes[date] || 0) + 1;
      });

      // Count drink votes
      if (submission.preferences.drinkPreference) {
        const drink = submission.preferences.drinkPreference;
        drinkVotes[drink] = (drinkVotes[drink] || 0) + 1;
      }

      // Count food votes
      if (submission.preferences.foodPreference) {
        const food = submission.preferences.foodPreference;
        foodVotes[food] = (foodVotes[food] || 0) + 1;
      }
    });

    // Find winners (most votes or random if tie)
    const getWinner = (votes) => {
      const entries = Object.entries(votes);
      if (entries.length === 0) return null;

      const maxVotes = Math.max(...entries.map(([, count]) => count));
      const winners = entries.filter(([, count]) => count === maxVotes);
      
      if (winners.length === 1) {
        return { option: winners[0][0], votes: winners[0][1], method: 'majority' };
      } else {
        // Random selection from tied options
        const randomWinner = winners[Math.floor(Math.random() * winners.length)];
        return { option: randomWinner[0], votes: randomWinner[1], method: 'random_tie_breaker' };
      }
    };

    const result = {
      totalSubmissions: submissions.length,
      winningDate: getWinner(dateVotes),
      winningDrink: getWinner(drinkVotes),
      winningFood: getWinner(foodVotes),
      analysis: {
        dateVotes,
        drinkVotes,
        foodVotes
      },
      selectedAt: Date.now()
    };

    // Save result to database
    const resultRef = ref(database, `results/${Date.now()}`);
    await set(resultRef, result);

    return result;
  } catch (error) {
    console.error('Error selecting winners:', error);
    throw new Error('Failed to select winning options');
  }
};

// Check if user exists by name
export const checkUserExists = async (name) => {
  try {
    const usersRef = ref(database, 'users');
    const userQuery = query(usersRef, orderByChild('name'), equalTo(name));
    const snapshot = await get(userQuery);
    
    return snapshot.exists();
  } catch (error) {
    console.error('Error checking user existence:', error);
    return false;
  }
};

// Create personal account for temporary user
export const createPersonalAccount = async (userId, accountData) => {
  try {
    const userRef = ref(database, `users/${userId}`);
    await update(userRef, {
      isTemporary: false,
      email: accountData.email,
      hasPersonalAccount: true,
      accountCreatedAt: Date.now(),
      preferences: {
        ...accountData.preferences,
        emailUpdates: true,
        notifications: true
      }
    });

    return { success: true };
  } catch (error) {
    console.error('Error creating personal account:', error);
    throw new Error('Failed to create personal account');
  }
};

export default {
  generateInvitationCode,
  createInvitation,
  validateInvitationCode,
  acceptInvitation,
  submitPreferences,
  getAllSubmissions,
  selectWinningOptions,
  checkUserExists,
  createPersonalAccount
};