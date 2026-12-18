const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');

router.use(authMiddleware);

// GET /premium/leaderboard?period=day|week|month
// TODO: Connect premiumMiddleware and leaderboard controller
router.get('/leaderboard', (req, res) => {
    res.status(501).json({ Message: 'Leaderboard controller not implemented yet' });
});

module.exports = router;
