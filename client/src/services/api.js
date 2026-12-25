import axios from 'axios';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

/**
 * Centralized Axios client configured from VITE_API_URL.
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Extracts a clean error message and optional field-level errors
 * from Axios/backend error responses.
 */
export function parseApiError(error) {
  if (error?.response?.data) {
    const { message, errors } = error.response.data;
    const fieldErrors = {};
    if (Array.isArray(errors)) {
      for (const item of errors) {
        if (item.field) {
          fieldErrors[item.field] = item.message;
        }
      }
    }
    return {
      message: message || 'Something went wrong while communicating with the server.',
      fieldErrors,
      status: error.response.status,
    };
  }

  if (error?.code === 'ECONNABORTED') {
    return {
      message: 'Request timed out. Please check if the API server is running.',
      fieldErrors: {},
      status: 0,
    };
  }

  return {
    message: 'Unable to reach the server. Verify the backend is running and CORS is configured.',
    fieldErrors: {},
    status: 0,
  };
}

export const issueApi = {
  getHealth: () => api.get('/health').then((res) => res.data),
  getStats: () => api.get('/issues/stats').then((res) => res.data.data),
  list: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
    );
    return api.get('/issues', { params: cleanParams }).then((res) => res.data);
  },
  getById: (id) => api.get(`/issues/${id}`).then((res) => res.data.data),
  create: (payload) => api.post('/issues', payload).then((res) => res.data.data),
  update: (id, payload) => api.patch(`/issues/${id}`, payload).then((res) => res.data.data),
  remove: (id) => api.delete(`/issues/${id}`).then((res) => res.data),
};

export default api;
