// Simple test script to create a team directly in Firestore
import { createTeam, getAllTeams } from './firebaseService.js';

// Create and test team functions
async function testTeams() {
  try {
    console.log('Starting team test...');
    
    // Create a test team
    const teamData = {
      name: 'Test Team',
      description: 'This is a test team created by the test script',
      members: [],
      createdAt: new Date().toISOString(),
    };
    
    console.log('Creating team with data:', teamData);
    const teamId = await createTeam(teamData);
    console.log('Team created with ID:', teamId);
    
    // Get all teams to verify
    const teams = await getAllTeams();
    console.log('All teams:', teams);
    
    return { success: true, teamId, teams };
  } catch (error) {
    console.error('Error in team test:', error);
    return { success: false, error };
  }
}

// Run the test
testTeams().then(result => {
  console.log('Test result:', result);
}).catch(error => {
  console.error('Test failed:', error);
});

// Export the test function so it can be imported and run from the console
export default testTeams;
