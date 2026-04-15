import axiosInstance from './axiosInstance';

export const getNotifications = () => axiosInstance.get('/notifications');
export const markRead = (id) => axiosInstance.patch(`/notifications/${id}/read`);
export const markAllRead = () => axiosInstance.patch('/notifications/read-all');
