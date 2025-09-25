// Firebase Service Layer for Work Shift Manager

import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { firestore as db } from '../firebase.js';

// Import the existing Firebase instance instead of creating a new one

// Create a new team
export const createTeam = async (teamData) => {
  console.log('Creating team with data:', teamData);
  try {
    const teamRef = doc(collection(db, 'teams'));
    console.log('Team reference created:', teamRef.path);
    await setDoc(teamRef, teamData);
    console.log('Team document created successfully with ID:', teamRef.id);
    return teamRef.id;
  } catch (error) {
    console.error('Error creating team:', error);
    throw error;
  }
};

// Update the getAllTeams function to include member details
export const getAllTeams = async () => {
  console.log('Getting all teams...');
  try {
    const teamsRef = collection(db, 'teams');
    const teamsQuery = query(teamsRef);
    const querySnapshot = await getDocs(teamsQuery);

    const teams = await Promise.all(
      querySnapshot.docs.map(async (doc) => {
        const teamData = doc.data();
        const members = [];

        if (teamData.members && teamData.members.length > 0) {
          for (const memberRef of teamData.members) {
            const memberDoc = await getDoc(memberRef);
            if (memberDoc.exists()) {
              members.push({ id: memberDoc.id, ...memberDoc.data() });
            }
          }
        }

        return { id: doc.id, ...teamData, members };
      })
    );

    console.log('Teams data with members:', teams);
    return teams;
  } catch (error) {
    console.error('Error getting teams:', error);
    throw error;
  }
};

// Update a team
export const updateTeam = async (teamId, updates) => {
  const teamRef = doc(db, 'teams', teamId);
  await updateDoc(teamRef, updates);
};

// Delete a team
export const deleteTeam = async (teamId) => {
  const teamRef = doc(db, 'teams', teamId);
  await deleteDoc(teamRef);
};

// Additional CRUD operations for members, shifts, and roles can be added here following the same pattern.
