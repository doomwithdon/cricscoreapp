const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const result = await pool.query(
      'SELECT id, email, first_name, last_name FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid token.' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token.' });
  }
};

const leagueAuth = async (req, res, next) => {
  try {
    const { leagueId } = req.params;
    
    const result = await pool.query(
      'SELECT role FROM league_members WHERE league_id = $1 AND user_id = $2',
      [leagueId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(403).json({ error: 'Access denied. Not a league member.' });
    }

    req.userLeagueRole = result.rows[0].role;
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error in league authorization.' });
  }
};

const leagueAdminAuth = (req, res, next) => {
  if (!['owner', 'admin'].includes(req.userLeagueRole)) {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  next();
};

module.exports = { auth, leagueAuth, leagueAdminAuth };