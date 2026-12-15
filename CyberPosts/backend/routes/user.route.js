
const express = require('express');
const router = express.Router();

const {
    Userprofile,
    getMyArticles,
    getMyComments
} = require('../controllers/user.controller');

const authMiddleware = require('../middleware/auth.middleware');

router.get('/my-articles', authMiddleware, getMyArticles);
router.get('/my-comments', authMiddleware, getMyComments);
router.get('/profile', authMiddleware, Userprofile);
router.get('/:id', authMiddleware, Userprofile);

module.exports = router;
