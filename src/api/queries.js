import { useQuery } from '@tanstack/react-query';
import axiosInstance from './axiosInstance';

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await axiosInstance.get('categories/');
      return response.data.results || response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useProducts = (params = {}) => {
  return useQuery({
    queryKey: ['products', params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      
      if (params.categoryId && params.categoryId !== 'All') {
        queryParams.append('category', params.categoryId);
      }
      if (params.search) {
        queryParams.append('search', params.search);
      }
      if (params.ordering) {
        queryParams.append('ordering', params.ordering);
      }
      if (params.page) {
        queryParams.append('page', params.page);
      }

      const response = await axiosInstance.get(`products/?${queryParams.toString()}`);
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useProductDetails = (idOrSlug) => {
  return useQuery({
    queryKey: ['product', idOrSlug],
    queryFn: async () => {
      const response = await axiosInstance.get(`products/${idOrSlug}/`);
      return response.data;
    },
    enabled: !!idOrSlug,
  });
};

export const loginAdmin = async (credentials) => {
  const response = await axiosInstance.post('token/', credentials);
  return response.data;
};

export const createCategory = async (data) => {
  const response = await axiosInstance.post('categories/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const updateCategory = async ({ id, data }) => {
  const response = await axiosInstance.put(`categories/${id}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await axiosInstance.delete(`categories/${id}/`);
  return response.data;
};

export const createProduct = async (data) => {
  const response = await axiosInstance.post('products/', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const updateProduct = async ({ id, data }) => {
  const response = await axiosInstance.put(`products/${id}/`, data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const deleteProduct = async (id) => {
  const response = await axiosInstance.delete(`products/${id}/`);
  return response.data;
};
