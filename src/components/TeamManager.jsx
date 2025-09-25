import React, { useState } from 'react';
import { Paper, Text, TextInput, Button, Stack, List, Group } from '@mantine/core';
import { IconUsers, IconPlus, IconUserPlus } from '@tabler/icons-react';

export default function TeamManager({ teams, onJoin }) {
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const handleJoin = () => {
    // teams can be array of strings or objects
    const teamNames = Array.isArray(teams)
      ? teams.map(t => typeof t === 'string' ? t : t.name)
      : [];
    if (teamNames.includes(inviteCode)) {
      setError('');
      onJoin(inviteCode);
    } else {
      setError('Ongeldige uitnodigingscode');
    }
  };

  return (
    <Paper 
      style={{ 
        maxWidth: 400, 
        margin: '2rem auto', 
        backgroundColor: '#fff', 
        borderRadius: 18, 
        padding: 32 
      }}
    >
      <Stack gap="lg">
        <Text size="xl" style={{ color: '#00826e', fontWeight: 600 }}>
          Teambeheer
        </Text>
        <Stack gap="sm">
          <TextInput 
            placeholder="Uitnodigingscode" 
            value={inviteCode} 
            onChange={e => setInviteCode(e.target.value)} 
            onKeyDown={e => {
              if (e.key === 'Enter' && inviteCode.trim()) {
                e.preventDefault();
                handleJoin();
              }
            }}
            styles={{
              input: { borderColor: '#00826e' }
            }}
            error={error}
          />
          <Button 
            onClick={handleJoin}
            leftSection={<IconUserPlus size={16} />}
            style={{ 
              backgroundColor: '#00826e', 
              color: '#fff',
              fontWeight: 600 
            }}
          >
            Team joinen
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
