import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import { Toaster } from 'react-hot-toast';

import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Leagues from './pages/Leagues';
import LeagueDetail from './pages/LeagueDetail';
import Tournaments from './pages/Tournaments';
import TournamentDetail from './pages/TournamentDetail';
import Teams from './pages/Teams';
import TeamDetail from './pages/TeamDetail';
import Players from './pages/Players';
import Matches from './pages/Matches';
import MatchDetail from './pages/MatchDetail';
import LiveScoring from './pages/LiveScoring';
import Statistics from './pages/Statistics';
import ProtectedRoute from './components/ProtectedRoute';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                <Route path="/leagues" element={<ProtectedRoute><Leagues /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId" element={<ProtectedRoute><LeagueDetail /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/tournaments" element={<ProtectedRoute><Tournaments /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/tournaments/:tournamentId" element={<ProtectedRoute><TournamentDetail /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/teams" element={<ProtectedRoute><Teams /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/teams/:teamId" element={<ProtectedRoute><TeamDetail /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/players" element={<ProtectedRoute><Players /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/matches" element={<ProtectedRoute><Matches /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/matches/:matchId" element={<ProtectedRoute><MatchDetail /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/matches/:matchId/scoring" element={<ProtectedRoute><LiveScoring /></ProtectedRoute>} />
                <Route path="/leagues/:leagueId/statistics" element={<ProtectedRoute><Statistics /></ProtectedRoute>} />
              </Routes>
            </Box>
            <Toaster position="top-right" />
          </Box>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;