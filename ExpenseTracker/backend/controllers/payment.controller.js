const db = require('../config/db');
const Order = require('../models/order.model');
const User = require('../models/users.model');
const sendResponse = require('../utils/sendResponse');
const errorHandler = require('../utils/errorHandler');
const { createOrder, getOrderPaymentStatus } = require('../services/cashfreeService');

const PREMIUM_PRICE = 199;

const createPremiumOrder = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const user = await User.findByPk(userId, { transaction });

        if (!user) {
            await transaction.rollback();
            return sendResponse(res, 404, 'User not found');
        }

        if (user.isPremium) {
            await transaction.rollback();
            return sendResponse(res, 400, 'You are already a premium user');
        }

        const orderId = `order_${userId}_${Date.now()}`;
        const cfOrder = await createOrder({
            orderId,
            orderAmount: PREMIUM_PRICE,
            customerId: user.id,
            customerPhone: user.phone,
            customerEmail: user.email
        });

        await Order.create(
            {
                orderId,
                paymentSessionId: cfOrder.payment_session_id,
                amount: PREMIUM_PRICE,
                currency: 'INR',
                status: 'PENDING',
                userId: user.id
            },
            { transaction }
        );

        await transaction.commit();
        return sendResponse(res, 201, 'Order created successfully', {
            orderId,
            paymentSessionId: cfOrder.payment_session_id
        });
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, error.response?.data?.message || 'Error creating payment order');
    }
};

const verifyPremiumOrder = async (req, res) => {
    const transaction = await db.transaction();
    try {
        const userId = req.user?.id;
        const { orderId } = req.body;

        if (!orderId) {
            await transaction.rollback();
            return sendResponse(res, 400, 'Order ID is required');
        }

        const order = await Order.findOne({
            where: { orderId, userId },
            transaction
        });

        if (!order) {
            await transaction.rollback();
            return sendResponse(res, 404, 'Order not found');
        }

        const status = await getOrderPaymentStatus(orderId);
        await order.update({ status }, { transaction });

        if (status === 'SUCCESS') {
            await User.update(
                { isPremium: true },
                { where: { id: userId }, transaction }
            );
            await transaction.commit();
            return sendResponse(res, 200, 'Payment successful! You are now a premium user.', {
                status,
                isPremium: true
            });
        }

        await transaction.commit();
        return sendResponse(res, 200, `Payment status: ${status}`, {
            status,
            isPremium: false
        });
    } catch (error) {
        await transaction.rollback();
        errorHandler(error, res, error.response?.data?.message || 'Error verifying payment');
    }
};

module.exports = {
    createPremiumOrder,
    verifyPremiumOrder
};
