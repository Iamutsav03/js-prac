const express = require('express');
const adminAuthMiddleware = require('../middlewares/adminAuth.middleware');
const { loginAdmin, viewAllUsers, viewAllAppointment, deleteAppointment, approve_reject_Appointment, updateAppointment } = require('../controllers/admin.controller');
const router = express.Router();

router.post('/login', loginAdmin);
router.get('/allUsers', adminAuthMiddleware, viewAllUsers);
router.get('/allAppointments', adminAuthMiddleware, viewAllAppointment);
router.put('/update/:id', adminAuthMiddleware, updateAppointment);
router.post('/toggle/:id', adminAuthMiddleware, approve_reject_Appointment);
router.delete('/cancel/:id', adminAuthMiddleware, deleteAppointment);

module.exports = router;