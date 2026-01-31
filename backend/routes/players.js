const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth, leagueAuth, leagueAdminAuth } = require('../middleware/auth');

const router = express.Router();

const playerSchema = Joi.object({
  firstName: Joi.string().min(2).max(100).required(),
  lastName: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().optional(),
  dateOfBirth: Joi.date().optional(),
  playerRole: Joi.string().valid('batsman', 'bowler', 'all_rounder', 'wicket_keeper').default('batsman'),
  jerseyNumber: Joi.number().integer().min(1).max(99).optional()
});

router.post('/:leagueId/teams/:teamId', auth, leagueAuth, async (req, res) => {
  try {
    const { error } = playerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { firstName, lastName, email, phone, dateOfBirth, playerRole, jerseyNumber } = req.body;
    const { teamId } = req.params;

    const teamCheck = await pool.query(
      'SELECT id FROM teams WHERE id = $1 AND league_id = $2',
      [teamId, req.params.leagueId]
    );

    if (teamCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found in this league.' });
    }

    const result = await pool.query(
      'INSERT INTO players (team_id, first_name, last_name, email, phone, date_of_birth, player_role, jersey_number) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [teamId, firstName, lastName, email, phone, dateOfBirth, playerRole, jerseyNumber]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Player creation error:', error);
    res.status(500).json({ error: 'Server error creating player.' });
  }
});

router.get('/:leagueId/teams/:teamId/players', auth, leagueAuth, async (req, res) => {
  try {
    const { teamId } = req.params;

    const teamCheck = await pool.query(
      'SELECT id FROM teams WHERE id = $1 AND league_id = $2',
      [teamId, req.params.leagueId]
    );

    if (teamCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found in this league.' });
    }

    const result = await pool.query(
      'SELECT * FROM players WHERE team_id = $1 ORDER BY jersey_number ASC, first_name ASC',
      [teamId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Players fetch error:', error);
    res.status(500).json({ error: 'Server error fetching players.' });
  }
});

router.get('/:leagueId/players/:playerId', auth, leagueAuth, async (req, res) => {
  try {
    const { playerId } = req.params;

    const result = await pool.query(
      `SELECT p.*, t.name as team_name, t.league_id 
       FROM players p 
       JOIN teams t ON p.team_id = t.id 
       WHERE p.id = $1 AND t.league_id = $2`,
      [playerId, req.params.leagueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found in this league.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Player fetch error:', error);
    res.status(500).json({ error: 'Server error fetching player.' });
  }
});

router.put('/:leagueId/players/:playerId', auth, leagueAuth, async (req, res) => {
  try {
    const { playerId } = req.params;
    const { error } = playerSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { firstName, lastName, email, phone, dateOfBirth, playerRole, jerseyNumber } = req.body;

    const playerCheck = await pool.query(
      `SELECT p.id 
       FROM players p 
       JOIN teams t ON p.team_id = t.id 
       WHERE p.id = $1 AND t.league_id = $2`,
      [playerId, req.params.leagueId]
    );

    if (playerCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found in this league.' });
    }

    const result = await pool.query(
      'UPDATE players SET first_name = $1, last_name = $2, email = $3, phone = $4, date_of_birth = $5, player_role = $6, jersey_number = $7, updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *',
      [firstName, lastName, email, phone, dateOfBirth, playerRole, jerseyNumber, playerId]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Player update error:', error);
    res.status(500).json({ error: 'Server error updating player.' });
  }
});

router.delete('/:leagueId/players/:playerId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { playerId } = req.params;

    const playerCheck = await pool.query(
      `SELECT p.id 
       FROM players p 
       JOIN teams t ON p.team_id = t.id 
       WHERE p.id = $1 AND t.league_id = $2`,
      [playerId, req.params.leagueId]
    );

    if (playerCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Player not found in this league.' });
    }

    const result = await pool.query(
      'DELETE FROM players WHERE id = $1 RETURNING *',
      [playerId]
    );

    res.json({ message: 'Player deleted successfully.' });
  } catch (error) {
    console.error('Player deletion error:', error);
    res.status(500).json({ error: 'Server error deleting player.' });
  }
});

module.exports = router;