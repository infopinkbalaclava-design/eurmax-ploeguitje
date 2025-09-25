/**
 * Enhanced Responsive Homepage with Eye-catching Design
 */

import React, { useState, useEffect } from 'react';
import {
  Container,
  Stack,
  Group,
  Text,
  Button,
  Card,
  SimpleGrid,
  Box,
  Title,
  Badge,
  ActionIcon,
  Transition,
  Modal,
  TextInput,
  Paper,
  Center
} from '@mantine/core';
import {
  IconArrowRight,
  IconUsers,
  IconCalendarEvent,
  IconTrendingUp,
  IconLogin,
  IconUserPlus,
  IconBrandLinkedin,
  IconExternalLink,
  IconStar,
  IconRocket,
  IconHeart,
  IconChevronRight
} from '@tabler/icons-react';
import { TrackedPageWrapper } from './SmartNavigation';
import { useNavigationTracker } from '../utils/navigationTracker';
import { glassmorphism, responsiveText, shadows, gradient, responsiveCols, animations } from '../utils/responsive';
import LoadingSpinner from './LoadingSpinner';
import InvitationLoginModal from './InvitationLoginModal';

// Mock LinkedIn posts fetcher
const fetchLinkedInPosts = async () => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  return [
    {
      id: 1,
      title: 'Euramax wint innovatieprijs!',
      url: 'https://www.linkedin.com/company/euramax/posts/1',
      date: '2025-08-20',
      summary: 'Euramax is erkend voor zijn innovatieve oplossingen in de metaalindustrie.',
      likes: 127,
      comments: 23
    },
    {
      id: 2,
      title: 'Nieuwe productlancering: ColorMax Pro',
      url: 'https://www.linkedin.com/company/euramax/posts/2',
      date: '2025-08-15',
      summary: 'Introductie van ColorMax Pro, de volgende generatie coil coating technologie.',
      likes: 89,
      comments: 12
    },
    {
      id: 3,
      title: 'Team Building Event Success',
      url: 'https://www.linkedin.com/company/euramax/posts/3',
      date: '2025-08-10',
      summary: 'Geweldige teambuilding activiteiten hebben onze samenwerking versterk.',
      likes: 156,
      comments: 34
    }
  ];
};

// Feature Card Component
const FeatureCard = ({ icon, title, description, color = 'teal', onClick, buttonText = 'Meer info' }) => (
  <Card
    sx={(theme) => ({
      ...glassmorphism(0.08, 12),
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: theme.radius.xl,
      padding: theme.spacing.xl,
      height: '100%',
      cursor: onClick ? 'pointer' : 'default',
      transition: 'all 0.3s ease',
      '&:hover': onClick ? {
        transform: 'translateY(-8px) scale(1.02)',
        boxShadow: shadows.xl,
        borderColor: `rgba(${theme.colors[color][4]}, 0.5)`
      } : {},
      position: 'relative',
      overflow: 'hidden',
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        background: gradient('90deg', [theme.colors[color][4], theme.colors[color][6]]),
        borderRadius: '24px 24px 0 0'
      }
    })}
    onClick={onClick}
  >
    <Stack spacing="md" align="center" ta="center">
      <Box
        sx={(theme) => ({
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: gradient('135deg', [theme.colors[color][4], theme.colors[color][6]]),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: shadows.md,
          ...animations.pulse
        })}
      >
        {icon}
      </Box>

      <Title
        order={3}
        sx={(theme) => ({
          ...responsiveText('lg'),
          color: theme.colors.dark[6],
          fontWeight: 600
        })}
      >
        {title}
      </Title>

      <Text
        size="sm"
        color="dimmed"
        sx={(theme) => ({
          lineHeight: 1.6,
          [theme.fn.smallerThan('sm')]: {
            fontSize: theme.fontSizes.xs
          }
        })}
      >
        {description}
      </Text>

      {onClick && (
        <Button
          variant="light"
          color={color}
          rightIcon={<IconChevronRight size={16} />}
          sx={(theme) => ({
            marginTop: 'auto',
            borderRadius: theme.radius.lg,
            fontWeight: 500
          })}
        >
          {buttonText}
        </Button>
      )}
    </Stack>
  </Card>
);

