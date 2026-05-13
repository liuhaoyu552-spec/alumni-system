const ENV = {
  development: 'http://localhost:9000/api',
  production: 'https://alumni.sqnu.edu.cn/api',
};

// 本地开发：模拟器用 localhost，真机调试改为电脑局域网 IP（如 http://192.168.1.100:9000/api）
// 发布时改为 ENV.production
const DEV_URL = 'http://localhost:9000/api';
export const BASE_URL = DEV_URL;

let lastToastTime = 0;
function showToastOnce(title) {
  const now = Date.now();
  if (now - lastToastTime > 2000) {
    lastToastTime = now;
    uni.showToast({ title, icon: 'none' });
  }
}

const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token');

    const headers = {
      'Content-Type': 'application/json',
      ...options.header,
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: headers,
      success: (res) => {
        if (res.statusCode === 200) {
          const data = res.data;
          if (data.code === 200) {
            resolve(data.data);
          } else if (data.code === 401) {
            const hasToken = !!uni.getStorageSync('token');
            uni.removeStorageSync('token');
            if (hasToken) {
              uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
              setTimeout(() => uni.reLaunch({ url: '/pages/auth/welcome' }), 1500);
            }
            reject(new Error('未登录'));
          } else {
            uni.showToast({ title: data.msg || '请求失败', icon: 'none' });
            reject(new Error(data.msg));
          }
        } else if (res.statusCode === 401) {
          const hasToken = !!uni.getStorageSync('token');
          uni.removeStorageSync('token');
          if (hasToken) {
            uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' });
            setTimeout(() => uni.reLaunch({ url: '/pages/auth/welcome' }), 1500);
          }
          reject(new Error('未登录'));
        } else {
          let msg = '网络异常';
          try {
            const data = JSON.parse(res.data);
            if (data.msg) msg = data.msg;
          } catch (e) { /* ignore parse error */ }
          showToastOnce(msg);
          reject(new Error(msg));
        }
      },
      fail: (err) => {
        showToastOnce('网络连接失败');
        reject(err);
      },
    });
  });
};

// uni.request 对 GET 请求自动将 data 转为 query string 参数
export const get = (url, data) => request({ url, method: 'GET', data });
export const post = (url, data) => request({ url, method: 'POST', data });
export const put = (url, data) => request({ url, method: 'PUT', data });
export const del = (url, data) => request({ url, method: 'DELETE', data });

export default request;
