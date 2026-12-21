const { Cashfree, CFEnvironment } = require('cashfree-pg');

const cashfreeEnvironment =
    process.env.CASHFREE_ENV === 'PRODUCTION'
        ? CFEnvironment.PRODUCTION
        : CFEnvironment.SANDBOX;

const cashfree = new Cashfree(
    cashfreeEnvironment,
    process.env.CASHFREE_APP_ID,
    process.env.CASHFREE_SECRET_KEY
);

const createOrder = async ({ orderId, orderAmount, customerId, customerPhone, customerEmail }) => {
    const expiryDate = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    const request = {
        order_amount: orderAmount,
        order_currency: 'INR',
        order_id: orderId,
        customer_details: {
            customer_id: String(customerId),
            customer_phone: customerPhone,
            customer_email: customerEmail
        },
        order_meta: {
            return_url: `${process.env.FRONTEND_URL || 'http://localhost:5500/frontend/index.html'}?order_id={order_id}`
        },
        order_expiry_time: expiryDate
    };

    const response = await cashfree.PGCreateOrder(request);
    return response.data;
};

const getOrderPaymentStatus = async (orderId) => {
    const response = await cashfree.PGOrderFetchPayments(orderId);
    const transactions = response.data || [];

    if (transactions.some((tx) => tx.payment_status === 'SUCCESS')) {
        return 'SUCCESS';
    }
    if (transactions.some((tx) => tx.payment_status === 'PENDING')) {
        return 'PENDING';
    }
    return 'FAILED';
};

module.exports = {
    createOrder,
    getOrderPaymentStatus
};
