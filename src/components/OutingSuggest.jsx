import React, { useState } from 'react';
import { Paper, Text, TextInput, Button, Stack } from '@mantine/core';

export default function OutingSuggest({ onSuggest }) {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [duration, setDuration] = useState('');

  const handleSubmit = e => {
    e.preventDefault();
    if (!name || !price || !location || !duration) return;
    onSuggest({ name, price, location, duration });
  };

  return (
    <Paper 
      component="form" 
      onSubmit={handleSubmit}
      style={{ 
        maxWidth: 320, 
        margin: '0 auto', 
        backgroundColor: '#fff', 
        borderRadius: 16, 
        boxShadow: '0 2px 8px rgba(0,130,110,0.08)', 
        padding: 24 
      }}
    >
      <Stack gap="md">
        <Text size="xl" style={{ color: '#00826e', textAlign: 'center', fontWeight: 600 }}>
          Suggestie toevoegen
        </Text>
        <TextInput 
          placeholder="Naam uitje" 
          value={name} 
          onChange={e => setName(e.target.value)} 
          required 
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <TextInput 
          placeholder="Prijs" 
          value={price} 
          onChange={e => setPrice(e.target.value)} 
          required 
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <TextInput 
          placeholder="Locatie" 
          value={location} 
          onChange={e => setLocation(e.target.value)} 
          required 
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <TextInput 
          placeholder="Duur" 
          value={duration} 
          onChange={e => setDuration(e.target.value)} 
          required 
          styles={{
            input: { borderColor: '#00826e' }
          }}
        />
        <Button 
          type="submit" 
          style={{ 
            backgroundColor: '#00826e', 
            color: '#fff',
            fontWeight: 600 
          }}
        >
          Suggestie indienen
        </Button>
      </Stack>
    </Paper>
  );
}
