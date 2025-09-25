import React, { useMemo } from 'react';
import { Box, Typography, Card, CardContent, Tooltip } from '@mui/material';
import { Grid } from '@mui/material';

export default function UserOverview({ submissions }) {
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
      dateCounts,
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

  // Format date for display
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  return (
    <Box sx={{ maxWidth: 1200, mx: 'auto', p: 3 }}>
      {/* Statistics Card */}
      <Card elevation={2} sx={{ mb: 4, bgcolor: '#f5f5f5' }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, color: '#00826e' }}>
            Statistieken
          </Typography>
          <Grid container spacing={3}>
            <Grid item size={{ xs: 12, sm: 4 }}>
              <Typography variant="body2" color="text.secondary">
                Totaal aantal inzendingen
              </Typography>
              <Typography variant="h5" color="#00826e">
                {stats.totalSubmissions}
              </Typography>
            </Grid>
            {stats.mostPopularDate && (
              <Grid item size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Meest gekozen datum
                </Typography>
                <Typography variant="h5" color="#00826e">
                  {stats.mostPopularDate.date}
                  <Typography variant="body2" component="span" sx={{ ml: 1 }}>
                    ({stats.mostPopularDate.count} personen)
                  </Typography>
                </Typography>
              </Grid>
            )}
            {stats.mostLikedActivity && (
              <Grid item size={{ xs: 12, sm: 4 }}>
                <Typography variant="body2" color="text.secondary">
                  Meest gelikte activiteit
                </Typography>
                <Typography variant="h5" color="#00826e">
                  {stats.mostLikedActivity.name}
                  <Typography variant="body2" component="span" sx={{ ml: 1 }}>
                    ({stats.mostLikedActivity.likes} likes)
                  </Typography>
                </Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* User Overview */}
      <Card elevation={2}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, color: '#00826e' }}>
            Team Overzicht
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            {submissions && Object.entries(submissions).map(([username, data]) => (
              <Tooltip
                key={username}
                title={
                  <Box sx={{ p: 1 }}>
                    <Typography variant="body2"><strong>Datum:</strong> {formatDate(data.date)}</Typography>
                    <Typography variant="body2"><strong>Eten:</strong> {data.eat}</Typography>
                    <Typography variant="body2"><strong>Drinken:</strong> {data.drink}</Typography>
                    <Typography variant="body2"><strong>Fun:</strong> {data.fun}</Typography>
                    {data.activities && (
                      <Typography variant="body2">
                        <strong>Activiteiten:</strong>{' '}
                        {data.activities
                          .filter(a => a.likes)
                          .map(a => a.name)
                          .join(', ')}
                      </Typography>
                    )}
                  </Box>
                }
                arrow
                placement="top"
              >
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    bgcolor: '#e8f5e9',
                    color: '#2e7d32',
                    p: 1,
                    px: 2,
                    borderRadius: 2,
                    fontSize: '0.9rem',
                    fontWeight: 500,
                    cursor: 'pointer'
                  }}
                >
                  {username}
                </Box>
              </Tooltip>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
