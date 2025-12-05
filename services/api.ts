import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = 'http://192.168.1.10:8000/api'; // Use computer IP for mobile devices

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired, remove it and redirect to login
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
      // You can add navigation logic here if needed
    }
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  // Login endpoint
  login: async (email: string, password: string) => {
    try {
      console.log('Attempting login:', { email });
      const response = await api.post('/auth/login/', {
        email,
        password,
      });
      
      console.log('Login response:', response.data);
      
      if (response.data.access && response.data.user) {
        // Store token and user data
        await AsyncStorage.setItem('authToken', response.data.access);
        await AsyncStorage.setItem('refreshToken', response.data.refresh || '');
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Login error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      // Handle network errors
      if (!error.response) {
        if (error.code === 'ECONNREFUSED') {
          throw { detail: 'Cannot connect to server. Please check if the backend is running.' };
        } else if (error.code === 'ERR_NETWORK') {
          throw { detail: 'Network error. Please check your internet connection.' };
        } else {
          throw { detail: `Network error: ${error.message}` };
        }
      }
      
      throw error.response?.data || { detail: error.message };
    }
  },

  // Register endpoint
  register: async (name: string, email: string, password: string) => {
    try {
      console.log('Attempting registration:', { name, email });
      const response = await api.post('/auth/register/', {
        name,
        email,
        password,
      });
      
      console.log('Registration response:', response.data);
      
      if (response.data.access && response.data.user) {
        // Store token and user data
        await AsyncStorage.setItem('authToken', response.data.access);
        await AsyncStorage.setItem('refreshToken', response.data.refresh || '');
        await AsyncStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Registration error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        config: error.config
      });
      
      // Handle network errors
      if (!error.response) {
        if (error.code === 'ECONNREFUSED') {
          throw { detail: 'Cannot connect to server. Please check if the backend is running.' };
        } else if (error.code === 'ERR_NETWORK') {
          throw { detail: 'Network error. Please check your internet connection.' };
        } else {
          throw { detail: `Network error: ${error.message}` };
        }
      }
      
      throw error.response?.data || { detail: error.message };
    }
  },

  // Logout endpoint
  logout: async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (refreshToken) {
        await api.post('/auth/logout/', {
          refresh: refreshToken,
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API call success
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('refreshToken');
      await AsyncStorage.removeItem('user');
    }
  },

  // Get current user
  getCurrentUser: async () => {
    try {
      const userStr = await AsyncStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      return null;
    }
  },

  // Check if user is authenticated
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      return !!token;
    } catch (error) {
      return false;
    }
  },

  // Refresh token
  refreshToken: async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.post('/auth/refresh/', {
        refresh: refreshToken,
      });

      if (response.data.access) {
        await AsyncStorage.setItem('authToken', response.data.access);
      }

      return response.data.access;
    } catch (error) {
      // Refresh failed, clear tokens
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('refreshToken');
      await AsyncStorage.removeItem('user');
      throw error;
    }
  },
};

export default api;
