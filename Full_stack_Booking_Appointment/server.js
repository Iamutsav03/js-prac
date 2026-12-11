require('dotenv').config();

const path = require('path');
const express = require('express');
const db = require('./config/db');

// Ensure all models are registered before syncing
require('./models/user.model');
require('./models/admin.model');
require('./models/appointment.model');

const userRoutes = require('./routes/user.route');
const appointmentRoutes = require('./routes/appointment.route');
const adminRoutes = require('./routes/admin.route');

const app = express();
const PORT = process.env.PORT || 3000;

// Allow frontend requests from other local ports (e.g. Live Server)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// Built-in body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the frontend folder
app.use(express.static(path.join(__dirname, 'frontend')));

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Booking Appointment API is running'
    });
});

// API routes
app.use('/api/users', userRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Global error handler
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