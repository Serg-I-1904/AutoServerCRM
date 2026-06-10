import axios from "axios";

const API_URL = "http://localhost:8000/api";

let refreshRequest = null;

const $host = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

const $authHost = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

const authInterceptor = (config) => {
  config.headers.authorization =
    `Bearer ${localStorage.getItem("token")}`;

  return config;
};

$authHost.interceptors.request.use(
  authInterceptor
);

// добавляем токен ко всем запросам api
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const isApiRequest =
    config.url?.startsWith(API_URL) ||
    config.url?.startsWith("/api");

  if (token && isApiRequest) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  if (isApiRequest) {
    config.withCredentials = true;
  }

  return config;
});

// обновляем access-токен при истечении срока
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isRefreshRequest =
      originalRequest?.url?.includes("/user/refresh");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshRequest
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshRequest) {
          refreshRequest = axios.post(
            `${API_URL}/user/refresh`,
            {},
            { withCredentials: true }
          );
        }

        const response = await refreshRequest;
        const token = response.data.token;

        localStorage.setItem("token", token);
        localStorage.setItem("role", response.data.user.role);

        originalRequest.headers =
          originalRequest.headers || {};
        originalRequest.headers.Authorization =
          `Bearer ${token}`;

        return axios(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("token");
        localStorage.removeItem("role");

        return Promise.reject(refreshError);
      } finally {
        refreshRequest = null;
      }
    }

    return Promise.reject(error);
  }
);

export {
  $host,
  $authHost,
};
