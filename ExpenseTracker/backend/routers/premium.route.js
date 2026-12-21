const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const premiumMiddleware = require('../middleware/premium.middleware');
const {
    getLeaderboard,
    downloadReport,
    getReportHistory
} = require('../controllers/premium.controller');

router.use(authMiddleware, premiumMiddleware);

// GET /premium/leaderboard?period=day|week|month
router.get('/leaderboard', getLeaderboard);

// GET /premium/download-report?period=all|day|week|month
router.get('/download-report', downloadReport);

// GET /premium/report-history
router.get('/report-history', getReportHistory);

module.exports = router;
