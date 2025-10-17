const express = require('express');
const router = express.Router();
const { authRequired } = require('../middleware/auth');
const scores = require('../services/scoreService');

// GET /history - current user's quiz attempts
router.get('/history', authRequired, async (req, res) => {
  try {
    const items = await scores.getUserHistory(req.user.email);
    return res.json(items);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server_error' });
  }
});

// GET /leaderboard/:quiz_id
router.get('/leaderboard/:quiz_id', async (req, res) => {
  try {
    const items = await scores.getLeaderboard(req.params.quiz_id, parseInt(req.query.limit || '10'));
    return res.json(items);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server_error' });
  }
});

module.exports = router;


