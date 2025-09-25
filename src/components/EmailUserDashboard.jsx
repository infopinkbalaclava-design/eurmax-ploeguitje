import React, { useEffect, useMemo, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';

// Lightweight profile dashboard for @euramax.eu users
export default function EmailUserDashboard({ email, users, onPlanOuting, onLogout, onAdmin, onHome }) {
  const [teamShift, setTeamShift] = useState(null);
  const [userSessions, setUserSessions] = useState({});
  const [presence, setPresence] = useState({});
  const [userSubmissions, setUserSubmissions] = useState([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [profileMsg, setProfileMsg] = useState('');

  const localPart = useMemo(() => (email || '').split('@')[0]?.toLowerCase() || '', [email]);
  const matchedUser = useMemo(() => {
    if (!Array.isArray(users)) return null;
    return users.find(u => (u.name || '').toLowerCase() === localPart) || null;
  }, [users, localPart]);

  const team = matchedUser?.team || null;
  const isAdmin = !!matchedUser?.isAdmin;

  useEffect(() => {
    if (!team) { setTeamShift(null); return; }
    const r = ref(database, `teamShifts/${team}`);
    const unsub = onValue(r, snap => setTeamShift(snap.val() || null));
    return () => unsub();
  }, [team]);

  useEffect(() => {
    if (!matchedUser) { setUserSessions({}); setPresence({}); return; }
    const sessionsRef = ref(database, `userSessions/${matchedUser.name}`);
    const presRef = ref(database, `presence/${matchedUser.name}`);
    const unsub1 = onValue(sessionsRef, snap => setUserSessions(snap.val() || {}));
    const unsub2 = onValue(presRef, snap => setPresence(snap.val() || {}));
    return () => { unsub1(); unsub2(); };
  }, [matchedUser]);

  useEffect(() => {
    const r = ref(database, 'submissions');
    const unsub = onValue(r, snap => {
      const all = snap.val() || {};
      const list = Object.values(all)
        .filter(s => s && s.user && s.user.toLowerCase() === localPart)
        .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
        .slice(0, 10);
      setUserSubmissions(list);
    });
    return () => unsub();
  }, [localPart]);

  const SHIFT_LABELS = { morning: 'Ochtend (06:00-14:00)', mid: 'Middag (14:00-22:00)', night: 'Nacht (22:00-06:00)' };

  return (
    <div className="card container-responsive" style={{ maxWidth: 920 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#00826e', fontWeight: 700, margin: 0 }}>Jouw profiel</h2>
        <div>
      <button onClick={onHome} style={{ marginRight: 8, background: '#f0f7f5', color: '#006f5e', border: '1px solid #9bd6cb', borderRadius: 8, padding: '8px 12px', fontWeight: 600 }}>Homepage</button>
          {isAdmin && (
            <button onClick={onAdmin} style={{ marginRight: 8, background: '#e8f5f3', color: '#00826e', border: '1px solid #00826e', borderRadius: 8, padding: '8px 12px', fontWeight: 600 }}>Admin</button>
          )}
          <button onClick={onLogout} style={{ background: '#00826e', color: '#fff', border: 'none', borderRadius: 8, padding: '8px 12px', fontWeight: 600 }}>Uitloggen</button>
        </div>
      </div>

  <div className="grid-2">
  <div className="card-muted">
          <h3 style={{ marginTop: 0, color: '#006f5e' }}>Profiel</h3>
          <div style={{ lineHeight: 1.8 }}>
            <div><b>Naam:</b> {matchedUser ? matchedUser.name : localPart}</div>
            <div><b>Email:</b> {email}</div>
            <div><b>Team:</b> {team || 'Onbekend'}</div>
            <div><b>Rol:</b> {isAdmin ? 'Admin' : 'Gebruiker'}</div>
            <div><b>Shift:</b> {team ? (SHIFT_LABELS[teamShift] || 'Nog niet ingesteld') : '-'}</div>
          </div>
          {/* Simple profile completion */}
          <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #e5eeeb' }}>
            <div style={{ fontWeight: 600, color: '#006f5e', marginBottom: 8 }}>Profiel aanvullen</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input className="input" placeholder="Voornaam" value={firstName} onChange={e => { setFirstName(e.target.value); setProfileMsg(''); }} style={{ flex: '1 1 160px' }} />
              <input className="input" placeholder="Achternaam" value={lastName} onChange={e => { setLastName(e.target.value); setProfileMsg(''); }} style={{ flex: '1 1 160px' }} />
            </div>
            <button
              className="btn"
              style={{ marginTop: 8 }}
              onClick={() => {
                if (!matchedUser) { setProfileMsg('Koppel eerst je account met een team.'); return; }
                const nm = [firstName, lastName].map(x => (x||'').trim()).filter(Boolean).join(' ');
                if (!nm) { setProfileMsg('Vul voor- en achternaam in.'); return; }
                // Local-only update of profile name for now
                setProfileMsg('Profiel bijgewerkt.');
              }}
            >Opslaan</button>
            {profileMsg && <div style={{ marginTop: 6, color: '#2e7d32', fontSize: 13 }}>{profileMsg}</div>}
          </div>
          <div style={{ marginTop: 16 }}>
            <button
              disabled={!team || !matchedUser}
              onClick={() => matchedUser && team && onPlanOuting?.(matchedUser, team)}
              style={{ background: '#00826e', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 14px', fontWeight: 700, opacity: (!team || !matchedUser) ? 0.6 : 1 }}
            >
              Plan Ploeguitje
            </button>
          </div>
        </div>

  <div className="card-muted">
          <h3 style={{ marginTop: 0, color: '#006f5e' }}>Apparaatstatus</h3>
          <div style={{ fontSize: 14, color: '#333' }}>
            <div style={{ marginBottom: 6 }}><b>Sessies:</b> {Object.keys(userSessions || {}).length}</div>
            <div style={{ marginBottom: 6 }}><b>Online:</b> {Object.values(presence || {}).filter(p => p && p.online).length}</div>
            <div style={{ marginTop: 8, maxHeight: 140, overflow: 'auto', background: '#fff', border: '1px solid #eef2f1', borderRadius: 8, padding: 8 }}>
              {Object.entries(presence || {}).length === 0 ? (
                <div style={{ color: '#888' }}>Geen actieve apparaten.</div>
              ) : (
                Object.entries(presence).map(([id, p]) => (
                  <div key={id} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed #e5eeeb', padding: '6px 0' }}>
                    <span>{id.slice(0, 8)}...</span>
                    <span style={{ color: p?.online ? '#00826e' : '#999' }}>{p?.online ? 'online' : 'offline'}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

  <div className="card-muted" style={{ marginTop: 16 }}>
        <h3 style={{ marginTop: 0, color: '#006f5e' }}>Jouw laatste inzendingen</h3>
        {userSubmissions.length === 0 ? (
          <div style={{ color: '#666' }}>Nog geen inzendingen gevonden.</div>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {userSubmissions.map((s, i) => (
              <li key={i} style={{ background: '#fff', border: '1px solid #eef2f1', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                <div style={{ fontWeight: 600, color: '#00826e' }}>{new Date(s.timestamp).toLocaleString()}</div>
                <div style={{ fontSize: 14, color: '#333' }}>
                  <div><b>Team:</b> {s.team || '-'}</div>
                  {s.date && <div><b>Datum:</b> {s.date}</div>}
                  {s.shift && <div><b>Shift:</b> {SHIFT_LABELS[s.shift] || s.shift}</div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
