import React from 'react';
import { 
  Paper, 
  Text, 
  Button, 
  Group, 
  Stack, 
  SimpleGrid, 
  Card,
  Avatar,
  Badge,
  ActionIcon,
  Progress
} from '@mantine/core';
import { 
  IconLogout, 
  IconSettings, 
  IconUsers, 
  IconCalendar,
  IconTrophy,
  IconHeart,
  IconArrowRight,
  IconBell
} from '@tabler/icons-react';
import Container from './layout/Container';

export default function EnhancedUserDashboard({ 
  user, 
  users = [], 
  onLogout, 
  onAdminClick, 
  onGoToTeam, 
  onGoToTeamPage 
}) {
  // Filter users in the same team
  const teamMembers = Array.isArray(users)
    ? users.filter(u => u.team === user.team)
    : [];

  // Mock data for enhanced dashboard
  const stats = {
    totalActivities: 12,
    completedActivities: 8,
    teamRanking: 2,
    favoriteActivities: ['Restaurant', 'Bowling', 'Escape Room']
  };

  const upcomingActivities = [
    { id: 1, title: 'Team Dinner', date: '2025-09-30', type: 'Eten' },
    { id: 2, title: 'Bowling Night', date: '2025-10-05', type: 'Fun' },
    { id: 3, title: 'Coffee Meet', date: '2025-10-10', type: 'Drinken' }
  ];

  const completionPercentage = Math.round((stats.completedActivities / stats.totalActivities) * 100);

  return (
    <Container size="xl">
      <Stack gap="xl" style={{ paddingTop: 'var(--spacing-2xl)' }}>
        {/* Header Section */}
        <Paper
          className="card"
          style={{
            background: 'linear-gradient(135deg, var(--brand-500), var(--brand-600))',
            color: 'white',
            padding: 'var(--spacing-2xl)',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <div 
            style={{ 
              position: 'absolute',
              top: -20,
              right: -20,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.1)',
              zIndex: 0
            }}
          />
          
          <Group justify="space-between" align="center" wrap="wrap" style={{ position: 'relative', zIndex: 1 }}>
            <Group gap="lg" align="center">
              <Avatar
                size={80}
                radius="50%"
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '3px solid rgba(255,255,255,0.3)'
                }}
              >
                <IconUsers size={32} />
              </Avatar>
              
              <div>
                <Text
                  size="2xl"
                  style={{
                    fontWeight: 700,
                    marginBottom: 'var(--spacing-xs)'
                  }}
                >
                  Welkom terug, {user?.name || user?.id}!
                </Text>
                <Group gap="md">
                  <Badge
                    variant="light"
                    style={{
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      border: '1px solid rgba(255,255,255,0.3)'
                    }}
                  >
                    Team {user?.team}
                  </Badge>
                  {user?.isAdmin && (
                    <Badge
                      variant="light"
                      style={{
                        background: 'rgba(255,255,255,0.2)',
                        color: 'white',
                        border: '1px solid rgba(255,255,255,0.3)'
                      }}
                    >
                      Admin
                    </Badge>
                  )}
                </Group>
              </div>
            </Group>

            <Group gap="sm">
              <ActionIcon
                variant="subtle"
                size="lg"
                style={{ color: 'white' }}
              >
                <IconBell size={24} />
              </ActionIcon>
              
              {onAdminClick && (
                <Button
                  variant="white"
                  leftSection={<IconSettings size={18} />}
                  onClick={onAdminClick}
                  style={{
                    color: 'var(--brand-600)',
                    fontWeight: 600
                  }}
                >
                  Admin
                </Button>
              )}
              
              <Button
                variant="subtle"
                leftSection={<IconLogout size={18} />}
                onClick={onLogout}
                style={{
                  color: 'white',
                  border: '1px solid rgba(255,255,255,0.3)'
                }}
              >
                Uitloggen
              </Button>
            </Group>
          </Group>
        </Paper>

        {/* Stats Cards */}
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg">
          <Card className="card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <Stack gap="sm" align="center">
              <div 
                style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: '50%', 
                  background: 'var(--brand-100)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconCalendar size={24} color="var(--brand-600)" />
              </div>
              <div>
                <Text size="2xl" style={{ fontWeight: 700, color: 'var(--text)' }}>
                  {stats.totalActivities}
                </Text>
                <Text size="sm" style={{ color: 'var(--text-secondary)' }}>
                  Totale Activiteiten
                </Text>
              </div>
            </Stack>
          </Card>

          <Card className="card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <Stack gap="sm" align="center">
              <div 
                style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: '50%', 
                  background: 'var(--success)20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconHeart size={24} color="var(--success)" />
              </div>
              <div>
                <Text size="2xl" style={{ fontWeight: 700, color: 'var(--text)' }}>
                  {stats.completedActivities}
                </Text>
                <Text size="sm" style={{ color: 'var(--text-secondary)' }}>
                  Voltooid
                </Text>
              </div>
            </Stack>
          </Card>

          <Card className="card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <Stack gap="sm" align="center">
              <div 
                style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: '50%', 
                  background: 'var(--warning)20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconTrophy size={24} color="var(--warning)" />
              </div>
              <div>
                <Text size="2xl" style={{ fontWeight: 700, color: 'var(--text)' }}>
                  #{stats.teamRanking}
                </Text>
                <Text size="sm" style={{ color: 'var(--text-secondary)' }}>
                  Team Ranking
                </Text>
              </div>
            </Stack>
          </Card>

          <Card className="card" style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <Stack gap="sm" align="center">
              <div 
                style={{ 
                  width: 50, 
                  height: 50, 
                  borderRadius: '50%', 
                  background: 'var(--info)20',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <IconUsers size={24} color="var(--info)" />
              </div>
              <div>
                <Text size="2xl" style={{ fontWeight: 700, color: 'var(--text)' }}>
                  {teamMembers.length}
                </Text>
                <Text size="sm" style={{ color: 'var(--text-secondary)' }}>
                  Teamleden
                </Text>
              </div>
            </Stack>
          </Card>
        </SimpleGrid>

        {/* Progress Section */}
        <Card className="card" style={{ padding: 'var(--spacing-2xl)' }}>
          <Group justify="space-between" align="center" style={{ marginBottom: 'var(--spacing-lg)' }}>
            <div>
              <Text size="lg" style={{ fontWeight: 600, color: 'var(--text)' }}>
                Activiteiten Voortgang
              </Text>
              <Text size="sm" style={{ color: 'var(--text-secondary)' }}>
                {stats.completedActivities} van {stats.totalActivities} activiteiten voltooid
              </Text>
            </div>
            <Text 
              size="xl" 
              style={{ 
                fontWeight: 700, 
                color: 'var(--brand-600)' 
              }}
            >
              {completionPercentage}%
            </Text>
          </Group>
          
          <Progress 
            value={completionPercentage} 
            color="var(--brand-500)"
            size="lg"
            radius="xl"
            style={{ marginBottom: 'var(--spacing-md)' }}
          />
          
          <Group gap="xs" wrap="wrap">
            {stats.favoriteActivities.map((activity, index) => (
              <Badge
                key={index}
                variant="light"
                color="var(--brand-600)"
                style={{ fontSize: '0.75rem' }}
              >
                {activity}
              </Badge>
            ))}
          </Group>
        </Card>

        {/* Quick Actions & Upcoming Activities */}
        <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
          {/* Quick Actions */}
          <Card className="card" style={{ padding: 'var(--spacing-2xl)' }}>
            <Text 
              size="lg" 
              style={{ 
                fontWeight: 600, 
                color: 'var(--text)',
                marginBottom: 'var(--spacing-lg)' 
              }}
            >
              Snelle Acties
            </Text>
            
            <Stack gap="md">
              <Button
                variant="light"
                size="md"
                fullWidth
                leftSection={<IconUsers size={18} />}
                rightSection={<IconArrowRight size={16} />}
                onClick={onGoToTeam}
                style={{
                  justifyContent: 'space-between',
                  height: 50,
                  fontWeight: 500
                }}
              >
                Bekijk Team
              </Button>
              
              <Button
                variant="light"
                size="md"
                fullWidth
                leftSection={<IconCalendar size={18} />}
                rightSection={<IconArrowRight size={16} />}
                onClick={onGoToTeamPage}
                style={{
                  justifyContent: 'space-between',
                  height: 50,
                  fontWeight: 500
                }}
              >
                Plan Activiteit
              </Button>
            </Stack>
          </Card>

          {/* Upcoming Activities */}
          <Card className="card" style={{ padding: 'var(--spacing-2xl)' }}>
            <Text 
              size="lg" 
              style={{ 
                fontWeight: 600, 
                color: 'var(--text)',
                marginBottom: 'var(--spacing-lg)' 
              }}
            >
              Komende Activiteiten
            </Text>
            
            <Stack gap="md">
              {upcomingActivities.map((activity) => (
                <Group
                  key={activity.id}
                  justify="space-between"
                  align="center"
                  style={{
                    padding: 'var(--spacing-md)',
                    background: 'var(--bg-muted)',
                    borderRadius: 'var(--radius)',
                    border: '1px solid var(--border-light)'
                  }}
                >
                  <div>
                    <Text 
                      size="sm" 
                      style={{ 
                        fontWeight: 600, 
                        color: 'var(--text)' 
                      }}
                    >
                      {activity.title}
                    </Text>
                    <Text 
                      size="xs" 
                      style={{ 
                        color: 'var(--text-secondary)' 
                      }}
                    >
                      {new Date(activity.date).toLocaleDateString('nl-NL')}
                    </Text>
                  </div>
                  <Badge
                    variant="light"
                    size="sm"
                    color="var(--brand-600)"
                  >
                    {activity.type}
                  </Badge>
                </Group>
              ))}
            </Stack>
          </Card>
        </SimpleGrid>
      </Stack>
    </Container>
  );
}