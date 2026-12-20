const DailyExpense = require('../models/dailyExpense.model');
const PeriodicExpense = require('../models/periodicExpense.model');

// dates always look like 2026-05-09
function twoDigits(number) {
    return String(number).padStart(2, '0');
}

// converts any date input into a valid JavaScript Date object
function parseDate(dateInput) {
    if (!dateInput) {
        return new Date();
    }

    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
        return new Date();
    }

    return parsed;
}

// Returns day string like "2026-12-19"
function getDateKey(dateInput) {
    const date = parseDate(dateInput);
    const year = date.getFullYear();
    const month = twoDigits(date.getMonth() + 1);
    const day = twoDigits(date.getDate());

    return `${year}-${month}-${day}`;
}

// Returns Monday's date of that week like "2026-12-14"
function getWeekKey(dateInput) {
    const date = parseDate(dateInput);
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    // getDay(): 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const dayOfWeek = monday.getDay();

    // If Sunday (0), go back 6 days; otherwise go back (dayOfWeek - 1) days
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    monday.setDate(monday.getDate() - daysSinceMonday);

    return getDateKey(monday);
}

// Returns month string like "2026-12"
function getMonthKey(dateInput) {
    const date = parseDate(dateInput);
    const year = date.getFullYear();
    const month = twoDigits(date.getMonth() + 1);

    return `${year}-${month}`;
}

// Finds an existing summary row (or creates a new one with 0), then adds/subtracts amountChange
async function updateTotalInTable(Model, searchFields, amountChange, transaction) {
    const [row] = await Model.findOrCreate({
        where: searchFields,
        defaults: {
            ...searchFields,
            totalExpense: 0
        },
        transaction
    });

    let newTotal = Number(row.totalExpense) + Number(amountChange);
    if (newTotal < 0) {
        newTotal = 0;
    }

    await row.update({ totalExpense: newTotal }, { transaction });
}

// Updates Daily, Weekly, and Monthly summary tables when an expense is added, edited, or deleted
async function adjustAggregates({ userId, expenseDate, delta, transaction }) {
    const amountChange = Number(delta);
    if (!amountChange) {
        return;
    }

    const dayKey = getDateKey(expenseDate);
    const weekKey = getWeekKey(expenseDate);
    const monthKey = getMonthKey(expenseDate);

    // 1. Update DailyExpenses table
    await updateTotalInTable(
        DailyExpense,
        { userId, expenseDate: dayKey },
        amountChange,
        transaction
    );

    // 2. Update Weekly total in PeriodicExpenses table
    await updateTotalInTable(
        PeriodicExpense,
        { userId, periodType: 'week', periodKey: weekKey },
        amountChange,
        transaction
    );

    // 3. Update Monthly total in PeriodicExpenses table
    await updateTotalInTable(
        PeriodicExpense,
        { userId, periodType: 'month', periodKey: monthKey },
        amountChange,
        transaction
    );
}

// Returns { startDate, endDate } for 'day' (today), 'week' (calendar Mon-Sun), or 'month' (calendar month)
function getPeriodDateRange(period) {
    const now = new Date();

    if (period === 'day') {
        const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        return { startDate, endDate };
    }

    if (period === 'week') {
        const dayOfWeek = now.getDay();
        const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceMonday, 0, 0, 0, 0);
        const endDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + 6, 23, 59, 59, 999);
        return { startDate, endDate };
    }

    if (period === 'month') {
        const startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
        const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
        return { startDate, endDate };
    }

    return null;
}

module.exports = {
    getDateKey,
    getWeekKey,
    getMonthKey,
    getPeriodDateRange,
    adjustAggregates
};
