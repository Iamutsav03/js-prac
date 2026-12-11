
const { DataTypes } = require('sequelize');
const db = require('../config/db');

const Appointment = db.define('Appointments', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    doctorName: {
        type: DataTypes.STRING(50),
        allowNull: false
    },
    appointmentDate: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    appointmentTime: {
        type: DataTypes.TIME,
        allowNull: false
    },
    reason: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    status: {
    type: DataTypes.ENUM(
        'Booked',
        'Approved',
        'Rejected',
        'Cancelled',
        'Completed'
    ),
    defaultValue: 'Booked',
    allowNull: false
}
});

module.exports = Appointment;
