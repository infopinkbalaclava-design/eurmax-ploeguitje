import { db } from "./adminSetup.js";

export const updateShift = async (teamName, shift) => {
  try {
    const ref = db.ref(`teamShifts/${teamName}`);
    await ref.set(shift);
    console.log(`Shift for team ${teamName} updated to ${shift}`);
  } catch (error) {
    console.error("Error updating shift:", error);
  }
};
