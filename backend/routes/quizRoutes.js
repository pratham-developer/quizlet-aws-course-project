const express = require('express');
const router = express.Router();
const dynamo = require('../services/dynamoService');
const invoker = require('../services/lambdaInvoker');
const { authRequired, adminRequired } = require('../middleware/auth');
const scores = require('../services/scoreService');

// GET /quizzes - list quizzes
router.get('/quizzes', async (req, res) => {
  try {
    const items = await dynamo.listQuizzes();
    res.json(items);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

// GET /quiz/:id - get quiz by id
router.get('/quiz/:id', async (req, res) => {
  try {
    const quiz = await dynamo.getQuiz(req.params.id);
    res.json(quiz);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

// POST /submit - send answers to lambda to evaluate (requires auth)
router.post('/submit', authRequired, async (req, res) => {
  try {
    const { quiz_id, answers } = req.body;
    // We pass quiz_id and answers to Lambda
    const payload = { quiz_id, answers };
    const result = await invoker.invokeEvaluateLambda(payload);
    // result expected: { score: x, total: y, details: {...} }
    // record score for current user
    await scores.recordScore({ quiz_id, email: req.user.email, score: result.score, total: result.total, details: result.details });
    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

// Admin endpoints for quiz CRUD
router.post('/quiz', authRequired, adminRequired, async (req, res) => {
  try {
    const item = req.body;
    if (!item.quiz_id || !item.title || !Array.isArray(item.questions)) return res.status(400).json({ error: 'invalid_quiz' });
    await dynamo.putQuiz(item);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

router.put('/quiz/:id', authRequired, adminRequired, async (req, res) => {
  try {
    const item = { ...req.body, quiz_id: req.params.id };
    await dynamo.putQuiz(item);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

router.delete('/quiz/:id', authRequired, adminRequired, async (req, res) => {
  try {
    await dynamo.deleteQuiz(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed' });
  }
});

module.exports = router;
