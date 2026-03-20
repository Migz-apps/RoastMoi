import axios from 'axios';

const api = axios.create({
  baseURL:      'http://localhost:5000/api',
  withCredentials: true,
});

// Track whether we are already refreshing to avoid an infinite loop
let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh on 401, and only once per request
    // Also skip if this IS the refresh request or the login/signup requests
    const skipPaths = ['/auth/refresh', '/auth/login', '/auth/signup', '/auth/me'];
    const isSkipPath = skipPaths.some(p => originalRequest.url?.includes(p));

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isSkipPath &&
      !isRefreshing
    ) {
      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh');
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;
        // Refresh failed — session is dead, clear the UI flag
        localStorage.removeItem('isAuthenticated');
        // Only redirect if not already on an auth page
        const authPages = ['/login', '/signup', '/reset-password'];
        const onAuthPage = authPages.some(p => window.location.pathname.startsWith(p));
        if (!onAuthPage) {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;