const { Op } = require('sequelize');
const db = require('../config/db');
const Expense = require('../models/expense.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const { getDateKey, getPeriodDateRange, adjustAggregates } = require('../services/expenseAggregationService');
const { suggestExpenseCategory } = require('../services/geminiService');

const addExpense = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { expense, message, expenseType, paymentMethod, expenseDate } = req.body;

        if (expense === undefined || expense === null || expense === '') {
            await transaction.rollback();
            return sendResponse(res, 400, 'Expense amount is required');
        }

        if (Number(expense) < 1) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Expense amount must be at least 1');
        }

        const newExpense = await Expense.create(
            {
                userId,
                expense,
                message,
                expenseType,
                paymentMethod,
                expenseDate
            },
            { transaction }
        );

        await adjustAggregates({
            userId,
            expenseDate: newExpense.expenseDate,
            delta: Number(newExpense.expense),
            transaction
        });

        await transaction.commit();
        return sendResponse(res, 201, 'Expense added successfully', newExpense);
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, 'Error adding expense');
    }
};

const getExpenses = async (req, res) => {
    try {
        const userId = req.user?.id;
        const period = (req.query.period || 'all').toLowerCase();
        const where = { userId };

        if (period !== 'all') {
            const range = getPeriodDateRange(period);
            if (!range) {
                return sendResponse(res, 400, 'Invalid period. Use all, day, week, or month.');
            }

            where.expenseDate = { [Op.between]: [range.startDate, range.endDate] };
        }

        const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
        if (hasPagination) {
            const page = Math.max(1, parseInt(req.query.page, 10) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 5));
            const offset = (page - 1) * limit;

            const { count, rows } = await Expense.findAndCountAll({
                where,
                order: [['expenseDate', 'DESC'], ['createdAt', 'DESC']],
                limit,
                offset
            });

            return sendResponse(res, 200, 'Expenses fetched successfully', {
                items: rows,
                pagination: {
                    totalItems: count,
                    totalPages: Math.max(1, Math.ceil(count / limit)),
                    currentPage: page,
                    limit
                }
            });
        }

        const expenses = await Expense.findAll({
            where,
            order: [['expenseDate', 'DESC'], ['createdAt', 'DESC']]
        });

        return sendResponse(res, 200, 'Expenses fetched successfully', expenses);
    } catch (error) {
        errorHandler(error, res, 'Error fetching expenses');
    }
};

const getExpenseById = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const expenseItem = await Expense.findOne({
            where: { id, userId }
        });

        if (!expenseItem) {
            return sendResponse(res, 404, 'Expense not found');
        }

        return sendResponse(res, 200, 'Expense fetched successfully', expenseItem);
    } catch (error) {
        errorHandler(error, res, 'Error fetching expense');
    }
};

const updateExpense = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const { expense, message, expenseType, paymentMethod, expenseDate } = req.body;

        const expenseItem = await Expense.findOne({
            where: { id, userId },
            transaction
        });

        if (!expenseItem) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Expense not found');
        }

        if (expense !== undefined && Number(expense) < 1) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Expense amount must be at least 1');
        }

        const oldAmount = Number(expenseItem.expense);
        const oldDate = expenseItem.expenseDate;

        await expenseItem.update(
            {
                ...(expense !== undefined && { expense }),
                ...(message !== undefined && { message }),
                ...(expenseType !== undefined && { expenseType }),
                ...(paymentMethod !== undefined && { paymentMethod }),
                ...(expenseDate !== undefined && { expenseDate })
            },
            { transaction }
        );

        const newAmount = Number(expenseItem.expense);
        const newDate = expenseItem.expenseDate;

        if (getDateKey(oldDate) === getDateKey(newDate)) {
            await adjustAggregates({
                userId,
                expenseDate: newDate,
                delta: newAmount - oldAmount,
                transaction
            });
        } else {
            await adjustAggregates({
                userId,
                expenseDate: oldDate,
                delta: -oldAmount,
                transaction
            });
            await adjustAggregates({
                userId,
                expenseDate: newDate,
                delta: newAmount,
                transaction
            });
        }

        await transaction.commit();
        return sendResponse(res, 200, 'Expense updated successfully', expenseItem);
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, 'Error updating expense');
    }
};

const deleteExpense = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const expenseItem = await Expense.findOne({
            where: { id, userId },
            transaction
        });

        if (!expenseItem) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Expense not found');
        }

        const oldAmount = Number(expenseItem.expense);
        const oldDate = expenseItem.expenseDate;

        await expenseItem.destroy({ transaction });

        await adjustAggregates({
            userId,
            expenseDate: oldDate,
            delta: -oldAmount,
            transaction
        });

        await transaction.commit();
        return sendResponse(res, 200, 'Expense deleted successfully');
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, 'Error deleting expense');
    }
};

const suggestCategory = async (req, res) => {
    try {
        const text = (req.body?.text || req.body?.description || req.body?.message || '').trim();
        if (!text) {
            return sendResponse(res, 400, 'Please enter a description to get a category suggestion');
        }

        const category = await suggestExpenseCategory(text);
        return sendResponse(res, 200, 'Category suggested successfully', { category });
    } catch (error) {
        errorHandler(error, res, 'Error suggesting category');
    }
};

module.exports = {
    addExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense,
    suggestCategory
};
