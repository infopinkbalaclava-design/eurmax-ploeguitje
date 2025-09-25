import React, { useState } from 'react';
import { Modal, Text, TextInput, Button, Alert, Stack, Group } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';

const ADMIN_USERS = ['Pascal', 'Olaf'];
const ADMIN_PASSWORD = '1337euramax';

export default function LoginModal({ user, onLogin, onClose }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (ADMIN_USERS.includes(user.name) && password !== ADMIN_PASSWORD) {
      setError('Wachtwoord is onjuist.');
      return;
    }
    // Geodata ophalen
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const geo = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          localStorage.setItem('geo_' + user.name, JSON.stringify(geo));
          onLogin(user);
        },
        () => {
          onLogin(user);
        }
      );
    } else {
      onLogin(user);
    }
  };

  return (
    <Modal 
      opened={true} 
      onClose={onClose}
      title={`Inloggen als ${user.name}`}
      centered
      styles={{
        title: { color: '#00826e', fontWeight: 600 }
      }}
    >
      <Stack gap="md">
        {ADMIN_USERS.includes(user.name) && (
          <TextInput
            type="password"
            placeholder="Wachtwoord"
            value={password}
            onChange={e => setPassword(e.target.value)}
            styles={{
              input: { borderColor: '#00826e' }
            }}
          />
        )}
        
        {error && (
          <Alert 
            icon={<IconAlertCircle size="1rem" />} 
            color="red"
          >
            {error}
          </Alert>
        )}
        
        <Group gap="sm">
          <Button 
            onClick={handleLogin}
            style={{ 
              backgroundColor: '#00826e', 
              color: '#fff',
              flex: 1
            }}
          >
            Inloggen
          </Button>
          <Button 
            variant="outline"
            onClick={onClose}
            style={{ 
              borderColor: '#00826e', 
              color: '#00826e',
              flex: 1
            }}
          >
            Annuleren
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
