const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth, leagueAuth, leagueAdminAuth } = require('../middleware/auth');

const router = express.Router();

const teamSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  shortName: Joi.string().min(2).max(50).optional(),
  logoUrl: Joi.string().uri().optional(),
  description: Joi.string().optional()
});

router.post('/:leagueId', auth, leagueAuth, async (req, res) => {
  try {
    const { error } = teamSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, shortName, logoUrl, description } = req.body;
    const { leagueId } = req.params;

    const result = await pool.query(
      'INSERT INTO teams (league_id, name, short_name, logo_url, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [leagueId, name, shortName, logoUrl, description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Team creation error:', error);
    res.status(500).json({ error: 'Server error creating team.' });
  }
});

router.get('/:leagueId', auth, leagueAuth, async (req, res) => {
  try {
    const { leagueId } = req.params;

    const result = await pool.query(
      'SELECT * FROM teams WHERE league_id = $1 ORDER BY name ASC',
      [leagueId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Teams fetch error:', error);
    res.status(500).json({ error: 'Server error fetching teams.' });
  }
});

router.get('/:leagueId/:teamId', auth, leagueAuth, async (req, res) => {
  try {
    const { teamId } = req.params;

    const result = await pool.query(
      'SELECT * FROM teams WHERE id = $1',
      [teamId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Team fetch error:', error);
    res.status(500).json({ error: 'Server error fetching team.' });
  }
});

router.put('/:leagueId/:teamId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { teamId } = req.params;
    const { error } = teamSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, shortName, logoUrl, description } = req.body;

    const result = await pool.query(
      'UPDATE teams SET name = $1, short_name = $2, logo_url = $3, description = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
      [name, shortName, logoUrl, description, teamId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Team update error:', error);
    res.status(500).json({ error: 'Server error updating team.' });
  }
});

router.delete('/:leagueId/:teamId', auth, leagueAuth, leagueAdminAuth, async (req, res) => {
  try {
    const { teamId } = req.params;

    const result = await pool.query(
      'DELETE FROM teams WHERE id = $1 RETURNING *',
      [teamId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Team not found.' });
    }

    res.json({ message: 'Team deleted successfully.' });
  } catch (error) {
    console.error('Team deletion error:', error);
    res.status(500).json({ error: 'Server error deleting team.' });
  }
});

module.exports = router;