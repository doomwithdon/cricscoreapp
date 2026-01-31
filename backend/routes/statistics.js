const express = require('express');
const pool = require('../config/database');
const { auth, leagueAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:leagueId/tournaments/:tournamentId/player-stats', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      `SELECT ps.*, 
              p.first_name || ' ' || p.last_name as player_name,
              t.name as team_name,
              p.player_role,
              p.jersey_number
       FROM player_statistics ps
       LEFT JOIN players p ON ps.player_id = p.id
       LEFT JOIN teams t ON p.team_id = t.id
       WHERE ps.tournament_id = $1
       ORDER BY ps.total_runs DESC`,
      [tournamentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Player statistics fetch error:', error);
    res.status(500).json({ error: 'Server error fetching player statistics.' });
  }
});

router.get('/:leagueId/tournaments/:tournamentId/team-stats', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      `SELECT ts.*, 
              t.name as team_name,
              t.short_name
       FROM team_statistics ts
       LEFT JOIN teams t ON ts.team_id = t.id
       WHERE ts.tournament_id = $1
       ORDER BY ts.points DESC, ts.net_run_rate DESC`,
      [tournamentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Team statistics fetch error:', error);
    res.status(500).json({ error: 'Server error fetching team statistics.' });
  }
});

router.get('/:leagueId/players/:playerId/stats', auth, leagueAuth, async (req, res) => {
  try {
    const { playerId } = req.params;

    const result = await pool.query(
      `SELECT ps.*, 
              t.name as tournament_name,
              p.first_name || ' ' || p.last_name as player_name,
              team.name as team_name
       FROM player_statistics ps
       LEFT JOIN tournaments t ON ps.tournament_id = t.id
       LEFT JOIN players p ON ps.player_id = p.id
       LEFT JOIN players team_p ON ps.player_id = team_p.id
       LEFT JOIN teams team ON team_p.team_id = team.id
       WHERE ps.player_id = $1
       ORDER BY t.start_date DESC`,
      [playerId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Individual player statistics fetch error:', error);
    res.status(500).json({ error: 'Server error fetching player statistics.' });
  }
});

router.get('/:leagueId/tournaments/:tournamentId/top-batsmen', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { limit = 10 } = req.query;

    const result = await pool.query(
      `SELECT ps.total_runs, ps.matches_played, ps.batting_average, ps.strike_rate, ps.highest_score, ps.centuries, ps.half_centuries,
              p.first_name || ' ' || p.last_name as player_name,
              t.name as team_name,
              p.jersey_number
       FROM player_statistics ps
       LEFT JOIN players p ON ps.player_id = p.id
       LEFT JOIN teams t ON p.team_id = t.id
       WHERE ps.tournament_id = $1 AND ps.total_runs > 0
       ORDER BY ps.total_runs DESC
       LIMIT $2`,
      [tournamentId, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Top batsmen fetch error:', error);
    res.status(500).json({ error: 'Server error fetching top batsmen.' });
  }
});

router.get('/:leagueId/tournaments/:tournamentId/top-bowlers', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { limit = 10 } = req.query;

    const result = await pool.query(
      `SELECT ps.total_wickets, ps.matches_played, ps.bowling_average, ps.economy_rate, ps.best_bowling,
              p.first_name || ' ' || p.last_name as player_name,
              t.name as team_name,
              p.jersey_number
       FROM player_statistics ps
       LEFT JOIN players p ON ps.player_id = p.id
       LEFT JOIN teams t ON p.team_id = t.id
       WHERE ps.tournament_id = $1 AND ps.total_wickets > 0
       ORDER BY ps.total_wickets DESC
       LIMIT $2`,
      [tournamentId, limit]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Top bowlers fetch error:', error);
    res.status(500).json({ error: 'Server error fetching top bowlers.' });
  }
});

router.post('/:leagueId/tournaments/:tournamentId/calculate-stats', auth, leagueAuth, async (req, res) => {
  try {
    const { leagueId, tournamentId } = req.params;

    await pool.query('BEGIN');

    await pool.query(
      'DELETE FROM player_statistics WHERE tournament_id = $1',
      [tournamentId]
    );

    await pool.query(
      'DELETE FROM team_statistics WHERE tournament_id = $1',
      [tournamentId]
    );

    const teamsInTournament = await pool.query(
      `SELECT DISTINCT t.id, t.name 
       FROM teams t
       JOIN tournament_teams tt ON t.id = tt.team_id
       WHERE tt.tournament_id = $1`,
      [tournamentId]
    );

    for (const team of teamsInTournament.rows) {
      const matchesPlayed = await pool.query(
        `SELECT COUNT(*) as count
         FROM matches m
         WHERE (m.team1_id = $1 OR m.team2_id = $1)
         AND m.tournament_id = $2
         AND m.status IN ('completed', 'live')`,
        [team.id, tournamentId]
      );

      const matchesWon = await pool.query(
        `SELECT COUNT(*) as count
         FROM matches m
         WHERE m.winner_id = $1
         AND m.tournament_id = $2
         AND m.status = 'completed'`,
        [team.id, tournamentId]
      );

      await pool.query(
        `INSERT INTO team_statistics (team_id, tournament_id, matches_played, matches_won)
         VALUES ($1, $2, $3, $4)`,
        [team.id, tournamentId, matchesPlayed.rows[0].count, matchesWon.rows[0].count]
      );
    }

    const playersInTournament = await pool.query(
      `SELECT DISTINCT p.id, p.first_name, p.last_name, p.team_id
       FROM players p
       JOIN teams t ON p.team_id = t.id
       JOIN tournament_teams tt ON t.id = tt.team_id
       WHERE tt.tournament_id = $1`,
      [tournamentId]
    );

    for (const player of playersInTournament.rows) {
      const battingStats = await pool.query(
        `SELECT 
           COUNT(DISTINCT i.id) as matches_played,
           COALESCE(SUM(bs.runs_scored), 0) as total_runs,
           COALESCE(SUM(bs.balls_faced), 0) as total_balls,
           COALESCE(MAX(bs.runs_scored), 0) as highest_score,
           COALESCE(SUM(CASE WHEN bs.runs_scored >= 100 THEN 1 ELSE 0 END), 0) as centuries,
           COALESCE(SUM(CASE WHEN bs.runs_scored >= 50 AND bs.runs_scored < 100 THEN 1 ELSE 0 END), 0) as half_centuries
         FROM innings i
         JOIN batting_scores bs ON i.id = bs.innings_id
         WHERE i.match_id IN (
           SELECT m.id FROM matches m WHERE m.tournament_id = $1
         ) AND bs.player_id = $2`,
        [tournamentId, player.id]
      );

      const bowlingStats = await pool.query(
        `SELECT 
           COALESCE(SUM(bf.wickets_taken), 0) as total_wickets,
           COALESCE(SUM(bf.overs_bowled), 0) as total_overs,
           COALESCE(SUM(bf.runs_conceded), 0) as total_runs_conceded
         FROM innings i
         JOIN bowling_figures bf ON i.id = bf.innings_id
         WHERE i.match_id IN (
           SELECT m.id FROM matches m WHERE m.tournament_id = $1
         ) AND bf.bowler_id = $2`,
        [tournamentId, player.id]
      );

      const batting = battingStats.rows[0];
      const bowling = bowlingStats.rows[0];

      const battingAverage = batting.total_balls > 0 ? (batting.total_runs / batting.total_balls * 100).toFixed(2) : null;
      const bowlingAverage = bowling.total_wickets > 0 ? (bowling.total_runs_conceded / bowling.total_wickets).toFixed(2) : null;
      const economyRate = bowling.total_overs > 0 ? (bowling.total_runs_conceded / bowling.total_overs).toFixed(2) : null;

      await pool.query(
        `INSERT INTO player_statistics 
         (player_id, tournament_id, matches_played, total_runs, total_balls, highest_score, 
          centuries, half_centuries, total_wickets, total_overs_bowled, 
          batting_average, bowling_average, economy_rate)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [player.id, tournamentId, batting.matches_played, batting.total_runs, batting.total_balls,
         batting.highest_score, batting.centuries, batting.half_centuries, bowling.total_wickets,
         bowling.total_overs, battingAverage, bowlingAverage, economyRate]
      );
    }

    await pool.query('COMMIT');

    res.json({ message: 'Statistics calculated successfully.' });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Statistics calculation error:', error);
    res.status(500).json({ error: 'Server error calculating statistics.' });
  }
});

module.exports = router;