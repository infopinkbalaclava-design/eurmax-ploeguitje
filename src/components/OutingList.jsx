import React from 'react';
import { Paper, Text, Button, Stack, Group, Badge } from '@mantine/core';
import { IconThumbUp, IconThumbDown, IconPlus } from '@tabler/icons-react';

export default function OutingList({ outings, onVote, onSuggest }) {
  return (
    <Paper 
      style={{ 
        maxWidth: 700, 
        margin: '2rem auto', 
        backgroundColor: '#fff', 
        borderRadius: 18, 
        boxShadow: '0 4px 24px rgba(0,130,110,0.10)', 
        padding: 32 
      }}
    >
      <Stack gap="lg">
        <Text size="xl" style={{ color: '#00826e', fontWeight: 600 }}>
          Uitjes
        </Text>
        
        <Button 
          onClick={onSuggest}
          leftSection={<IconPlus size={16} />}
          style={{ 
            backgroundColor: '#00826e', 
            color: '#fff',
            fontWeight: 600,
            alignSelf: 'flex-start'
          }}
        >
          Suggestie toevoegen
        </Button>

        <Stack gap="md">
          {outings.map((outing, idx) => (
            <Paper 
              key={outing.id || idx}
              style={{ 
                backgroundColor: '#f6f6f6', 
                borderRadius: 12, 
                boxShadow: '0 1px 4px rgba(0,130,110,0.06)', 
                padding: 16 
              }}
            >
              <Stack gap="xs">
                <Text style={{ fontWeight: 600, color: '#00826e' }}>
                  {outing.name}
                </Text>
                <Text size="sm">
                  <b>Prijs:</b> {outing.price}
                </Text>
                <Text size="sm">
                  <b>Locatie:</b> {outing.location}
                </Text>
                <Text size="sm">
                  <b>Duur:</b> {outing.duration}
                </Text>
                <Group gap="xs" style={{ marginTop: 8 }}>
                  <Button 
                    size="xs"
                    onClick={() => onVote(outing.id, 'like')}
                    leftSection={<IconThumbUp size={14} />}
                    style={{ 
                      backgroundColor: '#00826e', 
                      color: '#fff' 
                    }}
                  >
                    {outing.likes || 0}
                  </Button>
                  <Button 
                    size="xs"
                    variant="outline"
                    onClick={() => onVote(outing.id, 'dislike')}
                    leftSection={<IconThumbDown size={14} />}
                    style={{ 
                      borderColor: '#00826e', 
                      color: '#00826e' 
                    }}
                  >
                    {outing.dislikes || 0}
                  </Button>
                </Group>
              </Stack>
            </Paper>
          ))}
        </Stack>
      </Stack>
    </Paper>
  );
}
