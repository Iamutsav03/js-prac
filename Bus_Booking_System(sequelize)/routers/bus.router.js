const express = require('express');
const router = express.Router();

const {getbus , getAllbus , postbus } = require('../controllers/bus.controller');

router.get('/seat/:num', getbus);
router.get('/', getAllbus);
router.post('/', postbus);

module.exports = router;