const adminLoginForm = document.getElementById('adminLoginForm');
const adminLoginCard = document.getElementById('adminLoginCard');
const adminDashboard = document.getElementById('adminDashboard');
const messageBox = document.getElementById('messageBox');
const appointmentsBody = document.getElementById('adminAppointmentsBody');
const usersBody = document.getElementById('adminUsersBody');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');

function getAdminToken() {
  return localStorage.getItem('adminToken');
}

function adminHeaders() {
  return {
    headers: {
      Authorization: `Bearer ${getAdminToken()}`
    }
  };
}

// Show login form or dashboard depending on whether admin is logged in
function updateAdminView() {
  if (getAdminToken()) {
    adminLoginCard.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    loadAdminData();
  } else {
    adminLoginCard.classList.remove('hidden');
    adminDashboard.classList.add('hidden');
  }
}

// Handle Admin Login
adminLoginForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (localStorage.getItem('userToken')) {
    showMessage(messageBox, 'Please sign out of your user account before signing in as admin.', true);
    return;
  }

  const email = document.getElementById('adminEmail').value.trim();
  const password = document.getElementById('adminPassword').value;

  try {
    const response = await axios.post(`${API_BASE_URL}/admin/login`, {
      email: email,
      password: password
    });

    localStorage.setItem('adminToken', response.data.token);
    showMessage(messageBox, response.data.message || 'Admin login successful!');
    updateNavbar();
    updateAdminView();
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
});

// Load all appointments and all users
async function loadAdminData() {
  try {
    const [appointmentsRes, usersRes] = await Promise.all([
      axios.get(`${API_BASE_URL}/admin/allAppointments`, adminHeaders()),
      axios.get(`${API_BASE_URL}/admin/allUsers`, adminHeaders())
    ]);

    renderAdminAppointments(appointmentsRes.data.appointments || []);
    renderAdminUsers(usersRes.data.users || []);
  } catch (error) {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      localStorage.removeItem('adminToken');
      updateNavbar();
      updateAdminView();
    }
    showMessage(messageBox, getErrorMessage(error), true);
  }
}

function renderAdminAppointments(appointments) {
  appointmentsBody.innerHTML = '';

  if (appointments.length === 0) {
    appointmentsBody.innerHTML = '<tr><td colspan="8">No appointments found.</td></tr>';
    return;
  }

  appointments.forEach(function (item) {
    const row = document.createElement('tr');

    const fields = [
      item.id,
      item.userId,
      item.doctorName,
      item.appointmentDate,
      item.appointmentTime,
      item.reason
    ];

    fields.forEach(function (value) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });

    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge badge-${item.status.toLowerCase()}`;
    badge.textContent = item.status;
    statusCell.appendChild(badge);
    row.appendChild(statusCell);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    if (item.status === 'Booked') {
      const approveBtn = document.createElement('button');
      approveBtn.type = 'button';
      approveBtn.className = 'btn btn-small btn-success';
      approveBtn.textContent = 'Approve';
      approveBtn.addEventListener('click', function () {
        updateStatus(item.id, 'Approved');
      });

      const rejectBtn = document.createElement('button');
      rejectBtn.type = 'button';
      rejectBtn.className = 'btn btn-small btn-secondary';
      rejectBtn.textContent = 'Reject';
      rejectBtn.addEventListener('click', function () {
        updateStatus(item.id, 'Rejected');
      });

      actionsCell.appendChild(approveBtn);
      actionsCell.appendChild(rejectBtn);
    }

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-small btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', function () {
      deleteAppointment(item.id);
    });
    actionsCell.appendChild(deleteBtn);

    row.appendChild(actionsCell);
    appointmentsBody.appendChild(row);
  });
}

function renderAdminUsers(users) {
  usersBody.innerHTML = '';

  if (users.length === 0) {
    usersBody.innerHTML = '<tr><td colspan="4">No registered users found.</td></tr>';
    return;
  }

  users.forEach(function (user) {
    const row = document.createElement('tr');

    [user.id, user.name, user.email, user.phone].forEach(function (value) {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.appendChild(cell);
    });

    usersBody.appendChild(row);
  });
}

// Approve or reject a booked appointment
async function updateStatus(id, newStatus) {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/admin/toggle/${id}`,
      { status: newStatus },
      adminHeaders()
    );
    showMessage(messageBox, response.data.message || `Appointment ${newStatus}!`);
    loadAdminData();
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
}

// Delete an appointment
async function deleteAppointment(id) {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/admin/cancel/${id}`,
      adminHeaders()
    );
    showMessage(messageBox, response.data.message || 'Appointment deleted.');
    loadAdminData();
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
}

adminLogoutBtn.addEventListener('click', function () {
  localStorage.removeItem('adminToken');
  showMessage(messageBox, 'Admin logged out.');
  updateNavbar();
  updateAdminView();
});

updateAdminView();
