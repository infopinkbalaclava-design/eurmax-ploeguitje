import React, { useState, useEffect } from 'react';
import { database } from '../firebase';
import { ref, onValue, set, remove, update, get } from 'firebase/database';
import {
  Container, Text, Button, Paper, Group, Stack, Table, Badge
} from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { addUser } from '../users';

export default function AdminPanel({ users = [], submissions = {}, onBack, isDev = false, onDevToggle, currentUser }) {
  // Team shift state (per team)
  const [teamShifts, setTeamShifts] = useState({});
  // Local dev mode state (default from prop)
  const [devMode, setDevMode] = useState(isDev);
  // Live submissions from RTDB to reflect deletes/hides immediately
  const [liveSubs, setLiveSubs] = useState(submissions || {});
  // Per-user invite tokens (for direct impersonation)
  const [userInvites, setUserInvites] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  // Load teamShifts from Firebase
  useEffect(() => {
    const shiftsRef = ref(database, 'teamShifts');
    onValue(shiftsRef, (snapshot) => {
      setTeamShifts(snapshot.val() || {});
    });
  }, []);

  // Subscribe to submissions for live updates in panel
  useEffect(() => {
    const subsRef = ref(database, 'submissions');
    const unsub = onValue(subsRef, (snap) => setLiveSubs(snap.val() || {}));
    return () => unsub();
  }, []);

  // Subscribe to per-user invite tokens
  useEffect(() => {
    const invRef = ref(database, 'invites/users');
    const unsub = onValue(invRef, (snap) => setUserInvites(snap.val() || {}));
    return () => unsub();
  }, []);

  // Update team shift in Firebase
  const handleShiftChange = (team, value) => {
    set(ref(database, `teamShifts/${team}`), value);
  };

  const SHIFTS = [
    { label: 'Nacht (22:00-06:00)', value: 'night' },
    { label: 'Middag (14:00-22:00)', value: 'mid' },
    { label: 'Ochtend (06:00-14:00)', value: 'morning' },
  ];

  // Delete submissions only handler
  const handleDeleteAllData = async () => {
    if (window.confirm('Weet je zeker dat je ALLE inzendingen wilt verwijderen? Dit kan niet ongedaan worden gemaakt.')) {
      try {
        await remove(ref(database, 'submissions'));
        alert('Alle inzendingen zijn verwijderd.');
      } catch (err) {
        alert('Fout bij verwijderen: ' + err.message);
      }
    }
  };

  // Moderation actions
  const hideSubmission = async (key) => {
    try {
      await update(ref(database, `submissions/${key}`), { hidden: true, hiddenAt: Date.now(), hiddenBy: currentUser?.name || 'admin' });
    } catch {
      alert('Kon inzending verbergen.');
    }
  };
  const unhideSubmission = async (key) => {
    try {
      await update(ref(database, `submissions/${key}`), { hidden: null, hiddenAt: null, hiddenBy: null });
    } catch {
      alert('Kon inzending tonen.');
    }
  };
  const deleteSubmission = async (key) => {
    if (!window.confirm('Inzending verwijderen?')) return;
    try { await remove(ref(database, `submissions/${key}`)); } catch { alert('Kon niet verwijderen.'); }
  };

  const makeUserInvite = async (userName, teamName) => {
    try {
      const token = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      await set(ref(database, `invites/users/${token}`), { user: userName, team: teamName || null, createdAt: Date.now(), used: false });
      return token;
    } catch (e) {
      alert('Kon uitnodiging niet genereren.');
      throw e;
    }
  };

  // Dev mode toggle handler
  const handleDevToggle = () => {
    setDevMode(v => !v);
    if (onDevToggle) onDevToggle(!devMode);
  };

  // User moderation actions (disable/enable/delete) scoped to current admin's team
  const disableUser = async (name, disabled) => {
    try {
      const userRef = ref(database, `users/${name}`);
      await update(userRef, { disabled: !!disabled });
    } catch {
      alert('Kon gebruiker niet bijwerken.');
    }
  };
  const deleteUserAccount = async (name) => {
    if (!currentUser || currentUser.name === name) {
      alert('Je kunt jezelf niet verwijderen.');
      return;
    }
    if (!window.confirm(`Gebruiker "${name}" verwijderen?`)) return;
    try {
      await remove(ref(database, `users/${name}`));
    } catch {
      alert('Kon gebruiker niet verwijderen.');
    }
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.team?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container size="lg" className="container-responsive bg-[var(--bg)] min-h-screen px-4 py-4">
      <Paper className="card p-6">
        <Group justify="space-between" align="center" className="mb-8">
          <Text size="xl" className="text-brand font-semibold">
            Admin Panel
          </Text>
          <Group gap="sm">
            {onBack && (
              <Button
                variant="outline"
                onClick={onBack}
                leftSection={<IconArrowLeft size={16} />}
                className="border-brand text-brand"
              >
                Terug
              </Button>
            )}
            <Button
              color={devMode ? 'red' : 'gray'}
              variant="outline"
              onClick={handleDevToggle}
              className={`font-semibold rounded-lg ${devMode ? 'border-red-500 text-red-500' : 'border-gray-300 text-gray-600'}`}
            >
              {devMode ? 'Dev Mode: ON' : 'Dev Mode: OFF'}
            </Button>
            {devMode && (
              <Button
                color="red"
                variant="outline"
                onClick={handleDeleteAllData}
                className="border-red-500 text-red-500 font-semibold rounded-lg"
              >
                Verwijder alle inzendingen
              </Button>
            )}
          </Group>
        </Group>

        <Stack gap="lg">
          {/* Gebruikersbeheer */}
          {currentUser?.team && (
            <Paper className="card-muted">
              <Group justify="space-between" align="center" className="mb-3">
                <Text size="lg" className="text-brand font-bold">
                  Gebruikersbeheer
                </Text>
                <Badge variant="light" color="euramax">Team: {currentUser.team}</Badge>
              </Group>
              <div className="table-scroll">
                <Table striped highlightOnHover withTableBorder withColumnBorders stickyHeader className="table-min-width">
                  <thead>
                    <tr>
                      <th>Gebruiker</th>
                      <th>Rol</th>
                      <th>Status</th>
                      <th>Acties</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map(u => (
                        <tr key={u.name}>
                          <td>{u.name}</td>
                          <td>{u.isAdmin ? 'Admin' : 'Gebruiker'}</td>
                          <td>
                            {u.disabled ? (
                              <Badge color="red" variant="light">Geblokkeerd</Badge>
                            ) : (
                              <Badge color="green" variant="light">Actief</Badge>
                            )}
                          </td>
                          <td>
                            <Group gap="xs" wrap>
                              {u.disabled ? (
                                <Button size="xs" variant="outline" color="teal" onClick={() => disableUser(u.name, false)}>Deblokkeer</Button>
                              ) : (
                                <Button size="xs" variant="outline" color="orange" onClick={() => disableUser(u.name, true)}>Blokkeer</Button>
                              )}
                              <Button size="xs" variant="outline" color="red" onClick={() => deleteUserAccount(u.name)}>Verwijder</Button>
                            </Group>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </Table>
              </div>
            </Paper>
          )}
          {currentUser?.team && (
            <Paper className="card-muted">
              <Group justify="space-between" align="center" className="wrap-group mb-2">
                <Text size="lg" className="text-brand font-bold">
                  Mijn team: {currentUser.team}
                </Text>
                <Badge variant="light" color="euramax" title="Huidige shift">{teamShifts[currentUser.team] ? SHIFTS.find(s => s.value === teamShifts[currentUser.team])?.label : 'Nog niet ingesteld'}</Badge>
              </Group>
              <Group gap="sm" className="wrap-group">
                <Text size="sm" className="text-gray-600">Shift instellen:</Text>
                <select
                  value={teamShifts[currentUser.team] || ''}
                  onChange={e => handleShiftChange(currentUser.team, e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-brand text-brand font-semibold"
                >
                  <option value="">Kies shift</option>
                  {SHIFTS.map(s => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </Group>
              <Text size="xs" className="text-gray-600 mt-2">Dit past direct het rooster aan voor jouw team.</Text>
            </Paper>
          )}
          {/* ...existing code... */}
          <Paper className="card-muted">
            <Group justify="space-between" align="center" className="mb-3">
              <Text size="lg" className="text-brand font-bold">
                Uitnodigingslink
              </Text>
            </Group>
            <InviteLink team={currentUser?.team} />
          </Paper>

          <Paper className="card-muted">
            <Group justify="space-between" align="center" className="mb-3">
              <Text size="lg" className="text-brand font-bold">
                Aangepaste uitnodigingscode
              </Text>
            </Group>
            <CustomInviteCode team={currentUser?.team} />
          </Paper>

          {currentUser?.team && (
            <Paper className="card-muted">
              <Group justify="space-between" align="center" className="mb-3">
                <Text size="lg" className="text-brand font-bold">
                  Per-gebruiker uitnodiging
                </Text>
              </Group>
              <Text size="sm" c="dimmed" className="mb-2">
                Genereer een link die een specifieke gebruiker direct naar het formulier brengt (impersonatie).
              </Text>
              <div className="table-scroll">
                <Table withTableBorder withColumnBorders stickyHeader className="table-min-width">
                  <thead>
                    <tr>
                      <th>Gebruiker</th>
                      <th>Link</th>
                      <th>Acties</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter(u => u.team === currentUser.team)
                      .sort((a,b)=>a.name.localeCompare(b.name))
                      .map(u => {
                        const last = Object.entries(userInvites || {})
                          .filter(([,v]) => v && v.user === u.name)
                          .sort((a,b) => (b[1]?.createdAt || 0) - (a[1]?.createdAt || 0))[0];
                        const origin = typeof window !== 'undefined' ? window.location.origin : '';
                        const lastUrl = last ? `${origin}/?impersonate=${last[0]}` : '';
                        return (
                          <tr key={u.name}>
                            <td>{u.name}{u.isAdmin ? ' (Admin)' : ''}</td>
                            <td>
                              {last ? (
                                <a href={lastUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>{lastUrl}</a>
                              ) : (
                                <Text size="sm" c="dimmed">—</Text>
                              )}
                            </td>
                            <td>
                              <Group gap="xs" wrap>
                                <Button size="xs" variant="outline" onClick={async () => {
                                  const tok = await makeUserInvite(u.name, u.team);
                                  const url = `${origin}/?impersonate=${tok}`;
                                  try { await navigator.clipboard.writeText(url); alert('Link gekopieerd!'); }
                                  catch { prompt('Kopieer de link:', url); }
                                }}>Genereer link</Button>
                                {last && (
                                  <Button size="xs" variant="light" onClick={async () => {
                                    try { await navigator.clipboard.writeText(lastUrl); alert('Laatste link gekopieerd!'); }
                                    catch { prompt('Kopieer de link:', lastUrl); }
                                  }}>Kopieer laatste</Button>
                                )}
                              </Group>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </Table>
              </div>
            </Paper>
          )}

          <Paper className="card-muted">
            <Group justify="space-between" align="center" className="mb-3">
              <Text size="lg" className="text-brand font-bold">
                Gebruiker toevoegen aan team
              </Text>
            </Group>
            <AddUserForm team={currentUser?.team} />
          </Paper>
          {/* ...existing code... */}
          <Paper className="card-muted shadow-[0_1px_4px_rgba(0,130,110,0.04)]">
            <Group justify="space-between" align="center" className="mb-3">
              <Text size="lg" className="text-brand font-bold">
                Team Overzicht
              </Text>
              <Group gap="xs">
                <Badge variant="light" color="euramax">Teams: {[...new Set(users.map(u => u.team))].filter(Boolean).length}</Badge>
                <Badge variant="light" color="euramax">Gebruikers: {users.length}</Badge>
              </Group>
            </Group>
            <div className="table-scroll">
            <Table striped highlightOnHover withTableBorder withColumnBorders stickyHeader className="table-min-width">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Gebruikers</th>
                  <th>Admins</th>
                </tr>
              </thead>
              <tbody>
                {Array.from(new Set(users.map(u => u.team)))
                  .filter(Boolean)
                  .filter(team => !currentUser?.team || team === currentUser.team)
                  .sort((a,b)=>a.localeCompare(b))
                  .map(team => {
                  const members = users.filter(u => u.team === team && !u.isAdmin).map(u => u.name);
                  const admins = users.filter(u => u.team === team && u.isAdmin).map(u => u.name);
                  return (
                    <tr key={team}>
                      <td>
                        <Group gap="xs">
                          <Text>{team}</Text>
                          <Badge variant="outline" color="euramax" title="Totaal">
                            {admins.length + members.length}
                          </Badge>
                        </Group>
                      </td>
                      <td>
                        {members.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {members.map(name => (
                              <Badge key={name} variant="light" color="euramax">{name}</Badge>
                            ))}
                          </div>
                        ) : (
                          <Text size="sm" c="dimmed">—</Text>
                        )}
                      </td>
                      <td>
                        {admins.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {admins.map(name => (
                              <Badge key={name} variant="outline" color="euramax">{name}</Badge>
                            ))}
                          </div>
                        ) : (
                          <Text size="sm" c="dimmed">—</Text>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            </div>
          </Paper>
          {/* ...existing code... */}
          <Paper className="card-muted">
            <Group justify="space-between" align="center" className="mb-3">
              <Text size="lg" className="text-brand font-bold">
                Inzendingen Overzicht
              </Text>
              <Badge variant="light" color="euramax">Totaal: {Object.values(liveSubs || {}).filter(s => !currentUser?.team || s?.team === currentUser.team).length}</Badge>
            </Group>
            <div className="table-scroll">
            <Table striped highlightOnHover withTableBorder withColumnBorders stickyHeader className="table-min-width">
              <thead>
                <tr>
                  <th>Team</th>
                  <th>Gebruiker</th>
                  <th>Datum</th>
                  <th>Details</th>
                  <th>Moderatie</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(liveSubs || {})
                  .filter(([,s]) => !currentUser?.team || s?.team === currentUser.team)
                  .sort((a,b) => ((b[1]?.timestamp || 0) - (a[1]?.timestamp || 0)))
                  .map(([key, s], idx) => {
                    const dateLabel = s?.date
                      ? new Date(s.date).toLocaleDateString()
                      : (s?.timestamp ? new Date(s.timestamp).toLocaleString() : '—');
                    const detailEntries = Object.entries(s || {})
                      .filter(([k]) => !['user','team','timestamp','date'].includes(k));
                    return (
                      <tr key={idx}>
                        <td>{s?.team || '—'}</td>
                        <td>{s?.user || '—'}</td>
                        <td>{dateLabel}</td>
                        <td>
                          {detailEntries.length ? (
                            <div className="flex flex-wrap gap-1.5">
                              {detailEntries.map(([k, v]) => (
                                <Badge key={k} variant="light" color="euramax">{k}: {String(v)}</Badge>
                              ))}
                            </div>
                          ) : (
                            <Text size="sm" c="dimmed">—</Text>
                          )}
                        </td>
                        <td>
                          <Group gap="xs" wrap>
                            {!s?.hidden ? (
                              <Button size="xs" variant="outline" color="orange" onClick={() => hideSubmission(key)}>Verberg</Button>
                            ) : (
                              <Button size="xs" variant="outline" color="teal" onClick={() => unhideSubmission(key)}>Toon</Button>
                            )}
                            <Button size="xs" variant="outline" color="red" onClick={() => deleteSubmission(key)}>Verwijder</Button>
                          </Group>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </Table>
            </div>
          </Paper>
        </Stack>
      </Paper>
    </Container>
  );
}

function InviteLink({ team }) {
  if (!team) return <Text size="sm" c="dimmed">Geen team gevonden voor huidige admin.</Text>;
  const url = `${window.location.origin}?team=${encodeURIComponent(team)}`;
  return (
    <div>
      <Text size="sm" className="text-gray-700 mb-2">
        Deel deze link met je team. Bij openen komen gebruikers direct op de team-pagina.
      </Text>
      <div className="flex gap-2 items-center">
        <input className="input flex-1" readOnly value={url} />
        <Button
          onClick={async () => {
            try { await navigator.clipboard.writeText(url); alert('Link gekopieerd!'); }
            catch { prompt('Kopieer de link:', url); }
          }}
        >Kopieer</Button>
      </div>
    </div>
  );
}

function AddUserForm({ team }) {
  const [name, setName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const [err, setErr] = React.useState('');
  if (!team) return <Text size="sm" c="dimmed">Geen team geselecteerd.</Text>;
  const genPassword = () => {
    // Generate a 14-char strong password
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+[]{}';
    let out = '';
    const n = 14;
    const cryptoObj = (window.crypto || window.msCrypto);
    if (cryptoObj && cryptoObj.getRandomValues) {
      const buf = new Uint32Array(n);
      cryptoObj.getRandomValues(buf);
      for (let i = 0; i < n; i++) out += chars[buf[i] % chars.length];
    } else {
      for (let i = 0; i < n; i++) out += chars[Math.floor(Math.random() * chars.length)];
    }
    setPassword(out);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <input className="input" placeholder="Naam" value={name} onChange={e => { setName(e.target.value); setErr(''); setMsg(''); }} />
      <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
        <input type="checkbox" checked={isAdmin} onChange={e => setIsAdmin(e.target.checked)} /> Admin
      </label>
      {isAdmin && (
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input className="input" placeholder="Wachtwoord (vereist voor admin)" type="password" value={password} onChange={e => { setPassword(e.target.value); setErr(''); setMsg(''); }} />
          <Button variant="outline" onClick={genPassword}>Genereer</Button>
        </div>
      )}
      {err && <Text size="sm" c="red">{err}</Text>}
      {msg && <Text size="sm" c="green">{msg}</Text>}
      <div>
        <Button
          onClick={async () => {
            try {
              setErr(''); setMsg('');
              const nm = name.trim();
              if (!nm) { setErr('Vul een naam in.'); return; }
              if (isAdmin && (!password || password.length < 10)) { setErr('Wachtwoord is vereist voor admin (min. 10 tekens).'); return; }
              // Load all users once
              const snap = await get(ref(database, 'users'));
              const data = snap.val() || {};
              const entries = Object.entries(data);
              const existingEntry = entries.find(([k]) => (k || '').toLowerCase() === nm.toLowerCase());
              // If someone with same name already in this team, block
              const existsInTeam = entries.some(([, v]) => ((v?.team || '').toLowerCase() === (team || '').toLowerCase()) && ((v?.name || '').toLowerCase() === nm.toLowerCase()));
              if (existsInTeam) { setErr('Gebruiker bestaat al in dit team.'); return; }
              if (existingEntry) {
                const [key, val] = existingEntry;
                // Reassign to this team and set role; only set password if admin
                const payload = { ...val, team, isAdmin: !!isAdmin };
                if (isAdmin) payload.password = password;
                await update(ref(database, `users/${key}`), payload);
                setMsg('Gebruiker bijgewerkt en aan team toegevoegd.');
              } else {
                // Create new user; no password unless admin
                const newUser = { name: nm, isAdmin: !!isAdmin, team };
                if (isAdmin) newUser.password = password;
                await addUser(newUser);
                setMsg('Gebruiker toegevoegd.');
              }
              setName(''); setPassword(''); setIsAdmin(false);
            } catch {
              setErr('Toevoegen mislukt. Probeer het opnieuw.');
            }
          }}
        >Toevoegen</Button>
      </div>
    </div>
  );
}

function CustomInviteCode({ team }) {
  const [code, setCode] = React.useState('');
  const [msg, setMsg] = React.useState('');
  const [err, setErr] = React.useState('');
  if (!team) return <Text size="sm" c="dimmed">Geen team gevonden.</Text>;
  const base = window.location.origin;
  const link = code ? `${base}?team=${encodeURIComponent(team)}&invitation=${encodeURIComponent(code)}` : `${base}?team=${encodeURIComponent(team)}`;
  return (
    <div className="flex flex-col gap-2">
      <Text size="sm" className="text-gray-700">Maak een eigen code om te delen. De link bevat zowel het team als je code.</Text>
      <div className="flex gap-2 items-center flex-wrap">
        <input className="input" placeholder="Code (bijv. ploeguitje-jan)" value={code} onChange={e => { setCode(e.target.value.replace(/\s+/g,'-')); setErr(''); setMsg(''); }} />
        <Button
          onClick={async () => {
            try {
              setErr(''); setMsg('');
              const c = code.trim();
              if (!c) { setErr('Vul een code in.'); return; }
              await set(ref(database, `invites/custom/${c}`), { team, createdAt: Date.now() });
              try { await navigator.clipboard.writeText(link); setMsg('Link opgeslagen en gekopieerd.'); }
              catch { prompt('Kopieer de link:', link); setMsg('Link opgeslagen.'); }
            } catch {
              setErr('Opslaan mislukt.');
            }
          }}
        >Genereer & Kopieer</Button>
      </div>
      {err && <Text size="sm" c="red">{err}</Text>}
      {msg && <Text size="sm" c="green">{msg}</Text>}
      <div className="flex gap-2 items-center">
        <input className="input flex-1" readOnly value={link} />
        <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(link); } catch { prompt('Kopieer de link:', link); } }}>Kopieer</Button>
      </div>
    </div>
  );
}