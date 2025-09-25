import React, { useMemo, useState } from 'react';
import { Button, Paper, Text, Group } from '@mantine/core';

export default function EmailLogin({ onLogin, onBack, users = [] }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const personalAccounts = useMemo(() => {
    return (Array.isArray(users) ? users : [])
      .filter(u => !!u && (!!u.password || !!u.email))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [users]);

  const handleLogin = () => {
    const em = (email || '').trim().toLowerCase();
    if (!em || !em.includes('@')) { setError('Vul je e-mailadres in.'); return; }
    const local = em.split('@')[0];
    const u = Array.isArray(users) ? users.find(x => (x.name || '').toLowerCase() === local) : null;
    if (!u || !u.password) { setError('Geen persoonlijk account gevonden voor dit emailadres.'); return; }
    if (!password) { setError('Voer je wachtwoord in.'); return; }
    if (u.password !== password) { setError('Onjuist wachtwoord.'); return; }
    setError('');
    onLogin(em);
  };

  return (
    <main className="layout-max layout-stack" style={{ paddingTop: 'clamp(2rem, 5vw, 3rem)', paddingBottom: 'clamp(2rem, 5vw, 3rem)' }}>
      <Paper className="card card-responsive" component="section" aria-labelledby="email-login-heading">
        <Text id="email-login-heading" size="xl" style={{ color: 'var(--brand-700)', fontWeight: 600, marginBottom: 16 }}>
          Login met e-mail
        </Text>
        <div className="layout-stack layout-stack--tight">
          <input
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(''); }}
            placeholder="jouwnaam@euramax.eu"
            className="input"
            style={{ fontWeight: 600 }}
            autoComplete="email"
          />
          <input
            type="password"
            value={password}
            onChange={e => { setPassword(e.target.value); setError(''); }}
            placeholder="Wachtwoord"
            className="input"
            autoComplete="current-password"
          />
          {error && <Text color="red" style={{ marginTop: 4 }}>{error}</Text>}
          <Group gap="sm" wrap="wrap" style={{ marginTop: 8 }}>
            <Button style={{ background: 'var(--brand)', color: '#fff', fontWeight: 600, borderRadius: 'var(--radius)' }} onClick={handleLogin}>
              Login
            </Button>
            <Button variant="outline" style={{ borderColor: 'var(--brand)', color: 'var(--brand)', fontWeight: 600, borderRadius: 'var(--radius)' }} onClick={onBack}>
              Terug naar homepage
            </Button>
          </Group>
        </div>

        <div className="card-muted" style={{ marginTop: '1.5rem' }}>
          <Text size="sm" style={{ color: 'var(--brand-700)', fontWeight: 700 }}>Gebruikers met persoonlijk account</Text>
          {personalAccounts.length === 0 ? (
            <div style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Nog geen persoonlijke accounts.</div>
          ) : (
            <div className="wrap-group" style={{ marginTop: 10 }}>
              {personalAccounts.map(u => (
                <button
                  key={u.name}
                  className="btn"
                  title={u.email || `${u.name}@euramax.eu`}
                  onClick={() => setEmail((u.email || `${u.name}@euramax.eu`))}
                  style={{ paddingBlock: '0.4rem', paddingInline: '0.9rem', borderRadius: '999px' }}
                >
                  {u.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </Paper>
    </main>
  );
}
