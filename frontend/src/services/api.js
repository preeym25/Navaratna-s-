import axios from 'axios';

// Base API configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 45000
});

// Interceptor for logging / debugging in development
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customMessage = error.response?.data?.message || error.message || 'Network communication error';
    return Promise.reject(new Error(customMessage));
  }
);

/**
 * Fetch all available menu items from MongoDB
 */
export const fetchMenu = async (params = {}) => {
  const response = await apiClient.get('/menu', { params });
  return response.data?.data || [];
};

/**
 * Fetch a single menu item by ID
 */
export const fetchMenuItemById = async (id) => {
  const response = await apiClient.get(`/menu/${id}`);
  return response.data?.data;
};

/**
 * Submit an order to the backend for authoritative calculation and persistence
 */
export const submitOrder = async (orderData) => {
  const response = await apiClient.post('/orders', orderData);
  return response.data?.data;
};

/**
 * Check backend API health status
 */
export const checkApiHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export default apiClient;
