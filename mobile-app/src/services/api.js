import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://10.0.2.2:5000/api'; // For Android emulator

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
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
      AsyncStorage.removeItem('token');
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
};

export const leagueAPI = {
  getAll: () => api.get('/leagues'),
  getById: (leagueId) => api.get(`/leagues/${leagueId}`),
  create: (leagueData) => api.post('/leagues', leagueData),
  getMembers: (leagueId) => api.get(`/leagues/${leagueId}/members`),
};

export const tournamentAPI = {
  getAll: (leagueId) => api.get(`/leagues/${leagueId}/tournaments`),
  getById: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}`),
  create: (leagueId, tournamentData) => api.post(`/leagues/${leagueId}/tournaments`, tournamentData),
  getMatches: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/matches`),
};

export const teamAPI = {
  getAll: (leagueId) => api.get(`/leagues/${leagueId}/teams`),
  getById: (leagueId, teamId) => api.get(`/leagues/${leagueId}/teams/${teamId}`),
  create: (leagueId, teamData) => api.post(`/leagues/${leagueId}/teams`, teamData),
  getPlayers: (leagueId, teamId) => api.get(`/leagues/${leagueId}/teams/${teamId}/players`),
};

export const matchAPI = {
  getAll: (leagueId, tournamentId) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/matches`),
  getById: (leagueId, matchId) => api.get(`/leagues/${leagueId}/matches/${matchId}`),
  create: (leagueId, tournamentId, matchData) => api.post(`/leagues/${leagueId}/tournaments/${tournamentId}/matches`, matchData),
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
  getTopBatsmen: (leagueId, tournamentId, limit = 10) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/top-batsmen?limit=${limit}`),
  getTopBowlers: (leagueId, tournamentId, limit = 10) => api.get(`/leagues/${leagueId}/tournaments/${tournamentId}/top-bowlers?limit=${limit}`),
};

export default api;