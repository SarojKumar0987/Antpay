import axios, { InternalAxiosRequestConfig, AxiosError } from 'axios';
import { BASE_URL, REFRESH_TOKEN, USER_TOKEN } from '../../util/siteConfig';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';

// Helper: Set Authorization header
const setAuthHeader = (
  config: InternalAxiosRequestConfig,
  tokenKey: string,
) => {
  const token = localStorage.getItem(tokenKey);
  if (token && config.headers && typeof config.headers.set === 'function') {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
};

// Handle 401 errors and token refresh
const handle401 = async (error: AxiosError) => {
  const originalRequest: any = error.config;
  if (error.response?.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    try {
      const res = await refApi.post('/api/refresh-token');
      const newToken = res.data.data.access_token;
      const newRefreshToken = res.data.data.refresh_token;
      if (newToken) {
        localStorage.setItem(USER_TOKEN, newToken);
        localStorage.setItem(REFRESH_TOKEN, newRefreshToken);
        originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
        return authApi(originalRequest);
      }
    } catch (err) {
      await Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Session expired. Please re-login.',
            confirmButtonText: 'OK',
            customClass: {
              confirmButton: 'custom-swal-confirm',
            },
          });
      handleUnauthorized();
      return Promise.reject(err);
    }
  } else if (error.response?.status === 401) {
    // handleUnauthorized();  // Second 401 after retry - force logout
  }
  return Promise.reject(error);
};

// Logout and redirect
const handleUnauthorized = () => {
  // Store the last visited path temporarily
  const currentPath = window.location.pathname + window.location.search;
  const userType = localStorage.getItem('user_type');

  // Clear localStorage
  localStorage.clear();

  // Restore essential data
  localStorage.setItem('last_visited_path', currentPath);

  // Redirect based on userType
  window.location.href =
    Number(userType) === 2 ? '/admin/signin' : '/user/signin';
};

// Authenticated API
const authApi = axios.create({ baseURL: BASE_URL });
authApi.interceptors.request.use(
  (config) => setAuthHeader(config, USER_TOKEN),
  Promise.reject,
);
authApi.interceptors.response.use((res) => res, handle401);

// Refresh Token API
const refApi = axios.create({ baseURL: BASE_URL });
refApi.interceptors.request.use(
  (config) => setAuthHeader(config, REFRESH_TOKEN),
  Promise.reject,
);

// Public API
const publicApi = axios.create({ baseURL: BASE_URL });

export { authApi, publicApi };
