import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  Tabs,
  Tab,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Event as EventIcon,
  People as PeopleIcon,
  CricketScore as CricketIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { leagueAPI, tournamentAPI } from '../services/api';

const LeagueDetail = () => {
  const { leagueId } = useParams();
  const navigate = useNavigate();
  const [league, setLeague] = useState(null);
  const [tournaments, setTournaments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (leagueId) {
      fetchLeagueData();
    }
  }, [leagueId]);

  const fetchLeagueData = async () => {
    try {
      setLoading(true);
      const [leagueRes, tournamentsRes, membersRes] = await Promise.all([
        leagueAPI.getById(leagueId),
        tournamentAPI.getAll(leagueId),
        leagueAPI.getMembers(leagueId),
      ]);
      
      setLeague(leagueRes.data);
      setTournaments(tournamentsRes.data);
      setMembers(membersRes.data);
    } catch (error) {
      toast.error('Failed to fetch league data');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (data) => {
    try {
      await leagueAPI.addMember(leagueId, data);
      toast.success('Member added successfully!');
      setAddMemberDialogOpen(false);
      reset();
      fetchLeagueData();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to add member');
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading league details...</Typography>
      </Container>
    );
  }

  if (!league) {
    return (
      <Container>
        <Typography>League not found</Typography>
      </Container>
    );
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'owner': return 'error';
      case 'admin': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/leagues')}
          sx={{ mb: 2 }}
        >
          Back to Leagues
        </Button>
        
        <Paper elevation={3} sx={{ p: 3 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {league.name}
          </Typography>
          {league.description && (
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              {league.description}
            </Typography>
          )}
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip label={`Role: ${league.role}`} color={getRoleColor(league.role)} />
            <Chip label={`Members: ${members.length}`} />
            <Chip label={`Tournaments: ${tournaments.length}`} />
          </Box>
        </Paper>
      </Box>

      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Tournaments" icon={<EventIcon />} />
          <Tab label="Teams" icon={<PeopleIcon />} />
          <Tab label="Members" icon={<CricketIcon />} />
        </Tabs>
      </Paper>

      {tabValue === 0 && (
        <Box>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">Tournaments</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/leagues/${leagueId}/tournaments`)}
            >
              Create Tournament
            </Button>
          </Box>
          
          {tournaments.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6" color="text.secondary">
                No tournaments yet
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Create your first tournament to get started
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => navigate(`/leagues/${leagueId}/tournaments`)}
              >
                Create Tournament
              </Button>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {tournaments.map((tournament) => (
                <Grid item xs={12} sm={6} md={4} key={tournament.id}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {tournament.name}
                      </Typography>
                      {tournament.description && (
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {tournament.description}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={tournament.tournament_type} size="small" />
                        <Chip label={tournament.status} size="small" color={tournament.status === 'ongoing' ? 'success' : 'default'} />
                      </Box>
                    </CardContent>
                    <CardActions>
                      <Button
                        size="small"
                        onClick={() => navigate(`/leagues/${leagueId}/tournaments/${tournament.id}`)}
                      >
                        View Details
                      </Button>
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {tabValue === 1 && (
        <Box>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">Teams</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/leagues/${leagueId}/teams`)}
            >
              Create Team
            </Button>
          </Box>
          
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              Teams management
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Click "Create Team" to add teams to your league
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate(`/leagues/${leagueId}/teams`)}
            >
              Create Team
            </Button>
          </Paper>
        </Box>
      )}

      {tabValue === 2 && (
        <Box>
          <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h5">League Members</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setAddMemberDialogOpen(true)}
              disabled={league.role === 'member'}
            >
              Add Member
            </Button>
          </Box>
          
          <Grid container spacing={2}>
            {members.map((member) => (
              <Grid item xs={12} sm={6} md={4} key={member.id}>
                <Card>
                  <CardContent>
                    <Typography variant="h6">
                      {member.first_name} {member.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {member.email}
                    </Typography>
                    {member.phone && (
                      <Typography variant="body2" color="text.secondary">
                        {member.phone}
                      </Typography>
                    )}
                    <Box sx={{ mt: 1 }}>
                      <Chip label={member.role} size="small" color={getRoleColor(member.role)} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      <Dialog open={addMemberDialogOpen} onClose={() => setAddMemberDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add League Member</DialogTitle>
        <form onSubmit={handleSubmit(handleAddMember)}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="Email Address"
              fullWidth
              type="email"
              {...register('email', { required: 'Email is required' })}
              error={!!errors.email}
              helperText={errors.email?.message}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Role"
              fullWidth
              select
              SelectProps={{ native: true }}
              defaultValue="member"
              {...register('role')}
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddMemberDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Add Member</Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default LeagueDetail;