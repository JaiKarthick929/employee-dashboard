import axios from 'axios';

const API_BASE = "http://localhost:8000/employee/api"; // Django API base

// Get employees with optional status filter
export const getEmployees = async (status) => {
  const response = await axios.get(`${API_BASE}/employees/`, {
    params: status ? { status } : {}
  });
  return response.data;
};

// Add new employee
export const addEmployee = async (formData) => {
  const response = await axios.post(`${API_BASE}/employees/add/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// Edit employee
export const editEmployee = async (id, formData) => {
  const response = await axios.put(`${API_BASE}/employees/${id}/edit/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

// Delete employee
export const deleteEmployee = async (id) => {
  const response = await axios.delete(`${API_BASE}/employees/${id}/delete/`);
  return response.data;
};

// Toggle status
export const toggleStatus = async (id) => {
  const response = await axios.patch(`${API_BASE}/employees/${id}/toggle-status/`);
  return response.data;
};

// Update access
export const updateAccess = async (id, accessData) => {
  const response = await axios.patch(`${API_BASE}/employees/${id}/update-access/`, accessData);
  return response.data;
};
