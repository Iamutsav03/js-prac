import './auth.js';
import './expense.js';
import './income.js';
import './report.js';
import './payment.js';
import './leaderboard.js';

const authButtons = document.querySelector('#authButtons');
const openLoginBtn = document.querySelector('#openLoginBtn');
const openRegisterBtn = document.querySelector('#openRegisterBtn');
const closeAuthBtn = document.querySelector('#closeAuthBtn');
const authModal = document.querySelector('#authModal');
const loginForm = document.querySelector('#login');
const registerForm = document.querySelector('#register');
const forgotPasswordForm = document.querySelector('#forgotPasswordForm');
const forgotStatus = document.querySelector('#forgotStatus');
const switchToRegisterBtn = document.querySelector('#switchToRegister');
const switchToLoginBtn = document.querySelector('#switchToLogin');
const forgotPasswordBtn = document.querySelector('#forgotPasswordBtn');
const backToLoginBtn = document.querySelector('#backToLoginBtn');
const userMenu = document.querySelector('#userMenu');
const buyPremiumBtn = document.querySelector('#buyPremiumBtn');
const premiumBadge = document.querySelector('#premiumBadge');
const userBadge = document.querySelector('#userBadge');
const logoutBtn = document.querySelector('#logoutBtn');

function showAuthForm(mode) {
    loginForm.hidden = mode !== 'login';
    registerForm.hidden = mode !== 'register';
    if (forgotPasswordForm) forgotPasswordForm.hidden = mode !== 'forgot';
    if (forgotStatus) {
        forgotStatus.hidden = true;
        forgotStatus.textContent = '';
        forgotStatus.className = 'form-status';
    }
    authModal.hidden = false;
}

function updateAuthUI() {
    const rawUser = localStorage.getItem('user');
    if (!rawUser) {
        authButtons.hidden = false;
        userMenu.hidden = true;
        buyPremiumBtn.hidden = true;
        premiumBadge.hidden = true;
        userBadge.textContent = '';
        return;
    }

    try {
        const user = JSON.parse(rawUser);
        if (user?.name) {
            const isPremium = Boolean(user.isPremium);
            userBadge.textContent = user.name;
            buyPremiumBtn.hidden = isPremium;
            premiumBadge.hidden = !isPremium;
            userMenu.hidden = false;
            authButtons.hidden = true;
            authModal.hidden = true;
        }
    } catch {
        localStorage.removeItem('user');
    }
}

openLoginBtn?.addEventListener('click', () => showAuthForm('login'));
openRegisterBtn?.addEventListener('click', () => showAuthForm('register'));
switchToRegisterBtn?.addEventListener('click', () => showAuthForm('register'));
switchToLoginBtn?.addEventListener('click', () => showAuthForm('login'));
forgotPasswordBtn?.addEventListener('click', () => showAuthForm('forgot'));
backToLoginBtn?.addEventListener('click', () => showAuthForm('login'));

closeAuthBtn?.addEventListener('click', () => {
    authModal.hidden = true;
});

authModal?.addEventListener('click', (e) => {
    if (e.target === authModal) {
        authModal.hidden = true;
    }
});

logoutBtn?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    updateAuthUI();
    window.dispatchEvent(new Event('auth:logout'));
});

window.addEventListener('auth:login', updateAuthUI);
updateAuthUI();
