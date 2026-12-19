const { DataTypes } = require('sequelize');
const db = require('../config/db');

const PeriodicExpense = db.define(
    'PeriodicExpenses',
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
        periodType: {
            type: DataTypes.ENUM('week', 'month'),
            allowNull: false
        },
        periodKey: {
            type: DataTypes.STRING(10),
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
                fields: ['userId', 'periodType', 'periodKey']
            },
            {
                fields: ['periodType', 'periodKey', 'totalExpense']
            }
        ]
    }
);

module.exports = PeriodicExpense;
