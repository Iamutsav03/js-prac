const { DataTypes } = require('sequelize');
const db = require('../config/Db');

const identityDb = db.define('IDCard', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    cardNumber: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
    },
    issueDate: {
        type: DataTypes.DATE,
        allowNull: false
    }
});

module.exports = identityDb;