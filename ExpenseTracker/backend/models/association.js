const userDb = require('./users.model');
const expenseDb = require('./expense.model');
const orderDb = require('./order.model');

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

module.exports = { userDb, expenseDb, orderDb };
