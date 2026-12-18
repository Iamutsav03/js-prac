const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const {
    createPremiumOrder,
    verifyPremiumOrder
} = require('../controllers/payment.controller');

router.use(authMiddleware);

router.post('/create-order', createPremiumOrder);
router.post('/verify-order', verifyPremiumOrder);

module.exports = router;
