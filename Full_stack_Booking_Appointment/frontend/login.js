const loginForm = document.getElementById('loginForm');
const messageBox = document.getElementById('messageBox');

loginForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (localStorage.getItem('adminToken')) {
    showMessage(messageBox, 'Please sign out of Staff Portal before signing in as a user.', true);
    return;
  }

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  try {
    const response = await axios.post(`${API_BASE_URL}/users/login`, {
      email: email,
      password: password
    });

    // Save token and user details in browser storage
    localStorage.setItem('userToken', response.data.token);
    localStorage.setItem('userData', JSON.stringify(response.data.user));

    showMessage(messageBox, 'Login successful! Redirecting...');

    setTimeout(function () {
      window.location.href = 'appointments.html';
    }, 600);
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
});
