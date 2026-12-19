const User = require('../models/users.model');
const DailyExpense = require('../models/dailyExpense.model');
const PeriodicExpense = require('../models/periodicExpense.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const { getDateKey, getWeekKey, getMonthKey } = require('../services/expenseAggregationService');

const getLeaderboard = async (req, res) => {
    try {
        const period = (req.query.period || 'day').toLowerCase();
        const now = new Date();

        let rows = [];

        if (period === 'day') {
            rows = await DailyExpense.findAll({
                where: { expenseDate: getDateKey(now) },
                include: [{ model: User, attributes: ['id', 'name'] }],
                order: [['totalExpense', 'DESC']]
            });
        } else if (period === 'week' || period === 'month') {
            const periodKey = period === 'week' ? getWeekKey(now) : getMonthKey(now);
            rows = await PeriodicExpense.findAll({
                where: { periodType: period, periodKey },
                include: [{ model: User, attributes: ['id', 'name'] }],
                order: [['totalExpense', 'DESC']]
            });
        } else {
            return sendResponse(res, 400, 'Invalid period. Use day, week, or month.');
        }

        const leaderboard = rows.map((row, index) => ({
            rank: index + 1,
            id: row.User?.id ?? row.userId,
            name: row.User?.name ?? 'Unknown',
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
