const bookForm = document.getElementById('bookForm');
const messageBox = document.getElementById('messageBox');
const tableBody = document.getElementById('appointmentsBody');
const userGreeting = document.getElementById('userGreeting');
const logoutBtn = document.getElementById('logoutBtn');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');

// If editing an existing appointment, this stores its ID
let editingAppointmentId = null;

// Get saved login token
const token = localStorage.getItem('userToken');
const savedUser = JSON.parse(localStorage.getItem('userData') || 'null');

if (savedUser && savedUser.name) {
  userGreeting.textContent = `Logged in as: ${savedUser.name}`;
}

// Helper to create authorization headers
function authHeaders() {
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
}

// Load all appointments for the logged-in user
async function loadAppointments() {
  if (!token) {
    showMessage(messageBox, 'Please login first to view and book appointments.', true);
    tableBody.innerHTML = '<tr><td colspan="7">Please login on the Login page first.</td></tr>';
    return;
  }

  try {
    const response = await axios.get(`${API_BASE_URL}/appointments/view`, authHeaders());
    const appointments = response.data.appointments || [];
    renderAppointments(appointments);
  } catch (error) {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('userToken');
      localStorage.removeItem('userData');
      window.location.replace('index.html');
      return;
    }
    showMessage(messageBox, getErrorMessage(error), true);
  }
}

// Display appointments in the HTML table
function renderAppointments(appointments) {
  tableBody.innerHTML = '';

  if (appointments.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="7">No appointments found. Book one above!</td></tr>';
    return;
  }

  appointments.forEach(function (item) {
    const row = document.createElement('tr');

    const idCell = document.createElement('td');
    idCell.textContent = item.id;

    const doctorCell = document.createElement('td');
    doctorCell.textContent = item.doctorName;

    const dateCell = document.createElement('td');
    dateCell.textContent = item.appointmentDate;

    const timeCell = document.createElement('td');
    timeCell.textContent = item.appointmentTime;

    const reasonCell = document.createElement('td');
    reasonCell.textContent = item.reason;

    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge badge-${item.status.toLowerCase()}`;
    badge.textContent = item.status;
    statusCell.appendChild(badge);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'actions';

    // Only Booked appointments can be edited
    if (item.status === 'Booked') {
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'btn btn-small btn-secondary';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', function () {
        startEdit(item);
      });
      actionsCell.appendChild(editBtn);
    }

    // Booked or Approved appointments can be cancelled
    if (item.status === 'Booked' || item.status === 'Approved') {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn btn-small btn-danger';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', function () {
        cancelAppointment(item.id);
      });
      actionsCell.appendChild(cancelBtn);
    }

    if (actionsCell.children.length === 0) {
      actionsCell.textContent = '-';
    }

    row.appendChild(idCell);
    row.appendChild(doctorCell);
    row.appendChild(dateCell);
    row.appendChild(timeCell);
    row.appendChild(reasonCell);
    row.appendChild(statusCell);
    row.appendChild(actionsCell);

    tableBody.appendChild(row);
  });
}

// Fill the form with existing appointment values for editing
function startEdit(item) {
  editingAppointmentId = item.id;
  document.getElementById('doctorName').value = item.doctorName;
  document.getElementById('appointmentDate').value = item.appointmentDate;
  document.getElementById('appointmentTime').value = item.appointmentTime;
  document.getElementById('reason').value = item.reason;

  formTitle.textContent = `Edit Appointment #${item.id}`;
  submitBtn.textContent = 'Update Appointment';
  cancelEditBtn.classList.remove('hidden');
}

function resetFormMode() {
  editingAppointmentId = null;
  bookForm.reset();
  formTitle.textContent = 'Book an Appointment';
  submitBtn.textContent = 'Book Appointment';
  cancelEditBtn.classList.add('hidden');
}

cancelEditBtn.addEventListener('click', resetFormMode);

// Handle Book or Update Appointment form submit
bookForm.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (!token) {
    showMessage(messageBox, 'Please login first.', true);
    return;
  }

  const appointmentData = {
    doctorName: document.getElementById('doctorName').value.trim(),
    appointmentDate: document.getElementById('appointmentDate').value,
    appointmentTime: document.getElementById('appointmentTime').value,
    reason: document.getElementById('reason').value.trim()
  };

  try {
    if (editingAppointmentId) {
      const response = await axios.patch(
        `${API_BASE_URL}/appointments/update/${editingAppointmentId}`,
        appointmentData,
        authHeaders()
      );
      showMessage(messageBox, response.data.message || 'Appointment updated!');
      resetFormMode();
    } else {
      const response = await axios.post(
        `${API_BASE_URL}/appointments`,
        appointmentData,
        authHeaders()
      );
      showMessage(messageBox, response.data.message || 'Appointment booked!');
      bookForm.reset();
    }

    loadAppointments();
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
});

// Cancel an appointment
async function cancelAppointment(id) {
  try {
    const response = await axios.delete(
      `${API_BASE_URL}/appointments/cancel/${id}`,
      authHeaders()
    );
    showMessage(messageBox, response.data.message || 'Appointment cancelled.');
    loadAppointments();
  } catch (error) {
    showMessage(messageBox, getErrorMessage(error), true);
  }
}

// Logout user
logoutBtn.addEventListener('click', function () {
  localStorage.removeItem('userToken');
  localStorage.removeItem('userData');
  window.location.href = 'index.html';
});

// Load appointments when page opens
loadAppointments();
