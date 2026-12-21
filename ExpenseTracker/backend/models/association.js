const userDb = require('./users.model');
const expenseDb = require('./expense.model');
const orderDb = require('./order.model');
const dailyExpenseDb = require('./dailyExpense.model');
const periodicExpenseDb = require('./periodicExpense.model');
const forgotPasswordDb = require('./forgotPassword.model');
const incomeDb = require('./income.model');
const reportDownloadDb = require('./reportDownload.model');

userDb.hasMany(expenseDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

expenseDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(orderDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

orderDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(dailyExpenseDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

dailyExpenseDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(periodicExpenseDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

periodicExpenseDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(forgotPasswordDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

forgotPasswordDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(incomeDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

incomeDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

userDb.hasMany(reportDownloadDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

reportDownloadDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

module.exports = {
    userDb,
    expenseDb,
    orderDb,
    dailyExpenseDb,
    periodicExpenseDb,
    forgotPasswordDb,
    incomeDb,
    reportDownloadDb
};
