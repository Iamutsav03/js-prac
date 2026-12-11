const registerForm = document.getElementById('registerForm');
const messageBox = document.getElementById('messageBox');

registerForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const password = document.getElementById('password').value;

  try {
    await axios.post(`${API_BASE_URL}/users/register`, {
      name: name,
      email: email,
      phone: phone,
      password: password
    });

    showMessage(messageBox, 'Registration successful! Redirecting to login...');

    setTimeout(function () {
      window.location.href = 'index.html';
    }, 1000);
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
});
