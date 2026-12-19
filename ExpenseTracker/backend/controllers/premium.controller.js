const { Op, fn, col, literal } = require('sequelize');
const User = require('../models/users.model');
const Expense = require('../models/expense.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');

const getStartDateForPeriod = (period) => {
    const now = new Date();

    if (period === 'day') {
        return new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }
    if (period === 'week') {
        const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        weekStart.setDate(weekStart.getDate() - 6);
        return weekStart;
    }
    if (period === 'month') {
        return new Date(now.getFullYear(), now.getMonth(), 1);
    }
    return null;
};

const getLeaderboard = async (req, res) => {
    try {
        const period = (req.query.period || 'day').toLowerCase();
        const startDate = getStartDateForPeriod(period);

        if (!startDate) {
            return sendResponse(res, 400, 'Invalid period. Use day, week, or month.');
        }

        const rows = await User.findAll({
            attributes: [
                'id',
                'name',
                [fn('COALESCE', fn('SUM', col('Expenses.expense')), 0), 'totalExpense']
            ],
            include: [
                {
                    model: Expense,
                    attributes: [],
                    required: false,
                    where: {
                        expenseDate: { [Op.gte]: startDate }
                    }
                }
            ],
            group: ['User.id', 'User.name'],
            order: [[literal('totalExpense'), 'DESC']],
            raw: true
        });

        const leaderboard = rows.map((row, index) => ({
            rank: index + 1,
            id: row.id,
            name: row.name,
            totalExpense: Number(row.totalExpense)
        }));

        return sendResponse(res, 200, 'Leaderboard fetched successfully', leaderboard);
    } catch (error) {
        errorHandler(error, res, 'Error fetching leaderboard');
    }
};

module.exports = {
    getLeaderboard
};
