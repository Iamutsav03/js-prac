const express = require('express');
const { loginAdmin, viewAllUsers, viewAllAppointment, deleteAppointment, approve_reject_Appointment, updateAppointment } = require('../controllers/admin.controller');
const router = express.Router();

router.post('/login', loginAdmin);
router.get('/allUsers', viewAllUsers);
router.get('/allAppointments', viewAllAppointment);
router.put('/update/:id', updateAppointment);
router.post('/toggle/:id', approve_reject_Appointment);
router.delete('/cancel/:id', deleteAppointment);

module.exports = router;