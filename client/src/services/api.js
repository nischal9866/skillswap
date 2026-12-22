import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalizedMessage =
      error?.response?.data?.error?.message ||
      error?.response?.data?.message ||
      (error.code === 'ERR_NETWORK'
        ? 'Cannot reach the SkillSwap server. Make sure the API server is running.'
        : error.message) ||
      'An unexpected error occurred.';

    error.userMessage = normalizedMessage;
    return Promise.reject(error);
  }
);

export default api;
