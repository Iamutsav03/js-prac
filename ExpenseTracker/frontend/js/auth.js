const API_BASE_URL = 'http://localhost:3000';

const loginForm = document.querySelector('#login');
const methodTabs = document.querySelectorAll('.method-tab');
const loginEmailGroup = document.querySelector('#loginEmailGroup');
const loginPhoneGroup = document.querySelector('#loginPhoneGroup');
const loginEmailInput = document.querySelector('#loginEmail');
const loginPhoneInput = document.querySelector('#loginPhone');
const forgotPasswordForm = document.querySelector('#forgotPasswordForm');
const forgotEmailInput = document.querySelector('#forgotEmail');
const forgotStatus = document.querySelector('#forgotStatus');

let loginMethod = 'email';

function saveAuthSession(responseData) {
    const [token, user] = responseData?.Data || [];
    if (token) {
        localStorage.setItem('token', token);
    }
    if (user) {
        localStorage.setItem('user', JSON.stringify(user));
    }
    window.dispatchEvent(new Event('auth:login'));
}

methodTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
        loginMethod = tab.dataset.method === 'phone' ? 'phone' : 'email';

        methodTabs.forEach((btn) => {
            const isActive = btn === tab;
            btn.classList.toggle('is-active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });

        const usePhone = loginMethod === 'phone';
        loginEmailGroup.hidden = usePhone;
        loginPhoneGroup.hidden = !usePhone;
        loginEmailInput.required = !usePhone;
        loginPhoneInput.required = usePhone;
    });
});

loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = loginEmailInput?.value.trim() || '';
    const phone = loginPhoneInput?.value.trim() || '';
    const password = e.target.password.value;

    const payload = loginMethod === 'phone'
        ? { phone, password }
        : { email, password };

    if ((loginMethod === 'phone' && !phone) || (loginMethod === 'email' && !email) || !password) {
        alert(`${loginMethod === 'phone' ? 'Phone number' : 'Email'} and password are required.`);
        return;
    }

    const submitButton = loginForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
        const response = await axios.post(`${API_BASE_URL}/users/login`, payload);

        saveAuthSession(response.data);
        loginForm.reset();
    } catch (error) {
        const errorMessage =
            error.response?.data?.Message ||
            error.message ||
            'Error logging in user';
        alert(errorMessage);
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});

const registerForm = document.querySelector('#register');
registerForm?.addEventListener('submit', async (e) =>{
    e.preventDefault();
    const name = e.target.name.value.trim();
    const email = e.target.email.value.trim();
    const phone = e.target.phone.value.trim();
    const password = e.target.password.value;
    const confirmPassword = e.target.confirmPassword.value;

    if (!name || !email || !phone || !password || !confirmPassword) {
        alert('All fields are required.');
        return;
    }

    if (password !== confirmPassword) {
        alert('Passwords do not match.');
        return;
    }

    const submitButton = registerForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    try {
        const response = await axios.post(`${API_BASE_URL}/users/register`, {
            name,
            email,
            phone,
            password
        });

        saveAuthSession(response.data);
        registerForm.reset();
    } catch (error) {
        const errorMessage =
            error.response?.data?.Message ||
            error.message ||
            'Error registering user';
        alert(errorMessage);
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});

forgotPasswordForm?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = forgotEmailInput?.value.trim() || '';
    if (!email) return;

    const submitButton = forgotPasswordForm.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    if (forgotStatus) {
        forgotStatus.hidden = true;
        forgotStatus.className = 'form-status';
    }

    try {
        const response = await axios.post(`${API_BASE_URL}/password/forgotpassword`, { email });
        if (forgotStatus) {
            forgotStatus.textContent = response.data?.Message || 'Password reset email sent!';
            forgotStatus.className = 'form-status is-success';
            forgotStatus.hidden = false;
        }
        forgotPasswordForm.reset();
    } catch (error) {
        if (forgotStatus) {
            forgotStatus.textContent = error.response?.data?.Message || 'Could not send reset email';
            forgotStatus.className = 'form-status is-error';
            forgotStatus.hidden = false;
        }
    } finally {
        if (submitButton) submitButton.disabled = false;
    }
});
