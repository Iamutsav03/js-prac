const { DataTypes } = require('sequelize')
const db = require('../config/db');

const User = db.define(
    'Users',
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey:true,
            autoIncrement:true
        },
        name: {
            type: DataTypes.STRING(30),
            allowNull:false
        },
        email: {
            type:DataTypes.STRING(40),
            unique: true,
            allowNull: false,
            validate: {
                isEmail: true,
                notEmpty:true
            }
        },
        phone: {
            type: DataTypes.INTEGER(15),
            unique: true,
            allowNull: false,
            validate: {
                notEmpty: {msg : "please enter phone number"}
            }
        }
    }
)

module.exports = User;