import axios from 'axios';
import { ElMessage } from 'element-plus';

const service = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

service.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function redirectToLogin() {
  if (window.location.hash !== '#/login') {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.hash = '#/login';
  }
}

service.interceptors.response.use(
  (response) => {
    const { data } = response;
    if (data.code === 200) return data.data;
    if (data.code === 401) {
      redirectToLogin();
      return Promise.reject(new Error(data.msg));
    }
    const msg = data.msg || data.message || '请求失败';
    ElMessage.error(msg);
    return Promise.reject(new Error(msg));
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        redirectToLogin();
        return Promise.reject(error);
      }
      if (error.response.status === 403) {
        ElMessage.error('无权限访问');
      } else if (error.response.status >= 500) {
        ElMessage.error('服务器异常，请稍后重试');
      } else {
        const msg = error.response.data?.msg || error.response.data?.message || '请求失败';
        ElMessage.error(msg);
      }
    } else if (error.code === 'ECONNABORTED') {
      ElMessage.error('请求超时，请检查网络或后端服务');
    } else {
      ElMessage.error('网络异常，请检查后端服务是否启动');
    }
    return Promise.reject(error);
  }
);

export const get = (url, params) => service.get(url, { params });
export const post = (url, data) => service.post(url, data);
export const put = (url, data) => service.put(url, data);
export const del = (url, config) => service.delete(url, config);

export default service;
