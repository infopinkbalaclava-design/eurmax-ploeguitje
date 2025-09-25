import React from 'react';
import { Paper, Text, Button, Group, Stack, SimpleGrid } from '@mantine/core';
import { IconLogout, IconSettings } from '@tabler/icons-react';
import Container from './layout/Container';
import Grid from './layout/Grid';

export default function UserDashboard({ user, users = [], onLogout, onAdminClick, onGoToTeam, onGoToTeamPage }) {
  // Filter users in the same team
  const teamMembers = Array.isArray(users)
    ? users.filter(u => u.team === user.team)
    : [];

  return (
    <Container size="xl">
      <Paper
        className="card card-responsive p-4 md:p-6 lg:p-8"
        style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          boxShadow: '0 2px 8px rgba(0,130,110,0.08)'
        }}
      >
        <Stack gap="lg">
          <Group justify="space-between" align="flex-start" wrap="wrap">
            <div className="flex-1 min-w-0">
              <Text
                size="xl"
                className="text-primary font-semibold"
                style={{
                  fontSize: 'clamp(1.25rem, 4vw, 1.875rem)',
                  lineHeight: 1.2
                }}
              >
                Welkom, {user?.name || user?.id}!
              </Text>
              <Text
                size="sm"
                className="text-muted mt-2"
                style={{
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)',
                  lineHeight: 1.4
                }}
              >
                Hier kun je je voorkeuren beheren en uitjes bekijken.
              </Text>
            </div>
            <Group gap="sm" wrap="wrap" className="flex-shrink-0">
              {onAdminClick && (
                <Button
                  variant="outline"
                  onClick={onAdminClick}
                  leftSection={<IconSettings size={16} />}
                  className="border-primary text-primary font-semibold rounded"
                  size="md"
                >
                  Admin Panel
                </Button>
              )}
              <Button
                variant="filled"
                onClick={onLogout}
                leftSection={<IconLogout size={16} />}
                className="bg-primary font-semibold rounded"
                size="md"
              >
                Uitloggen
              </Button>
            </Group>
          </Group>

          <Group gap="md" wrap="wrap">
            {onGoToTeam && (
              <Button
                variant="light"
                onClick={() => onGoToTeam(user?.team)}
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: 'var(--radius)',
                  borderColor: 'var(--brand)',
                  color: 'var(--brand)'
                }}
                size="md"
              >
                Ga naar teamoverzicht
              </Button>
            )}

            {onGoToTeamPage && user?.team && (
              <Button
                variant="default"
                onClick={() => onGoToTeamPage()}
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: 'var(--radius)',
                  borderColor: 'var(--brand)',
                  color: 'var(--brand-700)'
                }}
                size="md"
              >
                Open Team Page
              </Button>
            )}
          </Group>

          {/* Show team members */}
          <Paper className="p-4 md:p-6 bg-secondary rounded-md border">
            <Text
              size="md"
              className="text-primary font-semibold mb-4"
              style={{
                fontSize: 'clamp(1rem, 2.5vw, 1.125rem)'
              }}
            >
              Teamleden ({teamMembers.length})
            </Text>
            {teamMembers.length > 0 ? (
              <Grid cols={12} gap="md" className="w-full">
                {teamMembers.map(member => (
                  <div
                    key={member.name}
                    className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 p-3 md:p-4 bg-white rounded border hover:shadow-md transition-shadow"
                  >
                    <Text
                      size="sm"
                      className="text-black font-medium"
                      style={{
                        fontSize: 'clamp(0.875rem, 2vw, 1rem)'
                      }}
                    >
                      {member.name} {member.isAdmin ? '(Admin)' : ''}
                    </Text>
                  </div>
                ))}
              </Grid>
            ) : (
              <Text
                size="sm"
                className="text-muted"
                style={{
                  fontSize: 'clamp(0.875rem, 2vw, 1rem)'
                }}
              >
                Geen teamleden gevonden.
              </Text>
            )}
          </Paper>
        </Stack>
      </Paper>
    </Container>
  );
}
