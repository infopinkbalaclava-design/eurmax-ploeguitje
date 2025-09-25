import React, { useState } from 'react';
import { Paper, Text, TextInput, Button, ActionIcon, Group } from '@mantine/core';
import { IconArrowLeft, IconUser, IconLock } from '@tabler/icons-react';
import LoadingSpinner from './LoadingSpinner';


export default function Login({ onLogin, hideUsername, onBack, isPinLogin, defaultName = '' }) {
  const [name, setName] = useState(defaultName);
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if ((!hideUsername && !name) || !password || isLoading) return;
    
    setIsLoading(true);
    try {
      await onLogin(hideUsername ? { password } : { name, password });
    } catch {
      // Error handling will be done by parent component
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Paper component="form" onSubmit={handleSubmit} className="card card-responsive p-5 relative" style={{ maxWidth: 420 }}>
      {onBack && (
        <ActionIcon
          onClick={onBack}
          aria-label="Terug"
          className="absolute top-3 left-3 text-primary bg-secondary rounded border"
        >
          <IconArrowLeft size={20} />
        </ActionIcon>
      )}
      <div className="text-center mb-5">
        <Text size="xl" className="text-primary font-bold mb-2">
          {isPinLogin ? 'PIN Inloggen' : 'Inloggen'}
        </Text>
        <Text size="sm" className="text-muted">
          Voer je {isPinLogin ? 'PIN code' : 'gegevens'} in om door te gaan
        </Text>
      </div>
      
      {!hideUsername && (
        <div className="mb-4">
          <label htmlFor="username-input" className="block text-muted mb-1 font-medium text-sm">
            Gebruikersnaam
          </label>
          <Group align="center" gap="sm">
            <Text className="text-xl text-primary" aria-hidden="true">👤</Text>
            <TextInput
              id="username-input"
              className="flex-1 bg-secondary border rounded focus:border-primary"
              placeholder="Naam"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              aria-describedby="username-help"
            />
          </Group>
          <div id="username-help" className="text-xs text-muted mt-1">
            Voer je gebruikersnaam in
          </div>
        </div>
      )}
      
      <div className="mb-5">
        <label htmlFor="password-input" className="block text-muted mb-1 font-medium text-sm">
          {isPinLogin ? 'PIN Code' : 'Wachtwoord'}
        </label>
        <Group align="center" gap="sm">
          <Text className="text-xl" style={{ color: hideUsername ? '#7be2c3' : 'var(--color-primary)' }} aria-hidden="true">🔒</Text>
          <TextInput
            id="password-input"
            className="flex-1 bg-secondary border rounded focus:border-primary"
            type="password"
            placeholder={isPinLogin ? "PIN code" : "Wachtwoord"}
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            maxLength={isPinLogin ? 4 : undefined}
            aria-describedby="password-help"
          />
        </Group>
        <div id="password-help" className="text-xs text-muted mt-1">
          {isPinLogin ? 'Voer je 4-cijferige PIN code in' : 'Voer je wachtwoord in'}
        </div>
      </div>
      
      <Button 
        type="submit" 
        fullWidth 
        className="bg-primary text-white font-bold rounded mt-4 p-3 text-base"
        disabled={isLoading || (!name && !hideUsername) || !password}
        aria-describedby="login-help"
      >
        {isLoading ? (
          <Group gap="sm" justify="center">
            <LoadingSpinner size="sm" color="#fff" message="" />
            Inloggen...
          </Group>
        ) : (
          'Inloggen'
        )}
      </Button>
      <div id="login-help" className="text-xs text-muted mt-2 text-center">
        Druk op Enter of klik op de knop om in te loggen
      </div>
    </Paper>
  );
}
