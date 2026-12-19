const { DataTypes } = require('sequelize');
const db = require('../config/db');

const ForgotPasswordRequest = db.define('ForgotPasswordRequests', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
});

module.exports = ForgotPasswordRequest;
