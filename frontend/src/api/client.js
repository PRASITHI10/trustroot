import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if exists
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log('→', config.method.toUpperCase(), config.url, config.data);
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log('←', response.status, response.config.url, response.data);
    }

    // Return just the data
    return response.data;
  },
  (error) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 400:
          console.error('Bad Request:', data.message);
          break;
        case 401:
          console.error('Unauthorized');
          // Could trigger logout here
          break;
        case 403:
          console.error('Forbidden');
          break;
        case 404:
          console.error('Not Found:', error.config.url);
          break;
        case 500:
          console.error('Server Error');
          break;
        default:
          console.error('API Error:', status, data);
      }

      return Promise.reject(data || error);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error: No response from server');
      return Promise.reject({
        error: 'Network error. Please check your connection.'
      });
    } else {
      // Something else happened
      console.error('Request Error:', error.message);
      return Promise.reject({ error: error.message });
    }
  }
);

// Utility methods
api.uploadFile = async (url, formData, onProgress) => {
  return api.post(url, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (progressEvent) => {
      if (onProgress) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        onProgress(percentCompleted);
      }
    },
  });
};

// ========== Satellite Service API ==========

export const satelliteApi = {
  // Get satellite service status
  getStatus: () => api.get('/satellite/status'),
  
  // Check health at specific coordinates
  checkHealth: (latitude, longitude) => 
    api.get(`/satellite/check/${latitude}/${longitude}`),
  
  // Batch check multiple plots
  checkBatch: (plots) => 
    api.post('/satellite/check/batch', { plots }),
  
  // Get historical NDVI trend
  getTrend: (latitude, longitude, months = 12) =>
    api.get('/satellite/trend', { params: { latitude, longitude, months } }),
};

// ========== Health Oracle API ==========

export const oracleApi = {
  // Get oracle status
  getStatus: () => api.get('/oracle/status'),
  
  // Check if plot is healthy on-chain
  isHealthy: (plotId) => api.get(`/oracle/healthy/${plotId}`),
  
  // Trigger health check and record on blockchain
  triggerCheck: (plotId, latitude, longitude) =>
    api.post('/oracle/check', { plotId, latitude, longitude }),
  
  // Check all registered plots
  checkAll: () => api.post('/oracle/check/all'),
  
  // Get registered plots from blockchain
  getPlots: () => api.get('/oracle/plots'),
};

// ========== Guardian API ==========

export const guardianApi = {
  // Get guardian profile
  getProfile: () => api.get('/guardian/profile'),
  
  // Register as guardian
  register: (data) => api.post('/guardian/register', data),
  
  // Get guardian's plots
  getPlots: () => api.get('/guardian/plots'),
  
  // Submit health report
  submitReport: (plotId, data) => api.post(`/guardian/plots/${plotId}/report`, data),
  
  // Get payment history
  getPayments: () => api.get('/guardian/payments'),
};

// ========== Carbon Credits API ==========

export const creditsApi = {
  // Get credit balance
  getBalance: (address) => api.get(`/credits/balance/${address}`),
  
  // Get credit history
  getHistory: (address) => api.get(`/credits/history/${address}`),
  
  // Purchase credits (for corporates)
  purchase: (amount, plotId) => api.post('/credits/purchase', { amount, plotId }),
};

export default api;
