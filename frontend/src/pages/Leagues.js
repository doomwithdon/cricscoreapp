import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Fab,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { leagueAPI } from '../services/api';

const Leagues = () => {
  const navigate = useNavigate();
  const [leagues, setLeagues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLeague, setEditingLeague] = useState(null);
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    fetchLeagues();
  }, []);

  const fetchLeagues = async () => {
    try {
      setLoading(true);
      const response = await leagueAPI.getAll();
      setLeagues(response.data);
    } catch (error) {
      toast.error('Failed to fetch leagues');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLeague = async (data) => {
    try {
      if (editingLeague) {
        await leagueAPI.update(editingLeague.id, data);
        toast.success('League updated successfully!');
      } else {
        await leagueAPI.create(data);
        toast.success('League created successfully!');
      }
      setDialogOpen(false);
      reset();
      setEditingLeague(null);
      fetchLeagues();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to save league');
    }
  };

  const handleEdit = (league) => {
    setEditingLeague(league);
    reset({
      name: league.name,
      description: league.description,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (leagueId) => {
    if (window.confirm('Are you sure you want to delete this league?')) {
      try {
        await leagueAPI.delete(leagueId);
        toast.success('League deleted successfully!');
        fetchLeagues();
      } catch (error) {
        toast.error('Failed to delete league');
      }
    }
  };

  const openCreateDialog = () => {
    setEditingLeague(null);
    reset();
    setDialogOpen(true);
  };

  if (loading) {
    return (
      <Container>
        <Typography>Loading leagues...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          My Leagues
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateDialog}
        >
          Create League
        </Button>
      </Box>

      {leagues.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No leagues found
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Create your first league to get started with managing cricket tournaments
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreateDialog}
          >
            Create Your First League
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {leagues.map((league) => (
            <Grid item xs={12} sm={6} md={4} key={league.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                    <Typography variant="h6" component="h2">
                      {league.name}
                    </Typography>
                    <Chip
                      label={league.role}
                      size="small"
                      color={league.role === 'owner' ? 'primary' : 'default'}
                    />
                  </Box>
                  {league.description && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {league.description}
                    </Typography>
                  )}
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 'auto' }}>
                    <PeopleIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      {league.members_count || 0} members
                    </Typography>
                  </Box>
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => navigate(`/leagues/${league.id}`)}
                  >
                    View Details
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => handleEdit(league)}
                    disabled={league.role !== 'owner' && league.role !== 'admin'}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(league.id)}
                    disabled={league.role !== 'owner'}
                  >
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingLeague ? 'Edit League' : 'Create New League'}
        </DialogTitle>
        <form onSubmit={handleSubmit(handleCreateLeague)}>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              label="League Name"
              fullWidth
              variant="outlined"
              {...register('name', { required: 'League name is required' })}
              error={!!errors.name}
              helperText={errors.name?.message}
              sx={{ mb: 2 }}
            />
            <TextField
              margin="dense"
              label="Description"
              fullWidth
              multiline
              rows={4}
              variant="outlined"
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              {editingLeague ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Fab
        color="primary"
        aria-label="add"
        onClick={openCreateDialog}
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
      >
        <AddIcon />
      </Fab>
    </Container>
  );
};

export default Leagues;