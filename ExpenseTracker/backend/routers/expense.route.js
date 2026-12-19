const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const {
    addExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense,
    suggestCategory
} = require('../controllers/expense.controller');

router.use(authMiddleware);

router.post('/suggest-category', suggestCategory);
router.post('/', addExpense);
router.get('/', getExpenses);
router.get('/:id', getExpenseById);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
