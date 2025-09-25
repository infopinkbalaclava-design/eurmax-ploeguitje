import React, { useState, useEffect } from 'react';
import { Paper, Text, TextInput, Button, Stack } from '@mantine/core';

export default function SignUp({ onSignUp, teamFromUrl }) {
  const [name, setName] = useState('');
  const [team, setTeam] = useState(teamFromUrl || '');
  const [password, setPassword] = useState('');

  useEffect(() => {
    // Get team from URL parameters if not passed as prop
    if (!teamFromUrl) {
      const params = new URLSearchParams(window.location.search);
      const teamParam = params.get('team');
      if (teamParam) {
        setTeam(decodeURIComponent(teamParam));
      }
    }
  }, [teamFromUrl]);

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !team || !password) return;
    onSignUp({ name, team, password });
  };

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        maxWidth: 360,
        margin: '0 auto',
        backgroundColor: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 8px rgba(0,130,110,0.08)',
        padding: '1.5rem',
        marginTop: '2rem'
      }}
    >
      <Stack gap="lg">
        <Text 
          size="xl"
          style={{ 
            color: '#00826e', 
            textAlign: 'center',
            fontWeight: 600
          }}
        >
          Account aanmaken
        </Text>
        <TextInput
          placeholder="Naam"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <TextInput
          placeholder="Team"
          value={team}
          onChange={e => setTeam(e.target.value)}
          required
          readOnly={Boolean(teamFromUrl || new URLSearchParams(window.location.search).get('team'))}
          styles={{
            input: { 
              borderColor: '#00826e',
              backgroundColor: team ? 'rgba(0,0,0,0.03)' : '#fff'
            }
          }}
        />
        <TextInput
          type="password"
          placeholder="Wachtwoord"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <Button
          type="submit"
          fullWidth
          style={{ 
            backgroundColor: '#00826e',
            color: '#fff',
            fontWeight: 600,
            padding: '12px'
          }}
          styles={{
            root: { '&:hover': { backgroundColor: '#006f5c' } }
          }}
        >
          Account maken
        </Button>
      </Stack>
    </Paper>
  );
}
