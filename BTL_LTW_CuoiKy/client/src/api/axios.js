import axios from "axios";

const api = axios.create({ baseURL: "/api" });

// Tự gắn token vào mọi request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Token hết hạn (401) ở các API khác -> xóa token và về trang đăng nhập.
// Bỏ qua /auth/* để sai mật khẩu ở trang đăng nhập không bị chuyển hướng nhầm.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthCall = err.config?.url?.startsWith("/auth/");
    if (
      err.response?.status === 401 &&
      localStorage.getItem("token") &&
      !isAuthCall
    ) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  },
);

export const errMsg = (err) =>
  err.response?.data?.message || err.message || "Có lỗi xảy ra";
export default api;
