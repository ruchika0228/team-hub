import api from './api';

export const createProject = (data) => api.post('/api/projects', data);
export const getUserProjects = () => api.get('/api/projects');
export const getProject = (id) => api.get(`/api/projects/${id}`);
