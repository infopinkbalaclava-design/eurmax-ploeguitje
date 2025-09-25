import { database as db } from './firebase';
import { ref, set, get, onValue } from "firebase/database";

// Simple Firebase helpers for submissions
export async function saveSubmission(user, data) {
  const submissionRef = ref(db, `submissions/${user}`);
  await set(submissionRef, data);
}

export async function getAllSubmissions() {
  const submissionsRef = ref(db, 'submissions');
  const snapshot = await get(submissionsRef);
  return snapshot.exists() ? snapshot.val() : {};
}

export function listenToSubmissions(callback) {
    const submissionsRef = ref(db, 'submissions');
    return onValue(submissionsRef, (snapshot) => {
        const data = snapshot.val() || {};
        callback(data);
    });
}

export async function deleteSubmission(user) {
  const submissionRef = ref(db, `submissions/${user}`);
  await set(submissionRef, null);
}
