
const express = require('express');
const router = express.Router();

const {
    getArticleComments,
    getNewsComments,
    addComment,
    updateComment,
    deleteComment
} = require('../controllers/comment.controller');

const authMiddleware = require('../middleware/auth.middleware');

router.get('/article/:id', getArticleComments);
router.get('/news/:id', getNewsComments);

router.post('/', authMiddleware, addComment);
router.put('/:id', authMiddleware, updateComment);
router.delete('/:id', authMiddleware, deleteComment);

module.exports = router;
