const express = require('express');
const router = express.Router();
const users = require('../services/userService');
const { signToken, authRequired } = require('../middleware/auth');

// POST /auth/register
router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'missing_fields' });
    const user = await users.registerUser({ name, email, password });
    const token = signToken(user);
    return res.json({ user, token });
  } catch (e) {
    console.error(e);
    return res.status(400).json({ error: e.message || 'bad_request' });
  }
});

// POST /auth/login
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'missing_fields' });
    const user = await users.verifyUser(email, password);
    if (!user) return res.status(401).json({ error: 'invalid_credentials' });
    const token = signToken(user);
    return res.json({ user, token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server_error' });
  }
});

// GET /auth/me
router.get('/auth/me', authRequired, async (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;


