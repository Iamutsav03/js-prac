const { DataTypes } = require('sequelize');
const db = require('../config/db');
const Comment = db.define(
    'Comments', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    articleId: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    newsId: {
        type: DataTypes.STRING,
        allowNull: true,
    }
});

module.exports = Comment;