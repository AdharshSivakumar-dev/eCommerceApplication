import axiosInstance from './axiosInstance';

export const getProducts = (category) => {
  const params = category ? { category } : {};
  return axiosInstance.get('/products', { params });
};

export const createProduct = (data) => axiosInstance.post('/products', data);
export const updateProduct = (id, data) => axiosInstance.patch(`/products/${id}`, data);
export const deleteProduct = (id) => axiosInstance.delete(`/products/${id}`);
