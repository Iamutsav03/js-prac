const express = require('express');
const router = express.Router();

const {
    getAllArticles,
    getSingleArticle,
    createArticle,
    updateArticle,
    deleteArticle
} = require('../controllers/article.controller');

const authMiddleware = require('../middleware/auth.middleware');

router.get('/', getAllArticles);
router.get('/:id', getSingleArticle);

router.post('/', authMiddleware, createArticle);
router.put('/:id', authMiddleware, updateArticle);
router.delete('/:id', authMiddleware, deleteArticle);

module.exports = router;
