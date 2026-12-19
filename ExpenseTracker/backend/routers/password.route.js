const express = require('express');
const router = express.Router();

const {
    forgotPassword,
    showResetPasswordForm,
    updatePassword
} = require('../controllers/password.controller');

router.post('/forgotpassword', forgotPassword);
router.get('/resetpassword/:id', showResetPasswordForm);
router.post('/updatepassword/:id', updatePassword);

module.exports = router;
