const { DataTypes } = require('sequelize');
const db = require('../config/Db');

const coursesDb = db.define('Course', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    courseName: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
    },
    courseCode: {
        type: DataTypes.STRING(25),
        allowNull: false,
        unique: true
    },
    credits: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = coursesDb;