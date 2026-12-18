const userDb = require('./users.model');
const expenseDb = require('./expense.model');

userDb.hasMany(expenseDb, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
});

expenseDb.belongsTo(userDb, {
    foreignKey: 'userId',
});

module.exports = { userDb, expenseDb };