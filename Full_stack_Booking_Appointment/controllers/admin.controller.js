
const Admin = require('../models/admin.model');
const User = require('../models/user.model');
const Appointment = require('../models/appointment.model');

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const loginAdmin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        const admin = await Admin.findOne({
            where: { email }
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email'
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid password'
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                role: admin.role,
                type: 'admin'
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        return res.status(200).json({
            success: true,
            message: 'Admin login successful',
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};


const viewAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: {
                exclude: ['password']
            },
            order: [['id', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Users fetched successfully',
            total: users.length,
            users
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};

const viewAllAppointment = async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            order: [['appointmentDate', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'All appointments fetched successfully',
            total: appointments.length,
            appointments
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};


const deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await Appointment.findByPk(id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        await appointment.destroy();

        return res.status(200).json({
            success: true,
            message: 'Appointment deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};


const approve_reject_Appointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!status || !['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be Approved or Rejected'
            });
        }

        const appointment = await Appointment.findByPk(id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (appointment.status !== 'Booked') {
            return res.status(400).json({
                success: false,
                message: `Cannot change appointment with status ${appointment.status}`
            });
        }

        appointment.status = status;
        await appointment.save();

        return res.status(200).json({
            success: true,
            message: `Appointment ${status.toLowerCase()} successfully`,
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};

const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            doctorName,
            appointmentDate,
            appointmentTime,
            reason
        } = req.body;

        const appointment = await Appointment.findByPk(id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        const updates = {
            doctorName,
            appointmentDate,
            appointmentTime,
            reason
        };

        let hasUpdate = false;

        for (const [key, value] of Object.entries(updates)) {
            if (value !== undefined) {
                appointment[key] = value;
                hasUpdate = true;
            }
        }

        if (!hasUpdate) {
            return res.status(400).json({
                success: false,
                message: 'Provide at least one field to update'
            });
        }

        await appointment.save();

        return res.status(200).json({
            success: true,
            message: 'Appointment updated successfully',
            appointment
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Something went wrong',
            error: error.message
        });
    }
};


module.exports = {
    loginAdmin,
    viewAllUsers,
    viewAllAppointment,
    deleteAppointment,
    approve_reject_Appointment,
    updateAppointment
};
