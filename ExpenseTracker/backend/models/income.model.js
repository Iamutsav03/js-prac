const { DataTypes } = require('sequelize');
const db = require('../config/db');

const Income = db.define('Incomes', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        validate: {
            min: 1
        }
    },
    source: {
        type: DataTypes.ENUM(
            'Salary',
            'Freelance',
            'Business',
            'Investment',
            'Gift',
            'Other'
        ),
        allowNull: false,
        defaultValue: 'Salary'
    },
    message: {
        type: DataTypes.STRING,
        allowNull: true
    },
    incomeDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
});

module.exports = Income;
