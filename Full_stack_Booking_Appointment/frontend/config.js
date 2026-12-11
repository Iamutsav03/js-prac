// Backend API base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Show a success or error message inside a box element
function showMessage(box, text, isError = false) {
  box.textContent = text;
  box.className = isError ? 'message message-error' : 'message message-success';
}

// Read a clear error message from an Axios error response
function getErrorMessage(error) {
  if (error.response && error.response.data) {
    return (
      error.response.data.message ||
      error.response.data.Message ||
      'Something went wrong'
    );
  }
  return 'Cannot connect to server. Make sure backend is running.';
}
