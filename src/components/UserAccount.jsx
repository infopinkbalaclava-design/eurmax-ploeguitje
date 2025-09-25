import React from 'react';
import { 
  Box, 
  Paper, 
  Typography, 
  IconButton,
  Button
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';

export default function UserAccount({ user, submission, onLogout }) {
  const formatDate = d => {
    if (!d) return '';
    const date = new Date(d);
    return date.toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <Paper elevation={3} sx={{ 
      p: { xs: 2, sm: 3 }, 
      borderRadius: 4, 
      maxWidth: 720, 
      width: '100%', 
      mx: 'auto', 
      mt: { xs: 2, sm: 4 },
      position: 'relative'
    }}>
      {/* Header with logout */}
      <Box sx={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        mb: 3 
      }}>
        <Typography variant="h5" sx={{ color: '#00826e', fontWeight: 700 }}>
          Mijn Account
        </Typography>
        <IconButton 
          onClick={() => {
            document.cookie = 'euramax_user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            onLogout();
          }} 
          sx={{ 
            color: '#d32f2f',
            '&:hover': {
              backgroundColor: 'rgba(211, 47, 47, 0.04)'
            }
          }}
          title="Uitloggen"
        >
          <LogoutIcon />
        </IconButton>
      </Box>

      {/* User info */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ color: '#00826e', mb: 1 }}>
          {user.name}
        </Typography>
        <Typography variant="body1" sx={{ color: '#666' }}>
          Team: {user.team}
        </Typography>
      </Box>

      {/* Submission details */}
      {submission ? (
        <Box>
          <Typography variant="h6" sx={{ color: '#00826e', mb: 2 }}>
            Mijn Voorkeuren
          </Typography>
          <Box sx={{ 
            bgcolor: 'rgba(0,130,110,0.08)', 
            p: 2, 
            borderRadius: 2,
            mb: 3
          }}>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Datum:</strong> {formatDate(submission.date)}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Eten:</strong> {submission.eat}
            </Typography>
            <Typography variant="body1" sx={{ mb: 1 }}>
              <strong>Drinken:</strong> {submission.drink}
            </Typography>
            <Typography variant="body1">
              <strong>Fun:</strong> {submission.fun}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Typography variant="caption" sx={{ color: '#666' }}>
              👍 {submission.likes || 0} &nbsp; 👎 {submission.dislikes || 0}
            </Typography>
          </Box>
        </Box>
      ) : (
        <Typography variant="body1" sx={{ color: '#666', textAlign: 'center' }}>
          Je hebt nog geen voorkeuren ingediend.
        </Typography>
      )}
    </Paper>
  );
}
