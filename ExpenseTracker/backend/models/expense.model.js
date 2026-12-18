const { DataTypes } = require('sequelize');
const db = require('../config/db');

const Expense = db.define(
    'Expenses',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },

        userId: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },

        expense: {
            type: DataTypes.DECIMAL(10, 2),
            allowNull: false,
            validate: {
                min: 1,
            },
        },

        message: {
            type: DataTypes.STRING,
            allowNull: true,
        },

        expenseType: {
            type: DataTypes.ENUM(
                'Food',
                'Travel',
                'Shopping',
                'Bills',
                'Entertainment',
                'Healthcare',
                'Education',
                'Rent',
                'Other'
            ),
            allowNull: false,
            defaultValue: 'Other',
        },

        paymentMethod: {
            type: DataTypes.ENUM(
                'Cash',
                'UPI',
                'Card',
                'Net Banking',
                'Other'
            ),
            allowNull: false,
            defaultValue: 'Cash',
        },

        expenseDate: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW,
        }
    }
);

module.exports = Expense;