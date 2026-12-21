const { Op } = require('sequelize');
const db = require('../config/db');
const User = require('../models/users.model');
const Expense = require('../models/expense.model');
const Income = require('../models/income.model');
const DailyExpense = require('../models/dailyExpense.model');
const PeriodicExpense = require('../models/periodicExpense.model');
const ReportDownload = require('../models/reportDownload.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const {
    getDateKey,
    getWeekKey,
    getMonthKey,
    getPeriodDateRange
} = require('../services/expenseAggregationService');
const { uploadToS3 } = require('../services/s3Service');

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

function escapeCsvCell(value) {
    const text = String(value ?? '');
    return `"${text.replaceAll('"', '""')}"`;
}

function formatDisplayDate(dateValue) {
    const key = getDateKey(dateValue);
    const [year, month, day] = key.split('-');
    return `${day}-${month}-${year}`;
}

const downloadReport = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const period = (req.query.period || 'all').toLowerCase();

        const expenseWhere = { userId };
        const incomeWhere = { userId };

        if (period !== 'all') {
            const range = getPeriodDateRange(period);
            if (!range) {
                await transaction.rollback();
                return sendResponse(res, 400, 'Invalid period. Use all, day, week, or month.');
            }
            expenseWhere.expenseDate = { [Op.between]: [range.startDate, range.endDate] };
            incomeWhere.incomeDate = { [Op.between]: [range.startDate, range.endDate] };
        }

        const [expenses, incomes] = await Promise.all([
            Expense.findAll({ where: expenseWhere, order: [['expenseDate', 'ASC']] }),
            Income.findAll({ where: incomeWhere, order: [['incomeDate', 'ASC']] })
        ]);

        const entries = [
            ...incomes.map((inc) => ({
                dateKey: getDateKey(inc.incomeDate),
                description: inc.message || inc.source || 'Income',
                category: inc.source || 'Income',
                income: Number(inc.amount || 0),
                expense: 0
            })),
            ...expenses.map((exp) => ({
                dateKey: getDateKey(exp.expenseDate),
                description: exp.message || exp.expenseType || 'Expense',
                category: exp.expenseType || 'Other',
                income: 0,
                expense: Number(exp.expense || 0)
            }))
        ].sort((a, b) => a.dateKey.localeCompare(b.dateKey));

        let totalIncome = 0;
        let totalExpense = 0;
        const csvRows = [['Date', 'Description', 'Category', 'Income', 'Expense']];

        entries.forEach((entry) => {
            totalIncome += entry.income;
            totalExpense += entry.expense;
            csvRows.push([
                formatDisplayDate(entry.dateKey),
                entry.description,
                entry.category,
                entry.income > 0 ? entry.income.toFixed(2) : '',
                entry.expense > 0 ? entry.expense.toFixed(2) : ''
            ]);
        });

        const savings = totalIncome - totalExpense;
        csvRows.push(['Total', '', '', totalIncome.toFixed(2), totalExpense.toFixed(2)]);
        csvRows.push(['Savings', '', '', '', savings.toFixed(2)]);

        const csvContent = csvRows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
        const fileName = `reports/user-${userId}-${period}-${Date.now()}.csv`;

        const fileUrl = await uploadToS3({
            fileName,
            fileContent: csvContent,
            contentType: 'text/csv'
        });

        const savedDownload = await ReportDownload.create(
            { userId, fileName, fileUrl, period },
            { transaction }
        );

        await transaction.commit();
        return sendResponse(res, 200, 'Report uploaded to S3 successfully', savedDownload);
    } catch (error) {
        if (!transaction.finished) {
            await transaction.rollback();
        }
        errorHandler(error, res, error.message || 'Error generating S3 report');
    }
};

const getReportHistory = async (req, res) => {
    try {
        const userId = req.user?.id;
        const history = await ReportDownload.findAll({
            where: { userId },
            order: [['createdAt', 'DESC']],
            limit: 10
        });

        return sendResponse(res, 200, 'Report history fetched successfully', history);
    } catch (error) {
        errorHandler(error, res, 'Error fetching report history');
    }
};

module.exports = {
    getLeaderboard,
    downloadReport,
    getReportHistory
};
