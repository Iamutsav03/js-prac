const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const premiumMiddleware = require('../middleware/premium.middleware');
const { getLeaderboard } = require('../controllers/premium.controller');

router.use(authMiddleware, premiumMiddleware);

// GET /premium/leaderboard?period=day|week|month
router.get('/leaderboard', getLeaderboard);

module.exports = router;
