const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth, leagueAuth, leagueAdminAuth } = require('../middleware/auth');

const router = express.Router();

const tournamentSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().optional(),
  tournamentType: Joi.string().valid('knockout', 'league', 'knockout_league').default('knockout'),
  startDate: Joi.date().required(),
  endDate: Joi.date().min(Joi.ref('startDate')).optional(),
  maxOvers: Joi.number().integer().min(1).max(50).default(20)
});

router.post('/:leagueId', auth, leagueAuth, async (req, res) => {
  try {
    const { error } = tournamentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, description, tournamentType, startDate, endDate, maxOvers } = req.body;
    const { leagueId } = req.params;

    const result = await pool.query(
      'INSERT INTO tournaments (league_id, name, description, tournament_type, start_date, end_date, max_overs) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [leagueId, name, description, tournamentType, startDate, endDate, maxOvers]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Tournament creation error:', error);
    res.status(500).json({ error: 'Server error creating tournament.' });
  }
});

router.get('/:leagueId', auth, leagueAuth, async (req, res) => {
  try {
    const { leagueId } = req.params;

    const result = await pool.query(
      'SELECT * FROM tournaments WHERE league_id = $1 ORDER BY start_date DESC',
      [leagueId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Tournaments fetch error:', error);
    res.status(500).json({ error: 'Server error fetching tournaments.' });
  }
});

router.get('/:leagueId/:tournamentId', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      'SELECT * FROM tournaments WHERE id = $1',
      [tournamentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Tournament fetch error:', error);
    res.status(500).json({ error: 'Server error fetching tournament.' });
  }
});

router.put('/:leagueId/:tournamentId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { error } = tournamentSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, description, tournamentType, startDate, endDate, maxOvers } = req.body;

    const result = await pool.query(
      'UPDATE tournaments SET name = $1, description = $2, tournament_type = $3, start_date = $4, end_date = $5, max_overs = $6, updated_at = CURRENT_TIMESTAMP WHERE id = $7 RETURNING *',
      [name, description, tournamentType, startDate, endDate, maxOvers, tournamentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Tournament update error:', error);
    res.status(500).json({ error: 'Server error updating tournament.' });
  }
});

router.delete('/:leagueId/:tournamentId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      'DELETE FROM tournaments WHERE id = $1 RETURNING *',
      [tournamentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Tournament not found.' });
    }

    res.json({ message: 'Tournament deleted successfully.' });
  } catch (error) {
    console.error('Tournament deletion error:', error);
    res.status(500).json({ error: 'Server error deleting tournament.' });
  }
});

router.post('/:leagueId/:tournamentId/teams/:teamId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { tournamentId, teamId } = req.params;

    try {
      const result = await pool.query(
        'INSERT INTO tournament_teams (tournament_id, team_id) VALUES ($1, $2) RETURNING *',
        [tournamentId, teamId]
      );

      res.status(201).json(result.rows[0]);
    } catch (insertError) {
      if (insertError.code === '23505') {
        res.status(400).json({ error: 'Team is already registered for this tournament.' });
      } else {
        throw insertError;
      }
    }
  } catch (error) {
    console.error('Tournament team registration error:', error);
    res.status(500).json({ error: 'Server error registering team for tournament.' });
  }
});

router.get('/:leagueId/:tournamentId/teams', auth, leagueAuth, async (req, res) => {
  try {
    const { tournamentId } = req.params;

    const result = await pool.query(
      `SELECT t.* FROM teams t 
       JOIN tournament_teams tt ON t.id = tt.team_id 
       WHERE tt.tournament_id = $1 
       ORDER BY t.name ASC`,
      [tournamentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Tournament teams fetch error:', error);
    res.status(500).json({ error: 'Server error fetching tournament teams.' });
  }
});

router.delete('/:leagueId/:tournamentId/teams/:teamId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { tournamentId, teamId } = req.params;

    const result = await pool.query(
      'DELETE FROM tournament_teams WHERE tournament_id = $1 AND team_id = $2 RETURNING *',
      [tournamentId, teamId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found in tournament.' });
    }

    res.json({ message: 'Team removed from tournament successfully.' });
  } catch (error) {
    console.error('Tournament team removal error:', error);
    res.status(500).json({ error: 'Server error removing team from tournament.' });
  }
});

module.exports = router;