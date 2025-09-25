// Unified data access layer (Phase 1)
// Abstracts Realtime Database + Firestore access patterns used in the app.

import { db as rtdb, firestore } from '@/firebase';
import { ref, get, set, update, remove, child, push } from 'firebase/database';
import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';

export interface UserRecord { id?: string; name: string; team?: string|null; email?: string|null; avatarUrl?: string|null; disabled?: boolean; isAdmin?: boolean; lastLoginAt?: number; [k: string]: unknown; }
export interface SubmissionRecord { id?: string; user: string; team: string; date: string; timestamp?: number; roundId?: string|null; hidden?: boolean; [k: string]: unknown; }

const RTDB_PATHS = {
  users: 'users',
  submissions: 'submissions',
  rounds: (team: string) => `rounds/${team}`,
  roundsCurrent: (team: string) => `roundsCurrent/${team}`,
  sessions: (clientId: string) => `sessions/${clientId}`,
};

export async function fetchAllUsers(): Promise<UserRecord[]> {
  const snapshot = await get(ref(rtdb, RTDB_PATHS.users));
  const val = snapshot.val() || {};
  return Object.keys(val).map(k => ({ id: k, ...val[k] }));
}

export async function fetchUserByName(name: string): Promise<UserRecord|null> {
  const users = await fetchAllUsers();
  return users.find(u => (u.name || '').toLowerCase() === name.toLowerCase()) || null;
}

export async function upsertUser(name: string, data: Partial<UserRecord>): Promise<void> {
  if (!name) throw new Error('Missing user name');
  await update(ref(rtdb, `${RTDB_PATHS.users}/${name}`), data);
}

export async function recordSubmission(id: string|undefined, payload: SubmissionRecord): Promise<string> {
  if (!payload.user || !payload.team || !payload.date) throw new Error('Invalid submission payload');
  const key = id || push(child(ref(rtdb), RTDB_PATHS.submissions)).key;
  if (!key) throw new Error('Failed to allocate key');
  await set(ref(rtdb, `${RTDB_PATHS.submissions}/${key}`), { ...payload, id: key, timestamp: payload.timestamp || Date.now() });
  return key;
}

export async function deleteSubmission(id: string): Promise<void> {
  await remove(ref(rtdb, `${RTDB_PATHS.submissions}/${id}`));
}

export async function fetchSubmissionsByTeam(team: string): Promise<SubmissionRecord[]> {
  const snap = await get(ref(rtdb, RTDB_PATHS.submissions));
  const val = snap.val() || {};
  return Object.keys(val)
    .map(k => ({ id: k, ...val[k] }))
    .filter(s => s.team === team && !s.hidden);
}

export async function openRound(team: string): Promise<string> {
  const now = Date.now();
  const newId = String(now);
  await set(ref(rtdb, `rounds/${team}/${newId}`), { id: newId, team, status: 'open', createdAt: now });
  await set(ref(rtdb, `roundsCurrent/${team}`), { id: newId });
  return newId;
}

export interface RoundWinnerPayload { user: string; date: string; [k: string]: unknown }
export async function closeRound(team: string, roundId: string, winnerPayload?: RoundWinnerPayload): Promise<void> {
  const base = ref(rtdb, `rounds/${team}/${roundId}`);
  await update(base, { status: 'closed', closedAt: Date.now(), ...(winnerPayload ? { winner: winnerPayload } : {}) });
}

export async function getFirestoreDoc(path: string) {
  const d = doc(firestore, path);
  const snap = await getDoc(d);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function listFirestoreCollection(path: string, field?: string, value?: unknown) {
  const col = collection(firestore, path);
  const q = field ? query(col, where(field, '==', value)) : col;
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export interface VoteAggregate { like: number; dislike: number; }
export function computeScore(v: VoteAggregate) { return (v.like||0) - (v.dislike||0); }
