import api from './api';

export const getNotifications = () => api.get('/api/notifications');
export const markAllRead = () => api.put('/api/notifications/read');
