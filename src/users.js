// Top-level imports
import { ref, set, get } from "firebase/database";
import { database as db } from './firebase.js';

// This is the initial seed data. It's only used if the database is empty.
const initialUsersArray = [
  { name: 'Pascal', isAdmin: true, password: '123', team: 'Pascal' },
  { name: 'Olaf', isAdmin: true, password: '123', team: 'Pascal' },
  { name: 'Michal', isAdmin: false, team: 'Pascal' },
  { name: 'Jac', isAdmin: false, team: 'Pascal' },
  { name: 'Mariusz', isAdmin: false, team: 'Pascal' },
  { name: 'Taner', isAdmin: false, team: 'Pascal' },
  { name: 'Boogi', isAdmin: false, team: 'Pascal' },
  { name: 'Har', isAdmin: true, password: '123', team: 'Har' },
  { name: 'Martin', isAdmin: true, password: '123', team: 'Martin' }
];

// Function to initialize users in the database if it's not already set
async function initializeUsers() {
  if (!db) {
    console.error('Firebase database is not initialized.');
    return; // Fail-safe: don't throw to avoid breaking the app
  }

  const usersRef = ref(db, 'users');
  const snapshot = await get(usersRef);
  if (!snapshot.exists()) {
    const initialUsersObject = initialUsersArray.reduce((acc, user) => {
      acc[user.name] = user;
      return acc;
    }, {});
    await set(usersRef, initialUsersObject);
    console.log("Initial users seeded to Firebase.");
  }
}

// Run initialization once module loads
initializeUsers();

// Function to get all users from Firebase. Note: App.jsx will use a real-time listener instead.
export async function getUsers() {
  const usersRef = ref(db, 'users');
  const snapshot = await get(usersRef);
  if (snapshot.exists()) {
    return Object.values(snapshot.val());
  }
  return [];
}

// Function to add a new user
export async function addUser(newUser) {
  try {
    const name = String(newUser.name || '').trim();
    if (!name) throw new Error('Ongeldige naam');
    const userRef = ref(db, `users/${name}`);
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      // Merge: do not overwrite existing fields unless provided
      const existing = snapshot.val();
      const payload = { ...existing, ...newUser };
      if (!newUser.password) delete payload.password; // keep old password if not provided
      await set(userRef, payload);
    } else {
      await set(userRef, newUser);
    }
    const allUsers = await getUsers();
    return allUsers;
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
}

// Function to update a user's details (e.g., for admin rights)
export async function updateUser(username, updatedData) {
  try {
    const userRef = ref(db, `users/${username}`);
    // It's better to merge than to overwrite, so we get existing data first.
    const snapshot = await get(userRef);
    if (snapshot.exists()) {
      await set(userRef, { ...snapshot.val(), ...updatedData });
    }
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

// Function to delete a user
export async function deleteUser(username) {
    const userRef = ref(db, `users/${username}`);
    await set(userRef, null); // Firebase way of deleting
}

// Function to check if a user is an admin
export function isAdminUser(username) {
  return getUsers().then((users) => {
    const user = users.find((u) => u.name === username);
    return user ? user.isAdmin : false;
  });
}

// Function to get users by team
export function getUsersByTeam(teamName) {
  return getUsers().then((users) => {
    return users.filter((user) => user.team === teamName);
  });
}

// Function to normalize team names for comparison
function normalizeTeamName(teamName) {
  return teamName.trim().toLowerCase();
}

// Function to get users by normalized team name
export function getUsersByNormalizedTeam(inputTeamName) {
  const normalizedInput = normalizeTeamName(inputTeamName);
  return getUsers().then((users) => {
    return users.filter((user) => normalizeTeamName(user.team) === normalizedInput);
  });
}

// Function to set a team shift
export async function setTeamShift(teamName, shift) {
  console.log("Setting team shift:", { teamName, shift });
  if (!db) {
    throw new Error("Firebase database instance is not initialized.");
  }
  const teamShiftRef = ref(db, `teamShifts/${teamName}`);
  console.log("Database reference created:", teamShiftRef);
  await set(teamShiftRef, shift);
  console.log(`Shift for team ${teamName} set to ${shift}`);
}

