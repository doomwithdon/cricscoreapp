const express = require('express');
const Joi = require('joi');
const pool = require('../config/database');
const { auth, leagueAuth, leagueAdminAuth } = require('../middleware/auth');

const router = express.Router();

const ballEventSchema = Joi.object({
  inningsId: Joi.number().integer().required(),
  overNumber: Joi.number().integer().min(1).required(),
  ballNumber: Joi.number().integer().min(1).required(),
  strikerId: Joi.number().integer().required(),
  nonStrikerId: Joi.number().integer().required(),
  bowlerId: Joi.number().integer().required(),
  runsScored: Joi.number().integer().min(0).max(6).default(0),
  extrasType: Joi.string().valid('wide', 'no_ball', 'leg_bye', 'bye').optional(),
  extrasRuns: Joi.number().integer().min(0).max(6).default(0),
  wicketType: Joi.string().valid('bowled', 'caught', 'lbw', 'run_out', 'stumped', 'caught_and_bowled', 'hit_wicket', 'obstructing', 'handled_ball', 'retired_hurt').optional(),
  wicketFielderId: Joi.number().integer().optional(),
  commentary: Joi.string().optional()
});

router.post('/:leagueId/matches/:matchId/ball', auth, leagueAuth, async (req, res) => {
  try {
    const { error } = ballEventSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: error.details[0].message });
    }

    const { matchId } = req.params;
    const {
      inningsId, overNumber, ballNumber, strikerId, nonStrikerId, bowlerId,
      runsScored, extrasType, extrasRuns, wicketType, wicketFielderId, commentary
    } = req.body;

    await pool.query('BEGIN');

    const inningsCheck = await pool.query(
      'SELECT * FROM innings WHERE id = $1 AND match_id = $2 AND status = $3',
      [inningsId, matchId, 'in_progress']
    );

    if (inningsCheck.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(400).json({ error: 'Invalid innings or innings not in progress.' });
    }

    const isWicket = !!wicketType && wicketType !== 'retired_hurt';
    const isNoBall = extrasType === 'no_ball';
    const isWide = extrasType === 'wide';
    const isLegBye = extrasType === 'leg_bye';
    const isBye = extrasType === 'bye';

    const ballResult = await pool.query(
      `INSERT INTO ball_events 
       (innings_id, over_number, ball_number, striker_id, non_striker_id, bowler_id, 
        runs_scored, extras_type, extras_runs, wicket_type, wicket_fielder_id, 
        is_wicket, is_no_ball, is_wide, is_leg_bye, is_bye, commentary) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) 
       RETURNING *`,
      [inningsId, overNumber, ballNumber, strikerId, nonStrikerId, bowlerId,
       runsScored, extrasType, extrasRuns, wicketType, wicketFielderId,
       isWicket, isNoBall, isWide, isLegBye, isBye, commentary]
    );

    const totalRunsThisBall = runsScored + extrasRuns;

    await pool.query(
      'UPDATE innings SET runs_scored = runs_scored + $1, wickets_lost = wickets_lost + $2 WHERE id = $3',
      [totalRunsThisBall, isWicket ? 1 : 0, inningsId]
    );

    if (isWicket && wicketType !== 'run_out' && wicketType !== 'retired_hurt') {
      await pool.query(
        'UPDATE bowling_figures SET wickets_taken = wickets_taken + 1 WHERE innings_id = $1 AND bowler_id = $2',
        [inningsId, bowlerId]
      );
    }

    let bowlingOvers = 1;
    if (isNoBall || isWide) {
      bowlingOvers = 0;
    }

    await pool.query(
      `UPDATE bowling_figures 
       SET overs_bowled = overs_bowled + $1, runs_conceded = runs_conceded + $2 
       WHERE innings_id = $3 AND bowler_id = $4`,
      [bowlingOvers, totalRunsThisBall, inningsId, bowlerId]
    );

    const battingScore = await pool.query(
      'SELECT * FROM batting_scores WHERE innings_id = $1 AND player_id = $2 AND balls_faced > 0',
      [inningsId, strikerId]
    );

    if (!isNoBall && !isWide && !isLegBye && !isBye) {
      if (battingScore.rows.length > 0) {
        await pool.query(
          'UPDATE batting_scores SET runs_scored = runs_scored + $1, balls_faced = balls_faced + 1 WHERE innings_id = $2 AND player_id = $3',
          [runsScored, inningsId, strikerId]
        );
      }
    } else if (!isNoBall && !isWide) {
      if (battingScore.rows.length > 0) {
        await pool.query(
          'UPDATE batting_scores SET balls_faced = balls_faced + 1 WHERE innings_id = $1 AND player_id = $2',
          [inningsId, strikerId]
        );
      }
    }

    if (isWicket) {
      await pool.query(
        'UPDATE batting_scores SET how_out = $1, bowler_id = $2, fielder_id = $3 WHERE innings_id = $4 AND player_id = $5',
        [wicketType, wicketType !== 'run_out' ? bowlerId : null, wicketFielderId, inningsId, strikerId]
      );
    }

    await pool.query('COMMIT');

    req.app.get('io').emit('ballEvent', {
      matchId,
      ballEvent: ballResult.rows[0],
      innings: {
        runsScored: inningsCheck.rows[0].runs_scored + totalRunsThisBall,
        wicketsLost: inningsCheck.rows[0].wickets_lost + (isWicket ? 1 : 0)
      }
    });

    res.json(ballResult.rows[0]);
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('Ball event error:', error);
    res.status(500).json({ error: 'Server error recording ball event.' });
  }
});

