import { API_BASE_URL, CASHFREE_MODE } from './config.js';

const buyPremiumBtn = document.querySelector('#buyPremiumBtn');
const cashfree = typeof Cashfree === 'function' ? Cashfree({ mode: CASHFREE_MODE }) : null;

buyPremiumBtn?.addEventListener('click', async () => {
    const token = localStorage.getItem('token');
    if (!token) {
        alert('Please log in first to buy premium.');
        return;
    }

    if (!cashfree) {
        alert('Cashfree SDK failed to load. Please refresh the page.');
        return;
    }

    buyPremiumBtn.disabled = true;

    try {
        // Step 1: Create an order on our backend
        const orderResponse = await axios.post(
            `${API_BASE_URL}/payment/create-order`,
            {},
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        const { orderId, paymentSessionId } = orderResponse.data?.Data || {};
        if (!orderId || !paymentSessionId) {
            throw new Error('Could not create payment session');
        }

        // Step 2: Open Cashfree checkout popup
        const result = await cashfree.checkout({
            paymentSessionId,
            redirectTarget: '_modal'
        });

        if (result.error) {
            alert(result.error.message || 'Payment popup closed or failed.');
        }

        // Step 3: Verify payment status with our backend
        const verifyResponse = await axios.post(
            `${API_BASE_URL}/payment/verify-order`,
            { orderId },
            {
                headers: { Authorization: `Bearer ${token}` }
            }
        );

        const { isPremium } = verifyResponse.data?.Data || {};
        if (isPremium) {
            const rawUser = localStorage.getItem('user');
            if (rawUser) {
                const user = JSON.parse(rawUser);
                user.isPremium = true;
                localStorage.setItem('user', JSON.stringify(user));
            }
            window.dispatchEvent(new Event('auth:login'));
        }

        alert(verifyResponse.data?.Message || 'Payment check completed.');
    } catch (error) {
        alert(error.response?.data?.Message || error.message || 'Payment failed');
    } finally {
        buyPremiumBtn.disabled = false;
    }
});
