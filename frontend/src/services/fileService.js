import api from './api';

export const uploadFile = (formData) =>
  api.post('/api/files/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

export const getProjectFiles = (projectId) =>
  api.get(`/api/files/project/${projectId}`);

export const getAssignedFiles = () => api.get('/api/files/assigned');

export const updateFileStatus = (id, status) =>
  api.put(`/api/files/${id}/status`, { status });

export const assignUser = (id, assignedTo) =>
  api.put(`/api/files/${id}/assign-user`, { assignedTo });

export const getAllUsers = () => api.get('/api/files/users');
