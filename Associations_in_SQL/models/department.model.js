const { DataTypes } = require('sequelize');
const db = require('../config/Db');

const departmentDb = db.define('Department', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    departmentName: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    hodName: {
        type: DataTypes.STRING(30),
        allowNull: false
    }
});

module.exports = departmentDb;