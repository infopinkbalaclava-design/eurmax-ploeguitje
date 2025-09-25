import React, { useState, useMemo } from 'react';
import { Box, Typography, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, List, ListItem, ListItemAvatar, ListItemText, Avatar, Grid, Tooltip } from '@mui/material';
import ShareIcon from '@mui/icons-material/Share';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

// Helper to group submissions by date
function groupByDate(submissions) {
  const groups = {};
  Object.entries(submissions).forEach(([user, data]) => {
    const date = data.date || 'Geen datum';
    if (!groups[date]) groups[date] = [];
    groups[date].push({ user, ...data });
  });
  return groups;
}

export default function Overview({ submissions, onVote, loggedInUser }) {
  const isMobile = typeof window !== 'undefined' ? window.innerWidth < 600 : false;
  const [showInviteLink, setShowInviteLink] = useState(false);
  const [voters, setVoters] = useState({ open: false, title: '', list: [] });
  const grouped = useMemo(() => groupByDate(submissions), [submissions]);
  const sortedDates = Object.keys(grouped);

  const allUsers = JSON.parse(localStorage.getItem('users') || '{}');
  const loggedInUserTeam = loggedInUser ? allUsers[loggedInUser.name]?.team : '';

  // Format date to Dutch readable string
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  // Helper: get like/dislike state for a user
  function getVote(entry) {
    if (!entry.votes) return null;
    if (!loggedInUser) return null;
    return entry.votes[loggedInUser.name] || null;
  }

  // Helper: count likes/dislikes
  function countVotes(entry, type) {
    if (!entry.votes) return 0;
    return Object.values(entry.votes).filter(v => v === type).length;
  }

  // Handle showing the list of voters
  const showVoters = (entry, type) => {
    if (!entry.votes) return;
    const userList = Object.entries(entry.votes)
      .filter(([, vote]) => vote === type)
      .map(([userName]) => userName);
    
    setVoters({
      open: true,
      title: type === 'like' ? 'Likes' : 'Dislikes',
      list: userList
    });
  };

  if (!submissions || Object.keys(submissions).length === 0) {
    return <p>Geen inzendingen gevonden.</p>;
  }

  return (
    <Box className="overview" sx={{ 
        p: { xs: 2, sm: 3, md: 4 },
        backgroundColor: '#fff',
      }}>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: 'center', 
        alignItems: 'center', 
        gap: 2, 
        mb: { xs: 3, sm: 5 }
      }}>
        <Typography 
          variant="h2" 
          sx={{ 
            color: '#00826e', 
            textAlign: 'center',
            fontWeight: 'bold',
            fontSize: { xs: '2.5rem', sm: '3rem' }
          }}
        >
          Team Overzicht
        </Typography>
        {loggedInUser && (
          <Button
            variant="contained"
            startIcon={<ShareIcon />}
            onClick={() => setShowInviteLink(true)}
            sx={{ 
              bgcolor: '#00bfae', 
              '&:hover': { bgcolor: '#00a396' },
              borderRadius: '20px',
              px: 3,
              py: 1,
              whiteSpace: 'nowrap'
            }}
          >
            Team uitnodigen
          </Button>
        )}
      </Box>

      {/* Invite Link Dialog */}
      <Dialog open={showInviteLink} onClose={() => setShowInviteLink(false)}>
        <DialogTitle sx={{ color: 'primary.main', fontWeight: 'bold' }}>Team Uitnodigingslink</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ mb: 2 }}>
            Deel deze link met nieuwe teamleden om zich direct aan te melden.
          </Typography>
          <TextField
            fullWidth
            margin="normal"
            value={`${window.location.origin}/?team=${encodeURIComponent(loggedInUserTeam || '')}`}
            InputProps={{
              readOnly: true,
              endAdornment: (
                <Button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/?team=${encodeURIComponent(loggedInUserTeam || '')}`);
                    alert('Link gekopieerd naar klembord!');
                  }}
                  startIcon={<ContentCopyIcon />}
                  sx={{ ml: 1, color: 'primary.main' }}
                >
                  Kopiëren
                </Button>
              ),
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowInviteLink(false)} sx={{ color: 'text.secondary' }}>Sluiten</Button>
        </DialogActions>
      </Dialog>

      {/* Voters Dialog */}
      <Dialog open={voters.open} onClose={() => setVoters({ open: false, title: '', list: [] })}>
        <DialogTitle>{voters.title}</DialogTitle>
        <DialogContent>
          <List>
            {voters.list.map(userName => (
              <ListItem key={userName}>
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#00826e' }}>{userName[0]}</Avatar>
                </ListItemAvatar>
                <ListItemText primary={userName} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>

      {sortedDates.map(date => (
        <Box key={date} className="date-group" sx={{ 
            mb: 4,
            p: { xs: 2, sm: 3 },
            border: '1px solid #e0e0e0',
            borderRadius: 4,
          }}>
          <Typography variant="h5" sx={{ 
            fontWeight: '600',
            color: '#00826e', 
            mb: 3, 
            textAlign: 'center',
            borderBottom: '2px solid',
            borderColor: '#00826e',
            pb: 1,
          }}>
            {formatDate(date)}
          </Typography>
          <Grid container spacing={isMobile ? 2 : 3}>
            {grouped[date].map((entry, idx) => {
              const vote = getVote(entry);
              const score = countVotes(entry, 'like') - countVotes(entry, 'dislike');
              return (
                <Grid item xs={12} sm={6} md={4} key={entry.user}>
                  <Card sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      borderRadius: 3,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                      transition: 'transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out',
                      '&:hover': {
                          transform: 'translateY(-5px)',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                      }
                  }}>
                      <CardHeader
                          avatar={
                              <Avatar src={entry.avatar} sx={{ bgcolor: '#00826e', width: 56, height: 56 }}>
                                  {!entry.avatar && entry.user[0]}
                              </Avatar>
                          }
                          title={entry.user}
                          titleTypographyProps={{ fontWeight: 'bold', color: '#00826e', fontSize: '1.1rem' }}
                          subheader={idx === 0 ? 'Topkeuze' : ''}
                          subheaderTypographyProps={{ color: '#00bfae', fontStyle: 'italic', fontWeight: 'bold' }}
                      />
                      <CardContent sx={{ flexGrow: 1, pt: 0, px: isMobile ? 2 : 3 }}>
                          <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <strong>Eten:</strong> {entry.eat}
                          </Typography>
                          <Typography variant="body2" sx={{ mb: 0.5 }}>
                              <strong>Drinken:</strong> {entry.drink}
                          </Typography>
                          <Typography variant="body2">
                              <strong>Fun:</strong> {entry.fun}
                          </Typography>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'space-around', borderTop: '1px solid #eee', py: 1 }}>
                          <Tooltip title="Toon likes" placement="top">
                            <Button
                                startIcon={<ThumbUpIcon />}
                                onClick={() => onVote(entry.user, 'like')}
                                onContextMenu={(e) => { e.preventDefault(); showVoters(entry, 'like'); }}
                                color="success"
                                variant={vote === 'like' ? 'contained' : 'text'}
                                disabled={!loggedInUser}
                                size={isMobile ? 'small' : 'medium'}
                            >
                                {countVotes(entry, 'like')}
                            </Button>
                          </Tooltip>
                          <Typography sx={{ fontWeight: 'bold', fontSize: '1.2rem', color: score > 0 ? 'success.main' : score < 0 ? 'error.main' : 'text.secondary' }}>
                              {score}
                          </Typography>
                          <Tooltip title="Toon dislikes" placement="top">
                            <Button
                                startIcon={<ThumbDownIcon />}
                                onClick={() => onVote(entry.user, 'dislike')}
                                onContextMenu={(e) => { e.preventDefault(); showVoters(entry, 'dislike'); }}
                                color="error"
                                variant={vote === 'dislike' ? 'contained' : 'text'}
                                disabled={!loggedInUser}
                                size={isMobile ? 'small' : 'medium'}
                            >
                                {countVotes(entry, 'dislike')}
                            </Button>
                          </Tooltip>
                      </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      ))}
    </Box>
  );
}
