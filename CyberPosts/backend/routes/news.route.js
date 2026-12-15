
const express = require('express');
const router = express.Router();

const {
    getAllNews,
    getLatestBreaches,
    getSingleNews
} = require('../controllers/news.controller');

router.get('/', getAllNews);
router.get('/breaches', getLatestBreaches);
router.get('/:id', getSingleNews);

module.exports = router;
