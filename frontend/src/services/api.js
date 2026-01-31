import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  validateToken: (token) => api.get('/auth/validate', { headers: { Authorization: `Bearer ${token}` } }),
};

export const leagueAPI = {
  getAll: () => api.get('/leagues'),
  getById: (leagueId) => api.get(`/leagues/${leagueId}`),
  create: (leagueData) => api.post('/leagues', leagueData),
  update: (leagueId, leagueData) => api.put(`/leagues/${leagueId}`, leagueData),
  delete: (leagueId) => api.delete(`/leagues/${leagueId}`),
  addMember: (leagueId, memberData) => api.post(`/leagues/${leagueId}/members`, memberData),
  getMembers: (leagueId) => api.get(`/leagues/${leagueId}/members`),
};

export const tournamentAPI = {
  getAll: (leagueId) => api.get(`/leagues/${leagueId}/tournaments`),
  getById: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}`),
  create: (leagueId, tournamentData) => api.post(`/leagues/${leagueId}/tournaments`, tournamentData),
  update: (leagueId, tournamentId, tournamentData) => api.put(`/leagues/${leagueId}/tournaments/${tournamentId}`, tournamentData),
  delete: (leagueId, tournamentId) => api.delete(`/leagues/${leagueId}/tournaments/${tournamentId}`),
  getTeams: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/teams`),
  addTeam: (leagueId, tournamentId, teamId) => api.post(`/leagues/${leagueId}/tournaments/${tournamentId}/teams/${teamId}`),
  removeTeam: (leagueId, tournamentId, teamId) => api.delete(`/leagues/${leagueId}/tournaments/${tournamentId}/teams/${teamId}`),
};

export const teamAPI = {
  getAll: (leagueId) => api.get(`/leagues/${leagueId}/teams`),
  getById: (leagueId, teamId) => api.get(`/leagues/${leagueId}/teams/${teamId}`),
  create: (leagueId, teamData) => api.post(`/leagues/${leagueId}/teams`, teamData),
  update: (leagueId, teamId, teamData) => api.put(`/leagues/${leagueId}/teams/${teamId}`, teamData),
  delete: (leagueId, teamId) => api.delete(`/leagues/${leagueId}/teams/${teamId}`),
};

export const playerAPI = {
  getAll: (leagueId, teamId) => api.get(`/leagues/${leagueId}/teams/${teamId}/players`),
  getById: (leagueId, playerId) => api.get(`/leagues/${leagueId}/players/${playerId}`),
  create: (leagueId, teamId, playerData) => api.post(`/leagues/${leagueId}/teams/${teamId}/players`, playerData),
  update: (leagueId, playerId, playerData) => api.put(`/leagues/${leagueId}/players/${playerId}`, playerData),
  delete: (leagueId, playerId) => api.delete(`/leagues/${leagueId}/players/${playerId}`),
};

export const matchAPI = {
  getAll: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/matches`),
  getById: (leagueId, matchId) => api.get(`/leagues/${leagueId}/matches/${matchId}`),
  create: (leagueId, tournamentId, matchData) => api.post(`/leagues/${leagueId}/tournaments/${tournamentId}/matches`, matchData),
  update: (leagueId, matchId, matchData) => api.put(`/leagues/${leagueId}/matches/${matchId}`, matchData),
  startMatch: (leagueId, matchId, tossData) => api.post(`/leagues/${leagueId}/matches/${matchId}/start`, tossData),
  getInnings: (leagueId, matchId) => api.get(`/leagues/${leagueId}/matches/${matchId}/innings`),
};

export const scoringAPI = {
  addBallEvent: (leagueId, matchId, ballData) => api.post(`/leagues/${leagueId}/matches/${matchId}/ball`, ballData),
  getBallByBall: (leagueId, matchId, inningsId) => api.get(`/leagues/${leagueId}/matches/${matchId}/innings/${inningsId}/ball-by-ball`),
  getScorecard: (leagueId, matchId, inningsId) => api.get(`/leagues/${leagueId}/matches/${matchId}/innings/${inningsId}/scorecard`),
};

export const statisticsAPI = {
  getPlayerStats: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/player-stats`),
  getTeamStats: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/team-stats`),
  getPlayerStatsById: (leagueId, playerId) => api.get(`/leagues/${leagueId}/players/${playerId}/stats`),
  getTopBatsmen: (leagueId, tournamentId, limit) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/top-batsmen?limit=${limit}`),
  getTopBowlers: (leagueId, tournamentId, limit) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/top-bowlers?limit=${limit}`),
  calculateStats: (leagueId, tournamentId) => api.post(`/leagues/${leagueId}/tournaments/${tournamentId}/calculate-stats`),
};

export default api;