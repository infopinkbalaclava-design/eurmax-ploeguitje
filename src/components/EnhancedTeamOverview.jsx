/**
 * Enhanced Team Overview Component with Responsive Design and Eye-catching Aesthetics
 */

import React, { useMemo, useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  Text,
  Title,
  Group,
  Stack,
  Badge,
  ActionIcon,
  Divider,
  Box,
  Progress,
  SimpleGrid,
  Avatar,
  Tooltip,
  Paper,
  Transition,
  RingProgress,
  ThemeIcon,
  Alert
} from '@mantine/core';
import {
  IconUsers,
  IconCalendar,
  IconTrendingUp,
  IconActivity,
  IconChartBar,
  IconHeart,
  IconCalendarEvent,
  IconStar,
  IconRefresh,
  IconAnalyze
} from '@tabler/icons-react';
import { TrackedPageWrapper } from './SmartNavigation';
import { useNavigationTracker } from '../utils/navigationTracker';
import { glassmorphism, responsiveText, shadows, gradient, responsiveCols } from '../utils/responsive';

// Date formatting utility
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('nl', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
}

// Stat Card Component
const StatCard = ({ icon, title, value, subtitle, color = 'teal', trend = null }) => (
  <Card
    sx={(theme) => ({
      ...glassmorphism(0.08, 12),
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      height: '100%',
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: shadows.lg,
        borderColor: `rgba(${theme.colors[color][4]}, 0.4)`
      }
    })}
  >
    <Group position="apart" align="flex-start" mb="md">
      <ThemeIcon
        size={48}
        radius="xl"
        sx={(theme) => ({
          background: gradient('135deg', [theme.colors[color][4], theme.colors[color][6]]),
          boxShadow: shadows.sm
        })}
      >
        {icon}
      </ThemeIcon>
      {trend && (
        <Badge
          size="sm"
          variant="light"
          color={trend > 0 ? 'green' : trend < 0 ? 'red' : 'gray'}
          sx={{ borderRadius: 20 }}
        >
          {trend > 0 ? '+' : ''}{trend}%
        </Badge>
      )}
    </Group>
    
    <Stack spacing="xs">
      <Title
        order={2}
        sx={(theme) => ({
          ...responsiveText('2xl'),
          background: gradient('45deg', [theme.colors[color][6], theme.colors[color][8]]),
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          fontWeight: 700
        })}
      >
        {value}
      </Title>
      <Text size="md" weight={600} color="dark.6">
        {title}
      </Text>
      {subtitle && (
        <Text size="sm" color="dimmed">
          {subtitle}
        </Text>
      )}
    </Stack>
  </Card>
);

// Activity Card Component
const ActivityCard = ({ activity, likes, rank }) => (
  <Card
    sx={(theme) => ({
      ...glassmorphism(0.06, 8),
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: theme.radius.md,
      padding: theme.spacing.md,
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateX(4px)',
        borderColor: theme.colors.teal[3]
      }
    })}
  >
    <Group position="apart">
      <Group spacing="sm">
        <Badge
          size="sm"
          variant="gradient"
          gradient={{ from: 'teal', to: 'cyan' }}
          sx={{ minWidth: 24 }}
        >
          #{rank}
        </Badge>
        <Text weight={500} sx={{ flex: 1 }}>
          {activity}
        </Text>
      </Group>
      <Group spacing="xs">
        <IconHeart size={16} color="#e74c3c" />
        <Text size="sm" weight={600} color="red.6">
          {likes}
        </Text>
      </Group>
    </Group>
  </Card>
);

