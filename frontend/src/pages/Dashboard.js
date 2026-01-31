import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Paper,
} from '@mui/material';
import {
  Add as AddIcon,
  CricketScore as CricketIcon,
  People as PeopleIcon,
  Event as EventIcon,
  Leaderboard as StatsIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    {
      title: 'Leagues',
      description: 'Create and manage cricket leagues',
      icon: <CricketIcon fontSize="large" />,
      action: () => navigate('/leagues'),
      color: '#1976d2',
    },
    {
      title: 'Tournaments',
      description: 'Schedule and organize tournaments',
      icon: <EventIcon fontSize="large" />,
      action: () => navigate('/leagues'),
      color: '#388e3c',
    },
    {
      title: 'Teams',
      description: 'Manage teams and player rosters',
      icon: <PeopleIcon fontSize="large" />,
      action: () => navigate('/leagues'),
      color: '#f57c00',
    },
    {
      title: 'Live Scoring',
      description: 'Real-time match scoring and updates',
      icon: <CricketIcon fontSize="large" />,
      action: () => navigate('/leagues'),
      color: '#d32f2f',
    },
    {
      title: 'Statistics',
      description: 'Comprehensive player and team stats',
      icon: <StatsIcon fontSize="large" />,
      action: () => navigate('/leagues'),
      color: '#7b1fa2',
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 3, mb: 4, textAlign: 'center' }}>
        <Typography variant="h4" gutterBottom>
          Welcome to Cricket Tournament System
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Hello, {user?.firstName} {user?.lastName}!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
          Manage your cricket leagues, tournaments, teams, and matches all in one place.
        </Typography>
      </Paper>

      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h5" gutterBottom>
          Getting Started
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/leagues')}
        >
          Create League
        </Button>
      </Box>

      <Grid container spacing={3}>
        {features.map((feature, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                  cursor: 'pointer',
                },
              }}
              onClick={feature.action}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                <Box sx={{ color: feature.color, mb: 2 }}>
                  {feature.icon}
                </Box>
                <Typography variant="h6" component="h2" gutterBottom>
                  {feature.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Paper elevation={2} sx={{ mt: 4, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Quick Start Guide
        </Typography>
        <Box component="ol" sx={{ pl: 2 }}>
          <Typography component="li" sx={{ mb: 1 }}>
            Create your first league to get started
          </Typography>
          <Typography component="li" sx={{ mb: 1 }}>
            Add teams and players to your league
          </Typography>
          <Typography component="li" sx={{ mb: 1 }}>
            Schedule tournaments and matches
          </Typography>
          <Typography component="li" sx={{ mb: 1 }}>
            Use live scoring to record matches in real-time
          </Typography>
          <Typography component="li">
            View comprehensive statistics and reports
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Dashboard;