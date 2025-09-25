/**
 * Enhanced Login System with Invitation Code Support
 * Integrates with homepage for seamless user authentication
 */

import React, { useState, useEffect } from 'react';
import {
  Modal,
  Stack,
  Group,
  Text,
  Button,
  TextInput,
  Paper,
  Alert,
  Tabs,
  Switch,
  Textarea,
  Badge,
  Title,
  Divider,
  ActionIcon,
  Tooltip
} from '@mantine/core';
import {
  IconLogin,
  IconTicket,
  IconUser,
  IconMail,
  IconAlertCircle,
  IconCheck,
  IconArrowRight,
  IconX,
  IconRefresh
} from '@tabler/icons-react';
import { validateInvitationCode, acceptInvitation, checkUserExists } from '../utils/invitationSystem';
import { glassmorphism, shadows, responsiveText } from '../utils/responsive';

const InvitationLoginModal = ({ 
  opened, 
  onClose, 
  onLoginSuccess, 
  initialTab = 'invitation' 
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Invitation tab state
  const [invitationCode, setInvitationCode] = useState('');
  const [validatedInvitation, setValidatedInvitation] = useState(null);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [wantsPersonalAccount, setWantsPersonalAccount] = useState(false);
  const [userExists, setUserExists] = useState(false);

  // Regular login tab state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const resetForm = () => {
    setInvitationCode('');
    setValidatedInvitation(null);
    setUserName('');
    setUserEmail('');
    setWantsPersonalAccount(false);
    setUserExists(false);
    setLoginEmail('');
    setLoginPassword('');
    setError('');
    setSuccess('');
    setLoading(false);
  };

  useEffect(() => {
    if (opened) {
      resetForm();
      // Check URL for invitation code
      const urlParams = new URLSearchParams(window.location.search);
      const codeFromUrl = urlParams.get('invitation') || urlParams.get('code');
      if (codeFromUrl) {
        setInvitationCode(codeFromUrl.toUpperCase());
        setActiveTab('invitation');
      }
    }
  }, [opened]);

  const handleValidateInvitation = async () => {
    if (!invitationCode.trim()) {
      setError('Voer een uitnodigingscode in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const validation = await validateInvitationCode(invitationCode);
      
      if (!validation.valid) {
        setError(validation.error);
        setValidatedInvitation(null);
      } else {
        setValidatedInvitation(validation.invitation);
        setUserName(validation.invitation.inviteeName || '');
        setUserEmail(validation.invitation.inviteeEmail || '');
        setSuccess('Uitnodigingscode is geldig!');
        
        // Check if user with this name already exists
        if (validation.invitation.inviteeName) {
          const exists = await checkUserExists(validation.invitation.inviteeName);
          setUserExists(exists);
        }
      }
    } catch (error) {
      console.error('Validation error:', error);
      setError('Er is een fout opgetreden bij het valideren van de code');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptInvitation = async () => {
    if (!validatedInvitation || !userName.trim()) {
      setError('Vul alle vereiste velden in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const userData = {
        name: userName.trim(),
        email: userEmail.trim() || null,
        wantsPersonalAccount
      };

      const result = await acceptInvitation(invitationCode, userData);
      
      if (result.success) {
        setSuccess('Uitnodiging geaccepteerd! Je wordt doorgestuurd...');
        
        // Call success callback with user data
        setTimeout(() => {
          onLoginSuccess({
            user: result.user,
            invitation: result.invitation,
            type: 'invitation'
          });
          onClose();
        }, 1500);
      }
    } catch (error) {
      console.error('Accept invitation error:', error);
      setError(error.message || 'Er is een fout opgetreden bij het accepteren van de uitnodiging');
    } finally {
      setLoading(false);
    }
  };

  const handleRegularLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError('Vul email en wachtwoord in');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // This would integrate with your existing authentication system
      // For now, we'll simulate a successful login for admin users
      if (loginEmail === 'admin@euramax.com' && loginPassword === '1337euramax') {
        setSuccess('Inloggen succesvol!');
        setTimeout(() => {
          onLoginSuccess({
            user: { 
              id: 'admin_user',
              email: loginEmail,
              name: 'Administrator',
              role: 'admin'
            },
            type: 'admin'
          });
          onClose();
        }, 1000);
      } else {
        setError('Ongeldige inloggegevens');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Er is een fout opgetreden bij het inloggen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group spacing="sm">
          <IconLogin size={20} />
          <Text weight={600} color="teal.7">Inloggen</Text>
        </Group>
      }
      size="lg"
      centered
      styles={{
        modal: {
          ...glassmorphism(0.08, 16),
          border: '1px solid rgba(255, 255, 255, 0.2)'
        },
        header: {
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          paddingBottom: 16
        }
      }}
    >
      <Tabs value={activeTab} onTabChange={setActiveTab}>
        <Tabs.List grow>
          <Tabs.Tab value="invitation" icon={<IconTicket size={16} />}>
            Uitnodigingscode
          </Tabs.Tab>
          <Tabs.Tab value="login" icon={<IconUser size={16} />}>
            Bestaande Account
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="invitation" pt="lg">
          <Stack spacing="md">
            <Alert color="blue" variant="light">
              <Text size="sm">
                Voer de uitnodigingscode in die je hebt ontvangen om deel te nemen aan de ploeguitje planning.
              </Text>
            </Alert>

            <Group spacing="xs">
              <TextInput
                placeholder="Bijvoorbeeld: ABC12345"
                value={invitationCode}
                onChange={(e) => setInvitationCode(e.target.value.toUpperCase())}
                sx={{ flex: 1 }}
                disabled={loading || validatedInvitation}
                rightSection={
                  validatedInvitation && (
                    <Tooltip label="Code gevalideerd">
                      <IconCheck size={16} color="green" />
                    </Tooltip>
                  )
                }
              />
              <Button
                onClick={handleValidateInvitation}
                loading={loading}
                disabled={!invitationCode.trim() || validatedInvitation}
                variant="light"
              >
                Valideer
              </Button>
              {validatedInvitation && (
                <ActionIcon
                  onClick={() => {
                    setValidatedInvitation(null);
                    setInvitationCode('');
                    setSuccess('');
                  }}
                  variant="light"
                  color="gray"
                >
                  <IconRefresh size={16} />
                </ActionIcon>
              )}
            </Group>

            {validatedInvitation && (
              <>
                <Paper p="md" sx={() => ({ 
                  ...glassmorphism(0.05, 8),
                  border: '1px solid rgba(0, 130, 110, 0.2)'
                })}>
                  <Stack spacing="sm">
                    <Group position="apart">
                      <Text weight={500}>Uitnodiging Details</Text>
                      <Badge color="green" variant="light">Geldig</Badge>
                    </Group>
                    <Text size="sm" color="dimmed">
                      Uitgenodigd door: Admin gebruiker
                    </Text>
                    <Text size="sm" color="dimmed">
                      Team: {validatedInvitation.teamId || 'Algemeen'}
                    </Text>
                  </Stack>
                </Paper>

                <TextInput
                  label="Naam"
                  placeholder="Je volledige naam"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  required
                  error={userExists ? 'Een gebruiker met deze naam bestaat al' : null}
                />

                <TextInput
                  label="Email (optioneel)"
                  placeholder="je.email@voorbeeld.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  type="email"
                />

                <Switch
                  label="Persoonlijk account aanmaken"
                  description="Maak een persoonlijk account voor toekomstige toegang"
                  checked={wantsPersonalAccount}
                  onChange={(e) => setWantsPersonalAccount(e.currentTarget.checked)}
                />

                <Button
                  onClick={handleAcceptInvitation}
                  loading={loading}
                  rightIcon={<IconArrowRight size={16} />}
                  size="md"
                  fullWidth
                  sx={(theme) => ({
                    background: `linear-gradient(135deg, ${theme.colors.teal[5]}, ${theme.colors.teal[7]})`,
                    '&:hover': {
                      background: `linear-gradient(135deg, ${theme.colors.teal[6]}, ${theme.colors.teal[8]})`
                    }
                  })}
                >
                  Uitnodiging Accepteren
                </Button>
              </>
            )}
          </Stack>
        </Tabs.Panel>

        <Tabs.Panel value="login" pt="lg">
          <form onSubmit={handleRegularLogin}>
            <Stack spacing="md">
              <Alert color="teal" variant="light">
                <Text size="sm">
                  Log in met je bestaande account credentials.
                </Text>
              </Alert>

              <TextInput
                label="Email"
                placeholder="je.email@euramax.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                type="email"
                required
                icon={<IconMail size={16} />}
              />

              <TextInput
                label="Wachtwoord"
                placeholder="Je wachtwoord"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                type="password"
                required
              />

              <Button
                type="submit"
                loading={loading}
                rightIcon={<IconArrowRight size={16} />}
                size="md"
                fullWidth
              >
                Inloggen
              </Button>
            </Stack>
          </form>
        </Tabs.Panel>
      </Tabs>

      {error && (
        <Alert 
          icon={<IconAlertCircle size="1rem" />} 
          color="red" 
          mt="md"
          onClose={() => setError('')}
          withCloseButton
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert 
          icon={<IconCheck size="1rem" />} 
          color="green" 
          mt="md"
        >
          {success}
        </Alert>
      )}
    </Modal>
  );
};

export default InvitationLoginModal;