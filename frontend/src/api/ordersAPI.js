import axiosInstance from './axiosInstance';

export const createOrder = (data, idempotencyKey) =>
  axiosInstance.post('/orders', data, {
    headers: { 'Idempotency-Key': idempotencyKey },
  });

export const getOrders = () => axiosInstance.get('/orders');

export const getOrder = (id) => axiosInstance.get(`/orders/${id}`);

export const getOrderHistory = (id) => axiosInstance.get(`/orders/${id}`);

export const getOrderWithHistory = (id) => axiosInstance.get(`/orders/${id}`);

export const updateOrderStatus = (id, status) =>
  axiosInstance.patch(`/orders/${id}/status`, { status });
