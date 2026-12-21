const { DataTypes } = require('sequelize');
const db = require('../config/db');

const ReportDownload = db.define('ReportDownloads', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    fileName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    fileUrl: {
        type: DataTypes.STRING,
        allowNull: false
    },
    period: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'all'
    }
});

module.exports = ReportDownload;
