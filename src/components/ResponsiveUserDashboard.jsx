/**
 * Enhanced Responsive UserDashboard with Modern Design
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Container,
  Grid,
  Card,
  Text,
  Title,
  Button,
  Group,
  Stack,
  Avatar,
  Badge,
  ActionIcon,
  SimpleGrid,
  Box,
  Progress,
  ThemeIcon,
  Divider,
  Paper,
  Tooltip,
  Menu,
  Alert,
  Center,
  RingProgress,
  Transition
} from '@mantine/core';
import {
  IconLogout,
  IconSettings,
  IconUser,
  IconUsers,
  IconActivity,
  IconCalendarEvent,
  IconTrendingUp,
  IconBell,
  IconChevronRight,
  IconDots,
  IconEdit,
  IconShield,
  IconTarget,
  IconClock,
  IconHeart,
  IconStar,
  IconTrophy,
  IconArrowRight
} from '@tabler/icons-react';
import { TrackedPageWrapper } from './SmartNavigation';
import { useNavigationTracker } from '../utils/navigationTracker';
import { glassmorphism, responsiveText, shadows, gradient, responsiveCols, animations } from '../utils/responsive';

// Quick Action Card Component
const QuickActionCard = ({ icon, title, description, color = 'teal', onClick, badge = null }) => (
  <Card
    onClick={onClick}
    sx={(theme) => ({
      ...glassmorphism(0.08, 12),
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: shadows.lg,
        borderColor: `rgba(${theme.colors[color][4]}, 0.4)`
      },
      position: 'relative'
    })}
  >
    <Group position="apart" align="flex-start">
      <Stack spacing="sm" sx={{ flex: 1 }}>
        <Group spacing="sm">
          <ThemeIcon
            size={40}
            radius="xl"
            sx={(theme) => ({
              background: gradient('135deg', [theme.colors[color][4], theme.colors[color][6]]),
              boxShadow: shadows.sm
            })}
          >
            {icon}
          </ThemeIcon>
          {badge && (
            <Badge
              size="sm"
              variant="light"
              color={color}
              sx={{ borderRadius: 20 }}
            >
              {badge}
            </Badge>
          )}
        </Group>
        
        <Stack spacing="xs">
          <Text weight={600} size="md" color="dark.6">
            {title}
          </Text>
          <Text size="sm" color="dimmed" lineClamp={2}>
            {description}
          </Text>
        </Stack>
      </Stack>
      
      <ActionIcon
        size="sm"
        variant="light"
        color={color}
        sx={{ marginTop: 4 }}
      >
        <IconChevronRight size={16} />
      </ActionIcon>
    </Group>
  </Card>
);

// Stats Card Component
const StatsCard = ({ icon, title, value, subtitle, color = 'teal', progress = null }) => (
  <Card
    sx={(theme) => ({
      ...glassmorphism(0.06, 8),
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: gradient('90deg', [theme.colors[color][4], theme.colors[color][6]])
      }
    })}
  >
    <Group position="apart" align="flex-start" mb="md">
      <ThemeIcon
        size={36}
        radius="xl"
        sx={(theme) => ({
          background: `rgba(${theme.colors[color][4]}, 0.1)`,
          color: theme.colors[color][6]
        })}
      >
        {icon}
      </ThemeIcon>
    </Group>
    
    <Stack spacing="xs">
      <Title
        order={2}
        sx={(theme) => ({
          ...responsiveText('xl'),
          color: theme.colors[color][6],
          fontWeight: 700
        })}
      >
        {value}
      </Title>
      <Text size="sm" weight={500} color="dark.6">
        {title}
      </Text>
      {subtitle && (
        <Text size="xs" color="dimmed">
          {subtitle}
        </Text>
      )}
      {progress !== null && (
        <Progress
          value={progress}
          color={color}
          size="sm"
          radius="xl"
          mt="xs"
        />
      )}
    </Stack>
  </Card>
);

// Team Member Avatar Component
const TeamMemberAvatar = ({ member, size = 'md' }) => (
  <Tooltip label={member.name || member.id} position="top">
    <Avatar
      size={size}
      radius="xl"
      sx={(theme) => ({
        border: `2px solid ${theme.colors.teal[3]}`,
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'scale(1.1)',
          boxShadow: shadows.md
        }
      })}
    >
      {(member.name || member.id || '?').charAt(0).toUpperCase()}
    </Avatar>
  </Tooltip>
);

export default function ResponsiveUserDashboard({ 
  user, 
  users = [], 
  onLogout, 
  onAdminClick, 
  onGoToTeam, 
  onGoToTeamPage,
  recentActivities = [],
  stats = {},
  navigationOverrides = {}
}) {
  const [mounted, setMounted] = useState(false);
  const { trackPageVisit, updateUserState } = useNavigationTracker();

  const navigationProps = useMemo(() => ({
    showBack: false,
    showHome: true,
    customHomeText: 'Dashboard',
    ...(navigationOverrides.navigationProps || {})
  }), [navigationOverrides]);

  useEffect(() => {
    setMounted(true);
    trackPageVisit('User Dashboard', '/dashboard', { 
      userId: user?.id,
      teamId: user?.team 
    });

    // Update user state
    updateUserState({
      isAuthenticated: true,
      userId: user?.id,
      teamId: user?.team
    });
  }, [trackPageVisit, updateUserState, user]);

  // Filter users in the same team
  const teamMembers = Array.isArray(users)
    ? users.filter(u => u.team === user.team)
    : [];

  // Mock stats if not provided
  const dashboardStats = {
    totalActivities: stats.totalActivities || 12,
    completedEvents: stats.completedEvents || 8,
    teamRank: stats.teamRank || 2,
    engagementScore: stats.engagementScore || 85,
    ...stats
  };

  const quickActions = [
    {
      icon: <IconActivity size={20} />,
      title: 'Nieuwe Activiteit',
      description: 'Start een nieuwe team activiteit of uitje',
      color: 'teal',
      onClick: onGoToTeam,
      badge: 'Nieuw'
    },
    {
      icon: <IconUsers size={20} />,
      title: 'Team Overzicht',
      description: 'Bekijk je team leden en statistieken',
      color: 'blue',
      onClick: onGoToTeamPage
    },
    {
      icon: <IconCalendarEvent size={20} />,
      title: 'Agenda',
      description: 'Bekijk geplande evenementen en deadlines',
      color: 'violet',
      onClick: () => console.log('Calendar clicked')
    },
    {
      icon: <IconSettings size={20} />,
      title: 'Instellingen',
      description: 'Beheer je profiel en voorkeuren',
      color: 'gray',
      onClick: () => console.log('Settings clicked')
    }
  ];

  return (
    <TrackedPageWrapper
      pageName="User Dashboard"
      pageUrl="/dashboard"
      showNavigation={true}
      navigationProps={navigationProps}
      navigationOverrides={navigationOverrides}
      sx={{
        background: gradient('135deg', [
          'rgba(0,130,110,0.06)',
          'rgba(0,150,130,0.08)',
          'rgba(0,130,110,0.04)'
        ])
      }}
    >
      <Container size="xl">
        <Transition
          mounted={mounted}
          transition="slide-up"
          duration={500}
          timingFunction="ease-out"
        >
          {(styles) => (
            <div style={styles}>
              {/* Header Section */}
              <Paper
                sx={(theme) => ({
                  ...glassmorphism(0.1, 16),
                  padding: theme.spacing.xl,
                  borderRadius: theme.radius.xl,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  marginBottom: theme.spacing.xl,
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '4px',
                    background: gradient('90deg', [theme.colors.teal[5], theme.colors.cyan[5]]),
                    borderRadius: '24px 24px 0 0'
                  }
                })}
              >
                <Group position="apart" align="center" mb="lg">
                  <Group spacing="lg">
                    <Avatar
                      size={64}
                      radius="xl"
                      sx={(theme) => ({
                        background: gradient('135deg', [theme.colors.teal[4], theme.colors.cyan[6]]),
                        boxShadow: shadows.lg,
                        [theme.fn.smallerThan('sm')]: {
                          size: 48
                        }
                      })}
                    >
                      <IconUser size={32} color="white" />
                    </Avatar>

                    <Stack spacing="xs">
                      <Title
                        order={1}
                        sx={(theme) => ({
                          ...responsiveText('2xl'),
                          background: gradient('45deg', [theme.colors.teal[6], theme.colors.cyan[6]]),
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent',
                          fontWeight: 700
                        })}
                      >
                        Welkom, {user?.name || user?.id}!
                      </Title>
                      <Group spacing="sm">
                        <Badge variant="light" color="teal" size="md">
                          {user?.team || 'Team Member'}
                        </Badge>
                        <Text size="sm" color="dimmed">
                          Laatste login: vandaag
                        </Text>
                      </Group>
                    </Stack>
                  </Group>

                  {/* User Menu */}
                  <Menu shadow="lg" position="bottom-end">
                    <Menu.Target>
                      <ActionIcon
                        size="lg"
                        variant="light"
                        sx={{
                          ...glassmorphism(0.1, 8),
                          border: '1px solid rgba(255, 255, 255, 0.2)'
                        }}
                      >
                        <IconDots size={18} />
                      </ActionIcon>
                    </Menu.Target>

                    <Menu.Dropdown>
                      <Menu.Item icon={<IconEdit size={16} />}>
                        Profiel bewerken
                      </Menu.Item>
                      <Menu.Item icon={<IconSettings size={16} />}>
                        Instellingen
                      </Menu.Item>
                      {onAdminClick && (
                        <Menu.Item icon={<IconShield size={16} />} onClick={onAdminClick}>
                          Admin Panel
                        </Menu.Item>
                      )}
                      <Menu.Divider />
                      <Menu.Item 
                        icon={<IconLogout size={16} />} 
                        color="red"
                        onClick={onLogout}
                      >
                        Uitloggen
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Group>

                {/* Welcome Message */}
                <Alert
                  variant="light"
                  color="teal"
                  sx={(theme) => ({
                    ...glassmorphism(0.05, 6),
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: theme.radius.lg
                  })}
                >
                  <Text size="sm">
                    🎉 Welkom bij je persoonlijke dashboard! Hier kun je al je team activiteiten beheren en je voortgang bijhouden.
                  </Text>
                </Alert>
              </Paper>

              {/* Stats Section */}
              <SimpleGrid cols={responsiveCols({ base: 2, md: 4 })} spacing="lg" mb="xl">
                <StatsCard
                  icon={<IconActivity size={20} />}
                  title="Activiteiten"
                  value={dashboardStats.totalActivities}
                  subtitle="Dit jaar"
                  color="teal"
                  progress={75}
                />
                <StatsCard
                  icon={<IconTarget size={20} />}
                  title="Voltooid"
                  value={dashboardStats.completedEvents}
                  subtitle="Events afgerond"
                  color="green"
                  progress={85}
                />
                <StatsCard
                  icon={<IconTrophy size={20} />}
                  title="Team Rank"
                  value={`#${dashboardStats.teamRank}`}
                  subtitle="Van alle teams"
                  color="yellow"
                />
                <StatsCard
                  icon={<IconHeart size={20} />}
                  title="Engagement"
                  value={`${dashboardStats.engagementScore}%`}
                  subtitle="Team betrokkenheid"
                  color="pink"
                  progress={dashboardStats.engagementScore}
                />
              </SimpleGrid>

              {/* Quick Actions Grid */}
              <Paper
                sx={(theme) => ({
                  ...glassmorphism(0.08, 12),
                  padding: theme.spacing.xl,
                  borderRadius: theme.radius.xl,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  marginBottom: theme.spacing.xl
                })}
              >
                <Group position="apart" mb="lg">
                  <Title
                    order={3}
                    sx={(theme) => ({
                      ...responsiveText('xl'),
                      color: theme.colors.teal[6],
                      fontWeight: 600
                    })}
                  >
                    <IconStar size={24} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Snelle Acties
                  </Title>
                </Group>

                <SimpleGrid cols={responsiveCols({ base: 1, md: 2 })} spacing="md">
                  {quickActions.map((action, index) => (
                    <QuickActionCard key={index} {...action} />
                  ))}
                </SimpleGrid>
              </Paper>

              {/* Team Members & Recent Activity */}
              <Grid>
                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Card
                    sx={(theme) => ({
                      ...glassmorphism(0.08, 12),
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: theme.radius.xl,
                      padding: theme.spacing.xl,
                      height: '100%'
                    })}
                  >
                    <Group position="apart" mb="lg">
                      <Title
                        order={4}
                        sx={(theme) => ({
                          ...responsiveText('lg'),
                          color: theme.colors.blue[6],
                          fontWeight: 600
                        })}
                      >
                        <IconUsers size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        Team Leden
                      </Title>
                      <Badge variant="light" color="blue">
                        {teamMembers.length} leden
                      </Badge>
                    </Group>

                    {teamMembers.length > 0 ? (
                      <Stack spacing="md">
                        <Group spacing="sm">
                          {teamMembers.slice(0, 8).map((member, index) => (
                            <TeamMemberAvatar key={index} member={member} />
                          ))}
                          {teamMembers.length > 8 && (
                            <Avatar size="md" radius="xl" color="gray">
                              +{teamMembers.length - 8}
                            </Avatar>
                          )}
                        </Group>
                        
                        <Button
                          variant="light"
                          color="blue"
                          rightIcon={<IconArrowRight size={16} />}
                          onClick={onGoToTeamPage}
                          radius="lg"
                        >
                          Bekijk alle leden
                        </Button>
                      </Stack>
                    ) : (
                      <Center py="xl">
                        <Stack spacing="sm" align="center">
                          <Text size="sm" color="dimmed" ta="center">
                            Nog geen teamleden gevonden
                          </Text>
                          <Button
                            variant="light"
                            color="blue"
                            size="sm"
                            onClick={onGoToTeamPage}
                          >
                            Team beheren
                          </Button>
                        </Stack>
                      </Center>
                    )}
                  </Card>
                </Grid.Col>

                <Grid.Col span={{ base: 12, md: 6 }}>
                  <Card
                    sx={(theme) => ({
                      ...glassmorphism(0.08, 12),
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: theme.radius.xl,
                      padding: theme.spacing.xl,
                      height: '100%'
                    })}
                  >
                    <Group position="apart" mb="lg">
                      <Title
                        order={4}
                        sx={(theme) => ({
                          ...responsiveText('lg'),
                          color: theme.colors.violet[6],
                          fontWeight: 600
                        })}
                      >
                        <IconClock size={20} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        Recente Activiteit
                      </Title>
                      <ActionIcon
                        variant="light"
                        color="violet"
                        size="sm"
                      >
                        <IconBell size={16} />
                      </ActionIcon>
                    </Group>

                    {recentActivities.length > 0 ? (
                      <Stack spacing="sm">
                        {recentActivities.slice(0, 5).map((activity, index) => (
                          <Group key={index} spacing="sm">
                            <Box
                              sx={(theme) => ({
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                background: theme.colors.violet[4]
                              })}
                            />
                            <Stack spacing="xs" sx={{ flex: 1 }}>
                              <Text size="sm" weight={500}>
                                {activity.title || `Activiteit ${index + 1}`}
                              </Text>
                              <Text size="xs" color="dimmed">
                                {activity.time || '2 uur geleden'}
                              </Text>
                            </Stack>
                          </Group>
                        ))}
                      </Stack>
                    ) : (
                      <Center py="xl">
                        <Text size="sm" color="dimmed" ta="center">
                          Nog geen recente activiteiten
                        </Text>
                      </Center>
                    )}
                  </Card>
                </Grid.Col>
              </Grid>
            </div>
          )}
        </Transition>
      </Container>
    </TrackedPageWrapper>
  );
}