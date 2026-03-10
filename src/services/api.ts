import axios from 'axios';
import { API_CONFIG } from '../config/api';

export const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 15000, // 15 seconds
  withCredentials: false, // Try without credentials first
});

// Enhanced request interceptor
api.interceptors.request.use(
  (config) => {
    const fullUrl = `${config.baseURL}${config.url}`;
    console.log(`🚀 Making ${config.method?.toUpperCase()} request to: ${fullUrl}`);
    console.log('📦 Request data:', config.data);
    return config;
  },
  (error) => {
    console.error('❌ Request Configuration Error:', error);
    return Promise.reject({
      type: 'REQUEST_ERROR',
      message: 'Failed to configure request',
      originalError: error
    });
  }
);

// Enhanced response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('✅ Response received:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
      headers: response.headers
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error Details:', {
      code: error.code,
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    });

    // Enhanced error transformation
    const enhancedError = {
      type: 'API_ERROR',
      code: error.code,
      message: error.message,
      response: error.response,
      isNetworkError: !error.response && error.request,
      isTimeout: error.code === 'ECONNABORTED',
      originalError: error
    };

    return Promise.reject(enhancedError);
  }
);