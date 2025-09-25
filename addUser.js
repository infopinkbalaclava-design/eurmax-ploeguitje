import admin from './admin.js';

const addUser = async (email, password) => {
  try {
    const userRecord = await admin.auth().createUser({
      email: email,
      password: password,
    });
    console.log('Successfully created new user:', userRecord.uid);
  } catch (error) {
    console.error('Error creating new user:', error);
  }
};

// Add user olaf@euramax.eu with password 123
addUser('olaf@euramax.eu', '1234567');