export default function EnhancedTeamOverview({ 
  submissions = {}, 
  teamInfo = {},
  refreshData = null,
  navigationOverrides = {}
}) {
  const [mounted, setMounted] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { trackPageVisit } = useNavigationTracker();

  const navigationProps = useMemo(() => ({
    showBack: true,
    showHome: true,
    customBackText: 'Terug',
    customHomeText: 'Dashboard',
    ...(navigationOverrides.navigationProps || {})
  }), [navigationOverrides]);

  useEffect(() => {
    setMounted(true);
    trackPageVisit('Team Overview', '/team-overview', { 
      teamId: teamInfo?.id,
      submissionCount: Object.keys(submissions).length 
    });
  }, [trackPageVisit, teamInfo?.id, submissions]);

  // Calculate comprehensive statistics
  const stats = useMemo(() => {
    const dateCounts = {};
    const activityLikes = {};
    const userSubmissions = {};
    let totalSubmissions = 0;
    let totalActivities = 0;
    let totalLikes = 0;

    Object.entries(submissions).forEach(([userId, data]) => {
      if (!data) return;
      
      totalSubmissions++;
      userSubmissions[userId] = data;
      
      // Count dates
      const date = data.date;
      if (date) {
        dateCounts[date] = (dateCounts[date] || 0) + 1;
      }

      // Count activity likes
      if (data.activities && Array.isArray(data.activities)) {
        totalActivities += data.activities.length;
        data.activities.forEach(activity => {
          if (activity.likes) {
            totalLikes++;
            activityLikes[activity.name] = (activityLikes[activity.name] || 0) + 1;
          }
        });
      }
    });

    // Find most popular date
    const mostPopularDate = Object.entries(dateCounts)
      .sort(([,a], [,b]) => b - a)[0];

    // Find top activities
    const topActivities = Object.entries(activityLikes)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    // Calculate engagement rate
    const engagementRate = totalSubmissions > 0 ? 
      Math.round((totalLikes / totalSubmissions) * 100) : 0;

    return {
      totalSubmissions,
      totalActivities,
      totalLikes,
      engagementRate,
      mostPopularDate: mostPopularDate ? {
        date: formatDate(mostPopularDate[0]),
        count: mostPopularDate[1]
      } : null,
      topActivities,
      userSubmissions,
      averageActivitiesPerUser: totalSubmissions > 0 ? 
        Math.round((totalActivities / totalSubmissions) * 10) / 10 : 0
    };
  }, [submissions]);

  const handleRefresh = async () => {
    if (!refreshData || refreshing) return;
    
    setRefreshing(true);
    try {
      await refreshData();
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const hasData = stats.totalSubmissions > 0;

  return (
    <TrackedPageWrapper
      pageName="Team Overview"
      pageUrl="/team-overview"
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
                  <Stack spacing="xs">
                    <Title
                      order={1}
                      sx={(theme) => ({
                        ...responsiveText('3xl'),
                        background: gradient('45deg', [theme.colors.teal[6], theme.colors.cyan[6]]),
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800
                      })}
                    >
                      {teamInfo?.name || 'Team Overzicht'}
                    </Title>
                    <Text size="lg" color="dimmed">
                      {teamInfo?.description || 'Bekijk je team statistieken en activiteiten'}
                    </Text>
                  </Stack>

                  {refreshData && (
                    <Tooltip label="Ververs data">
                      <ActionIcon
                        size="lg"
                        onClick={handleRefresh}
                        loading={refreshing}
                        sx={(theme) => ({
                          ...glassmorphism(0.1, 8),
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          '&:hover': {
                            background: theme.colors.teal[1],
                            transform: 'rotate(180deg)'
                          }
                        })}
                      >
                        <IconRefresh size={20} />
                      </ActionIcon>
                    </Tooltip>
                  )}
                </Group>

                {/* Quick Stats */}
                <SimpleGrid cols={responsiveCols({ base: 2, md: 4 })} spacing="md">
                  <Group spacing="sm">
                    <IconUsers size={20} color="#00826e" />
                    <div>
                      <Text size="lg" weight={700} color="teal.6">
                        {stats.totalSubmissions}
                      </Text>
                      <Text size="xs" color="dimmed">Deelnemers</Text>
                    </div>
                  </Group>

                  <Group spacing="sm">
                    <IconActivity size={20} color="#00826e" />
                    <div>
                      <Text size="lg" weight={700} color="teal.6">
                        {stats.totalActivities}
                      </Text>
                      <Text size="xs" color="dimmed">Activiteiten</Text>
                    </div>
                  </Group>

                  <Group spacing="sm">
                    <IconHeart size={20} color="#e74c3c" />
                    <div>
                      <Text size="lg" weight={700} color="red.6">
                        {stats.totalLikes}
                      </Text>
                      <Text size="xs" color="dimmed">Likes</Text>
                    </div>
                  </Group>

                  <Group spacing="sm">
                    <IconTrendingUp size={20} color="#00826e" />
                    <div>
                      <Text size="lg" weight={700} color="teal.6">
                        {stats.engagementRate}%
                      </Text>
                      <Text size="xs" color="dimmed">Engagement</Text>
                    </div>
                  </Group>
                </SimpleGrid>
              </Paper>

              {!hasData ? (
                // No Data State
                <Alert
                  icon={<IconAnalyze size={16} />}
                  title="Nog geen data beschikbaar"
                  color="blue"
                  sx={(theme) => ({
                    ...glassmorphism(0.08, 12),
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    borderRadius: theme.radius.lg
                  })}
                >
                  Er zijn nog geen team inzendingen om weer te geven. 
                  Begin met het invullen van activiteiten om statistieken te zien!
                </Alert>
              ) : (
                // Data Content
                <>
                  {/* Main Statistics Cards */}
                  <SimpleGrid cols={responsiveCols({ base: 1, md: 2, lg: 4 })} spacing="lg" mb="xl">
                    <StatCard
                      icon={<IconUsers size={24} />}
                      title="Totaal Inzendingen"
                      value={stats.totalSubmissions}
                      subtitle="Team deelnames"
                      color="teal"
                    />

                    <StatCard
                      icon={<IconActivity size={24} />}
                      title="Gemiddelde Activiteiten"
                      value={stats.averageActivitiesPerUser}
                      subtitle="Per deelnemer"
                      color="cyan"
                    />

                    <StatCard
                      icon={<IconHeart size={24} />}
                      title="Engagement Rate"
                      value={`${stats.engagementRate}%`}
                      subtitle="Like percentage"
                      color="red"
                    />

                    <StatCard
                      icon={<IconCalendarEvent size={24} />}
                      title="Populairste Datum"
                      value={stats.mostPopularDate?.count || 0}
                      subtitle={stats.mostPopularDate?.date || 'Geen data'}
                      color="violet"
                    />
                  </SimpleGrid>

                  {/* Top Activities Section */}
                  {stats.topActivities.length > 0 && (
                    <Card
                      sx={(theme) => ({
                        ...glassmorphism(0.08, 12),
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: theme.radius.xl,
                        padding: theme.spacing.xl,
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
                          Populairste Activiteiten
                        </Title>
                        <Badge variant="light" color="teal" size="lg">
                          Top {stats.topActivities.length}
                        </Badge>
                      </Group>

                      <Stack spacing="sm">
                        {stats.topActivities.map(([activity, likes], index) => (
                          <ActivityCard
                            key={activity}
                            activity={activity}
                            likes={likes}
                            rank={index + 1}
                          />
                        ))}
                      </Stack>
                    </Card>
                  )}

                  {/* Engagement Progress */}
                  <Card
                    sx={(theme) => ({
                      ...glassmorphism(0.08, 12),
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: theme.radius.xl,
                      padding: theme.spacing.xl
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
                        <IconChartBar size={24} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                        Team Engagement
                      </Title>
                    </Group>

                    <Group position="center" spacing="xl">
                      <RingProgress
                        size={160}
                        thickness={12}
                        sections={[
                          { value: stats.engagementRate, color: 'teal', tooltip: 'Engagement Rate' }
                        ]}
                        label={
                          <Text
                            color="teal"
                            weight={700}
                            align="center"
                            size="xl"
                          >
                            {stats.engagementRate}%
                          </Text>
                        }
                      />
                      
                      <Stack spacing="xs">
                        <Text weight={600} color="teal.6">
                          Uitstekende betrokkenheid! 🎉
                        </Text>
                        <Text size="sm" color="dimmed">
                          {stats.totalLikes} van {stats.totalSubmissions} inzendingen hebben likes
                        </Text>
                        <Text size="sm" color="dimmed">
                          Gemiddeld {stats.averageActivitiesPerUser} activiteiten per persoon
                        </Text>
                      </Stack>
                    </Group>
                  </Card>
                </>
              )}
            </div>
          )}
        </Transition>
      </Container>
    </TrackedPageWrapper>
  );
}