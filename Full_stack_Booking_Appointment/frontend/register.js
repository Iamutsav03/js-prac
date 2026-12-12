const registerForm = document.getElementById('registerForm');
const messageBox = document.getElementById('messageBox');

registerForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (localStorage.getItem('adminToken')) {
    showMessage(messageBox, 'Please sign out of Staff Portal before creating a user account.', true);
    return;
  }

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const password = document.getElementById('password').value;

  try {
    const response = await axios.post(`${API_BASE_URL}/users/register`, {
      name: name,
      email: email,
      phone: phone,
      password: password
    });

    // Automatically log in the newly registered user and go to appointments
    localStorage.setItem('userToken', response.data.token);
    localStorage.setItem('userData', JSON.stringify(response.data.user));

    showMessage(messageBox, 'Account created! Redirecting to appointments...');

    setTimeout(function () {
      window.location.href = 'appointments.html';
    }, 600);
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
});
