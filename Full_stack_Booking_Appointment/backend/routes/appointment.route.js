const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const { bookAppointement, viewAppointement, cancelAppointement, detailofAppointement, updateAppointement } = require('../controllers/appointemnt.controller');
const router = express.Router();

router.post('/', authMiddleware , bookAppointement);
router.get('/view/', authMiddleware, viewAppointement);
router.delete('/cancel/:id', authMiddleware ,cancelAppointement);
router.get('/details/:id', authMiddleware, detailofAppointement);
router.patch('/update/:id', authMiddleware ,updateAppointement);

module.exports = router;