import React, { useState } from 'react';
import { Paper, Text, TextInput, Textarea, Button, Stack, SimpleGrid } from '@mantine/core';
import Container from './layout/Container';

export default function ProfileEdit({ user, onSave }) {
  const [name, setName] = useState(user?.name || '');
  const [team, setTeam] = useState(user?.team || '');
  const [preferences, setPreferences] = useState(user?.preferences || '');

  const handleSubmit = e => {
    e.preventDefault();
    onSave({ ...user, name, team, preferences });
  };

  return (
    <Container size="lg">
      <Paper
        component="form"
        onSubmit={handleSubmit}
        style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 8px rgba(0,130,110,0.08)',
          padding: 'clamp(1.5rem, 4vw, 3rem)',
          margin: '2rem auto',
        }}
      >
        <Stack gap="lg">
          <Text
            size="xl"
            style={{
              color: '#00826e',
              textAlign: 'center',
              fontWeight: 600,
              fontSize: 'clamp(1.25rem, 4vw, 1.875rem)',
              marginBottom: '1rem'
            }}
          >
            Profiel bewerken
          </Text>

          <SimpleGrid
            cols={{ base: 1, md: 2 }}
            spacing="lg"
            style={{ width: '100%' }}
          >
            <TextInput
              label="Naam"
              placeholder="Naam"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              styles={{
                input: {
                  borderColor: '#00826e',
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)'
                },
                label: {
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                  fontWeight: 600,
                  marginBottom: '0.5rem'
                }
              }}
            />

            <TextInput
              label="Team"
              placeholder="Team"
              value={team}
              onChange={e => setTeam(e.target.value)}
              required
              styles={{
                input: {
                  borderColor: '#00826e',
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)'
                },
                label: {
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                  fontWeight: 600,
                  marginBottom: '0.5rem'
                }
              }}
            />
          </SimpleGrid>

          <Textarea
            label="Voorkeuren"
            placeholder="Voorkeuren"
            value={preferences}
            onChange={e => setPreferences(e.target.value)}
            minRows={4}
            styles={{
              input: {
                borderColor: '#00826e',
                fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                resize: 'vertical'
              },
              label: {
                fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                fontWeight: 600,
                marginBottom: '0.5rem'
              }
            }}
          />

          <Button
            type="submit"
            size="lg"
            style={{
              backgroundColor: '#00826e',
              color: '#fff',
              fontWeight: 600,
              fontSize: 'clamp(0.875rem, 2vw, 1rem)',
              padding: 'clamp(0.75rem, 2vw, 1rem) clamp(1.5rem, 4vw, 2rem)',
              alignSelf: 'center',
              minWidth: '200px'
            }}
          >
            Opslaan
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}
