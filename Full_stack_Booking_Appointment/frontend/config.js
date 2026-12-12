const API_BASE_URL = 'http://localhost:3000/api';

// Show a success or error message inside a box element
function showMessage(box, text, isError = false) {
  box.textContent = text;
  box.className = isError ? 'message message-error' : 'message message-success';
}

// Read a clear error message from an Axios error response
function getErrorMessage(error) {
  if (error.response && error.response.data) {
    const baseMsg =
      error.response.data.message ||
      error.response.data.Message ||
      'Something went wrong';
    if (error.response.data.error) {
      return `${baseMsg}: ${error.response.data.error}`;
    }
    return baseMsg;
  }
  return 'Cannot connect to server. Make sure backend is running.';
}

// Show or hide a navbar item
function setNavVisible(id, isVisible) {
  const item = document.getElementById(id);
  if (!item) return;

  if (isVisible) {
    item.classList.remove('hidden');
  } else {
    item.classList.add('hidden');
  }
}

// Update navbar links based on whether user or admin is logged in
function updateNavbar() {
  const hasUser = Boolean(localStorage.getItem('userToken'));
  const hasAdmin = Boolean(localStorage.getItem('adminToken'));

  if (hasAdmin) {
    setNavVisible('navLogin', false);
    setNavVisible('navRegister', false);
    setNavVisible('navAppointments', false);
    setNavVisible('navAdmin', true);
  } else if (hasUser) {
    setNavVisible('navLogin', false);
    setNavVisible('navRegister', false);
    setNavVisible('navAppointments', true);
    setNavVisible('navAdmin', false);
  } else {
    setNavVisible('navLogin', true);
    setNavVisible('navRegister', true);
    setNavVisible('navAppointments', false);
    setNavVisible('navAdmin', true);
  }
}

// Keep user and admin sessions separate and block pages they should not access
function enforceRouteAccess() {
  const page = window.location.pathname.split('/').pop() || 'index.html';
  const hasUser = Boolean(localStorage.getItem('userToken'));
  const hasAdmin = Boolean(localStorage.getItem('adminToken'));

  if (hasAdmin && page !== 'admin.html') {
    window.location.replace('admin.html');
    return;
  }

  if (hasUser && !hasAdmin && page !== 'appointments.html') {
    window.location.replace('appointments.html');
    return;
  }

  if (!hasUser && !hasAdmin && page === 'appointments.html') {
    window.location.replace('index.html');
  }
}

enforceRouteAccess();
updateNavbar();
