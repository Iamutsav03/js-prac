const { DataTypes } = require('sequelize')
const db = require('../config/db');

const Bus = db.define(
    "Buses",
    {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },

    busName: {
        type: DataTypes.STRING,
        allowNull: false
    },

    busNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    source: {
        type: DataTypes.STRING,
        allowNull: false
    },

    destination: {
        type: DataTypes.STRING,
        allowNull: false
    },

    totalSeats: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    availableSeats: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    price: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
});

module.exports = Bus;