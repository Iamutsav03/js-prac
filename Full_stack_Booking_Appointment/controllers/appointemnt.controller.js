const Appointment = require('../models/appointment.model');

const bookAppointement = async (req, res) => {
    try {
        const { doctorName, appointmentDate, appointmentTime, reason, status } = req.body;

        if (!doctorName || !appointmentDate || !appointmentTime || !reason) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }
        const appointment = await Appointment.create({
            userId: req.user.id,
            doctorName,
            appointmentDate,
            appointmentTime,
            reason
        });
        return res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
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
const viewAppointement = async (req, res) => {
    try {
        const appointments = await Appointment.findAll({
            where: {
                userId: req.user.id
            },
            order: [['appointmentDate', 'DESC']]
        });

        return res.status(200).json({
            success: true,
            message: 'Appointments fetched successfully',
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


const cancelAppointement = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await Appointment.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (['Cancelled', 'Completed', 'Rejected'].includes(appointment.status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel an appointment with status ${appointment.status}`
            });
        }

        appointment.status = 'Cancelled';
        await appointment.save();

        return res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully',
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


const detailofAppointement = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await Appointment.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Appointment details fetched successfully',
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


const updateAppointement = async (req, res) => {
    try {
        const { id } = req.params;
        const { doctorName, appointmentDate, appointmentTime, reason } = req.body;

        const appointment = await Appointment.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: 'Appointment not found'
            });
        }

        if (appointment.status !== 'Booked') {
            return res.status(400).json({
                success: false,
                message: 'Only booked appointments can be updated'
            });
        }

        if (doctorName !== undefined) appointment.doctorName = doctorName;
        if (appointmentDate !== undefined) appointment.appointmentDate = appointmentDate;
        if (appointmentTime !== undefined) appointment.appointmentTime = appointmentTime;
        if (reason !== undefined) appointment.reason = reason;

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

module.exports = { bookAppointement, viewAppointement, cancelAppointement, detailofAppointement, updateAppointement };