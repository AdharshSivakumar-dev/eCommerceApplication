import axiosInstance from './axiosInstance';

export const getOrdersSummary = () => axiosInstance.get('/admin/orders/summary');
export const getRevenue = () => axiosInstance.get('/admin/revenue');
export const getTopProducts = () => axiosInstance.get('/admin/top-products');
