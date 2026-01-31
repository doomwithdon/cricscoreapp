const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth, leagueAuth, leagueAdminAuth } = require('../middleware/auth');

const router = express.Router();

const matchSchema = Joi.object({
  team1Id: Joi.number().integer().required(),
  team2Id: Joi.number().integer().required(),
  venueId: Joi.number().integer().optional(),
  umpire1Id: Joi.number().integer().optional(),
  umpire2Id: Joi.number().integer().optional(),
  matchDate: Joi.date().required(),
  matchNumber: Joi.number().integer().optional(),
  oversPerInnings: Joi.number().integer().min(1).max(50).default(20)
});

router.post('/:leagueId/tournaments/:tournamentId/matches', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { error } = matchSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { team1Id, team2Id, venueId, umpire1Id, umpire2Id, matchDate, matchNumber, oversPerInnings } = req.body;
    const { leagueId, tournamentId } = req.params;

    if (team1Id === team2Id) {
      return res.status(400).json({ error: 'Team 1 and Team 2 cannot be the same.' });
    }

    const teamCheck = await pool.query(
      `SELECT t1.id as team1_exists, t2.id as team2_exists 
       FROM (SELECT id FROM teams WHERE id = $1 AND league_id = $2) t1
       CROSS JOIN (SELECT id FROM teams WHERE id = $3 AND league_id = $2) t2`,
      [team1Id, leagueId, team2Id]
    );

    if (!teamCheck.rows[0].team1_exists || !teamCheck.rows[0].team2_exists) {
      return res.status(400).json({ error: 'One or both teams not found in this league.' });
    }

    const result = await pool.query(
      'INSERT INTO matches (tournament_id, team1_id, team2_id, venue_id, umpire1_id, umpire2_id, match_date, match_number, overs_per_innings) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [tournamentId, team1Id, team2Id, venueId, umpire1Id, umpire2Id, matchDate, matchNumber, oversPerInnings]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Match creation error:', error);
    res.status(500).json({ error: 'Server error creating match.' });
  }
});

router.get('/:leagueId/tournaments/:tournamentId/matches', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      `SELECT m.*, 
              t1.name as team1_name, t1.short_name as team1_short_name,
              t2.name as team2_name, t2.short_name as team2_short_name,
              v.name as venue_name
       FROM matches m
       LEFT JOIN teams t1 ON m.team1_id = t1.id
       LEFT JOIN teams t2 ON m.team2_id = t2.id
       LEFT JOIN venues v ON m.venue_id = v.id
       WHERE m.tournament_id = $1
       ORDER BY m.match_date ASC`,
      [tournamentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Matches fetch error:', error);
    res.status(500).json({ error: 'Server error fetching matches.' });
  }
});

router.get('/:leagueId/matches/:matchId', auth, leagueAuth, async (req, res) => {
  try {
    const { matchId } = req.params;

    const result = await pool.query(
      `SELECT m.*, 
              t1.name as team1_name, t1.short_name as team1_short_name,
              t2.name as team2_name, t2.short_name as team2_short_name,
              v.name as venue_name, v.address as venue_address,
              u1.first_name || ' ' || u1.last_name as umpire1_name,
              u2.first_name || ' ' || u2.last_name as umpire2_name
       FROM matches m
       LEFT JOIN teams t1 ON m.team1_id = t1.id
       LEFT JOIN teams t2 ON m.team2_id = t2.id
       LEFT JOIN venues v ON m.venue_id = v.id
       LEFT JOIN umpires u1 ON m.umpire1_id = u1.id
       LEFT JOIN umpires u2 ON m.umpire2_id = u2.id
       WHERE m.id = $1`,
      [matchId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Match fetch error:', error);
    res.status(500).json({ error: 'Server error fetching match.' });
  }
});

router.put('/:leagueId/matches/:matchId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { matchId } = req.params;
    const { error } = matchSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { team1Id, team2Id, venueId, umpire1Id, umpire2Id, matchDate, matchNumber, oversPerInnings } = req.body;

    if (team1Id === team2Id) {
      return res.status(400).json({ error: 'Team 1 and Team 2 cannot be the same.' });
    }

    const result = await pool.query(
      'UPDATE matches SET team1_id = $1, team2_id = $2, venue_id = $3, umpire1_id = $4, umpire2_id = $5, match_date = $6, match_number = $7, overs_per_innings = $8, updated_at = CURRENT_TIMESTAMP WHERE id = $9 RETURNING *',
      [team1Id, team2Id, venueId, umpire1Id, umpire2Id, matchDate, matchNumber, oversPerInnings, matchId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Match update error:', error);
    res.status(500).json({ error: 'Server error updating match.' });
  }
});

router.post('/:leagueId/matches/:matchId/start', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { matchId } = req.params;
    const { tossWinner, tossDecision } = req.body;

    if (!tossWinner || !tossDecision) {
      return res.status(400).json({ error: 'Toss winner and decision are required.' });
    }

    if (!['bat', 'bowl'].includes(tossDecision)) {
      return res.status(400).json({ error: 'Toss decision must be either "bat" or "bowl".' });
    }

    const matchResult = await pool.query(
      'SELECT team1_id, team2_id FROM matches WHERE id = $1',
      [matchId]
    );

    if (matchResult.rows.length === 0) {
      return res.status(404).json({ error: 'Match not found.' });
    }

    const { team1_id, team2_id } = matchResult.rows[0];

    if (![team1_id, team2_id].includes(Number(tossWinner))) {
      return res.status(400).json({ error: 'Invalid toss winner.' });
    }

    await pool.query('BEGIN');

    await pool.query(
      'UPDATE matches SET status = $1, toss_winner = $2, toss_decision = $3 WHERE id = $4',
      ['live', tossWinner, tossDecision, matchId]
    );

    const battingTeamId = tossDecision === 'bat' ? tossWinner : (tossWinner === team1_id ? team2_id : team1_id);
    const bowlingTeamId = battingTeamId === team1_id ? team2_id : team1_id;

    const inningsResult = await pool.query(
      'INSERT INTO innings (match_id, batting_team_id, bowling_team_id, innings_number, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [matchId, battingTeamId, bowlingTeamId, 1, 'in_progress']
    );

    await pool.query('COMMIT');

    res.json({
      match: { id: matchId, status: 'live', toss_winner: tossWinner, toss_decision: tossDecision },
      innings: inningsResult.rows[0]
    });
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Match start error:', error);
    res.status(500).json({ error: 'Server error starting match.' });
  }
});

module.exports = router;