const { DataTypes } = require('sequelize');
const db = require('../config/db');

const DailyExpense = db.define(
    'DailyExpenses',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userId: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        expenseDate: {
            type: DataTypes.DATEONLY,
            allowNull: false
        },
        totalExpense: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            defaultValue: 0
        }
    },
    {
        indexes: [
            {
                unique: true,
                fields: ['userId', 'expenseDate']
            },
            {
                fields: ['expenseDate', 'totalExpense']
            }
        ]
    }
);

module.exports = DailyExpense;