// News Post Component
const NewsPost = ({ post }) => (
  <Card
    sx={(theme) => ({
      ...glassmorphism(0.06, 8),
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      transition: 'all 0.2s ease',
      '&:hover': {
        transform: 'translateX(4px)',
        borderColor: theme.colors.blue[3],
        boxShadow: shadows.md
      }
    })}
  >
    <Group position="apart" mb="sm">
      <Badge
        variant="light"
        color="blue"
        leftSection={<IconBrandLinkedin size={12} />}
        sx={{ borderRadius: 20 }}
      >
        LinkedIn
      </Badge>
      <Text size="xs" color="dimmed">
        {new Date(post.date).toLocaleDateString('nl')}
      </Text>
    </Group>

    <Stack spacing="sm">
      <Title order={4} size="md" color="dark.6">
        {post.title}
      </Title>
      <Text size="sm" color="dimmed" lineClamp={2}>
        {post.summary}
      </Text>
      
      <Group position="apart" mt="sm">
        <Group spacing="lg">
          <Group spacing="xs">
            <IconHeart size={14} color="#e74c3c" />
            <Text size="xs" color="dimmed">{post.likes}</Text>
          </Group>
          <Group spacing="xs">
            <Text size="xs" color="dimmed">💬 {post.comments}</Text>
          </Group>
        </Group>

        <ActionIcon
          component="a"
          href={post.url}
          target="_blank"
          rel="noopener noreferrer"
          size="sm"
          variant="light"
          color="blue"
        >
          <IconExternalLink size={14} />
        </ActionIcon>
      </Group>
    </Stack>
  </Card>
);

