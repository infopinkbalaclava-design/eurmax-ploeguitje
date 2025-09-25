import { db } from "./adminSetup.js";

const setTeamShift = async (teamName, shift) => {
  try {
    const ref = db.ref(`teamShifts/${teamName}`);
    await ref.set(shift);
    console.log(`Shift for team ${teamName} set to ${shift}`);
  } catch (error) {
    console.error("Error setting shift:", error);
  }
};

setTeamShift("Pascal", "22:00-06:00");
