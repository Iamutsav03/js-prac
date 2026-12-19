const DailyExpense = require('../models/dailyExpense.model');
const PeriodicExpense = require('../models/periodicExpense.model');

const pad = (num) => String(num).padStart(2, '0');

const toLocalDate = (dateValue) => {
    const date = dateValue ? new Date(dateValue) : new Date();
    return Number.isNaN(date.getTime()) ? new Date() : date;
};

const getDateKey = (dateValue) => {
    const d = toLocalDate(dateValue);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// Calendar week key: Monday's date (YYYY-MM-DD) of the week containing dateValue
const getWeekKey = (dateValue) => {
    const d = toLocalDate(dateValue);
    const localDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayOfWeek = localDay.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    localDay.setDate(localDay.getDate() + diffToMonday);
    return getDateKey(localDay);
};

// Calendar month key: YYYY-MM
const getMonthKey = (dateValue) => {
    const d = toLocalDate(dateValue);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};

const upsertAggregate = async (Model, where, delta, transaction) => {
    const [record] = await Model.findOrCreate({
        where,
        defaults: { ...where, totalExpense: 0 },
        transaction
    });

    const nextTotal = Math.max(0, Number(record.totalExpense) + Number(delta));
    await record.update({ totalExpense: nextTotal }, { transaction });
};

const adjustAggregates = async ({ userId, expenseDate, delta, transaction }) => {
    const numericDelta = Number(delta);
    if (!numericDelta) return;

    const dateKey = getDateKey(expenseDate);
    const weekKey = getWeekKey(expenseDate);
    const monthKey = getMonthKey(expenseDate);

    await upsertAggregate(
        DailyExpense,
        { userId, expenseDate: dateKey },
        numericDelta,
        transaction
    );

    await upsertAggregate(
        PeriodicExpense,
        { userId, periodType: 'week', periodKey: weekKey },
        numericDelta,
        transaction
    );

    await upsertAggregate(
        PeriodicExpense,
        { userId, periodType: 'month', periodKey: monthKey },
        numericDelta,
        transaction
    );
};

module.exports = {
    getDateKey,
    getWeekKey,
    getMonthKey,
    adjustAggregates
};
