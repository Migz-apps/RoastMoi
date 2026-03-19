import axios from "axios";

// Create instance with base settings
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Allows browser to send/receive HttpOnly cookies
});

// Request Interceptor
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response Interceptor: The Rotation Logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // 1. If the error is not 401, or if we've already retried this request, just reject it.
    if (error.response?.status !== 401 || originalRequest._retry) {
      return Promise.reject(error);
    }

    // 2. DO NOT attempt refresh or redirect if the request was to the login or signup endpoints.
    // This prevents loops during the actual authentication process.
    if (originalRequest.url.includes('/auth/login') || originalRequest.url.includes('/auth/signup')) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // 3. Attempt to refresh the access token via the refresh cookie
      await axios.post('http://localhost:5000/api/auth/refresh', {}, { withCredentials: true });
      
      // 4. If successful, retry the original request using the same 'api' instance
      return api(originalRequest);
    } catch (refreshError) {
      // 5. If refresh fails, only redirect to login if we aren't already there.
      // This is the "Loop-Breaker".
      localStorage.removeItem('isAuthenticated');
      
      const currentPath = window.location.pathname;
      if (currentPath !== '/login' && currentPath !== '/signup') {
        window.location.href = '/login';
      }
      
      return Promise.reject(refreshError);
    }
  }
);

export default api;