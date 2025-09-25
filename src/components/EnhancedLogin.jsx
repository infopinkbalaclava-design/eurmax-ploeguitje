/**
 * Enhanced Login Component with Responsive Design and Eye-catching Aesthetics
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Paper,
  Text,
  TextInput,
  Button,
  ActionIcon,
  Group,
  Stack,
  Container,
  Box,
  Title,
  Transition,
  Alert
} from '@mantine/core';
import { IconArrowLeft, IconUser, IconLock, IconEye, IconEyeOff, IconLogin, IconShieldCheck } from '@tabler/icons-react';
import { TrackedPageWrapper, SmartGoBackButton } from './SmartNavigation';
import { useNavigationTracker } from '../utils/navigationTracker';
import { glassmorphism, responsiveText, shadows, gradient, animations } from '../utils/responsive';
import LoadingSpinner from './LoadingSpinner';

export default function EnhancedLogin({ 
  onLogin, 
  hideUsername, 
  onBack, 
  isPinLogin, 
  defaultName = '',
  error = null,
  showNavigation = true,
  navigationOverrides = {}
}) {
  const [name, setName] = useState(defaultName);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { trackPageVisit } = useNavigationTracker();

  const navigationProps = useMemo(() => ({
    showBack: !!onBack, 
    showHome: true,
    customBackText: 'Terug',
    ...(navigationOverrides.navigationProps || {})
  }), [onBack, navigationOverrides]);

  useEffect(() => {
    setMounted(true);
    trackPageVisit('Login', '/login', { isPinLogin, hideUsername });
  }, [trackPageVisit, isPinLogin, hideUsername]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!hideUsername && !name) || !password || isLoading) return;
    
    setIsLoading(true);
    try {
      await onLogin(hideUsername ? { password } : { name, password });
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <TrackedPageWrapper
      pageName="Login"
      pageUrl={isPinLogin ? '/login/pin' : '/login'}
      showNavigation={showNavigation}
      navigationProps={navigationProps}
      navigationOverrides={{
        ...navigationOverrides,
        onGoBack: navigationOverrides.onGoBack || onBack
      }}
      sx={{
        background: gradient('135deg', [
          'rgba(0,130,110,0.08)',
          'rgba(0,150,130,0.12)',
          'rgba(0,130,110,0.06)'
        ]),
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Container size="xs" px="md">
        <Transition
          mounted={mounted}
          transition="slide-up"
          duration={400}
          timingFunction="ease-out"
        >
          {(styles) => (
            <Paper
              component="form"
              onSubmit={handleSubmit}
              style={styles}
              sx={(theme) => ({
                ...glassmorphism(0.12, 16),
                padding: theme.spacing.xl,
                border: '1px solid rgba(255, 255, 255, 0.3)',
                boxShadow: shadows.lg,
                borderRadius: theme.radius.xl,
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
                  borderRadius: '16px 16px 0 0'
                },
                // Mobile responsiveness
                [theme.fn.smallerThan('sm')]: {
                  padding: theme.spacing.lg,
                  margin: theme.spacing.md
                }
              })}
            >
              {/* Header Section */}
              <Stack spacing="lg" align="center" mb="xl">
                <Box
                  sx={(theme) => ({
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    background: gradient('135deg', [theme.colors.teal[4], theme.colors.cyan[6]]),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: shadows.md,
                    ...animations.pulse
                  })}
                >
                  {isPinLogin ? (
                    <IconShieldCheck size={36} color="white" />
                  ) : (
                    <IconLogin size={36} color="white" />
                  )}
                </Box>

                <Stack spacing="xs" align="center">
                  <Title
                    order={2}
                    sx={(theme) => ({
                      ...responsiveText('2xl'),
                      background: gradient('45deg', [theme.colors.teal[6], theme.colors.cyan[6]]),
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      textAlign: 'center',
                      fontWeight: 700
                    })}
                  >
                    {isPinLogin ? 'PIN Inloggen' : 'Welkom Terug'}
                  </Title>
                  
                  <Text
                    size="md"
                    color="dimmed"
                    ta="center"
                    sx={(theme) => ({
                      ...responsiveText('md'),
                      maxWidth: 300,
                      [theme.fn.smallerThan('sm')]: {
                        fontSize: theme.fontSizes.sm
                      }
                    })}
                  >
                    {isPinLogin 
                      ? 'Voer je beveiligde PIN code in' 
                      : 'Log in om toegang te krijgen tot je team dashboard'
                    }
                  </Text>
                </Stack>
              </Stack>

              {/* Error Alert */}
              {error && (
                <Alert
                  color="red"
                  mb="md"
                  sx={{ borderRadius: 12 }}
                >
                  {error}
                </Alert>
              )}

              {/* Form Fields */}
              <Stack spacing="lg">
                {!hideUsername && (
                  <Box>
                    <Text
                      size="sm"
                      weight={500}
                      mb={8}
                      sx={(theme) => ({
                        color: theme.colors.gray[7]
                      })}
                    >
                      Gebruikersnaam
                    </Text>
                    <TextInput
                      icon={<IconUser size={18} />}
                      placeholder="Voer je naam in"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      size="md"
                      sx={(theme) => ({
                        '& .mantine-TextInput-input': {
                          ...glassmorphism(0.08, 8),
                          border: '1px solid rgba(255, 255, 255, 0.2)',
                          borderRadius: theme.radius.lg,
                          padding: theme.spacing.md,
                          fontSize: theme.fontSizes.md,
                          '&:focus': {
                            borderColor: theme.colors.teal[4],
                            boxShadow: `0 0 0 2px ${theme.colors.teal[1]}`
                          }
                        }
                      })}
                    />
                  </Box>
                )}

                <Box>
                  <Text
                    size="sm"
                    weight={500}
                    mb={8}
                    sx={(theme) => ({
                      color: theme.colors.gray[7]
                    })}
                  >
                    {isPinLogin ? 'PIN Code' : 'Wachtwoord'}
                  </Text>
                  <TextInput
                    icon={<IconLock size={18} />}
                    rightSection={
                      !isPinLogin && (
                        <ActionIcon
                          onClick={togglePasswordVisibility}
                          sx={{ marginRight: 8 }}
                        >
                          {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                        </ActionIcon>
                      )
                    }
                    type={showPassword || isPinLogin ? 'text' : 'password'}
                    placeholder={isPinLogin ? '••••' : 'Voer je wachtwoord in'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    maxLength={isPinLogin ? 4 : undefined}
                    size="md"
                    sx={(theme) => ({
                      '& .mantine-TextInput-input': {
                        ...glassmorphism(0.08, 8),
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        borderRadius: theme.radius.lg,
                        padding: theme.spacing.md,
                        fontSize: isPinLogin ? theme.fontSizes.xl : theme.fontSizes.md,
                        letterSpacing: isPinLogin ? '0.5em' : 'normal',
                        textAlign: isPinLogin ? 'center' : 'left',
                        '&:focus': {
                          borderColor: theme.colors.teal[4],
                          boxShadow: `0 0 0 2px ${theme.colors.teal[1]}`
                        }
                      }
                    })}
                  />
                </Box>
              </Stack>

              {/* Submit Button */}
              <Button
                type="submit"
                fullWidth
                size="lg"
                disabled={isLoading || (!name && !hideUsername) || !password}
                loading={isLoading}
                mt="xl"
                sx={(theme) => ({
                  background: gradient('135deg', [theme.colors.teal[5], theme.colors.cyan[6]]),
                  border: 'none',
                  borderRadius: theme.radius.lg,
                  height: 56,
                  fontSize: theme.fontSizes.md,
                  fontWeight: 600,
                  boxShadow: shadows.md,
                  transition: 'all 0.2s ease',
                  '&:hover:not(:disabled)': {
                    transform: 'translateY(-2px)',
                    boxShadow: shadows.lg,
                    background: gradient('135deg', [theme.colors.teal[6], theme.colors.cyan[7]])
                  },
                  '&:active:not(:disabled)': {
                    transform: 'translateY(0px)'
                  },
                  '&:disabled': {
                    background: theme.colors.gray[3],
                    color: theme.colors.gray[5]
                  },
                  // Mobile responsiveness
                  [theme.fn.smallerThan('sm')]: {
                    height: 48,
                    fontSize: theme.fontSizes.sm
                  }
                })}
              >
                {isLoading ? (
                  <Group spacing="sm">
                    <LoadingSpinner size="sm" color="#fff" />
                    Inloggen...
                  </Group>
                ) : (
                  'Inloggen'
                )}
              </Button>

              {/* Footer */}
              <Text
                size="xs"
                color="dimmed"
                ta="center"
                mt="md"
                sx={(theme) => ({
                  [theme.fn.smallerThan('sm')]: {
                    fontSize: '0.7rem'
                  }
                })}
              >
                {isPinLogin 
                  ? 'Vergeten PIN? Neem contact op met je teamleider'
                  : 'Problemen met inloggen? Controleer je gegevens'
                }
              </Text>
            </Paper>
          )}
        </Transition>
      </Container>
    </TrackedPageWrapper>
  );
}