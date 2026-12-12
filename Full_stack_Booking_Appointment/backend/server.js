const cors = require('cors');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const db = require('./config/db');

require('./models/user.model');
require('./models/admin.model');
require('./models/appointment.model');

const userRoutes = require('./routes/user.route');
const appointmentRoutes = require('./routes/appointment.route');
const adminRoutes = require('./routes/admin.route');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Booking Appointment API is running'
    });
});

app.use('/api/users', userRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

const startserver = async () => {
    try {
        await db.authenticate();
        console.log('Database connection established successfully.');

        await db.sync();
        console.log('Database models synchronized.');

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startserver();
}

module.exports = app;