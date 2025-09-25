import React, { useMemo } from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

// Adjust the locale string in the formatDate function to use only the language code
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('nl', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function TeamOverview({ submissions }) {
  // Calculate statistics
  const stats = useMemo(() => {
    const dateCounts = {};
    const activityLikes = {};
    let totalSubmissions = 0;

    Object.entries(submissions).forEach(([, data]) => {
      if (!data) return;
      totalSubmissions++;
      
      // Count dates
      const date = data.date;
      dateCounts[date] = (dateCounts[date] || 0) + 1;

      // Count activity likes
      if (data.activities) {
        data.activities.forEach(activity => {
          if (activity.likes) {
            activityLikes[activity.name] = (activityLikes[activity.name] || 0) + 1;
          }
        });
      }
    });

    // Find most popular date
    const mostPopularDate = Object.entries(dateCounts)
      .sort(([,a], [,b]) => b - a)[0];

    // Find most liked activity
    const mostLikedActivity = Object.entries(activityLikes)
      .sort(([,a], [,b]) => b - a)[0];

    return {
      totalSubmissions,
      mostPopularDate: mostPopularDate ? {
        date: formatDate(mostPopularDate[0]),
        count: mostPopularDate[1]
      } : null,
      mostLikedActivity: mostLikedActivity ? {
        name: mostLikedActivity[0],
        likes: mostLikedActivity[1]
      } : null
    };
  }, [submissions]);

  // Group submissions by date
  const submissionsByDate = useMemo(() => {
    const grouped = {};
    Object.entries(submissions).forEach(([username, data]) => {
      if (!data || !data.date) return;
      const date = data.date;
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push({ username, ...data });
    });
    return grouped;
  }, [submissions]);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Statistics */}
      <Card sx={{ mb: 4, bgcolor: '#f5f5f5' }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, color: '#00826e' }}>
            Team Statistieken
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                <strong>Totaal aantal inzendingen:</strong> {stats.totalSubmissions}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                <strong>Populairste datum:</strong> {stats.mostPopularDate ? `${stats.mostPopularDate.date} (${stats.mostPopularDate.count} stemmen)` : 'Geen'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                <strong>Meest geliefde activiteit:</strong> {stats.mostLikedActivity ? `${stats.mostLikedActivity.name} (${stats.mostLikedActivity.likes} likes)` : 'Geen'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Submissions by Date */}
      {Object.entries(submissionsByDate)
        .sort(([a], [b]) => new Date(a) - new Date(b))
        .map(([date, entries]) => (
          <Card key={date} sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#00826e' }}>
                {formatDate(date)}
                <Typography component="span" variant="body1" sx={{ ml: 1, color: '#666' }}>
                  ({entries.length} {entries.length === 1 ? 'persoon' : 'personen'})
                </Typography>
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {entries.map(({ username }) => (
                  <Box
                    key={username}
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      bgcolor: '#e8f5e9',
                      color: '#2e7d32',
                      p: 1,
                      px: 2,
                      borderRadius: 2,
                      fontSize: '0.9rem',
                      fontWeight: 500
                    }}
                  >
                    {username}
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        ))}

      {/* Team Members */}
      <Card sx={{ mb: 4, bgcolor: '#f5f5f5' }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, color: '#00826e' }}>
            Teamleden
          </Typography>
          <Grid container spacing={2}>
            {Object.entries(submissionsByDate).map(([date, members]) => (
              <Grid item xs={12} key={date}>
                <Typography variant="body2" color="text.secondary">
                  <strong>{date}:</strong>
                </Typography>
                <ul>
                  {members.map((member) => (
                    <li key={member.username}>{member.username}</li>
                  ))}
                </ul>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
}
