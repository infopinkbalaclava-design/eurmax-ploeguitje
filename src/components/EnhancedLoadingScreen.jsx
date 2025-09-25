import React from 'react';
import { Paper, Text, Progress, Stack, Center } from '@mantine/core';
import { IconUsers, IconCalendar, IconHeart } from '@tabler/icons-react';

export default function EnhancedLoadingScreen({ progress = 0 }) {
  const features = [
    { icon: IconUsers, text: 'Team verbindingen laden...' },
    { icon: IconCalendar, text: 'Activiteiten synchroniseren...' },
    { icon: IconHeart, text: 'Voorkeuren ophalen...' }
  ];

  const currentFeature = features[Math.floor((progress / 100) * features.length)] || features[0];
  const Icon = currentFeature.icon;

  return (
    <Center style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Paper 
        className="card"
        style={{ 
          padding: 'var(--spacing-3xl)', 
          maxWidth: 400,
          textAlign: 'center',
          background: 'var(--bg-secondary)',
          boxShadow: '0 8px 32px rgba(0,130,110,0.12)'
        }}
      >
        <Stack gap="xl" align="center">
          <div 
            style={{ 
              width: 80, 
              height: 80, 
              borderRadius: '50%', 
              background: 'linear-gradient(135deg, var(--brand-400), var(--brand-600))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'pulse 2s ease-in-out infinite'
            }}
          >
            <Icon size={32} color="white" />
          </div>
          
          <div>
            <Text 
              size="xl" 
              style={{ 
                fontWeight: 600, 
                color: 'var(--text)',
                marginBottom: 'var(--spacing-sm)' 
              }}
            >
              Eurmax Ploeguitje
            </Text>
            <Text 
              size="sm" 
              style={{ 
                color: 'var(--text-secondary)',
                lineHeight: 1.5
              }}
            >
              {currentFeature.text}
            </Text>
          </div>

          <div style={{ width: '100%' }}>
            <Progress 
              value={progress} 
              color="var(--brand)"
              size="sm"
              radius="xl"
              style={{ marginBottom: 'var(--spacing-sm)' }}
            />
            <Text 
              size="xs" 
              style={{ 
                color: 'var(--text-muted)',
                textAlign: 'center' 
              }}
            >
              {Math.round(progress)}% voltooid
            </Text>
          </div>
        </Stack>
      </Paper>

      <style jsx>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
    </Center>
  );
}