router.get('/:leagueId/matches/:matchId/innings', auth, leagueAuth, async (req, res) => {
  try {
    const { matchId } = req.params;

    const result = await pool.query(
      `SELECT i.*, 
              bt.name as batting_team_name, bt.short_name as batting_team_short_name,
              bl.name as bowling_team_name, bl.short_name as bowling_team_short_name
       FROM innings i
       LEFT JOIN teams bt ON i.batting_team_id = bt.id
       LEFT JOIN teams bl ON i.bowling_team_id = bl.id
       WHERE i.match_id = $1
       ORDER BY i.innings_number ASC`,
      [matchId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Innings fetch error:', error);
    res.status(500).json({ error: 'Server error fetching innings.' });
  }
});

router.get('/:leagueId/matches/:matchId/innings/:inningsId/ball-by-ball', auth, leagueAuth, async (req, res) => {
  try {
    const { inningsId } = req.params;

    const result = await pool.query(
      `SELECT be.*,
              s.first_name || ' ' || s.last_name as striker_name,
              ns.first_name || ' ' || ns.last_name as non_striker_name,
              b.first_name || ' ' || b.last_name as bowler_name,
              f.first_name || ' ' || f.last_name as fielder_name
       FROM ball_events be
       LEFT JOIN players s ON be.striker_id = s.id
       LEFT JOIN players ns ON be.non_striker_id = ns.id
       LEFT JOIN players b ON be.bowler_id = b.id
       LEFT JOIN players f ON be.wicket_fielder_id = f.id
       WHERE be.innings_id = $1
       ORDER BY be.over_number ASC, be.ball_number ASC`,
      [inningsId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Ball by ball fetch error:', error);
    res.status(500).json({ error: 'Server error fetching ball by ball data.' });
  }
});

router.get('/:leagueId/matches/:matchId/innings/:inningsId/scorecard', auth, leagueAuth, async (req, res) => {
  try {
    const { inningsId } = req.params;

    const battingResult = await pool.query(
      `SELECT bs.*,
              p.first_name || ' ' || p.last_name as player_name,
              p.jersey_number,
              p.player_role
       FROM batting_scores bs
       LEFT JOIN players p ON bs.player_id = p.id
       WHERE bs.innings_id = $1
       ORDER BY bs.batting_order ASC`,
      [inningsId]
    );

    const bowlingResult = await pool.query(
      `SELECT bf.*,
              p.first_name || ' ' || p.last_name as player_name,
              p.jersey_number
       FROM bowling_figures bf
       LEFT JOIN players p ON bf.bowler_id = p.id
       WHERE bf.innings_id = $1
       ORDER BY bf.wickets_taken DESC, bf.economy_rate ASC`,
      [inningsId]
    );

    const inningsResult = await pool.query(
      'SELECT * FROM innings WHERE id = $1',
      [inningsId]
    );

    res.json({
      innings: inningsResult.rows[0],
      batting: battingResult.rows,
      bowling: bowlingResult.rows
    });
  } catch (error) {
    console.error('Scorecard fetch error:', error);
    res.status(500).json({ error: 'Server error fetching scorecard.' });
  }
});

module.exports = router;