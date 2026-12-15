const { DataTypes } = require('sequelize');
const db = require('../config/db');
const Article = db.define(
    'Articles', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    title: {
        type: DataTypes.STRING(50),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    authorId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    articleImage: {
        type: DataTypes.STRING(),
        allowNull: true,
    }
});

module.exports = Article;