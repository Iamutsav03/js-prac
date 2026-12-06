const express = require('express');
const router = express.Router();

const { getAlluser , getuser , postuser } = require('../controllers/user.controller');

router.get('/:id', getuser);
router.get('/', getAlluser);
router.post('/', postuser);

module.exports = router;