export default function ResponsiveHomepage({ 
  onEmailLogin, 
  onPloeguitje, 
  onTeamPage, 
  user = null,
  navigationOverrides = {},
  onInvitationLogin = null
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [loginModalOpened, setLoginModalOpened] = useState(false);
  const [invitationModalOpened, setInvitationModalOpened] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const { trackPageVisit, updateUserState } = useNavigationTracker();

  useEffect(() => {
    setMounted(true);
    trackPageVisit('Homepage', '/', { userLoggedIn: !!user });
    
    if (user) {
      updateUserState({
        isAuthenticated: true,
        userId: user.uid,
        teamId: user.teamId || null
      });
    }

    fetchLinkedInPosts()
      .then(data => {
        setPosts(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching posts:', error);
        setLoading(false);
      });
  }, [trackPageVisit, user, updateUserState]);

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoginLoading(true);
    try {
      await onEmailLogin({ email, password });
      setLoginModalOpened(false);
      setEmail('');
      setPassword('');
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoginLoading(false);
    }
  };

  const handleInvitationLogin = (loginData) => {
    if (onInvitationLogin) {
      onInvitationLogin(loginData);
    }
    setInvitationModalOpened(false);
  };

  const features = [
    {
      icon: <IconUsers size={32} color="white" />,
      title: 'Team Activiteiten',
      description: 'Organiseer en beheer team uitjes met gemak. Plan activiteiten en houd de betrokkenheid bij.',
      color: 'teal',
      onClick: onPloeguitje,
      buttonText: 'Start Activiteit'
    },
    {
      icon: <IconCalendarEvent size={32} color="white" />,
      title: 'Event Planning',
      description: 'Creëer memorabele team experiences met onze intuïtive planning tools.',
      color: 'blue',
      onClick: onTeamPage,
      buttonText: 'Plan Event'
    },
    {
      icon: <IconTrendingUp size={32} color="white" />,
      title: 'Team Analytics',
      description: 'Krijg inzicht in team prestaties en betrokkenheid met geavanceerde statistieken.',
      color: 'violet',
      onClick: () => console.log('Analytics clicked'),
      buttonText: 'Bekijk Stats'
    }
  ];

  return (
    <TrackedPageWrapper
      pageName="Homepage"
      pageUrl="/"
      showNavigation={false}
      navigationOverrides={navigationOverrides}
      sx={{
        background: gradient('135deg', [
          'rgba(0,130,110,0.08)',
          'rgba(0,150,130,0.12)',
          'rgba(0,130,110,0.06)',
          'rgba(0,100,90,0.08)'
        ]),
        minHeight: '100vh'
      }}
    >
      <Container size="xl">
        <Transition
          mounted={mounted}
          transition="slide-up"
          duration={600}
          timingFunction="ease-out"
        >
          {(styles) => (
            <div style={styles}>
              {/* Hero Section */}
              <Box
                sx={(theme) => ({
                  position: 'relative',
                  padding: `${theme.spacing.xl} 0`,
                  textAlign: 'center',
                  marginBottom: theme.spacing.xl,
                  [theme.fn.smallerThan('md')]: {
                    padding: `${theme.spacing.lg} 0`
                  }
                })}
              >
                <Stack spacing="xl" align="center">
                  <Box
                    sx={(theme) => ({
                      width: 120,
                      height: 120,
                      borderRadius: '50%',
                      background: gradient('135deg', [theme.colors.teal[4], theme.colors.cyan[6]]),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: shadows.xl,
                      ...animations.pulse,
                      [theme.fn.smallerThan('sm')]: {
                        width: 100,
                        height: 100
                      }
                    })}
                  >
                    <IconRocket size={48} color="white" />
                  </Box>

                  <Stack spacing="md" align="center">
                    <Title
                      order={1}
                      sx={(theme) => ({
                        ...responsiveText('4xl'),
                        background: gradient('45deg', [theme.colors.teal[6], theme.colors.cyan[6]]),
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        fontWeight: 800,
                        textAlign: 'center',
                        [theme.fn.smallerThan('md')]: {
                          fontSize: theme.fontSizes.xl * 2
                        },
                        [theme.fn.smallerThan('sm')]: {
                          fontSize: theme.fontSizes.xl * 1.5
                        }
                      })}
                    >
                      Euramax Ploeguitje
                    </Title>

                    <Text
                      size="xl"
                      color="dimmed"
                      ta="center"
                      sx={(theme) => ({
                        maxWidth: 600,
                        lineHeight: 1.6,
                        [theme.fn.smallerThan('md')]: {
                          fontSize: theme.fontSizes.lg
                        },
                        [theme.fn.smallerThan('sm')]: {
                          fontSize: theme.fontSizes.md,
                          maxWidth: 300
                        }
                      })}
                    >
                      Verbind je team door onvergetelijke ervaringen. 
                      Plan, organiseer en geniet van geweldige teambuilding activiteiten.
                    </Text>
                  </Stack>

                  <Group
                    spacing="lg"
                    sx={(theme) => ({
                      [theme.fn.smallerThan('sm')]: {
                        flexDirection: 'column',
                        width: '100%'
                      }
                    })}
                  >
                    {!user ? (
                      <>
                        <Button
                          size="lg"
                          leftIcon={<IconLogin size={20} />}
                          onClick={() => setLoginModalOpened(true)}
                          sx={(theme) => ({
                            background: gradient('135deg', [theme.colors.teal[5], theme.colors.cyan[6]]),
                            border: 'none',
                            borderRadius: theme.radius.xl,
                            padding: `${theme.spacing.md} ${theme.spacing.xl}`,
                            fontSize: theme.fontSizes.md,
                            fontWeight: 600,
                            boxShadow: shadows.lg,
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              transform: 'translateY(-3px)',
                              boxShadow: shadows.xl
                            },
                            [theme.fn.smallerThan('sm')]: {
                              width: '100%',
                              maxWidth: 300
                            }
                          })}
                        >
                          Inloggen
                        </Button>

                        <Button
                          size="lg"
                          variant="light"
                          leftIcon={<IconUserPlus size={20} />}
                          onClick={onPloeguitje}
                          sx={(theme) => ({
                            ...glassmorphism(0.1, 8),
                            border: '1px solid rgba(255, 255, 255, 0.3)',
                            borderRadius: theme.radius.xl,
                            padding: `${theme.spacing.md} ${theme.spacing.xl}`,
                            fontSize: theme.fontSizes.md,
                            fontWeight: 600,
                            color: theme.colors.teal[6],
                            transition: 'all 0.2s ease',
                            '&:hover': {
                              transform: 'translateY(-3px)',
                              background: 'rgba(255, 255, 255, 0.15)'
                            },
                            [theme.fn.smallerThan('sm')]: {
                              width: '100%',
                              maxWidth: 300
                            }
                          })}
                        >
                          Team Activiteit
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="xl"
                        leftIcon={<IconArrowRight size={24} />}
                        onClick={onTeamPage}
                        sx={(theme) => ({
                          background: gradient('135deg', [theme.colors.teal[5], theme.colors.cyan[6]]),
                          border: 'none',
                          borderRadius: theme.radius.xl,
                          padding: `${theme.spacing.lg} ${theme.spacing.xl}`,
                          fontSize: theme.fontSizes.lg,
                          fontWeight: 600,
                          boxShadow: shadows.lg,
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            transform: 'translateY(-3px)',
                            boxShadow: shadows.xl
                          },
                          [theme.fn.smallerThan('sm')]: {
                            width: '100%',
                            maxWidth: 300
                          }
                        })}
                      >
                        Ga naar Dashboard
                      </Button>
                    )}
                  </Group>
                </Stack>
              </Box>

              {/* Features Section */}
              <Paper
                sx={(theme) => ({
                  ...glassmorphism(0.08, 16),
                  padding: theme.spacing.xl,
                  borderRadius: theme.radius.xl,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  marginBottom: theme.spacing.xl,
                  [theme.fn.smallerThan('md')]: {
                    padding: theme.spacing.lg
                  }
                })}
              >
                <Stack spacing="xl">
                  <Title
                    order={2}
                    ta="center"
                    sx={(theme) => ({
                      ...responsiveText('2xl'),
                      color: theme.colors.teal[6],
                      fontWeight: 700,
                      marginBottom: theme.spacing.md
                    })}
                  >
                    <IconStar size={28} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Waarom Euramax Ploeguitje?
                  </Title>

                  <SimpleGrid 
                    cols={responsiveCols({ base: 1, md: 2, lg: 3 })} 
                    spacing="lg"
                  >
                    {features.map((feature, index) => (
                      <FeatureCard key={index} {...feature} />
                    ))}
                  </SimpleGrid>
                </Stack>
              </Paper>

              {/* Company News Section */}
              <Paper
                sx={(theme) => ({
                  ...glassmorphism(0.08, 16),
                  padding: theme.spacing.xl,
                  borderRadius: theme.radius.xl,
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  [theme.fn.smallerThan('md')]: {
                    padding: theme.spacing.lg
                  }
                })}
              >
                <Group position="apart" mb="lg">
                  <Title
                    order={3}
                    sx={(theme) => ({
                      ...responsiveText('xl'),
                      color: theme.colors.blue[6],
                      fontWeight: 600
                    })}
                  >
                    <IconBrandLinkedin size={24} style={{ marginRight: 8, verticalAlign: 'middle' }} />
                    Laatste Nieuws
                  </Title>
                  <Badge variant="light" color="blue" size="lg">
                    LinkedIn Updates
                  </Badge>
                </Group>

                {loading ? (
                  <Center py="xl">
                    <LoadingSpinner size="lg" message="Laden van nieuws..." />
                  </Center>
                ) : (
                  <SimpleGrid 
                    cols={responsiveCols({ base: 1, md: 2, lg: 3 })} 
                    spacing="md"
                  >
                    {posts.map(post => (
                      <NewsPost key={post.id} post={post} />
                    ))}
                  </SimpleGrid>
                )}
              </Paper>
            </div>
          )}
        </Transition>
      </Container>

      {/* Login Modal */}
      <Modal
        opened={loginModalOpened}
        onClose={() => setLoginModalOpened(false)}
        title="Inloggen"
        centered
        radius="lg"
        overlayProps={{ blur: 10 }}
      >
        <form onSubmit={handleEmailLogin}>
          <Stack spacing="md">
            <TextInput
              label="Email"
              placeholder="je@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              size="md"
            />
            <TextInput
              label="Wachtwoord"
              type="password"
              placeholder="Je wachtwoord"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              size="md"
            />
            <Button
              type="submit"
              fullWidth
              size="md"
              loading={loginLoading}
              sx={(theme) => ({
                background: gradient('135deg', [theme.colors.teal[5], theme.colors.cyan[6]]),
                border: 'none',
                borderRadius: theme.radius.lg
              })}
            >
              Inloggen
            </Button>
          </Stack>
        </form>
      </Modal>
    </TrackedPageWrapper>
  );
}