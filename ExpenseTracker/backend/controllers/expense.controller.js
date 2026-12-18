const Expense = require('../models/expense.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');

const addExpense = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { expense, message, expenseType, paymentMethod, expenseDate } = req.body;

        if (!expense) {
            return sendResponse(res, 400, 'Expense amount is required');
        }

        if (Number(expense) < 1) {
            return sendResponse(res, 400, 'Expense amount must be at least 1');
        }

        const newExpense = await Expense.create({
            userId,
            expense,
            message,
            expenseType,
            paymentMethod,
            expenseDate
        });

        return sendResponse(res, 201, 'Expense added successfully', newExpense);
    } catch (error) {
        errorHandler(error, res, 'Error adding expense');
    }
};

const getExpenses = async (req, res) => {
    try {
        const userId = req.user?.id;
        const expenses = await Expense.findAll({
            where: { userId },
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
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const { expense, message, expenseType, paymentMethod, expenseDate } = req.body;

        const expenseItem = await Expense.findOne({
            where: { id, userId }
        });

        if (!expenseItem) {
            return sendResponse(res, 404, 'Expense not found');
        }

        if (expense !== undefined && Number(expense) < 1) {
            return sendResponse(res, 400, 'Expense amount must be at least 1');
        }

        await expenseItem.update({
            ...(expense !== undefined && { expense }),
            ...(message !== undefined && { message }),
            ...(expenseType !== undefined && { expenseType }),
            ...(paymentMethod !== undefined && { paymentMethod }),
            ...(expenseDate !== undefined && { expenseDate })
        });

        return sendResponse(res, 200, 'Expense updated successfully', expenseItem);
    } catch (error) {
        errorHandler(error, res, 'Error updating expense');
    }
};

const deleteExpense = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const expenseItem = await Expense.findOne({
            where: { id, userId }
        });

        if (!expenseItem) {
            return sendResponse(res, 404, 'Expense not found');
        }

        await expenseItem.destroy();
        return sendResponse(res, 200, 'Expense deleted successfully');
    } catch (error) {
        errorHandler(error, res, 'Error deleting expense');
    }
};

module.exports = {
    addExpense,
    getExpenses,
    getExpenseById,
    updateExpense,
    deleteExpense
};
