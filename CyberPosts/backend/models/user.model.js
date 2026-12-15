const { DataTypes } = require('sequelize');
const db = require('../config/db');
const User = db.define(
    'Users', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING(30),
        allowNull:false,
        validate: {
            notEmpty: true
        }
    },
    email: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true,
            notEmpty: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    profileImage: {
        type: DataTypes.STRING,
        allowNull: true,
    }
});

module.exports = User;