const { Op } = require('sequelize');
const db = require('../config/db');
const Income = require('../models/income.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const { getPeriodDateRange } = require('../services/expenseAggregationService');

const addIncome = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { amount, source, message, incomeDate } = req.body;

        if (amount === undefined || amount === null || amount === '') {
            await transaction.rollback();
            return sendResponse(res, 400, 'Income amount is required');
        }

        if (Number(amount) < 1) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Income amount must be at least 1');
        }

        const newIncome = await Income.create(
            {
                userId,
                amount,
                source,
                message,
                incomeDate
            },
            { transaction }
        );

        await transaction.commit();
        return sendResponse(res, 201, 'Income added successfully', newIncome);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, 'Error adding income');
    }
};

const getIncomes = async (req, res) => {
    try {
        const userId = req.user?.id;
        const period = (req.query.period || 'all').toLowerCase();
        const where = { userId };

        if (period !== 'all') {
            const range = getPeriodDateRange(period);
            if (!range) {
                return sendResponse(res, 400, 'Invalid period. Use all, day, week, or month.');
            }

            where.incomeDate = { [Op.between]: [range.startDate, range.endDate] };
        }

        const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;
        if (hasPagination) {
            const page = Math.max(1, parseInt(req.query.page, 10) || 1);
            const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 5));
            const offset = (page - 1) * limit;

            const { count, rows } = await Income.findAndCountAll({
                where,
                order: [['incomeDate', 'DESC'], ['createdAt', 'DESC']],
                limit,
                offset
            });

            return sendResponse(res, 200, 'Incomes fetched successfully', {
                items: rows,
                pagination: {
                    totalItems: count,
                    totalPages: Math.max(1, Math.ceil(count / limit)),
                    currentPage: page,
                    limit
                }
            });
        }

        const incomes = await Income.findAll({
            where,
            order: [['incomeDate', 'DESC'], ['createdAt', 'DESC']]
        });

        return sendResponse(res, 200, 'Incomes fetched successfully', incomes);
    } catch (error) {
        errorHandler(error, res, 'Error fetching incomes');
    }
};

const updateIncome = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { id } = req.params;
        const { amount, source, message, incomeDate } = req.body;

        const incomeItem = await Income.findOne({
            where: { id, userId },
            transaction
        });

        if (!incomeItem) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Income not found');
        }

        if (amount !== undefined && Number(amount) < 1) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Income amount must be at least 1');
        }

        await incomeItem.update(
            {
                ...(amount !== undefined && { amount }),
                ...(source !== undefined && { source }),
                ...(message !== undefined && { message }),
                ...(incomeDate !== undefined && { incomeDate })
            },
            { transaction }
        );

        await transaction.commit();
        return sendResponse(res, 200, 'Income updated successfully', incomeItem);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, 'Error updating income');
    }
};

const deleteIncome = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { id } = req.params;

        const incomeItem = await Income.findOne({
            where: { id, userId },
            transaction
        });

        if (!incomeItem) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Income not found');
        }

        await incomeItem.destroy({ transaction });
        await transaction.commit();
        return sendResponse(res, 200, 'Income deleted successfully');
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, 'Error deleting income');
    }
};

module.exports = {
    addIncome,
    getIncomes,
    updateIncome,
    deleteIncome
};
