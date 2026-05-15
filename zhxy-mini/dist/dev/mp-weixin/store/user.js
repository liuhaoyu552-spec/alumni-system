"use strict";
const common_vendor = require("../common/vendor.js");
const api_request = require("../api/request.js");
const useUserStore = common_vendor.defineStore("user", {
  state: () => ({
    token: common_vendor.index.getStorageSync("token") || "",
    userId: common_vendor.index.getStorageSync("userId") || "",
    openid: "",
    userInfo: null,
    isLogin: false,
    realAuthStatus: 0,
    identityAuthStatus: 0,
    needRegister: false,
    skipAutoLogin: !!common_vendor.index.getStorageSync("skipAutoLogin")
  }),
  getters: {
    isLoggedIn: (state) => !!state.token,
    isAuth: (state) => state.realAuthStatus === 1 && state.identityAuthStatus === 1
  },
  actions: {
    async wxLogin() {
      return new Promise((resolve, reject) => {
        common_vendor.index.login({
          provider: "weixin",
          success: async (loginRes) => {
            if (!loginRes.code) {
              common_vendor.index.showToast({ title: "微信登录失败，请重试", icon: "none" });
              return reject(new Error("wx.login returned no code"));
            }
            try {
              const data = await api_request.post("/wx/login", { code: loginRes.code });
              await this._saveLoginData(data);
              resolve(data);
            } catch (e) {
              reject(e);
            }
          },
          fail: (err) => {
            common_vendor.index.showToast({ title: "微信登录失败，请重试", icon: "none" });
            reject(err);
          }
        });
      });
    },
    async passwordLogin(phone, password) {
      const data = await api_request.post("/wx/login/password", { phone, password });
      await this._saveLoginData(data);
      this.needRegister = false;
      return data;
    },
    async _saveLoginData(data) {
      this.token = data.token;
      this.userId = data.userId;
      this.openid = data.openid;
      this.isLogin = true;
      this.realAuthStatus = data.realAuthStatus || 0;
      this.identityAuthStatus = data.identityAuthStatus || 0;
      this.needRegister = data.needRegister || false;
      this.skipAutoLogin = false;
      common_vendor.index.setStorageSync("token", this.token);
      common_vendor.index.setStorageSync("userId", this.userId);
      common_vendor.index.removeStorageSync("skipAutoLogin");
    },
    async fetchUserInfo() {
      if (!this.token)
        return;
      try {
        const data = await api_request.get("/wx/userinfo");
        this.userInfo = data;
        this.realAuthStatus = data.realAuthStatus || 0;
        this.identityAuthStatus = data.identityAuthStatus || 0;
        this.needRegister = !data.phone;
        this.isLogin = true;
      } catch (e) {
        console.error("获取用户信息失败", e);
      }
    },
    async loginIfNeeded() {
      if (this.skipAutoLogin) {
        return;
      }
      if (this.token) {
        await this.fetchUserInfo();
        return;
      }
      await this.wxLogin();
      this.skipAutoLogin = false;
      await this.fetchUserInfo();
    },
    logout() {
      this.token = "";
      this.userId = "";
      this.openid = "";
      this.userInfo = null;
      this.isLogin = false;
      this.realAuthStatus = 0;
      this.identityAuthStatus = 0;
      this.needRegister = false;
      this.skipAutoLogin = true;
      common_vendor.index.removeStorageSync("token");
      common_vendor.index.removeStorageSync("userId");
      common_vendor.index.setStorageSync("skipAutoLogin", "1");
    },
    clearSkipAutoLogin() {
      this.skipAutoLogin = false;
      common_vendor.index.removeStorageSync("skipAutoLogin");
    }
  }
});
exports.useUserStore = useUserStore;
