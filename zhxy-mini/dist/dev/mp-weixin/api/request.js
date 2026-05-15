"use strict";
const common_vendor = require("../common/vendor.js");
const DEV_URL = "http://localhost:9000/api";
const BASE_URL = DEV_URL;
let lastToastTime = 0;
function showToastOnce(title) {
  const now = Date.now();
  if (now - lastToastTime > 2e3) {
    lastToastTime = now;
    common_vendor.index.showToast({ title, icon: "none" });
  }
}
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = common_vendor.index.getStorageSync("token");
    const headers = {
      "Content-Type": "application/json",
      ...options.header
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
    common_vendor.index.request({
      url: BASE_URL + options.url,
      method: options.method || "GET",
      data: options.data || {},
      header: headers,
      success: (res) => {
        if (res.statusCode === 200) {
          const data = res.data;
          if (data.code === 200) {
            resolve(data.data);
          } else if (data.code === 401) {
            const hasToken = !!common_vendor.index.getStorageSync("token");
            common_vendor.index.removeStorageSync("token");
            if (hasToken) {
              common_vendor.index.showToast({ title: "登录已过期，请重新登录", icon: "none" });
              setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/auth/welcome" }), 1500);
            }
            reject(new Error("未登录"));
          } else {
            common_vendor.index.showToast({ title: data.msg || "请求失败", icon: "none" });
            reject(new Error(data.msg));
          }
        } else if (res.statusCode === 401) {
          const hasToken = !!common_vendor.index.getStorageSync("token");
          common_vendor.index.removeStorageSync("token");
          if (hasToken) {
            common_vendor.index.showToast({ title: "登录已过期，请重新登录", icon: "none" });
            setTimeout(() => common_vendor.index.reLaunch({ url: "/pages/auth/welcome" }), 1500);
          }
          reject(new Error("未登录"));
        } else {
          let msg = "网络异常";
          try {
            const data = JSON.parse(res.data);
            if (data.msg)
              msg = data.msg;
          } catch (e) {
          }
          showToastOnce(msg);
          reject(new Error(msg));
        }
      },
      fail: (err) => {
        showToastOnce("网络连接失败");
        reject(err);
      }
    });
  });
};
const get = (url, data) => request({ url, method: "GET", data });
const post = (url, data) => request({ url, method: "POST", data });
const put = (url, data) => request({ url, method: "PUT", data });
const del = (url, data) => request({ url, method: "DELETE", data });
exports.BASE_URL = BASE_URL;
exports.del = del;
exports.get = get;
exports.post = post;
exports.put = put;
