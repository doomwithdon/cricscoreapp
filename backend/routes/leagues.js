const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth } = require('../middleware/auth');

const router = express.Router();

const leagueSchema = Joi.object({
  name: Joi.string().min(2).max(255).required(),
  description: Joi.string().optional()
});

router.post('/', auth, async (req, res) => {
  try {
    const { error } = leagueSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { name, description } = req.body;

    const result = await pool.query(
      'INSERT INTO leagues (name, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [name, description, req.user.id]
    );

    const league = result.rows[0];

    await pool.query(
      'INSERT INTO league_members (league_id, user_id, role) VALUES ($1, $2, $3)',
      [league.id, req.user.id, 'owner']
    );

    res.status(201).json(league);
  } catch (error) {
    console.error('League creation error:', error);
    res.status(500).json({ error: 'Server error creating league.' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT l.*, lm.role 
       FROM leagues l 
       JOIN league_members lm ON l.id = lm.league_id 
       WHERE lm.user_id = $1 
       ORDER BY l.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('League fetch error:', error);
    res.status(500).json({ error: 'Server error fetching leagues.' });
  }
});

router.get('/:leagueId', auth, async (req, res) => {
  try {
    const { leagueId } = req.params;

    const memberCheck = await pool.query(
      'SELECT role FROM league_members WHERE league_id = $1 AND user_id = $2',
      [leagueId, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const result = await pool.query(
      'SELECT * FROM leagues WHERE id = $1',
      [leagueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'League not found.' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('League fetch error:', error);
    res.status(500).json({ error: 'Server error fetching league.' });
  }
});

router.post('/:leagueId/members', auth, async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { email, role = 'member' } = req.body;

    const ownerCheck = await pool.query(
      'SELECT role FROM league_members WHERE league_id = $1 AND user_id = $2',
      [leagueId, req.user.id]
    );

    if (ownerCheck.rows.length === 0 || !['owner', 'admin'].includes(ownerCheck.rows[0].role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const userResult = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    try {
      const result = await pool.query(
        'INSERT INTO league_members (league_id, user_id, role) VALUES ($1, $2, $3) RETURNING *',
        [leagueId, userResult.rows[0].id, role]
      );

      res.status(201).json(result.rows[0]);
    } catch (insertError) {
      if (insertError.code === '23505') {
        res.status(400).json({ error: 'User is already a member of this league.' });
      } else {
        throw insertError;
      }
    }
  } catch (error) {
    console.error('Add member error:', error);
    res.status(500).json({ error: 'Server error adding member.' });
  }
});

router.get('/:leagueId/members', auth, async (req, res) => {
  try {
    const { leagueId } = req.params;

    const memberCheck = await pool.query(
      'SELECT role FROM league_members WHERE league_id = $1 AND user_id = $2',
      [leagueId, req.user.id]
    );

    if (memberCheck.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    const result = await pool.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.phone, lm.role, lm.created_at
       FROM users u 
       JOIN league_members lm ON u.id = lm.user_id 
       WHERE lm.league_id = $1 
       ORDER BY lm.created_at ASC`,
      [leagueId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Members fetch error:', error);
    res.status(500).json({ error: 'Server error fetching members.' });
  }
});

module.exports = router;